import { useCallback, useState } from 'react';

export function useApplyFilters() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apply = useCallback(async (tableName: string, payload: { filters?: any[]; limit?: number; offset?: number; orderBy?: string; select?: string[]; groupBy?: string[]; aggregate?: any[] }) => {
    setLoading(true); setError(null);
    try {
      const { getFilteredDataset } = await import('@/modules/reportBuilder/apiRoutes/api');
      const result = await getFilteredDataset(tableName, payload);
      return result;
    } catch (e: any) {
      setError(e?.message || 'Failed to apply filters');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { apply, loading, error };
}

