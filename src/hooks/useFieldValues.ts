import { useEffect, useRef, useState } from 'react';

type ValuesResponse =
  | { type: 'string'; values: (string | number | boolean | null)[]; page?: number; pageSize?: number; total?: number }
  | { type: 'number'; min: number | null; max: number | null }
  | { type: 'date'; min: string | null; max: string | null; granularities?: string[] }
  | { type: 'boolean'; values: boolean[] };

export function useFieldValues(params: {
  tableName?: string;
  field?: string;
  filters?: any[];
  page?: number;
  pageSize?: number;
  search?: string;
}) {
  const { tableName, field, filters, page = 1, pageSize = 50, search } = params;
  const [data, setData] = useState<ValuesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!tableName || !field) { setData(null); return; }
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let mounted = true;
    (async () => {
      setLoading(true); setError(null);
      try {
        const { getFieldValues } = await import('@/modules/reportBuilder/apiRoutes/api');
        const res = await getFieldValues(tableName, field, { filters, page, pageSize, search });
        if (!mounted) return;
        setData(res || null);
      } catch (e: any) {
        if (!mounted) return;
        if (e?.name === 'CanceledError' || e?.message === 'canceled') return;
        setError(e?.message || 'Failed to load values');
        setData(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; controller.abort(); };
  }, [tableName, field, JSON.stringify(filters || []), page, pageSize, search]);

  return { data, loading, error };
}

