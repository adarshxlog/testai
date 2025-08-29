import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Palette, 
  MousePointer, 
  Type,
  Eye,
  EyeOff,
  BarChart3,
  TrendingUp,
  PieChart,
  Table,
  Layout,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Paintbrush,
  Grid3X3,
  Zap,
  Target,
  MoreHorizontal
} from 'lucide-react';

interface ChartCustomizationPanelProps {
  selectedElement: any;
  onCustomizationChange: (customizations: any) => void;
  isVisible?: boolean;
  onToggleVisibility?: () => void;
}

interface CustomizationState {
  // Format & General
  title: { text: string; fontSize: number; color: string; visible: boolean };
  backgroundColor: string;
  border: { radius: number; color: string; width: number; visible: boolean };
  shadow: { enabled: boolean; color: string; blur: number; offset: number };
  transparency: number;
  
  // Axis & Layout
  axisTitles: {
    xAxis: { text: string; fontSize: number; color: string; visible: boolean };
    yAxis: { text: string; fontSize: number; color: string; visible: boolean };
  };
  gridlines: { visible: boolean; color: string; style: 'solid' | 'dotted' | 'dashed'; opacity: number };
  axisVisibility: { xAxis: boolean; yAxis: boolean };
  scale: { logarithmic: boolean; dynamicRange: boolean; minValue?: number; maxValue?: number };
  
  // Colors & Theme
  dataColors: { primary: string; secondary: string; accent: string; custom: Record<string, string> };
  legend: { visible: boolean; position: 'top' | 'bottom' | 'left' | 'right'; fontSize: number; color: string };
  conditionalFormatting: { enabled: boolean; rules: any[] };
  
  // Data Display
  dataLabels: { visible: boolean; fontSize: number; color: string; position: 'top' | 'bottom' | 'inside'; format: string };
  fontSizes: { axis: number; labels: number; title: number };
  labelDensity: number;
  sorting: { field: string; direction: 'asc' | 'desc' };
  valueFormat: { units: 'auto' | 'k' | 'm' | 'b' | 'none'; decimals: number };
  
  // Interactivity
  tooltip: { enabled: boolean; customText: string; backgroundColor: string; transparency: number };
  drillThrough: { enabled: boolean; targetPage?: string };
  slicerSync: boolean;
  responsiveScaling: boolean;
  accessibility: { altText: string; ariaLabel: string };
}

