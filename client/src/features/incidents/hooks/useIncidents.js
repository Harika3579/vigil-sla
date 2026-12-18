import { useCallback, useEffect, useState } from "react";
import { incidentsApi } from "../api/incidentsApi.js";

const INITIAL_FILTERS = { status: "", severity: "", service: "", page: 1, limit: 10 };

export function useIncidents() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    incidentsApi
      .list(filters, { signal: controller.signal })
      .then(({ data, meta }) => {
        setItems(Array.isArray(data) ? data : []);
        setPagination(meta);
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") setError(requestError);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [filters, refreshKey]);

  const updateFilters = useCallback((nextFilters) => {
    setFilters((current) => ({ ...current, ...nextFilters, page: 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setFilters((current) => ({ ...current, page }));
  }, []);

  const runMutation = useCallback(
    async (operation) => {
      const result = await operation();
      refresh();
      return result;
    },
    [refresh],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    filters,
    items,
    pagination,
    loading,
    error,
    updateFilters,
    setPage,
    refresh,
    clearError,
    createIncident: (payload) =>
      runMutation(() => incidentsApi.create(payload)),
    transitionStatus: (id, payload) =>
      runMutation(() => incidentsApi.transitionStatus(id, payload)),
    addNote: (id, payload) => runMutation(() => incidentsApi.addNote(id, payload)),
  };
}

export { INITIAL_FILTERS };
