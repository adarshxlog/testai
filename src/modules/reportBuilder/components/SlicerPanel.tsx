import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  Filter,
  Plus,
  Settings,
  Eye,
  EyeOff,
  Trash2,
  RefreshCw,
  X
} from 'lucide-react';
import Slicer from './Slicer';
import { useDatasetFields } from '@/hooks/useDatasetFields';

interface SlicerPanelProps {
  data: any[];
  tableName?: string;
  onFiltersChange: (filteredData: any[], allFilters: any[]) => void;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  instanceId?: string | number;
  chartType?: string;
}

interface SlicerConfig {
  id: string;
  title: string;
  field: string;
  filterType: 'categorical' | 'numeric' | 'date' | 'boolean' | 'text';
  isVisible: boolean;
}

const SlicerPanel: React.FC<SlicerPanelProps> = React.memo(({
  data,
  tableName,
  onFiltersChange,
  isVisible = true,
  onToggleVisibility,
  instanceId,
  chartType
}) => {
  const [slicers, setSlicers] = useState<SlicerConfig[]>([]);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [showAddSlicer, setShowAddSlicer] = useState(false);
  const [newSlicerField, setNewSlicerField] = useState('');
  const [newSlicerType, setNewSlicerType] = useState<'categorical' | 'numeric' | 'date' | 'boolean' | 'text'>('categorical');
  const { fields: fieldsFromApi, loading: loadingFields } = useDatasetFields(tableName);

  // Prevent initial restoration from triggering filter updates
  const isInitializedRef = useRef(false);
  const isRestoringRef = useRef(false);

  // Reset form when opening add slicer
  const openAddSlicer = () => {
    setNewSlicerField('');
    setNewSlicerType('categorical');
    setShowAddSlicer(true);
  };

  // Load fields dynamically from backend by tableName, fallback to local inference
  const availableFields = useMemo(() => {
    if (fieldsFromApi.length > 0) {
      return fieldsFromApi.map(f => ({ field: f.field, type: f.type, uniqueCount: undefined, sampleValues: [] }));
    }
    if (!data || data.length === 0) return [];
    const fields = Object.keys(data[0] || {});
    const processed = fields.map(field => ({ field, type: 'categorical', uniqueCount: undefined, sampleValues: [] }));
    return processed;
  }, [fieldsFromApi, data]);

  useEffect(() => {
    // Restore slicers state per chart/table and per element
    const key = `slicerState:${String(chartType || 'any')}:${String(instanceId || tableName || 'local')}`;
    try {
      isRestoringRef.current = true;
      const saved = localStorage.getItem(key);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed?.slicers)) setSlicers(parsed.slicers);
        // Don't restore activeFilters - let the slicers recalculate on mount
        // This prevents stale filter state from being applied
      }
    } catch { }
    // Mark as initialized after a short delay to allow slicers to mount
    setTimeout(() => {
      isRestoringRef.current = false;
      isInitializedRef.current = true;
    }, 100);
  }, [tableName, chartType, instanceId]);

  useEffect(() => {
    // Persist state - but only after initialization
    if (!isInitializedRef.current) return;
    const key = `slicerState:${String(chartType || 'any')}:${String(instanceId || tableName || 'local')}`;
    const payload = { slicers, activeFilters };
    try { localStorage.setItem(key, JSON.stringify(payload)); } catch { }
  }, [slicers, activeFilters, tableName, chartType, instanceId]);

  // fields fetched via hook

  // No automatic re-filter here; child slicers send filtered dataset directly.

  const addSlicer = () => {
    if (slicers.length >= 3) return;
    if (!newSlicerField) return;

    const fieldInfo = availableFields.find(f => f.field === newSlicerField);
    if (!fieldInfo) return;

    const inferredType = (fieldInfo.type === 'number' ? 'numeric'
      : fieldInfo.type === 'date' ? 'date'
        : fieldInfo.type === 'boolean' ? 'boolean'
          : 'categorical') as any; // treat string/text as categorical
    const newSlicer: SlicerConfig = {
      id: `slicer-${Date.now()}`,
      title: newSlicerField.charAt(0).toUpperCase() + newSlicerField.slice(1),
      field: newSlicerField,
      filterType: inferredType,
      isVisible: true
    };

    setSlicers(prev => [...prev, newSlicer]);
    setNewSlicerField('');
    setNewSlicerType('categorical');
    setShowAddSlicer(false);
  };

  const removeSlicer = useCallback((slicerId: string) => {
    setSlicers(prev => prev.filter(s => s.id !== slicerId));
    setActiveFilters(prev => {
      const next = prev.filter(f => f.slicerId !== slicerId);
      // Notify parent about filter removal - if no filters remain, pass original data
      // Use setTimeout to ensure state update is committed first
      setTimeout(() => {
        if (next.length === 0) {
          // No more active filters - reset to original data
          onFiltersChange(data, []);

          // Workaround: simulate clicks to force re-render
          setTimeout(() => {
            console.log("[SlicerPanel] Simulating clicks to fix chart render...");

            // 1. Click canvas background
            const canvas = document.querySelector('.canvas');
            if (canvas) {
              const rect = canvas.getBoundingClientRect();
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              ['mousedown', 'mouseup', 'click'].forEach(eventType => {
                canvas.dispatchEvent(new MouseEvent(eventType, {
                  bubbles: true, cancelable: true, view: window,
                  clientX: cx, clientY: cy
                }));
              });
            }

            // 2. Click a chart element if available
            const element = document.querySelector('.canvas-element');
            if (element) {
              const rect = element.getBoundingClientRect();
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              ['mousedown', 'mouseup', 'click'].forEach(eventType => {
                element.dispatchEvent(new MouseEvent(eventType, {
                  bubbles: true, cancelable: true, view: window,
                  clientX: cx, clientY: cy
                }));
              });
            }
          }, 150);
        } else {
          // Reapply remaining filters - trigger recalculation by passing current filtered state
          // The remaining slicers will handle the filtering
          onFiltersChange(data, next);
        }
      }, 0);
      return next;
    });
  }, [data, onFiltersChange]);

  const toggleSlicerVisibility = (slicerId: string) => {
    setSlicers(prev => prev.map(s =>
      s.id === slicerId ? { ...s, isVisible: !s.isVisible } : s
    ));
  };

  // Use useCallback to prevent handleSlicerFilterChange from being recreated on every render
  const handleSlicerFilterChange = useCallback((slicerId: string, filteredDataset: any[], appliedFilter: any) => {
    setActiveFilters(prev => {
      // Remove previous entry for this slicer
      const next = prev.filter(f => f.slicerId !== slicerId);

      const hasActiveCriteria =
        (appliedFilter?.filterType === 'categorical' && appliedFilter.selectedValues?.length > 0) ||
        (appliedFilter?.filterType === 'numeric' &&
          (appliedFilter.minValue != null || appliedFilter.maxValue != null)) ||
        (appliedFilter?.filterType === 'date' &&
          (appliedFilter.dateRange?.start || appliedFilter.dateRange?.end)) ||
        (appliedFilter?.filterType === 'text' && appliedFilter.textSearch?.trim()) ||
        (appliedFilter?.filterType === 'boolean' &&
          appliedFilter.booleanValue !== null && appliedFilter.booleanValue !== undefined);

      // Only push if something is truly active
      if (hasActiveCriteria) {
        next.push({ slicerId, ...appliedFilter });
      }

      // Call onFiltersChange outside of setState to avoid batching issues
      setTimeout(() => {
        onFiltersChange(filteredDataset, next);
      }, 0);

      return next;
    });
  }, [onFiltersChange]);


  const clearAllFilters = useCallback(() => {
    setActiveFilters([]);
    // Notify parent to reset to original data with empty filters
    setTimeout(() => {
      onFiltersChange(data, []);
    }, 0);
  }, [data, onFiltersChange]);

  // Memoize active filter count to prevent unnecessary re-renders
  const activeFilterCount = useMemo(() => activeFilters.length, [activeFilters]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-0 right-0 w-96 h-full bg-white border-l border-gray-200 shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h2 className="text-lg font-semibold text-gray-800">Slicers</h2>
          {activeFilterCount > 0 && (
            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
              {activeFilterCount} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearAllFilters}
              className="text-gray-500 hover:text-red-600"
              title="Clear all filters"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleVisibility}
            className="p-1 hover:bg-gray-200 rounded transition-colors"
          >
            <X className="w-5 h-5 text-gray-600" />
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Add Slicer Section */}
        {showAddSlicer ? (
          <Card className="border-dashed">
            <CardContent className="pt-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Field</Label>
                  <Select
                    value={newSlicerField}
                    onValueChange={(value) => {
                      setNewSlicerField(value);
                      // Auto-detect filter type based on field
                      const fieldInfo = availableFields.find(f => f.field === value);
                      if (fieldInfo) {
                        setNewSlicerType(fieldInfo.type as any);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={loadingFields ? 'Loading...' : 'Select a field'} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableFields.length === 0 && (
                        <div className="px-3 py-2 text-xs text-gray-500">{loadingFields ? 'Loading fields…' : 'No fields available'}</div>
                      )}
                      {availableFields.map(field => (
                        <SelectItem key={field.field} value={field.field}>
                          <div className="flex items-center justify-between w-full">
                            <span>{field.field}</span>
                            <Badge variant="outline" className="text-xs">
                              {field.type}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {newSlicerField && (
                    <p className="text-xs text-gray-500 mt-1">
                      {availableFields.find(f => f.field === newSlicerField)?.uniqueCount} unique values
                    </p>
                  )}
                </div>

                {/* Filter Type selection removed; determined by field type */}

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={addSlicer}
                    disabled={!newSlicerField}
                  >
                    Add Slicer
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAddSlicer(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={openAddSlicer}
            className="w-full"
            disabled={slicers.length >= 3}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Slicer
          </Button>
        )}

        {/* Slicers List */}
        <div className="space-y-2">
          {slicers.map(slicer => (
            <div key={slicer.id} className="relative">
              <Slicer
                id={slicer.id}
                title={slicer.title}
                field={slicer.field}
                data={data}
                filterType={slicer.filterType}
                onFilterChange={(filteredData, appliedFilter) =>
                  handleSlicerFilterChange(slicer.id, filteredData, appliedFilter)
                }
                onRequestDelete={(id) => {
                  console.log('[PANEL] removing slicer', id);
                  removeSlicer(id);
                }}
                isVisible={slicer.isVisible}
                tableName={tableName}
                allFilters={activeFilters}
              />

              {/* Slicer Controls */}
              <div className="absolute top-2 right-2 flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => toggleSlicerVisibility(slicer.id)}
                  title={slicer.isVisible ? 'Hide' : 'Show'}
                >
                  {slicer.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* No Slicers Message */}
        {slicers.length === 0 && !showAddSlicer && (
          <div className="text-center py-8 text-gray-500">
            <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No filters added yet</p>
            <p className="text-xs">First add data to a chart, then click "Add Filter" to create slicers</p>
            {availableFields.length === 0 && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-xs text-blue-700">
                  💡 <strong>Tip:</strong> Add data to any chart first to enable filtering options
                </p>
              </div>
            )}
          </div>
        )}

        {/* Active Filters Summary */}
        {activeFilterCount > 0 && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-2">Active Filters</h4>
            <div className="space-y-1">
              {activeFilters.map((filter, index) => (
                <div key={index} className="text-xs text-gray-600">
                  <span className="font-medium">{filter.field}:</span> {filter.filterType === 'categorical'
                    ? `${filter.selectedValues?.length || 0} values selected`
                    : filter.filterType === 'numeric'
                      ? `${filter.minValue || '∞'} - ${filter.maxValue || '∞'}`
                      : `${filter.dateRange?.start?.toLocaleDateString() || '∞'} - ${filter.dateRange?.end?.toLocaleDateString() || '∞'}`
                  }
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default SlicerPanel; 