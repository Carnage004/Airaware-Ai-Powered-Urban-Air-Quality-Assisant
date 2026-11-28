import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook to execute async API operations with cancellation support.
 * @template T
 * @param {Function} apiFunc
 * @returns {{ data: T|null, loading: boolean, error: string|null, execute: Function, reset: Function }}
 */
export function useApi(apiFunc) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  const execute = useCallback(
    async (...args) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);

      try {
        const result = await apiFunc(...args, abortControllerRef.current.signal);
        setData(result);
        setLoading(false);
        return result;
      } catch (err) {
        if (err.name === 'AbortError') {
          return null;
        }
        const message = err.message || 'An unexpected error occurred';
        setError(message);
        setLoading(false);
        throw err;
      }
    },
    [apiFunc]
  );

  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return { data, loading, error, execute, reset };
}