const ChartCustomizationPanel: React.FC<ChartCustomizationPanelProps> = ({
  selectedElement,
  onCustomizationChange,
  isVisible = true,
  onToggleVisibility
}) => {
  const [customizations, setCustomizations] = useState<CustomizationState>({
    // Format & General
    title: { text: '', fontSize: 16, color: '#000000', visible: true },
    backgroundColor: '#ffffff',
    border: { radius: 0, color: '#000000', width: 1, visible: false },
    shadow: { enabled: false, color: '#000000', blur: 4, offset: 2 },
    transparency: 1,
    
    // Axis & Layout
    axisTitles: {
      xAxis: { text: '', fontSize: 12, color: '#000000', visible: true },
      yAxis: { text: '', fontSize: 12, color: '#000000', visible: true }
    },
    gridlines: { visible: true, color: '#e0e0e0', style: 'solid', opacity: 0.5 },
    axisVisibility: { xAxis: true, yAxis: true },
    scale: { logarithmic: false, dynamicRange: true },
    
    // Colors & Theme
    dataColors: { 
      primary: '#9694FF', 
      secondary: '#FCC737', 
      accent: '#A8CD89',
      custom: {}
    },
    legend: { visible: true, position: 'top', fontSize: 12, color: '#000000' },
    conditionalFormatting: { enabled: false, rules: [] },
    
    // Data Display
    dataLabels: { visible: false, fontSize: 12, color: '#000000', position: 'top', format: 'auto' },
    fontSizes: { axis: 12, labels: 12, title: 16 },
    labelDensity: 100,
    sorting: { field: 'none', direction: 'asc' },
    valueFormat: { units: 'auto', decimals: 0 },
    
    // Interactivity
    tooltip: { enabled: true, customText: '', backgroundColor: '#000000', transparency: 0.8 },
    drillThrough: { enabled: false },
    slicerSync: true,
    responsiveScaling: true,
    accessibility: { altText: '', ariaLabel: '' }
  });

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['format']));
  const [showColorPicker, setShowColorPicker] = useState<string | null>(null);
  
  // Local state for inputs that should not trigger immediate updates
  const [localTitle, setLocalTitle] = useState('');
  const [localXAxisTitle, setLocalXAxisTitle] = useState('');
  const [localYAxisTitle, setLocalYAxisTitle] = useState('');

  // Update customizations when selected element changes
  useEffect(() => {
    if (selectedElement?.customizations) {
      setCustomizations(prev => ({ ...prev, ...selectedElement.customizations }));
      setLocalTitle(selectedElement.customizations.title?.text || selectedElement.title || '');
      setLocalXAxisTitle(selectedElement.customizations.axisTitles?.xAxis?.text || '');
      setLocalYAxisTitle(selectedElement.customizations.axisTitles?.yAxis?.text || '');
    } else if (selectedElement?.title) {
      // If element has a title but no customizations, sync the title
      setCustomizations(prev => ({
        ...prev,
        title: { ...prev.title, text: selectedElement.title || '' }
      }));
      setLocalTitle(selectedElement.title || '');
      setLocalXAxisTitle('');
      setLocalYAxisTitle('');
    }
  }, [selectedElement]);

  // Debounced callback to notify parent of changes
  const debouncedNotifyParent = useCallback(
    (newCustomizations: CustomizationState) => {
      setTimeout(() => {
        onCustomizationChange(newCustomizations);
      }, 100);
    },
    [onCustomizationChange]
  );

  const updateCustomization = (path: string, value: any) => {
    setCustomizations(prev => {
      const newState = { ...prev };
      const keys = path.split('.');
      let current: any = newState;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      
      // Notify parent after state update
      debouncedNotifyParent(newState);
      
      return newState;
    });
  };

  // Immediate update for non-input fields (switches, selects, etc.)
  const updateCustomizationImmediate = (path: string, value: any) => {
    setCustomizations(prev => {
      const newState = { ...prev };
      const keys = path.split('.');
      let current: any = newState;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      
      // Notify parent immediately
      onCustomizationChange(newState);
      
      return newState;
    });
  };

  // Handle title input with local state to prevent focus loss
  const handleTitleChange = (value: string) => {
    setLocalTitle(value);
  };

  const handleTitleBlur = () => {
    updateCustomizationImmediate('title.text', localTitle);
  };

  // Handle axis titles with local state
  const handleXAxisTitleChange = (value: string) => {
    setLocalXAxisTitle(value);
  };

  const handleXAxisTitleBlur = () => {
    updateCustomizationImmediate('axisTitles.xAxis.text', localXAxisTitle);
  };

  const handleYAxisTitleChange = (value: string) => {
    setLocalYAxisTitle(value);
  };

  const handleYAxisTitleBlur = () => {
    updateCustomizationImmediate('axisTitles.yAxis.text', localYAxisTitle);
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(section)) {
        newSet.delete(section);
      } else {
        newSet.add(section);
      }
      return newSet;
    });
  };

  const resetCustomizations = () => {
    const defaultCustomizations: CustomizationState = {
      title: { text: '', fontSize: 16, color: '#000000', visible: true },
      backgroundColor: '#ffffff',
      border: { radius: 0, color: '#000000', width: 1, visible: false },
      shadow: { enabled: false, color: '#000000', blur: 4, offset: 2 },
      transparency: 1,
      axisTitles: {
        xAxis: { text: '', fontSize: 12, color: '#000000', visible: true },
        yAxis: { text: '', fontSize: 12, color: '#000000', visible: true }
      },
      gridlines: { visible: true, color: '#e0e0e0', style: 'solid' as const, opacity: 0.5 },
      axisVisibility: { xAxis: true, yAxis: true },
      scale: { logarithmic: false, dynamicRange: true },
      dataColors: { 
        primary: '#9694FF', 
        secondary: '#FCC737', 
        accent: '#A8CD89',
        custom: {}
      },
      legend: { visible: true, position: 'top' as const, fontSize: 12, color: '#000000' },
      conditionalFormatting: { enabled: false, rules: [] },
      dataLabels: { visible: false, fontSize: 12, color: '#000000', position: 'top' as const, format: 'auto' },
      fontSizes: { axis: 12, labels: 12, title: 16 },
      labelDensity: 100,
      sorting: { field: 'none', direction: 'asc' as const },
      valueFormat: { units: 'auto' as const, decimals: 0 },
      tooltip: { enabled: true, customText: '', backgroundColor: '#000000', transparency: 0.8 },
      drillThrough: { enabled: false },
      slicerSync: true,
      responsiveScaling: true,
      accessibility: { altText: '', ariaLabel: '' }
    };
    
    setCustomizations(defaultCustomizations);
    setLocalTitle('');
    setLocalXAxisTitle('');
    setLocalYAxisTitle('');
    onCustomizationChange(defaultCustomizations);
  };

  const AccordionSection = ({ 
    title, 
    icon: Icon, 
    section, 
    children 
  }: { 
    title: string; 
    icon: any; 
    section: string; 
    children: React.ReactNode; 
  }) => {
    const isExpanded = expandedSections.has(section);
    
    return (
      <div className="border-b border-gray-200 last:border-b-0">
        <button
          onClick={() => toggleSection(section)}
          className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">{title}</span>
          </div>
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 text-gray-500" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-500" />
          )}
        </button>
        {isExpanded && (
          <div className="px-3 pb-3 space-y-3">
            {children}
          </div>
        )}
      </div>
    );
  };

  // Excel-like primary colors
  const primaryColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', 
    '#FF00FF', '#00FFFF', '#800000', '#008000', '#000080', '#808000',
    '#800080', '#008080', '#C0C0C0', '#808080', '#9999FF', '#993366',
    '#FFFFCC', '#CCFFFF', '#660066', '#FF8080', '#0066CC', '#CCCCFF'
  ];

  const ExcelColorPicker = ({ 
    label, 
    value, 
    onChange, 
    className = "" 
  }: { 
    label: string; 
    value: string; 
    onChange: (value: string) => void; 
    className?: string;
  }) => {
    const colorId = `color-${label.toLowerCase().replace(/\s+/g, '-')}`;
    const isOpen = showColorPicker === colorId;
    
    return (
      <div className={`space-y-2 ${className}`}>
        <Label className="text-xs font-medium text-gray-700">{label}</Label>
        <div className="flex items-center gap-2">
          {/* Primary color display */}
          <div 
            className="w-8 h-8 border border-gray-300 rounded cursor-pointer relative"
            style={{ backgroundColor: value }}
            onClick={() => setShowColorPicker(isOpen ? null : colorId)}
          />
          
          {/* Hex input */}
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="flex-1 text-xs"
            placeholder="#000000"
          />
          
          {/* More colors button */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowColorPicker(isOpen ? null : colorId)}
            className="px-2 py-1 text-xs"
          >
            <MoreHorizontal className="w-3 h-3" />
          </Button>
        </div>
        
        {/* Color picker dropdown */}
        {isOpen && (
          <div className="absolute z-50 bg-white border border-gray-300 rounded-lg shadow-lg p-3 mt-1">
            <div className="grid grid-cols-8 gap-1 mb-2">
              {primaryColors.map((color) => (
                <button
                  key={color}
                  className="w-6 h-6 border border-gray-300 rounded cursor-pointer hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                  onClick={() => {
                    onChange(color);
                    setShowColorPicker(null);
                  }}
                  title={color}
                />
              ))}
            </div>
            <div className="border-t pt-2">
              <Input
                type="color"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full h-8 p-1 border border-gray-300 rounded cursor-pointer"
              />
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!isVisible) return null;

  return (
    <Card className="h-full border-l border-gray-200 rounded-none">
      <CardHeader className="pb-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-600" />
            <CardTitle className="text-lg font-semibold text-gray-800">Format</CardTitle>
            {selectedElement && (
              <Badge variant="outline" className="text-xs">
                {selectedElement.type}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={resetCustomizations}
              className="text-xs p-1"
              title="Reset all customizations"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
            {onToggleVisibility && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleVisibility}
                className="p-1"
              >
                <EyeOff className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {!selectedElement ? (
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Select a chart to customize</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {/* Format & General */}
            <AccordionSection title="General" icon={Layout} section="format">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-700">Chart Title</Label>
                  <Input
                    placeholder="Enter chart title..."
                    value={localTitle}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    onBlur={handleTitleBlur}
                    className="text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-700">Title Font Size</Label>
                    <Input
                      type="number"
                      value={customizations.title.fontSize}
                      onChange={(e) => updateCustomizationImmediate('title.fontSize', Number(e.target.value))}
                      min="8"
                      max="32"
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-700">Title Color</Label>
                    <Input
                      type="color"
                      value={customizations.title.color}
                      onChange={(e) => updateCustomizationImmediate('title.color', e.target.value)}
                      className="w-full h-8 p-1 border border-gray-300 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-gray-700">Show Title</Label>
                  <Switch
                    checked={customizations.title.visible}
                    onCheckedChange={(checked) => updateCustomizationImmediate('title.visible', checked)}
                  />
                </div>

                <ExcelColorPicker
                  label="Background Color"
                  value={customizations.backgroundColor}
                  onChange={(value) => updateCustomizationImmediate('backgroundColor', value)}
                />

                <div className="space-y-2">
                  <Label className="text-xs font-medium text-gray-700">Transparency</Label>
                  <Slider
                    value={[customizations.transparency * 100]}
                    onValueChange={([value]) => updateCustomizationImmediate('transparency', value / 100)}
                    max={100}
                    min={0}
                    step={1}
                    className="w-full"
                  />
                  <span className="text-xs text-gray-500">{Math.round(customizations.transparency * 100)}%</span>
                </div>
              </div>
            </AccordionSection>

            {/* Colors & Theme */}
            <AccordionSection title="Colors" icon={Palette} section="colors">
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-gray-700">Data Colors</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <ExcelColorPicker
                      label="Primary"
                      value={customizations.dataColors.primary}
                      onChange={(value) => updateCustomizationImmediate('dataColors.primary', value)}
                      className="text-center"
                    />
                    <ExcelColorPicker
                      label="Secondary"
                      value={customizations.dataColors.secondary}
                      onChange={(value) => updateCustomizationImmediate('dataColors.secondary', value)}
                      className="text-center"
                    />
                    <ExcelColorPicker
                      label="Accent"
                      value={customizations.dataColors.accent}
                      onChange={(value) => updateCustomizationImmediate('dataColors.accent', value)}
                      className="text-center"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Show Legend</Label>
                    <Switch
                      checked={customizations.legend.visible}
                      onCheckedChange={(checked) => updateCustomizationImmediate('legend.visible', checked)}
                    />
                  </div>

                  {customizations.legend.visible && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-gray-700">Legend Position</Label>
                      <Select 
                        value={customizations.legend.position} 
                        onValueChange={(value: any) => updateCustomizationImmediate('legend.position', value)}
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="top">Top</SelectItem>
                          <SelectItem value="bottom">Bottom</SelectItem>
                          <SelectItem value="left">Left</SelectItem>
                          <SelectItem value="right">Right</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium text-gray-700">Conditional Formatting</Label>
                  <Switch
                    checked={customizations.conditionalFormatting.enabled}
                    onCheckedChange={(checked) => updateCustomizationImmediate('conditionalFormatting.enabled', checked)}
                  />
                </div>
              </div>
            </AccordionSection>

            {/* Axis & Layout */}
            <AccordionSection title="Axis" icon={BarChart3} section="axis">
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-xs font-medium text-gray-700">Axis Titles</Label>
                  
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-600">X-Axis Title</Label>
                    <Input
                      placeholder="X-Axis Title"
                      value={localXAxisTitle}
                      onChange={(e) => handleXAxisTitleChange(e.target.value)}
                      onBlur={handleXAxisTitleBlur}
                      className="text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs text-gray-600">Y-Axis Title</Label>
                    <Input
                      placeholder="Y-Axis Title"
                      value={localYAxisTitle}
                      onChange={(e) => handleYAxisTitleChange(e.target.value)}
                      onBlur={handleYAxisTitleBlur}
                      className="text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Show Gridlines</Label>
                    <Switch
                      checked={customizations.gridlines.visible}
                      onCheckedChange={(checked) => updateCustomizationImmediate('gridlines.visible', checked)}
                    />
                  </div>

                  {customizations.gridlines.visible && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-gray-700">Gridline Style</Label>
                      <Select 
                        value={customizations.gridlines.style} 
                        onValueChange={(value: any) => updateCustomizationImmediate('gridlines.style', value)}
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solid">Solid</SelectItem>
                          <SelectItem value="dotted">Dotted</SelectItem>
                          <SelectItem value="dashed">Dashed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Logarithmic Scale</Label>
                    <Switch
                      checked={customizations.scale.logarithmic}
                      onCheckedChange={(checked) => updateCustomizationImmediate('scale.logarithmic', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Dynamic Axis Range</Label>
                    <Switch
                      checked={customizations.scale.dynamicRange}
                      onCheckedChange={(checked) => updateCustomizationImmediate('scale.dynamicRange', checked)}
                    />
                  </div>
                </div>
              </div>
            </AccordionSection>

            {/* Data Display */}
            <AccordionSection title="Data" icon={Type} section="data">
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Show Data Labels</Label>
                    <Switch
                      checked={customizations.dataLabels.visible}
                      onCheckedChange={(checked) => updateCustomizationImmediate('dataLabels.visible', checked)}
                    />
                  </div>

                  {customizations.dataLabels.visible && (
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-gray-700">Label Position</Label>
                      <Select 
                        value={customizations.dataLabels.position} 
                        onValueChange={(value: any) => updateCustomizationImmediate('dataLabels.position', value)}
                      >
                        <SelectTrigger className="text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="top">Top</SelectItem>
                          <SelectItem value="bottom">Bottom</SelectItem>
                          <SelectItem value="inside">Inside</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label className="text-xs font-medium text-gray-700">Font Sizes</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-600">Axis</Label>
                      <Input
                        type="number"
                        value={customizations.fontSizes.axis}
                        onChange={(e) => updateCustomizationImmediate('fontSizes.axis', Number(e.target.value))}
                        min="8"
                        max="24"
                        className="text-sm"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-gray-600">Labels</Label>
                      <Input
                        type="number"
                        value={customizations.fontSizes.labels}
                        onChange={(e) => updateCustomizationImmediate('fontSizes.labels', Number(e.target.value))}
                        min="8"
                        max="24"
                        className="text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-xs font-medium text-gray-700">Value Format</Label>
                  <Select 
                    value={customizations.valueFormat.units} 
                    onValueChange={(value: any) => updateCustomizationImmediate('valueFormat.units', value)}
                  >
                    <SelectTrigger className="text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto (K, M, B)</SelectItem>
                      <SelectItem value="k">Thousands (K)</SelectItem>
                      <SelectItem value="m">Millions (M)</SelectItem>
                      <SelectItem value="b">Billions (B)</SelectItem>
                      <SelectItem value="none">No formatting</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </AccordionSection>

            {/* Interactivity */}
            <AccordionSection title="Interactive" icon={MousePointer} section="interactive">
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Enable Tooltips</Label>
                    <Switch
                      checked={customizations.tooltip.enabled}
                      onCheckedChange={(checked) => updateCustomizationImmediate('tooltip.enabled', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Drill-through</Label>
                    <Switch
                      checked={customizations.drillThrough.enabled}
                      onCheckedChange={(checked) => updateCustomizationImmediate('drillThrough.enabled', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Slicer Sync</Label>
                    <Switch
                      checked={customizations.slicerSync}
                      onCheckedChange={(checked) => updateCustomizationImmediate('slicerSync', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-medium text-gray-700">Responsive Scaling</Label>
                    <Switch
                      checked={customizations.responsiveScaling}
                      onCheckedChange={(checked) => updateCustomizationImmediate('responsiveScaling', checked)}
                    />
                  </div>
                </div>

                {customizations.tooltip.enabled && (
                  <div className="space-y-2">
                    <Label className="text-xs font-medium text-gray-700">Tooltip Background</Label>
                    <Input
                      type="color"
                      value={customizations.tooltip.backgroundColor}
                      onChange={(e) => updateCustomizationImmediate('tooltip.backgroundColor', e.target.value)}
                      className="w-full h-8 p-1 border border-gray-300 rounded cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </AccordionSection>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ChartCustomizationPanel; 