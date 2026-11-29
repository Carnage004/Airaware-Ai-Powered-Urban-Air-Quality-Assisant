/**
 * @module services/aqiService
 * @description Fetches air quality data from the Open-Meteo Air Quality API.
 * Results are cached with a 5-minute TTL.
 */

import { AQI_BANDS, POLLUTANT_LIMITS, AQI_TIMEOUT_MS } from '../config/constants.js';
import { aqiCache, getCacheKey } from '../utils/cache.js';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

const AQI_BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

/**
 * Classify a US AQI value into the appropriate band.
 * @param {number} aqi - US AQI value
 * @returns {{ label: string, color: string, advice: string, maskAdvice: string }}
 */
export function classifyAQI(aqi) {
  if (typeof aqi !== 'number' || isNaN(aqi)) {
    return { ...AQI_BANDS[0] };
  }

  // Clamp negative values to 0
  const clamped = Math.max(0, aqi);

  for (const band of AQI_BANDS) {
    if (clamped >= band.min && clamped <= band.max) {
      return { ...band };
    }
  }

  // Values > 500 → Hazardous (last band)
  return { ...AQI_BANDS[AQI_BANDS.length - 1] };
}

/**
 * Determine the dominant pollutant based on how much each exceeds its guideline.
 * @param {{ pm25?: number, pm10?: number, no2?: number }} pollutants
 * @returns {string} Dominant pollutant name
 */
export function findDominantPollutant(pollutants) {
  const { pm25 = 0, pm10 = 0, no2 = 0 } = pollutants;

  const ratios = [
    { name: 'PM2.5', ratio: pm25 / POLLUTANT_LIMITS.pm25 },
    { name: 'PM10', ratio: pm10 / POLLUTANT_LIMITS.pm10 },
    { name: 'NO₂', ratio: no2 / POLLUTANT_LIMITS.no2 },
  ];

  ratios.sort((a, b) => b.ratio - a.ratio);
  return ratios[0].name;
}

/**
 * Fetch current air quality and 24-hour forecast for a location.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<{ current: { aqi: number, category: object, dominantPollutant: string, pm25: number, pm10: number, no2: number }, forecast: Array, fetchedAt: string }>}
 * @throws {AppError} On network or API errors
 */
export async function fetchAirQuality(latitude, longitude) {
  const cacheKey = getCacheKey({ latitude, longitude, type: 'aqi' });

  if (aqiCache.has(cacheKey)) {
    logger.info('AQI cache hit', { latitude, longitude });
    return aqiCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'us_aqi,pm2_5,pm10,nitrogen_dioxide',
    hourly: 'us_aqi,pm2_5,pm10',
    forecast_days: '2',
    timezone: 'auto',
  });

  const url = `${AQI_BASE_URL}?${params}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AQI_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new AppError(
        `Air quality API returned status ${response.status}`,
        502,
        'AQI_API_ERROR'
      );
    }

    const data = await response.json();

    const currentAqi = data.current?.us_aqi ?? 0;
    const pm25 = data.current?.pm2_5 ?? 0;
    const pm10 = data.current?.pm10 ?? 0;
    const no2 = data.current?.nitrogen_dioxide ?? 0;

    const category = classifyAQI(currentAqi);
    const dominantPollutant = findDominantPollutant({ pm25, pm10, no2 });

    // Open-Meteo returns the current local hour and a full local-day timeline.
    // Keep only future hours, then take the next 12 so the client never labels
    // a past overnight value as the upcoming "cleaner air" window.
    const forecast = [];
    if (data.hourly?.time) {
      const currentHour = data.current?.time
        ? new Date(data.current.time).getTime()
        : Date.now();
      for (let i = 0; i < data.hourly.time.length; i++) {
        const forecastTime = new Date(data.hourly.time[i]).getTime();
        if (!Number.isFinite(forecastTime) || forecastTime <= currentHour) continue;
        forecast.push({
          time: data.hourly.time[i],
          aqi: data.hourly.us_aqi?.[i] ?? null,
          pm25: data.hourly.pm2_5?.[i] ?? null,
          pm10: data.hourly.pm10?.[i] ?? null,
        });
        if (forecast.length === 12) break;
      }
    }

    const result = {
      current: {
        aqi: currentAqi,
        category,
        dominantPollutant,
        pm25,
        pm10,
        no2,
      },
      forecast,
      fetchedAt: new Date().toISOString(),
    };

    aqiCache.set(cacheKey, result);
    logger.info('AQI data fetched', { latitude, longitude, aqi: currentAqi });

    return result;
  } catch (err) {
    if (err instanceof AppError) throw err;

    if (err.name === 'AbortError') {
      throw new AppError('Air quality API request timed out', 504, 'AQI_TIMEOUT');
    }

    logger.error('AQI fetch failed', { message: err.message });
    throw new AppError('Failed to fetch air quality data', 502, 'AQI_FETCH_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}
