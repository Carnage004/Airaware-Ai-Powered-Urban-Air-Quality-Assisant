/**
 * @module middleware/errorHandler
 * @description Central error handling middleware and async handler wrapper.
 */

import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Wrap an async route handler so thrown errors are forwarded to Express error handling.
 * @param {Function} fn - Async route handler
 * @returns {import('express').RequestHandler}
 */
export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Central error handler middleware.
 * - AppError (operational) → send statusCode and message
 * - ZodError → 400 with formatted validation errors
 * - Unknown → 500 generic message, full error logged server-side
 * Never sends stack traces to the client.
 *
 * @param {Error} err
 * @param {import('express').Request} _req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} _next
 */
export function errorHandler(err, _req, res, _next) {
  // Operational application errors
  if (err instanceof AppError) {
    logger.warn('Operational error', {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
    });

    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    });
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const formatted = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));

    return res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: formatted,
    });
  }

  // SyntaxError from bad JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Invalid JSON in request body',
      code: 'INVALID_JSON',
    });
  }

  // Payload too large
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Request body too large',
      code: 'PAYLOAD_TOO_LARGE',
    });
  }

  // Unknown / unexpected errors
  logger.error('Unexpected error', {
    name: err.name,
    message: err.message,
  });

  return res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
}
