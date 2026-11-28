/**
 * @module utils/cache
 * @description LRU cache factory and pre-configured cache instances.
 */

import { LRUCache } from 'lru-cache';
import crypto from 'node:crypto';
import { CACHE_TTL, CACHE_MAX_SIZE } from '../config/constants.js';

/**
 * Create a deterministic cache key from an object by hashing its sorted JSON representation.
 * @param {Record<string,*>} obj - Object to derive a key from
 * @returns {string} Hex-encoded SHA-256 hash
 */
export function getCacheKey(obj) {
  const sortRecursively = (value) => {
    if (Array.isArray(value)) return value.map(sortRecursively);
    if (value && typeof value === 'object') {
      return Object.keys(value).sort().reduce((sorted, key) => {
        sorted[key] = sortRecursively(value[key]);
        return sorted;
      }, {});
    }
    return value;
  };

  const stableJson = JSON.stringify(sortRecursively(obj));
  return crypto.createHash('sha256').update(stableJson).digest('hex');
}

/**
 * Factory function to create an LRU cache with a consistent interface.
 * @param {{ maxSize?: number, ttl?: number }} [options={}]
 * @returns {{ get: (key: string) => *|undefined, set: (key: string, value: *) => void, has: (key: string) => boolean, clear: () => void, size: number }}
 */
export function createCache(options = {}) {
  const { maxSize = CACHE_MAX_SIZE, ttl = CACHE_TTL.AQI } = options;

  const cache = new LRUCache({
    max: maxSize,
    ttl,
  });

  return {
    /**
     * Retrieve a value from the cache.
     * @param {string} key
     * @returns {*|undefined}
     */
    get(key) {
      return cache.get(key);
    },

    /**
     * Store a value in the cache.
     * @param {string} key
     * @param {*} value
     */
    set(key, value) {
      cache.set(key, value);
    },

    /**
     * Check whether a key exists and is not expired.
     * @param {string} key
     * @returns {boolean}
     */
    has(key) {
      return cache.has(key);
    },

    /**
     * Clear all entries from the cache.
     */
    clear() {
      cache.clear();
    },

    /**
     * Current number of entries in the cache.
     * @type {number}
     */
    get size() {
      return cache.size;
    },
  };
}

/** Geocoding results cache – 1 hour TTL */
export const geocodeCache = createCache({ ttl: CACHE_TTL.GEOCODE });

/** AQI data cache – 5 minute TTL */
export const aqiCache = createCache({ ttl: CACHE_TTL.AQI });

/** Plan results cache – 3 minute TTL */
export const planCache = createCache({ ttl: CACHE_TTL.PLAN });
