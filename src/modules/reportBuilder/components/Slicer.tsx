import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Trash2 } from 'lucide-react';
import { useFieldValues } from '@/hooks/useFieldValues';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { 
  Filter, 
  X, 
  Search, 
  ChevronDown, 
  ChevronUp,
  Calendar,
  Hash,
  Type
} from 'lucide-react';

interface SlicerProps {
  id: string;
  title: string;
  field: string;
  data: any[];
  filterType: 'categorical' | 'numeric' | 'date' | 'boolean' | 'text';
  onFilterChange: (filteredData: any[], appliedFilters: any) => void;
  onRequestDelete?: (id: string) => void;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  style?: React.CSSProperties;
  tableName?: string;
  allFilters?: any[]; // other slicers for cascading values
}

interface FilterState {
  selectedValues: string[];
  searchTerm: string;
  isExpanded: boolean;
  minValue?: number;
  maxValue?: number;
  dateRange?: { start: Date | null; end: Date | null };
  booleanValue?: boolean | null;
  textSearch?: string;
}

const Slicer: React.FC<SlicerProps> = React.memo(({
  id,
  title,
  field,
  data,
  filterType,
  onFilterChange,
  onRequestDelete,
  isVisible = true,
  onToggleVisibility,
  style,
  tableName,
  allFilters,
}) => {
  const [filterState, setFilterState] = useState<FilterState>({
    selectedValues: [],
    searchTerm: '',
    isExpanded: true
  });
  const [serverValues, setServerValues] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Refs to prevent infinite loops
  const isApplyingRef = useRef(false);
  const prevFilterStateRef = useRef<string | null>(null); // null means never applied yet

  // Extract unique values from the data for this field (fallback)
  const uniqueValues = useMemo(() => {
    if (serverValues && serverValues.type === 'string') {
      return serverValues.values || [];
    }
    if (!data || data.length === 0) return [];
    const values = data.map(item => item[field]).filter(Boolean);
    const unique = [...new Set(values)];
    if (filterType === 'numeric') {
      return unique.sort((a, b) => Number(a) - Number(b));
    } else if (filterType === 'date') {
      return unique.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    } else {
      return unique.sort();
    }
  }, [data, field, filterType, serverValues]);

  const fallbackNumericRange = useMemo(() => {
    if (!uniqueValues || uniqueValues.length === 0) return { min: undefined as any, max: undefined as any };
    const nums = uniqueValues.map((v: any) => Number(v)).filter((v: any) => !Number.isNaN(v));
    if (nums.length === 0) return { min: undefined as any, max: undefined as any };
    return { min: Math.min(...nums), max: Math.max(...nums) };
  }, [uniqueValues]);

  const fallbackDateRange = useMemo(() => {
    if (!uniqueValues || uniqueValues.length === 0) return { min: undefined as any, max: undefined as any };
    const times = uniqueValues.map((v: any) => new Date(v).getTime()).filter((t: any) => !Number.isNaN(t));
    if (times.length === 0) return { min: undefined as any, max: undefined as any };
    return { min: new Date(Math.min(...times)), max: new Date(Math.max(...times)) };
  }, [uniqueValues]);

  // Load distinct values/min-max from backend when tableName is available
  // Memoize the stringified version to prevent unnecessary recalculations
  const allFiltersKey = useMemo(() => JSON.stringify(allFilters || []), [allFilters]);
  
  const cascadeFilters = useMemo(() => {
    console.log('\n Inside client filter cascade logic, allFilters: \n', allFilters);
    const result: any[] = [];
    for (const f of (allFilters || [])) {
      if (!f || !f.field || f.slicerId === id) continue;
      if (f.filterType === 'categorical') {
        if (Array.isArray(f.selectedValues) && f.selectedValues.length > 0) {
          result.push({ field: f.field, operator: 'in', values: f.selectedValues });
        }
      } else if (f.filterType === 'numeric') {
        console.log('\n Were dealing with CLIENT-FALLBACK-SIDE Filter Adding numeric filter from other slicer to payload: \n', f.field, f.minValue, f.maxValue);

        if (typeof f.minValue === 'number' && typeof f.maxValue === 'number') {
          result.push({ field: f.field, operator: 'between', min: f.minValue, max: f.maxValue });
        }
      } else if (f.filterType === 'date') {
        const start = f.dateRange?.start ? new Date(f.dateRange.start).toISOString() : undefined;
        const end = f.dateRange?.end ? new Date(f.dateRange.end).toISOString() : undefined;
        if (start && end) {
          result.push({ field: f.field, operator: 'between', start, end });
        }
      } else if (f.filterType === 'boolean') {
        if (f.booleanValue === true || f.booleanValue === false) {
          result.push({ field: f.field, operator: 'equals', values: [f.booleanValue] });
        }
      } else if (f.filterType === 'text') {
        const q = (f.textSearch || '').trim();
        if (q) result.push({ field: f.field, operator: 'contains', values: [q] });
      }
    }
    return result;
  }, [allFiltersKey, id]);

  const { data: fetchedValues, loading: valuesLoading, error: valuesError } = useFieldValues({
    tableName, field, filters: cascadeFilters, page, pageSize, search: filterState.searchTerm,
  });

  useEffect(() => {
    setLoading(valuesLoading);
  }, [valuesLoading]);
  useEffect(() => {
    if (valuesError) setError(valuesError);
  }, [valuesError]);
  useEffect(() => {
    if (fetchedValues) {
      setServerValues(fetchedValues);
      if ((fetchedValues as any)?.total != null) setTotal((fetchedValues as any).total);
    }
  }, [fetchedValues]);

  // Filter values based on search term (client fallback)
  const filteredValues = useMemo(() => {
    if (serverValues && serverValues.type === 'string') return uniqueValues;
    if (!filterState.searchTerm) return uniqueValues;
    return uniqueValues.filter(value => 
      String(value).toLowerCase().includes(filterState.searchTerm.toLowerCase())
    );
  }, [uniqueValues, filterState.searchTerm, serverValues]);

  // Apply filters and optionally fetch filtered dataset from backend
  // Memoize filterState key for comparison
  const filterStateKey = useMemo(() => JSON.stringify({
    selectedValues: filterState.selectedValues,
    minValue: filterState.minValue,
    maxValue: filterState.maxValue,
    dateRange: filterState.dateRange,
    booleanValue: filterState.booleanValue,
    textSearch: filterState.textSearch,
  }), [filterState.selectedValues, filterState.minValue, filterState.maxValue, filterState.dateRange, filterState.booleanValue, filterState.textSearch]);

  useEffect(() => {
    // Only run if THIS slicer's filterState actually changed
    // This prevents cascading updates from other slicers' changes
    if (prevFilterStateRef.current === filterStateKey) {
      return; // No change in our filter state, skip
    }
    
    // Prevent re-entry while already applying
    if (isApplyingRef.current) return;
    
    // Update ref BEFORE async operation to prevent race conditions
    prevFilterStateRef.current = filterStateKey;
    isApplyingRef.current = true;

    const runApply = async () => {
      // Build applied filter descriptor
      const applied = {
        slicerId: id,
        field,
        filterType,
        selectedValues: filterState.selectedValues,
        minValue: filterState.minValue,
        maxValue: filterState.maxValue,
        dateRange: filterState.dateRange,
        booleanValue: filterState.booleanValue,
        textSearch: filterState.textSearch,
      };

      // If no backend tableName, fallback to client-side filtering
      if (!tableName) {
        let filteredData = [...data];
        if (filterType === 'categorical') {
          if (filterState.selectedValues.length > 0) {
            filteredData = data.filter(item => 
              filterState.selectedValues.includes(String(item[field]))
            );
          }
        } else if (filterType === 'numeric') {
          if (filterState.minValue !== undefined || filterState.maxValue !== undefined) {
            filteredData = data.filter(item => {
              const value = Number(item[field]);
              const min = filterState.minValue ?? -Infinity;
              const max = filterState.maxValue ?? Infinity;
              return value >= min && value <= max;
            });
          }
        } else if (filterType === 'date') {
          if (filterState.dateRange?.start || filterState.dateRange?.end) {
            filteredData = data.filter(item => {
              const itemDate = new Date(item[field]);
              const start = filterState.dateRange?.start;
              const end = filterState.dateRange?.end;
              if (start && end) return itemDate >= start && itemDate <= end;
              if (start) return itemDate >= start;
              if (end) return itemDate <= end;
              return true;
            });
          }
        } else if (filterType === 'boolean') {
          if (filterState.booleanValue !== null && filterState.booleanValue !== undefined) {
            filteredData = data.filter(item => Boolean(item[field]) === filterState.booleanValue);
          }
        } else if (filterType === 'text') {
          if (filterState.textSearch && filterState.textSearch.trim()) {
            filteredData = data.filter(item => 
              String(item[field]).toLowerCase().includes(filterState.textSearch.toLowerCase())
            );
          }
        }
        onFilterChange(filteredData, applied);
        return;
      }

      // Server-side filtering
      // Normalize filters (drop incomplete numeric/date, etc.)
      const payloadFiltersFromOthers: any[] = [];
      for (const f of (allFilters || [])) {
        if (!f || !f.field || f.slicerId === id) continue;
        if (f.filterType === 'categorical' && Array.isArray(f.selectedValues) && f.selectedValues.length > 0) {
          payloadFiltersFromOthers.push({ field: f.field, operator: 'in', values: f.selectedValues });
        } else if (f.filterType === 'numeric' && typeof f.minValue === 'number' && typeof f.maxValue === 'number') {
          console.log('\n Were dealing with SERVER-SIDE Filter Adding numeric filter from other slicer to payload: \n', f.field, f.minValue, f.maxValue);
          payloadFiltersFromOthers.push({ field: f.field, operator: 'between', min: f.minValue, max: f.maxValue });
        } else if (f.filterType === 'date') {
          const start = f.dateRange?.start ? new Date(f.dateRange.start).toISOString() : undefined;
          const end = f.dateRange?.end ? new Date(f.dateRange.end).toISOString() : undefined;
          if (start && end) payloadFiltersFromOthers.push({ field: f.field, operator: 'between', start, end });
        } else if (f.filterType === 'boolean' && (f.booleanValue === true || f.booleanValue === false)) {
          payloadFiltersFromOthers.push({ field: f.field, operator: 'equals', values: [f.booleanValue] });
        } else if (f.filterType === 'text') {
          const q = (f.textSearch || '').trim();
          if (q) payloadFiltersFromOthers.push({ field: f.field, operator: 'contains', values: [q] });
        }
      }

      let currentFilter: any = null;
      if (filterType === 'categorical' && filterState.selectedValues.length > 0) {
        currentFilter = { field, operator: 'in', values: filterState.selectedValues };
      } else if (filterType === 'numeric' && typeof filterState.minValue === 'number' && typeof filterState.maxValue === 'number') {
        currentFilter = { field, operator: 'between', min: filterState.minValue, max: filterState.maxValue };
      } else if (filterType === 'date') {
        const start = filterState.dateRange?.start ? new Date(filterState.dateRange.start).toISOString() : undefined;
        const end = filterState.dateRange?.end ? new Date(filterState.dateRange.end).toISOString() : undefined;
        if (start && end) currentFilter = { field, operator: 'between', start, end };
      } else if (filterType === 'boolean' && (filterState.booleanValue === true || filterState.booleanValue === false)) {
        currentFilter = { field, operator: 'equals', values: [filterState.booleanValue] };
      } else if (filterType === 'text') {
        const q = (filterState.textSearch || '').trim();
        if (q) currentFilter = { field, operator: 'contains', values: [q] };
      }

      const payloadFilters = [...(currentFilter ? [currentFilter] : []), ...payloadFiltersFromOthers];
      let filtered: any[] | null = null;
      try {
        const { getFilteredDataset } = await import('../apiRoutes/api');
        filtered = await getFilteredDataset(tableName!, { filters: payloadFilters, limit: 5000 });
      } catch (e) {
        filtered = null;
      }
      if (filtered) {
        onFilterChange(filtered, applied);
      } else {
        // Robust client-side fallback when server route is missing (404)
        let filteredData = [...data];
        for (const f of (allFilters || [])) {
          if (!f || !f.field) continue;
          if (f.filterType === 'categorical') {
            if (Array.isArray(f.selectedValues) && f.selectedValues.length > 0) {
              const set = new Set(f.selectedValues.map((v: any) => String(v)));
              filteredData = filteredData.filter((row: any) => set.has(String(row[f.field])));
            }
          } else if (f.filterType === 'numeric') {
            const min = f.minValue ?? -Infinity;
            const max = f.maxValue ?? Infinity;
            filteredData = filteredData.filter((row: any) => {
              const v = Number(row[f.field]);
              return !Number.isNaN(v) && v >= min && v <= max;
            });
          } else if (f.filterType === 'date') {
            const start = f.dateRange?.start || (f.start ? new Date(f.start) : null);
            const end = f.dateRange?.end || (f.end ? new Date(f.end) : null);
            filteredData = filteredData.filter((row: any) => {
              const d = new Date(row[f.field]);
              if (start && end) return d >= start && d <= end;
              if (start) return d >= start;
              if (end) return d <= end;
              return true;
            });
          } else if (f.filterType === 'boolean') {
            if (f.booleanValue !== null && f.booleanValue !== undefined) {
              filteredData = filteredData.filter((row: any) => Boolean(row[f.field]) === f.booleanValue);
            }
          } else if (f.filterType === 'text') {
            if (f.textSearch && String(f.textSearch).trim()) {
              const needle = String(f.textSearch).toLowerCase();
              filteredData = filteredData.filter((row: any) => String(row[f.field]).toLowerCase().includes(needle));
            }
          }
        }
        onFilterChange(filteredData, applied);
      }
    };
    runApply().finally(() => {
      isApplyingRef.current = false;
    });
    // Only run when this slicer's filterState changes - NOT when allFilters changes
    // allFilters is read inside the effect but shouldn't trigger re-runs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStateKey, tableName]);

  const handleValueToggle = (value: string) => {
    setFilterState(prev => ({
      ...prev,
      selectedValues: prev.selectedValues.includes(value)
        ? prev.selectedValues.filter(v => v !== value)
        : [...prev.selectedValues, value]
    }));
  };

  const handleSelectAll = () => {
    setFilterState(prev => ({
      ...prev,
      selectedValues: filteredValues.map(v => String(v))
    }));
  };

  const handleClearAll = () => {
    setFilterState(prev => ({
      ...prev,
      selectedValues: []
    }));
  };

  const handleDelete = () => {
    console.log('[SLICER] delete clicked', id);

    // 1️⃣ Clear all filter state
    setFilterState({
      selectedValues: [],
      searchTerm: '',
      isExpanded: true,
      minValue: undefined,
      maxValue: undefined,
      dateRange: undefined,
      booleanValue: null,
      textSearch: ''
    });

    // 2️⃣ Reset the prevFilterStateRef so the effect doesn't think we're at the same state
    prevFilterStateRef.current = null;

    // 3️⃣ Notify parent to remove this slicer - the parent will recalculate with remaining filters
    // Use requestAnimationFrame to ensure state updates are flushed first
    requestAnimationFrame(() => {
      onRequestDelete?.(id);
    });
  };


  const handleNumericRangeChange = (type: 'min' | 'max', value: string) => {
    const numValue = value === '' ? undefined : Number(value);
    setFilterState(prev => ({
      ...prev,
      [type === 'min' ? 'minValue' : 'maxValue']: numValue
    }));
  };

  const handleDateRangeChange = (type: 'start' | 'end', value: string) => {
    const dateValue = value === '' ? null : new Date(value);
    setFilterState(prev => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [type]: dateValue
      }
    }));
  };

  const getFilterIcon = () => {
    switch (filterType) {
      case 'numeric':
        return <Hash className="w-4 h-4" />;
      case 'date':
        return <Calendar className="w-4 h-4" />;
      default:
        return <Type className="w-4 h-4" />;
    }
  };

  const getActiveFilterCount = () => {
    if (filterType === 'categorical') {
      return filterState.selectedValues.length;
    } else if (filterType === 'numeric') {
      return (filterState.minValue !== undefined ? 1 : 0) + (filterState.maxValue !== undefined ? 1 : 0);
    } else if (filterType === 'date') {
      return (filterState.dateRange?.start ? 1 : 0) + (filterState.dateRange?.end ? 1 : 0);
    }
    return 0;
  };

  if (!isVisible) return null;

  return (
    <Card className="mb-4" style={style}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getFilterIcon()}
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {getActiveFilterCount() > 0 && (
              <Badge variant="secondary" className="text-xs">
                {getActiveFilterCount()}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
           <Button
            variant="ghost"
            size="icon"
            onClick={handleDelete}
            title="Remove slicer"
          >
           <Trash2 className="w-4 h-4" />
          </Button>

           <Button
           variant="ghost"
           size="sm"
            onClick={() => setFilterState(prev => ({ ...prev, isExpanded: !prev.isExpanded }))}
            >
            {filterState.isExpanded ? <ChevronUp /> : <ChevronDown />}
           </Button>
         </div>

        </div>
      </CardHeader>
      {filterState.isExpanded && (
        <CardContent className="pt-0">
          {filterType === 'categorical' && (
            <div className="mb-3">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder={loading ? 'Loading...' : 'Search values...'}
                  value={filterState.searchTerm}
                  onChange={(e) => { setPage(1); setFilterState(prev => ({ ...prev, searchTerm: e.target.value }))}}
                  className="pl-8"
                />
              </div>
            </div>
          )}

          {filterType === 'categorical' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAll}
                  className="text-xs"
                  disabled={loading}
                >
                  Select All
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClearAll}
                  className="text-xs"
                >
                  Clear All
                </Button>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1">
                {filteredValues.map((value) => (
                  <div key={String(value)} className="flex items-center space-x-2">
                    <Checkbox
                      checked={filterState.selectedValues.includes(String(value))}
                      onCheckedChange={() => handleValueToggle(String(value))}
                    />
                    <Label className="text-sm cursor-pointer">
                      {String(value)}
                    </Label>
                  </div>
                ))}
              </div>

              {serverValues?.total != null && (
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                  <span>
                    Page {page} of {Math.max(1, Math.ceil((total || 0) / pageSize))}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={loading || page <= 1}
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                    >Prev</Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={loading || page >= Math.ceil((total || 0) / pageSize)}
                      onClick={() => setPage(p => p + 1)}
                    >Next</Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {filterType === 'numeric' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Min Value</Label>
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filterState.minValue ?? ''}
                    onChange={(e) => handleNumericRangeChange('min', e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">Max Value</Label>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filterState.maxValue ?? ''}
                    onChange={(e) => handleNumericRangeChange('max', e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
              <div className="text-xs text-gray-500">
                Range: {(serverValues?.type === 'number' ? serverValues.min : fallbackNumericRange.min) ?? '—'} - {(serverValues?.type === 'number' ? serverValues.max : fallbackNumericRange.max) ?? '—'}
              </div>
            </div>
          )}

          {filterType === 'date' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Start Date</Label>
                  <Input
                    type="date"
                    value={filterState.dateRange?.start?.toISOString().split('T')[0] ?? ''}
                    onChange={(e) => handleDateRangeChange('start', e.target.value)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">End Date</Label>
                  <Input
                    type="date"
                    value={filterState.dateRange?.end?.toISOString().split('T')[0] ?? ''}
                    onChange={(e) => handleDateRangeChange('end', e.target.value)}
                    className="text-sm"
                  />
                </div>
              </div>
              <div className="text-xs text-gray-500">
                Range: {((serverValues?.type === 'date' ? serverValues.min : fallbackDateRange.min)?.toString ? (serverValues?.type === 'date' ? new Date(serverValues.min) : fallbackDateRange.min) : null) ?
                  ((serverValues?.type === 'date' ? new Date(serverValues.min) : fallbackDateRange.min) as Date).toLocaleDateString() : '—'}
                {' '}-
                {' '}{((serverValues?.type === 'date' ? serverValues.max : fallbackDateRange.max)?.toString ? (serverValues?.type === 'date' ? new Date(serverValues.max) : fallbackDateRange.max) : null) ?
                  ((serverValues?.type === 'date' ? new Date(serverValues.max) : fallbackDateRange.max) as Date).toLocaleDateString() : '—'}
              </div>
            </div>
          )}

          {filterType === 'boolean' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label className="text-xs">Filter by:</Label>
                <div className="flex gap-2">
                  <Button
                    variant={filterState.booleanValue === true ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterState(prev => ({ ...prev, booleanValue: prev.booleanValue === true ? null : true }))}
                    className="text-xs"
                  >
                    Yes
                  </Button>
                  <Button
                    variant={filterState.booleanValue === false ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterState(prev => ({ ...prev, booleanValue: prev.booleanValue === false ? null : false }))}
                    className="text-xs"
                  >
                    No
                  </Button>
                  <Button
                    variant={filterState.booleanValue === null ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilterState(prev => ({ ...prev, booleanValue: null }))}
                    className="text-xs"
                  >
                    All
                  </Button>
                </div>
              </div>
            </div>
          )}

          {filterType === 'text' && (
            <div className="space-y-3">
              <div>
                <Label className="text-xs">Search Text</Label>
                <Input
                  type="text"
                  placeholder="Enter search term..."
                  value={filterState.textSearch ?? ''}
                  onChange={(e) => setFilterState(prev => ({ ...prev, textSearch: e.target.value }))}
                  className="text-sm"
                />
              </div>
              <div className="text-xs text-gray-500">
                {filterState.textSearch ? 'Text filter applied' : 'No text filter applied'}
              </div>
            </div>
          )}

          <div className="mt-3 pt-2 border-t text-xs text-gray-500">
            {filterType === 'categorical' && (
              <span>
                {filterState.selectedValues.length === 0 
                  ? `${uniqueValues.length} values available${serverValues?.total != null ? ` of ${serverValues.total}` : ''}`
                  : `${filterState.selectedValues.length} selected`}
              </span>
            )}
            {filterType === 'numeric' && (
              <span>
                {filterState.minValue !== undefined || filterState.maxValue !== undefined
                  ? 'Range filter applied'
                  : 'No range filter applied'}
              </span>
            )}
            {filterType === 'date' && (
              <span>
                {filterState.dateRange?.start || filterState.dateRange?.end
                  ? 'Date range filter applied'
                  : 'No date range filter applied'}
              </span>
            )}
            {filterType === 'boolean' && (
              <span>
                {filterState.booleanValue !== null && filterState.booleanValue !== undefined
                  ? `Filtering by: ${filterState.booleanValue ? 'Yes' : 'No'}`
                  : 'No boolean filter applied'}
              </span>
            )}
            {filterType === 'text' && (
              <span>
                {filterState.textSearch && filterState.textSearch.trim()
                  ? `Text filter: "${filterState.textSearch}"`
                  : 'No text filter applied'}
              </span>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
});

export default Slicer; 