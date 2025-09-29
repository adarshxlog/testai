import React, { useState, useEffect, useMemo } from 'react';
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

interface SlicerPanelProps {
  data: any[];
  onFiltersChange: (filteredData: any[], allFilters: any[]) => void;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  selectedElement?: any;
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
  onFiltersChange,
  isVisible = true,
  onToggleVisibility,
  selectedElement
}) => {
  const [slicers, setSlicers] = useState<SlicerConfig[]>([]);
  const [activeFilters, setActiveFilters] = useState<any[]>([]);
  const [showAddSlicer, setShowAddSlicer] = useState(false);
  const [newSlicerField, setNewSlicerField] = useState('');
  const [newSlicerType, setNewSlicerType] = useState<'categorical' | 'numeric' | 'date' | 'boolean' | 'text'>('categorical');
  const elementKey = selectedElement?.id ? `rb:slicers:${selectedElement.id}` : undefined;

  // Reset form when opening add slicer
  const openAddSlicer = () => {
    setNewSlicerField('');
    setNewSlicerType('categorical');
    setShowAddSlicer(true);
  };

  // Analyze data to determine available fields and their types
  const availableFields = useMemo(() => {
    if (!data || data.length === 0) {
      return [];
    }
    
    const fields = Object.keys(data[0] || {});
    
    const processedFields = fields.map(field => {
      const values = data.map(item => item[field]).filter(v => v !== null && v !== undefined);
      const sampleValue = values[0];
      
      let type: 'categorical' | 'numeric' | 'date' | 'boolean' | 'text' = 'categorical';
      
      if (typeof sampleValue === 'boolean') {
        type = 'boolean';
      } else if (typeof sampleValue === 'number' || (!isNaN(Number(sampleValue)) && sampleValue !== '')) {
        type = 'numeric';
      } else if (sampleValue && !isNaN(new Date(sampleValue).getTime())) {
        type = 'date';
      } else if (typeof sampleValue === 'string' && sampleValue.length > 50) {
        type = 'text';
      } else {
        type = 'categorical';
      }
      
      return {
        field,
        type,
        uniqueCount: new Set(values).size,
        sampleValues: Array.from(new Set(values)).slice(0, 3)
      };
    });
    
    // Show all fields, not just those with multiple values
    return processedFields;
  }, [data]);

  // Restore persisted slicers for this element
  useEffect(() => {
    try {
      if (elementKey) {
        const persisted = localStorage.getItem(elementKey);
        if (persisted) {
          const parsed = JSON.parse(persisted);
          if (Array.isArray(parsed?.slicers)) setSlicers(parsed.slicers);
          if (Array.isArray(parsed?.activeFilters)) setActiveFilters(parsed.activeFilters);
        }
      }
    } catch (_) {}
  }, [elementKey]);

  // Persist slicers per element
  useEffect(() => {
    try {
      if (elementKey) {
        localStorage.setItem(elementKey, JSON.stringify({ slicers, activeFilters }));
      }
    } catch (_) {}
  }, [slicers, activeFilters, elementKey]);

  // Apply all active filters to data
  useEffect(() => {
    if (!data || data.length === 0) return;
    
    let filteredData = [...data];
    const allFilters = [];

    // Apply each filter sequentially
    for (const filter of activeFilters) {
      if (filter.filteredData && filter.filteredData.length > 0) {
        filteredData = filter.filteredData;
        allFilters.push(filter);
      }
    }

    onFiltersChange(filteredData, allFilters);
  }, [activeFilters, data, onFiltersChange]);

  const addSlicer = () => {
    if (!newSlicerField) return;

    const fieldInfo = availableFields.find(f => f.field === newSlicerField);
    if (!fieldInfo) return;

    const newSlicer: SlicerConfig = {
      id: `slicer-${Date.now()}`,
      title: newSlicerField.charAt(0).toUpperCase() + newSlicerField.slice(1),
      field: newSlicerField,
      filterType: newSlicerType,
      isVisible: true
    };

    setSlicers(prev => [...prev, newSlicer]);
    setNewSlicerField('');
    setNewSlicerType('categorical');
    setShowAddSlicer(false);
  };

  const removeSlicer = (slicerId: string) => {
    setSlicers(prev => prev.filter(s => s.id !== slicerId));
    setActiveFilters(prev => prev.filter(f => f.slicerId !== slicerId));
  };

  const toggleSlicerVisibility = (slicerId: string) => {
    setSlicers(prev => prev.map(s => 
      s.id === slicerId ? { ...s, isVisible: !s.isVisible } : s
    ));
  };

  const handleSlicerFilterChange = (slicerId: string, filteredData: any[], appliedFilter: any) => {
    setActiveFilters(prev => {
      const filtered = prev.filter(f => f.slicerId !== slicerId);
      if (appliedFilter) {
        return [...filtered, { slicerId, filteredData, ...appliedFilter }];
      }
      return filtered;
    });
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
  };

  const getActiveFilterCount = () => {
    return activeFilters.length;
  };

  if (!isVisible) return null;

  return (
    <div className="fixed top-0 right-0 w-96 h-full bg-white border-l border-gray-200 shadow-lg z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          <h2 className="text-lg font-semibold text-gray-800">Slicers</h2>
          {getActiveFilterCount() > 0 && (
            <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
              {getActiveFilterCount()} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {getActiveFilterCount() > 0 && (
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
                        setNewSlicerType(fieldInfo.type);
                      }
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a field" />
                    </SelectTrigger>
                    <SelectContent>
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

                <div>
                  <Label className="text-sm font-medium">Filter Type</Label>
                  <Select value={newSlicerType} onValueChange={(value: any) => setNewSlicerType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="categorical">Categorical (Dropdown)</SelectItem>
                      <SelectItem value="numeric">Numeric Range</SelectItem>
                      <SelectItem value="date">Date Range</SelectItem>
                      <SelectItem value="boolean">Boolean (Yes/No)</SelectItem>
                      <SelectItem value="text">Text Search</SelectItem>
                      <SelectItem value="multiselect">Multi-Select</SelectItem>
                      <SelectItem value="slider">Slider Range</SelectItem>
                      <SelectItem value="checkbox">Checkbox List</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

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
                isVisible={slicer.isVisible}
                onToggleVisibility={() => toggleSlicerVisibility(slicer.id)}
                // Provide context for API-driven slicers
                tableName={(() => {
                  // Try to infer from selectedElement axisInfo paths like "table"."column"
                  const path = selectedElement?.axisInfo?.xAxis?.[0]?.path || selectedElement?.axisInfo?.yAxis?.[0]?.path;
                  if (typeof path === 'string' && path.includes('.')) {
                    const m = path.match(/^"?([^"\.]+)"?\./);
                    if (m && m[1]) return m[1];
                  }
                  return undefined;
                })()}
                cascadingFilters={activeFilters
                  .filter(f => f.field !== slicer.field)
                  .map(f => {
                    if (f.filterType === 'categorical') {
                      return { field: f.field, type: 'categorical', values: f.selectedValues };
                    }
                    if (f.filterType === 'numeric') {
                      return { field: f.field, type: 'numeric', min: f.minValue, max: f.maxValue };
                    }
                    if (f.filterType === 'date') {
                      return { field: f.field, type: 'date', min: f.dateRange?.start, max: f.dateRange?.end };
                    }
                    if (f.filterType === 'text') {
                      return { field: f.field, type: 'text', values: [f.textSearch] };
                    }
                    return null;
                  })
                  .filter(Boolean)}
              />
              
              {/* Slicer Controls */}
              <div className="absolute top-2 right-2 flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSlicerVisibility(slicer.id)}
                >
                  {slicer.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeSlicer(slicer.id)}
                >
                  <Trash2 className="w-3 h-3" />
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
        {getActiveFilterCount() > 0 && (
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