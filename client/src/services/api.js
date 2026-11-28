/**
 * @module services/api
 * @description Client-side API caller functions.
 */

const API_BASE = '/api';

/**
 * Perform a fetch with error handling and json parsing.
 * @param {string} endpoint
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}`;
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    } catch {
      // Non-JSON error
    }
    const err = new Error(errorMessage);
    err.status = response.status;
    throw err;
  }

  return response.json();
}

/**
 * Search cities for geocoding.
 * @param {string} query
 * @param {AbortSignal} [signal]
 */
export async function searchCities(query, signal) {
  const params = new URLSearchParams({ query });
  return request(`/geocode?${params}`, { signal });
}

export async function reverseGeocode(latitude, longitude, signal) {
  const params = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) });
  return request(`/reverse-geocode?${params}`, { signal });
}

/**
 * Fetch air quality data by coordinates.
 * @param {number} latitude
 * @param {number} longitude
 * @param {AbortSignal} [signal]
 */
export async function fetchAQI(latitude, longitude, signal) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
  });
  return request(`/aqi?${params}`, { signal });
}

/**
 * Generate a personalized air quality routine plan.
 * @param {object} profile
 * @param {AbortSignal} [signal]
 */
export async function generatePlan(profile, signal) {
  return request('/plan', {
    method: 'POST',
    body: JSON.stringify(profile),
    signal,
  });
}

/**
 * Send a chat query to the assistant.
 * @param {string} message
 * @param {{ latitude: number, longitude: number }} location
 * @param {object} [profile]
 * @param {AbortSignal} [signal]
 */
export async function sendChatMessage(message, location, profile, signal) {
  return request('/chat', {
    method: 'POST',
    // Keep this to the two fields accepted by the server's strict coordinate schema.
    body: JSON.stringify({
      message,
      location: { latitude: location.latitude, longitude: location.longitude },
      ...(profile ? { profile } : {}),
    }),
    signal,
  });
}

/**
 * Health check.
 */
export async function checkHealth() {
  return request('/health');
}
