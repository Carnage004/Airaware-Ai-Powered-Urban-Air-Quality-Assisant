import { describe, it, expect } from 'vitest';
import { aqiCache, geocodeCache, planCache, getCacheKey } from '../../src/utils/cache.js';
import { AppError } from '../../src/utils/AppError.js';

describe('cache and AppError utilities', () => {
  it('AppError creates operational error with custom status code', () => {
    const err = new AppError('Forbidden', 403, 'FORBIDDEN_ERR');
    expect(err.statusCode).toBe(403);
    expect(err.code).toBe('FORBIDDEN_ERR');
    expect(err.isOperational).toBe(true);
  });

  it('cache stores and retrieves values using hash keys', () => {
    const key = getCacheKey({ city: 'London', lat: 51.5 });
    aqiCache.set(key, { result: 'ok' });
    expect(aqiCache.has(key)).toBe(true);
    expect(aqiCache.get(key)).toEqual({ result: 'ok' });
  });
});
