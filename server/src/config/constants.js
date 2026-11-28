/**
 * @module config/constants
 * @description Application-wide constants for AQI bands, pollutant limits,
 * cache TTLs, and allowed enum values.
 */

/**
 * US AQI classification bands.
 * @type {ReadonlyArray<{min: number, max: number, label: string, color: string, advice: string, maskAdvice: string}>}
 */
export const AQI_BANDS = Object.freeze([
  {
    min: 0,
    max: 50,
    label: 'Good',
    color: '#00e400',
    advice: 'Air quality is satisfactory. Enjoy outdoor activities as usual.',
    maskAdvice: 'No mask needed.',
  },
  {
    min: 51,
    max: 100,
    label: 'Moderate',
    color: '#ffff00',
    advice: 'Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.',
    maskAdvice: 'Generally not needed; sensitive individuals may consider a mask during extended outdoor time.',
  },
  {
    min: 101,
    max: 150,
    label: 'Unhealthy for Sensitive Groups',
    color: '#ff7e00',
    advice: 'Members of sensitive groups may experience health effects. Limit prolonged outdoor exertion.',
    maskAdvice: 'Recommended for sensitive groups (children, elderly, respiratory conditions) during outdoor activities.',
  },
  {
    min: 151,
    max: 200,
    label: 'Unhealthy',
    color: '#ff0000',
    advice: 'Everyone may begin to experience health effects. Reduce prolonged outdoor exertion.',
    maskAdvice: 'N95 mask recommended for all outdoor activities.',
  },
  {
    min: 201,
    max: 300,
    label: 'Very Unhealthy',
    color: '#8f3f97',
    advice: 'Health alert: everyone may experience more serious health effects. Avoid prolonged outdoor exertion.',
    maskAdvice: 'N95 mask strongly recommended. Minimize time outdoors.',
  },
  {
    min: 301,
    max: 500,
    label: 'Hazardous',
    color: '#7e0023',
    advice: 'Health warning of emergency conditions. Everyone should avoid all outdoor exertion.',
    maskAdvice: 'N95 mask essential if you must go outdoors. Stay indoors as much as possible.',
  },
]);

/**
 * Pollutant concentration limits (µg/m³) used for dominant pollutant detection.
 * WHO 24-hour guideline values.
 */
export const POLLUTANT_LIMITS = Object.freeze({
  pm25: 15, // µg/m³
  pm10: 45, // µg/m³
  no2: 25,  // µg/m³
});

/** Default HTTP request timeout in milliseconds */
export const DEFAULT_TIMEOUT_MS = 15000;

/** LLM request timeout and generation constants */
export const LLM_TIMEOUT_MS = 15000;
export const GEMINI_MAX_OUTPUT_TOKENS = 4096;
export const GEMINI_TEMPERATURE = 0.7;

/** Maximum allowed input string length */
export const MAX_INPUT_LENGTH = 500;

/**
 * Allowed external API hosts for SSRF protection.
 * @type {ReadonlyArray<string>}
 */
export const ALLOWED_HOSTS = Object.freeze([
  'open-meteo.com',
  'nominatim.openstreetmap.org',
  'generativelanguage.googleapis.com',
]);

/** Cache Time-To-Live constants in milliseconds */
export const CACHE_TTL = Object.freeze({
  GEOCODE: 60 * 60 * 1000,  // 1 hour
  AQI: 5 * 60 * 1000,       // 5 minutes
  PLAN: 3 * 60 * 1000,      // 3 minutes
});

/** Default cache max size */
export const CACHE_MAX_SIZE = 100;

/** Allowed commute modes */
export const COMMUTE_MODES = Object.freeze(['car', 'public_transport', 'bike', 'cycle', 'walk', 'remote']);

/** Allowed home types */
export const HOME_TYPES = Object.freeze(['apartment', 'house']);

/** Allowed cooking fuels */
export const COOKING_FUELS = Object.freeze(['lpg', 'electric', 'induction', 'biomass', 'piped_gas']);

/** Allowed budget levels */
export const BUDGET_LEVELS = Object.freeze(['free', 'low', 'medium', 'high']);

/**
 * Transport CO2 emissions in g/km.
 */
export const TRANSPORT_CO2_PER_KM = Object.freeze({
  car: 192,
  public_transport: 68,
  bike: 0,
  walk: 0,
  remote: 0,
});

/** Average commute distance in km (one-way, round trip = 2x) */
export const AVERAGE_COMMUTE_KM = 10;

/**
 * Cooking fuel CO2 emissions in g/day.
 */
export const COOKING_CO2_PER_DAY = Object.freeze({
  lpg: 2000,
  piped_gas: 2000,
  electric: 800,
  induction: 600,
  biomass: 4000,
});

/** Default outdoor hours per day */
export const DEFAULT_OUTDOOR_HOURS = 4;

/** Indoor/outdoor PM ratio */
export const INDOOR_OUTDOOR_RATIO = 0.5;

/** AQI service request timeout in milliseconds */
export const AQI_TIMEOUT_MS = 10000;
