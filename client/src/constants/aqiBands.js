/**
 * @file AQI band definitions with colors, labels, icons, and advice.
 * Matches server-side AQI constants.
 * @module constants/aqiBands
 */

/** @type {Array<{min: number, max: number, label: string, color: string, cssVar: string, icon: string, advice: string}>} */
export const AQI_BANDS = [
  {
    min: 0,
    max: 50,
    label: 'Good',
    color: '#22c55e',
    cssVar: 'var(--aqi-good)',
    icon: '😊',
    advice:
      'Air quality is satisfactory and poses little or no risk. Enjoy outdoor activities!',
  },
  {
    min: 51,
    max: 100,
    label: 'Moderate',
    color: '#eab308',
    cssVar: 'var(--aqi-moderate)',
    icon: '🙂',
    advice:
      'Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.',
  },
  {
    min: 101,
    max: 150,
    label: 'Unhealthy for Sensitive Groups',
    color: '#f97316',
    cssVar: 'var(--aqi-usg)',
    icon: '😷',
    advice:
      'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
  },
  {
    min: 151,
    max: 200,
    label: 'Unhealthy',
    color: '#ef4444',
    cssVar: 'var(--aqi-unhealthy)',
    icon: '🤢',
    advice:
      'Everyone may begin to experience health effects. Sensitive groups may experience more serious effects.',
  },
  {
    min: 201,
    max: 300,
    label: 'Very Unhealthy',
    color: '#8b5cf6',
    cssVar: 'var(--aqi-very-unhealthy)',
    icon: '🚨',
    advice:
      'Health alert: everyone may experience more serious health effects. Avoid outdoor activities.',
  },
  {
    min: 301,
    max: 500,
    label: 'Hazardous',
    color: '#7f1d1d',
    cssVar: 'var(--aqi-hazardous)',
    icon: '☠️',
    advice:
      'Health warning of emergency conditions. The entire population is more likely to be affected. Stay indoors.',
  },
];

/**
 * Get the AQI band for a given AQI value.
 * @param {number} aqi - The AQI value.
 * @returns {object|null} The matching AQI band or null.
 */
export function getAQIBand(aqi) {
  if (typeof aqi !== 'number' || aqi < 0) return null;
  return AQI_BANDS.find((band) => aqi >= band.min && aqi <= band.max) || AQI_BANDS[AQI_BANDS.length - 1];
}

/**
 * Check if AQI level is hazardous (301+).
 * @param {number} aqi - The AQI value.
 * @returns {boolean}
 */
export function isHazardous(aqi) {
  return typeof aqi === 'number' && aqi >= 301;
}
