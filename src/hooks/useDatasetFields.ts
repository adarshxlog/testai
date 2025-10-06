import { useEffect, useMemo, useRef, useState } from 'react';

type FieldMeta = { field: string; type: 'string' | 'number' | 'date' | 'boolean' | 'text'; nullable?: boolean };

export function useDatasetFields(tableName?: string) {
  const [fields, setFields] = useState<FieldMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [etag, setEtag] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!tableName) { setFields([]); setEtag(null); return; }
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let mounted = true;
    (async () => {
      setLoading(true); setError(null);
      try {
        const { getDatasetFields } = await import('@/modules/reportBuilder/apiRoutes/api');
        const list = await getDatasetFields(tableName);
        if (!mounted) return;
        setFields(list || []);
        // best-effort: read etag from response meta if available in future
      } catch (e: any) {
        if (!mounted) return;
        if (e?.name === 'CanceledError' || e?.message === 'canceled') return;
        setError(e?.message || 'Failed to load fields');
        setFields([]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; controller.abort(); };
  }, [tableName]);

  const byName = useMemo(() => {
    const map = new Map<string, FieldMeta>();
    for (const f of fields) map.set(f.field, f);
    return map;
  }, [fields]);

  return { fields, byName, loading, error, etag };
}

