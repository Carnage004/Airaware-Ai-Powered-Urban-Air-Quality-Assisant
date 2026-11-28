/**
 * @module config/env
 * @description Application environment configuration.
 * Reads from process.env with sensible defaults.
 */

/** @type {Readonly<{PORT: number, NODE_ENV: string, GEMINI_API_KEY: string, GEMINI_MODEL: string, CORS_ORIGIN: string, RATE_LIMIT_WINDOW_MINUTES: number, RATE_LIMIT_MAX_REQUESTS: number, RATE_LIMIT_LLM_MAX_REQUESTS: number}>} */
const env = Object.freeze({
  PORT: parseInt(process.env.PORT, 10) || 3001,
  NODE_ENV: process.env.NODE_ENV || 'development',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
  RATE_LIMIT_WINDOW_MINUTES: parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES, 10) || 15,
  RATE_LIMIT_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  RATE_LIMIT_LLM_MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_LLM_MAX_REQUESTS, 10) || 20,
});

export { env };
export default env;
