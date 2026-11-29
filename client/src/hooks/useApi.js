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
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const result = await apiFunc(...args, controller.signal);
        if (abortControllerRef.current !== controller) return null;
        setData(result);
        return result;
      } catch (err) {
        if (err.name === 'AbortError' || abortControllerRef.current !== controller) {
          return null;
        }
        const message = err.message || 'An unexpected error occurred';
        setError(message);
        throw err;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setLoading(false);
        }
      }
    },
    [apiFunc]
  );

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setData(null);
    setLoading(false);
    setError(null);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
    };
  }, []);

  return { data, loading, error, execute, reset };
}
