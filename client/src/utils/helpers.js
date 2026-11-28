/**
 * @file Utility helper functions.
 * @module utils/helpers
 */

/**
 * Format an AQI value for display.
 * @param {number|null|undefined} value - The AQI value.
 * @returns {string} Formatted AQI string.
 */
export function formatAQI(value) {
  if (value == null || typeof value !== 'number') return '—';
  return Math.round(value).toString();
}

/**
 * Format a pollutant concentration value.
 * @param {number|null|undefined} value - The concentration value.
 * @param {number} [decimals=1] - Number of decimal places.
 * @returns {string} Formatted value with units.
 */
export function formatPollutant(value, decimals = 1) {
  if (value == null || typeof value !== 'number') return '—';
  return value.toFixed(decimals);
}

/**
 * Format a date as a time string (HH:MM).
 * @param {string|Date} date - The date to format.
 * @returns {string} Formatted time string.
 */
export function formatTime(date) {
  try {
    const d = new Date(date);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}

/**
 * Format a percentage value.
 * @param {number|null|undefined} value - The percentage.
 * @returns {string} Formatted percentage string.
 */
export function formatPercentage(value) {
  if (value == null || typeof value !== 'number') return '—';
  return `~${Math.round(value)}%`;
}

/**
 * Clamp a number between min and max.
 * @param {number} value - The value to clamp.
 * @param {number} min - Minimum value.
 * @param {number} max - Maximum value.
 * @returns {number} Clamped value.
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Generate a unique ID for DOM elements.
 * @param {string} [prefix='id'] - The prefix for the ID.
 * @returns {string} A unique ID string.
 */
let idCounter = 0;
export function uniqueId(prefix = 'id') {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

/**
 * Capitalize the first letter of a string.
 * @param {string} str - The string to capitalize.
 * @returns {string} Capitalized string.
 */
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Safely parse JSON with a fallback.
 * @param {string} json - The JSON string.
 * @param {*} fallback - Fallback value on error.
 * @returns {*} Parsed value or fallback.
 */
export function safeJsonParse(json, fallback = null) {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
}

/**
 * Map a plan section key to a display label.
 * @param {string} key - The section key from the API.
 * @returns {string} Human-readable section title.
 */
export function sectionKeyToTitle(key) {
  const map = {
    dailyRoutine: 'Daily Routine Adjustments',
    indoorAirQuality: 'Indoor Air Quality Hacks',
    sustainableAlternatives: 'Sustainable Alternatives',
    communityActions: 'Community Actions',
  };
  return map[key] || capitalize(key.replace(/([A-Z])/g, ' $1').trim());
}
