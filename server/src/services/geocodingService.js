/**
 * @module services/geocodingService
 * @description Fetches city geocoding results from Open-Meteo Geocoding API.
 * Results are cached with a 1-hour TTL.
 */

import { AQI_TIMEOUT_MS } from '../config/constants.js';
import { geocodeCache, getCacheKey } from '../utils/cache.js';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_GEOCODING_BASE_URL = 'https://nominatim.openstreetmap.org/reverse';

/**
 * Search for cities matching a query string.
 * @param {string} query - City name to search for
 * @returns {Promise<Array<{ name: string, country: string, latitude: number, longitude: number, admin1: string }>>}
 * @throws {AppError} On network or API errors
 */
export async function searchCities(query) {
  const cacheKey = getCacheKey({ query: query.toLowerCase().trim(), type: 'geocode' });

  if (geocodeCache.has(cacheKey)) {
    logger.info('Geocode cache hit', { query });
    return geocodeCache.get(cacheKey);
  }

  const params = new URLSearchParams({
    name: query.trim(),
    count: '5',
    language: 'en',
    format: 'json',
  });

  const url = `${GEOCODING_BASE_URL}?${params}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AQI_TIMEOUT_MS);

  try {
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) {
      throw new AppError(
        `Geocoding API returned status ${response.status}`,
        502,
        'GEOCODING_API_ERROR'
      );
    }

    const data = await response.json();

    const results = (data.results || []).map((r) => ({
      name: r.name,
      country: r.country || '',
      latitude: r.latitude,
      longitude: r.longitude,
      admin1: r.admin1 || '',
    }));

    geocodeCache.set(cacheKey, results);
    logger.info('Geocoding fetched', { query, resultCount: results.length });

    return results;
  } catch (err) {
    if (err instanceof AppError) throw err;

    if (err.name === 'AbortError') {
      throw new AppError('Geocoding API request timed out', 504, 'GEOCODING_TIMEOUT');
    }

    logger.error('Geocoding fetch failed', { message: err.message });
    throw new AppError('Failed to fetch geocoding data', 502, 'GEOCODING_FETCH_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}

/** Resolve GPS coordinates to the same city reference point used by city search. */
export async function reverseGeocode(latitude, longitude) {
  const cacheKey = getCacheKey({ latitude, longitude, type: 'reverse-geocode' });
  if (geocodeCache.has(cacheKey)) return geocodeCache.get(cacheKey);

  const params = new URLSearchParams({ lat: String(latitude), lon: String(longitude), format: 'jsonv2', zoom: '10', addressdetails: '1' });
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AQI_TIMEOUT_MS);
  try {
    const response = await fetch(`${REVERSE_GEOCODING_BASE_URL}?${params}`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'AirAware/1.0 (air quality assistant)' },
    });
    if (!response.ok) throw new AppError('Reverse geocoding service unavailable', 502, 'GEOCODING_API_ERROR');
    const data = await response.json();
    const address = data.address || {};
    const place = address.city || address.town || address.village || address.municipality || address.county || address.state;
    const country = address.country || '';
    const name = [place, country].filter(Boolean).join(', ') || data.name;
    if (!name) throw new AppError('No place name found for these coordinates', 404, 'LOCATION_NAME_NOT_FOUND');

    // GPS uses a precise point while city search uses a representative city coordinate.
    // Snap GPS to that same representative point so both ways of choosing the city
    // produce the same AQI result.
    let resolved = { name, latitude, longitude };
    if (place) {
      try {
        const cities = await searchCities(name);
        const normalizedPlace = place.toLocaleLowerCase();
        const city = cities.find((candidate) => candidate.name.toLocaleLowerCase() === normalizedPlace);
        if (city) {
          resolved = {
            name: [city.name, city.admin1, city.country].filter(Boolean).join(', '),
            latitude: city.latitude,
            longitude: city.longitude,
          };
        }
      } catch (lookupError) {
        logger.warn('Could not normalize GPS location to city coordinates', { message: lookupError.message });
      }
    }

    geocodeCache.set(cacheKey, resolved);
    return resolved;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err.name === 'AbortError') throw new AppError('Reverse geocoding request timed out', 504, 'GEOCODING_TIMEOUT');
    logger.error('Reverse geocoding failed', { message: err.message });
    throw new AppError('Failed to resolve location name', 502, 'GEOCODING_FETCH_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}
