import React, { useState, useEffect, useMemo } from 'react';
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
  isVisible?: boolean;
  onToggleVisibility?: () => void;
  style?: React.CSSProperties;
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
  isVisible = true,
  onToggleVisibility,
  style
}) => {
  const [filterState, setFilterState] = useState<FilterState>({
    selectedValues: [],
    searchTerm: '',
    isExpanded: true
  });

  // Extract unique values from the data for this field
  const uniqueValues = useMemo(() => {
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
  }, [data, field, filterType]);

  // Filter values based on search term
  const filteredValues = useMemo(() => {
    if (!filterState.searchTerm) return uniqueValues;
    
    return uniqueValues.filter(value => 
      String(value).toLowerCase().includes(filterState.searchTerm.toLowerCase())
    );
  }, [uniqueValues, filterState.searchTerm]);

  // Apply filters and notify parent
  useEffect(() => {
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
          
          if (start && end) {
            return itemDate >= start && itemDate <= end;
          } else if (start) {
            return itemDate >= start;
          } else if (end) {
            return itemDate <= end;
          }
          return true;
        });
      }
    } else if (filterType === 'boolean') {
      if (filterState.booleanValue !== null && filterState.booleanValue !== undefined) {
        filteredData = data.filter(item => 
          Boolean(item[field]) === filterState.booleanValue
        );
      }
    } else if (filterType === 'text') {
      if (filterState.textSearch && filterState.textSearch.trim()) {
        filteredData = data.filter(item => 
          String(item[field]).toLowerCase().includes(filterState.textSearch.toLowerCase())
        );
      }
    }

    onFilterChange(filteredData, {
      field,
      filterType,
      selectedValues: filterState.selectedValues,
      minValue: filterState.minValue,
      maxValue: filterState.maxValue,
      dateRange: filterState.dateRange
    });
  }, [filterState, data, field, filterType, onFilterChange]);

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
              size="sm"
              onClick={() => setFilterState(prev => ({ ...prev, isExpanded: !prev.isExpanded }))}
            >
              {filterState.isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
            {onToggleVisibility && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleVisibility}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      {filterState.isExpanded && (
        <CardContent className="pt-0">
          {/* Search for categorical filters */}
          {filterType === 'categorical' && (
            <div className="mb-3">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search values..."
                  value={filterState.searchTerm}
                  onChange={(e) => setFilterState(prev => ({ ...prev, searchTerm: e.target.value }))}
                  className="pl-8"
                />
              </div>
            </div>
          )}

          {/* Filter controls based on type */}
          {filterType === 'categorical' && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAll}
                  className="text-xs"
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
                  <div key={value} className="flex items-center space-x-2">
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
                Range: {Math.min(...uniqueValues)} - {Math.max(...uniqueValues)}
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
                Range: {new Date(Math.min(...uniqueValues.map(v => new Date(v).getTime()))).toLocaleDateString()} - {new Date(Math.max(...uniqueValues.map(v => new Date(v).getTime()))).toLocaleDateString()}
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

          {/* Summary */}
          <div className="mt-3 pt-2 border-t text-xs text-gray-500">
            {filterType === 'categorical' && (
              <span>
                {filterState.selectedValues.length === 0 
                  ? `${uniqueValues.length} values available`
                  : `${filterState.selectedValues.length} of ${uniqueValues.length} values selected`
                }
              </span>
            )}
            {filterType === 'numeric' && (
              <span>
                {filterState.minValue !== undefined || filterState.maxValue !== undefined
                  ? 'Range filter applied'
                  : 'No range filter applied'
                }
              </span>
            )}
            {filterType === 'date' && (
              <span>
                {filterState.dateRange?.start || filterState.dateRange?.end
                  ? 'Date range filter applied'
                  : 'No date range filter applied'
                }
              </span>
            )}
            {filterType === 'boolean' && (
              <span>
                {filterState.booleanValue !== null && filterState.booleanValue !== undefined
                  ? `Filtering by: ${filterState.booleanValue ? 'Yes' : 'No'}`
                  : 'No boolean filter applied'
                }
              </span>
            )}
            {filterType === 'text' && (
              <span>
                {filterState.textSearch && filterState.textSearch.trim()
                  ? `Text filter: "${filterState.textSearch}"`
                  : 'No text filter applied'
                }
              </span>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
});

export default Slicer; 