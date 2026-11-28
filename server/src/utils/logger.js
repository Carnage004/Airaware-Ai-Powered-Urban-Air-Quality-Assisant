/**
 * @module utils/logger
 * @description Simple structured JSON logger.
 * Redacts sensitive fields (apiKey, key). Never logs request bodies.
 */

const REDACTED_FIELDS = ['apiKey', 'key', 'api_key', 'apikey'];

/**
 * Redact sensitive fields from an object.
 * @param {*} obj - Value to redact
 * @returns {*} Redacted copy
 */
function redact(obj) {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(redact);

  const result = {};
  for (const [k, v] of Object.entries(obj)) {
    if (REDACTED_FIELDS.includes(k.toLowerCase())) {
      result[k] = '[REDACTED]';
    } else if (typeof v === 'object' && v !== null) {
      result[k] = redact(v);
    } else {
      result[k] = v;
    }
  }
  return result;
}

/**
 * Write a structured JSON log line to stdout/stderr.
 * @param {'info'|'warn'|'error'} level
 * @param {string} message
 * @param {Record<string,*>} [meta={}]
 */
function log(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...redact(meta),
  };

  const output = JSON.stringify(entry);

  if (level === 'error') {
    // eslint-disable-next-line no-console
    console.error(output);
  } else {
    // eslint-disable-next-line no-console
    console.log(output);
  }
}

/** @type {{ info: (msg: string, meta?: Record<string,*>) => void, warn: (msg: string, meta?: Record<string,*>) => void, error: (msg: string, meta?: Record<string,*>) => void }} */
const logger = {
  /**
   * Log an info-level message.
   * @param {string} message
   * @param {Record<string,*>} [meta]
   */
  info(message, meta) {
    log('info', message, meta);
  },

  /**
   * Log a warn-level message.
   * @param {string} message
   * @param {Record<string,*>} [meta]
   */
  warn(message, meta) {
    log('warn', message, meta);
  },

  /**
   * Log an error-level message.
   * @param {string} message
   * @param {Record<string,*>} [meta]
   */
  error(message, meta) {
    log('error', message, meta);
  },
};

export default logger;
