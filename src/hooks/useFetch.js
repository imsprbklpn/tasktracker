import { useState, useEffect, useCallback, useRef } from "react";

/**
 * useFetch — кастомный хук для получения данных с API.
 *
 * @param {string|null} url  — URL для запроса (null = не делать запрос)
 * @param {Object} options   — доп. опции fetch
 * @returns {{ data, loading, error, refetch }}
 */
export function useFetch(url, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Храним последний AbortController, чтобы отменять устаревшие запросы
  const abortRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (!url) return;

    // Отменяем предыдущий запрос, если он ещё в процессе
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(url, { signal: controller.signal, ...options });
      if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unknown error");
      }
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  useEffect(() => {
    fetchData();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}