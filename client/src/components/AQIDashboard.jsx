import React from 'react';
import { getAQIBand } from '../constants/aqiBands.js';

export function AQIDashboard({ aqiData, loading, cityName }) {
  if (loading) {
    return (
      <section className="aqi-dashboard aqi-dashboard--skeleton" aria-label="Air Quality Loading">
        <div className="loading-state">
          <span className="loading-orbit" aria-hidden="true"><span></span></span>
          <div className="loading-track" aria-hidden="true"><span className="loading-track__fill"></span></div>
          <p className="loading-state__message">Checking the latest air quality for your area…</p>
        </div>
      </section>
    );
  }

  if (!aqiData || !aqiData.current) {
    return (
      <section className="aqi-dashboard aqi-dashboard--empty">
        <p className="status-text">Select or search for a location to observe real-time AQI and pollution metrics.</p>
      </section>
    );
  }

  const { aqi, dominantPollutant, pm25, pm10, no2 } = aqiData.current;
  const band = getAQIBand(aqi);

  // The API sends the next 12 future hours in location-local time.
  const forecast = aqiData.forecast || [];
  const validForecast = forecast.slice(0, 12).filter((hour) => hour.aqi !== null && Number.isFinite(Number(hour.aqi)));
  const cleanerWindow = validForecast.reduce((best, hour) => !best || Number(hour.aqi) < Number(best.aqi) ? hour : best, null);
  const peakWindow = validForecast.reduce((peak, hour) => !peak || Number(hour.aqi) > Number(peak.aqi) ? hour : peak, null);
  const formatForecastTime = (time) => time
    ? new Date(time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : 'an upcoming hour';

  return (
    <section className="aqi-dashboard" aria-labelledby="aqi-heading">
      <div className="aqi-dashboard__header">
        <div>
          <h2 id="aqi-heading" className="aqi-dashboard__title">
            Current Air Quality {cityName ? `— ${cityName}` : ''}
          </h2>
          <p className="aqi-dashboard__subtitle">
            US AQI · Open-Meteo Air Quality API · Approximate location estimate
            {aqiData.fetchedAt && ` · Updated ${new Date(aqiData.fetchedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
          </p>
        </div>
      </div>

      <div className="aqi-dashboard__main" style={{ borderLeftColor: band.color }}>
        <div className="aqi-badge" style={{ backgroundColor: band.color }}>
          <span className="aqi-badge__value">{aqi}</span>
          <span className="aqi-badge__label">US AQI</span>
        </div>

        <div className="aqi-dashboard__summary">
          <div className="aqi-category-row">
            <span className="aqi-category" style={{ color: band.color }}>
              ● {band.label}
            </span>
            <span className="aqi-dominant">
              Dominant Hazard: <strong>{dominantPollutant}</strong>
            </span>
          </div>
          <p className="aqi-advice">{band.advice}</p>
          <p className="aqi-mask">
            <strong>Outdoor Protection:</strong> {band.maskAdvice}
          </p>
        </div>
      </div>

      {cleanerWindow && (
        <aside className="smog-guidance" aria-labelledby="smog-guidance-title">
          <div className="smog-guidance__icon" aria-hidden="true">☀</div>
          <div>
            <h3 id="smog-guidance-title">Plan around today’s cleaner air</h3>
            <p>
              Forecast AQI is lowest around <strong>{formatForecastTime(cleanerWindow.time)}</strong>
              {` (AQI ${cleanerWindow.aqi})`}. If outdoor activity is necessary, consider that window and keep it lighter when air quality is poor.
              {peakWindow && Number(peakWindow.aqi) > Number(cleanerWindow.aqi) && (
                <> The highest forecast in this period is around <strong>{formatForecastTime(peakWindow.time)}</strong> (AQI {peakWindow.aqi}).</>
              )}
            </p>
            <small>Based on the next available hourly AQI forecast; conditions can change.</small>
          </div>
        </aside>
      )}

      <div className="pollutants-grid" role="region" aria-label="Pollutant Concentrations">
        <div className="pollutant-card">
          <span className="pollutant-card__name">PM2.5 (Fine particulate)</span>
          <span className="pollutant-card__val">{pm25} <small>µg/m³</small></span>
        </div>
        <div className="pollutant-card">
          <span className="pollutant-card__name">PM10 (Coarse particulate)</span>
          <span className="pollutant-card__val">{pm10} <small>µg/m³</small></span>
        </div>
        <div className="pollutant-card">
          <span className="pollutant-card__name">NO₂ (Nitrogen Dioxide)</span>
          <span className="pollutant-card__val">{no2} <small>µg/m³</small></span>
        </div>
      </div>

      {validForecast.length > 0 && (
        <div className="forecast-section" aria-label="12-Hour AQI Trend">
          <h3 className="forecast-title">12-Hour Hourly Trend</h3>
          <div className="forecast-bars" role="list">
            {validForecast.map((hourData, i) => {
              const hourBand = getAQIBand(Number(hourData.aqi));
              const timeFormatted = hourData.time
                ? new Date(hourData.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
                : `+${i + 1}h`;

              return (
                <div key={i} className="forecast-bar-item" role="listitem">
                  <span className="forecast-bar-val">{hourData.aqi}</span>
                  <div
                    className="forecast-bar"
                    style={{
                      height: `${Math.min(100, Math.max(15, (hourData.aqi / 300) * 100))}%`,
                      backgroundColor: hourBand.color,
                    }}
                    title={`AQI ${hourData.aqi} (${hourBand.label})`}
                    aria-label={`Time: ${timeFormatted}, AQI ${hourData.aqi}, ${hourBand.label}`}
                  />
                  <span className="forecast-bar-time">{timeFormatted}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
export default AQIDashboard;
