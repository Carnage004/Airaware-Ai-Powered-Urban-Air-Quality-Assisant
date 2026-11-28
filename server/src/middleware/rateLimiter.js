/**
 * @module middleware/rateLimiter
 * @description Rate limiters for general and LLM-specific endpoints.
 */

import rateLimit from 'express-rate-limit';
import env from '../config/env.js';

/**
 * General rate limiter applied to all API routes.
 */
export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests, please try again later.',
    code: 'RATE_LIMIT_EXCEEDED',
  },
});

/**
 * Stricter rate limiter for LLM-powered endpoints (plan, chat).
 */
export const llmLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  max: env.RATE_LIMIT_LLM_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests, please try again later.',
    code: 'LLM_RATE_LIMIT_EXCEEDED',
  },
});
