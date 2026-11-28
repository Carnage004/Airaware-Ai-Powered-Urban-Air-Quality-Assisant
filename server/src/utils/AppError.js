/**
 * @module utils/AppError
 * @description Custom application error class for operational errors.
 */

/**
 * Custom error class for known, operational errors.
 * Includes HTTP status code and error classification.
 */
export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error message
   * @param {number} statusCode - HTTP status code
   * @param {string} [code='APP_ERROR'] - Machine-readable error code
   */
  constructor(message, statusCode, code = 'APP_ERROR') {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
