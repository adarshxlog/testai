import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Palette, 
  Type, 
  Grid, 
  Eye, 
  EyeOff, 
  Settings, 
  BarChart3, 
  TrendingUp,
  PieChart,
  Layers,
  MousePointer,
  Filter,
  SortAsc,
  SortDesc,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Brush,
  ChevronDown,
  Droplets,
  Square
} from 'lucide-react';

interface ChartCustomizationProps {
  chartData: any;
  chartOptions: any;
  onCustomizationChange: (options: any) => void;
  availableColumns?: string[];
  isVisible?: boolean;
  onToggleVisibility?: () => void;
}

interface CustomizationState {
  // Axis & Layout
  axisTitles: {
    x: { text: string; fontSize: number; fontWeight: string; color: string; visible: boolean };
    y: { text: string; fontSize: number; fontWeight: string; color: string; visible: boolean };
  };
  gridlines: {
    x: { visible: boolean; color: string; style: string; opacity: number };
    y: { visible: boolean; color: string; style: string; opacity: number };
  };
  logarithmicScale: boolean;
  smallMultiples: { enabled: boolean; column: string };
  axisVisibility: { x: boolean; y: boolean };
  
  // Color & Theme
  axisColors: { x: string; y: string };
  backgroundColor: string;
  barColor: string;
  chartTitle: {
    text: string;
    visible: boolean;
  };
  titleAlignment: 'left' | 'center' | 'right';
  conditionalFormatting: {
    enabled: boolean;
    rules: Array<{
      condition: string;
      operator: string;
      value: number;
      color: string;
    }>;
  };
  legend: {
    visible: boolean;
    position: 'top' | 'bottom' | 'left' | 'right';
    fontSize: number;
    color: string;
  };
  titleColor: string;
  tooltip: {
    backgroundColor: string;
    transparency: number;
    customText: string;
  };
  transparency: number;
  borderRadius: number;
  borderColor: string;
  
  // Interactivity
  drillThrough: { enabled: boolean; targetPage: string };
  slicerSync: { enabled: boolean; slicers: string[] };
  
  // Value Display
  dataLabels: {
    visible: boolean;
    fontSize: number;
    color: string;
    format: string;
  };
  fontSizes: {
    axis: number;
    labels: number;
    title: number;
  };
  labelDensity: 'low' | 'medium' | 'high';
  sortBy: { field: string; direction: 'asc' | 'desc' };
  valueUnits: 'auto' | 'none' | 'K' | 'M' | 'B';
}

// Excel-like color picker component
const ExcelColorPicker = ({ value, onChange, label }: { value: string; onChange: (color: string) => void; label?: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Predefined colors like Excel
  const predefinedColors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF',
    '#800000', '#008000', '#000080', '#808000', '#800080', '#008080', '#C0C0C0', '#808080',
    '#FF8080', '#80FF80', '#8080FF', '#FFFF80', '#FF80FF', '#80FFFF', '#FFC080', '#80C0FF'
  ];

  return (
    <div className="flex items-center gap-2">
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-12 h-8 p-0 border border-gray-300 hover:border-gray-400"
            style={{ backgroundColor: value }}
          >
            <div className="w-full h-full rounded-sm" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-64 p-3" align="start">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Choose Color</Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-6 w-6 p-0"
              >
                ×
              </Button>
            </div>
            
            {/* Predefined colors */}
            <div className="space-y-2">
              <Label className="text-xs text-gray-600">Theme Colors</Label>
              <div className="grid grid-cols-8 gap-1">
                {predefinedColors.map((color) => (
                  <button
                    key={color}
                    className="w-6 h-6 rounded border border-gray-300 hover:border-gray-400 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      onChange(color);
                      setIsOpen(false);
                    }}
                    title={color}
                  />
                ))}
              </div>
            </div>
            
            <Separator />
            
            {/* Custom color picker */}
            <div className="space-y-2">
              <Label className="text-xs text-gray-600">Custom Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="color"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-12 h-8 p-1 border border-gray-300"
                />
                <Input
                  type="text"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="flex-1 text-xs"
                  placeholder="#000000"
                />
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      {label && <Label className="text-xs text-gray-600">{label}</Label>}
    </div>
  );
};

const ChartCustomizationPanel: React.FC<ChartCustomizationProps> = ({
  chartData,
  chartOptions,
  onCustomizationChange,
  availableColumns = [],
  isVisible = true,
  onToggleVisibility
}) => {
  const [customization, setCustomization] = useState<CustomizationState>({
    // Axis & Layout
    axisTitles: {
      x: { text: '', fontSize: 14, fontWeight: 'normal', color: '#000000', visible: true },
      y: { text: '', fontSize: 14, fontWeight: 'normal', color: '#000000', visible: true }
    },
    gridlines: {
      x: { visible: true, color: '#e5e5e5', style: 'solid', opacity: 1 },
      y: { visible: true, color: '#e5e5e5', style: 'solid', opacity: 1 }
    },
    logarithmicScale: false,
    smallMultiples: { enabled: false, column: '' },
    axisVisibility: { x: true, y: true },
    
    // Color & Theme
    axisColors: { x: '#000000', y: '#000000' },
    backgroundColor: '#ffffff',
    barColor: '#8B5CF6',
    chartTitle: {
      text: 'Chart Title',
      visible: true
    },
    titleAlignment: 'center',
    conditionalFormatting: {
      enabled: false,
      rules: []
    },
    legend: {
      visible: true,
      position: 'top',
      fontSize: 12,
      color: '#000000'
    },
    titleColor: '#000000',
    tooltip: {
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      transparency: 0.8,
      customText: ''
    },
    transparency: 1,
    borderRadius: 0,
    borderColor: '#000000',
    
    // Interactivity
    drillThrough: { enabled: false, targetPage: '' },
    slicerSync: { enabled: false, slicers: [] },
    
    // Value Display
    dataLabels: {
      visible: false,
      fontSize: 12,
      color: '#000000',
      format: 'auto'
    },
    fontSizes: {
      axis: 12,
      labels: 12,
      title: 16
    },
    labelDensity: 'medium',
    sortBy: { field: 'none', direction: 'asc' },
    valueUnits: 'auto'
  });

  // Initialize customization from existing chart options
  useEffect(() => {
    if (chartOptions) {
      const newCustomization = { ...customization };
      

      
      // Extract axis titles
      if (chartOptions.scales?.x?.title) {
        newCustomization.axisTitles.x.text = chartOptions.scales.x.title.text || '';
        newCustomization.axisTitles.x.visible = chartOptions.scales.x.title.display !== false;
        if (chartOptions.scales.x.title.font) {
          newCustomization.axisTitles.x.fontSize = chartOptions.scales.x.title.font.size || 14;
          newCustomization.axisTitles.x.fontWeight = chartOptions.scales.x.title.font.weight || 'normal';
          newCustomization.axisTitles.x.color = chartOptions.scales.x.title.font.color || '#000000';
        }
      }
      if (chartOptions.scales?.y?.title) {
        newCustomization.axisTitles.y.text = chartOptions.scales.y.title.text || '';
        newCustomization.axisTitles.y.visible = chartOptions.scales.y.title.display !== false;
        if (chartOptions.scales.y.title.font) {
          newCustomization.axisTitles.y.fontSize = chartOptions.scales.y.title.font.size || 14;
          newCustomization.axisTitles.y.fontWeight = chartOptions.scales.y.title.font.weight || 'normal';
          newCustomization.axisTitles.y.color = chartOptions.scales.y.title.font.color || '#000000';
        }
      }
      
      // Extract gridlines
      if (chartOptions.scales?.x?.grid) {
        newCustomization.gridlines.x.visible = chartOptions.scales.x.grid.display !== false;
        newCustomization.gridlines.x.color = chartOptions.scales.x.grid.color || '#e5e5e5';
        newCustomization.gridlines.x.style = chartOptions.scales.x.grid.borderDash ? 'dotted' : 'solid';
      }
      if (chartOptions.scales?.y?.grid) {
        newCustomization.gridlines.y.visible = chartOptions.scales.y.grid.display !== false;
        newCustomization.gridlines.y.color = chartOptions.scales.y.grid.color || '#e5e5e5';
        newCustomization.gridlines.y.style = chartOptions.scales.y.grid.borderDash ? 'dotted' : 'solid';
      }
      
      // Extract legend
      if (chartOptions.plugins?.legend) {
        newCustomization.legend.visible = chartOptions.plugins.legend.display !== false;
        newCustomization.legend.position = chartOptions.plugins.legend.position || 'top';
        if (chartOptions.plugins.legend.labels?.font) {
          newCustomization.legend.fontSize = chartOptions.plugins.legend.labels.font.size || 12;
          newCustomization.legend.color = chartOptions.plugins.legend.labels.color || '#000000';
        }
      }
      
      // Extract axis colors
      if (chartOptions.scales?.x?.ticks?.color) {
        newCustomization.axisColors.x = chartOptions.scales.x.ticks.color;
      }
      if (chartOptions.scales?.y?.ticks?.color) {
        newCustomization.axisColors.y = chartOptions.scales.y.ticks.color;
      }
      
      // Extract title
      if (chartOptions.plugins?.title) {
        newCustomization.chartTitle.visible = chartOptions.plugins.title.display !== false;
        newCustomization.chartTitle.text = chartOptions.plugins.title.text || 'Chart Title';
        if (chartOptions.plugins.title.font?.color) {
          newCustomization.titleColor = chartOptions.plugins.title.font.color;
        }
        // Extract title alignment
        if (chartOptions.plugins.title.align) {
          newCustomization.titleAlignment = chartOptions.plugins.title.align;
        }
      }
      
      // Extract font sizes
      if (chartOptions.scales?.x?.ticks?.font?.size) {
        newCustomization.fontSizes.axis = chartOptions.scales.x.ticks.font.size;
      }
      if (chartOptions.plugins?.title?.font?.size) {
        newCustomization.fontSizes.title = chartOptions.plugins.title.font.size;
      }
      
      // Extract logarithmic scale
      if (chartOptions.scales?.y?.type === 'logarithmic') {
        newCustomization.logarithmicScale = true;
      }
      
      // Extract axis visibility
      if (chartOptions.scales?.x?.display === false) {
        newCustomization.axisVisibility.x = false;
      }
      if (chartOptions.scales?.y?.display === false) {
        newCustomization.axisVisibility.y = false;
      }
      
      setCustomization(newCustomization);
    }
  }, [chartOptions]);

  // Apply initial customization when component mounts
  useEffect(() => {
    const chartJsOptions = convertToChartJsOptions(customization);
    onCustomizationChange(chartJsOptions);
  }, []); // Only run once on mount

  const updateCustomization = (updates: Partial<CustomizationState>) => {
    const newCustomization = { ...customization, ...updates };
    setCustomization(newCustomization);
    
    // Convert customization to Chart.js options
    const chartJsOptions = convertToChartJsOptions(newCustomization);
    

    
    // Apply the customization immediately
    onCustomizationChange(chartJsOptions);
  };

  // Function to apply conditional formatting to chart data
  const applyConditionalFormatting = (data: any, rules: any[]) => {
    if (!rules || rules.length === 0) return data;
    
    const formattedData = { ...data };
    if (formattedData.datasets && formattedData.datasets.length > 0) {
      formattedData.datasets = formattedData.datasets.map((dataset: any) => {
        const newDataset = { ...dataset };
        if (newDataset.data && Array.isArray(newDataset.data)) {
          newDataset.backgroundColor = newDataset.data.map((value: number) => {
            for (const rule of rules) {
              let conditionMet = false;
              switch (rule.operator) {
                case '<':
                  conditionMet = value < rule.value;
                  break;
                case '>':
                  conditionMet = value > rule.value;
                  break;
                case '<=':
                  conditionMet = value <= rule.value;
                  break;
                case '>=':
                  conditionMet = value >= rule.value;
                  break;
                case '==':
                  conditionMet = value === rule.value;
                  break;
              }
              if (conditionMet) {
                return rule.color;
              }
            }
            return newDataset.backgroundColor || customization.barColor || '#8B5CF6';
          });
        }
        return newDataset;
      });
    }
    return formattedData;
  };

  const convertToChartJsOptions = (customization: CustomizationState) => {
    // Apply conditional formatting to chart data if enabled
    let processedChartData = chartData;
    if (customization.conditionalFormatting.enabled && customization.conditionalFormatting.rules.length > 0) {
      processedChartData = applyConditionalFormatting(chartData, customization.conditionalFormatting.rules);
    }

    // Apply bar color to chart data if specified (but only if conditional formatting is not enabled)
    if (customization.barColor && customization.barColor !== '#8B5CF6' && 
        (!customization.conditionalFormatting.enabled || customization.conditionalFormatting.rules.length === 0)) {
      processedChartData = {
        ...processedChartData,
        datasets: processedChartData.datasets.map((dataset: any) => ({
          ...dataset,
          backgroundColor: customization.barColor,
          borderColor: customization.barColor
        }))
      };
    }

    return {
      responsive: true,
      maintainAspectRatio: false,
      backgroundColor: customization.backgroundColor,
      // Include border properties for ElementRenderer
      borderRadius: customization.borderRadius,
      borderColor: customization.borderColor,
      transparency: customization.transparency,
      // Include processed chart data for conditional formatting
      processedChartData: processedChartData,
      layout: {
        padding: {
          top: 10,
          bottom: 10,
          left: 10,
          right: 10
        },
        autoPadding: false
      },
      plugins: {
        legend: {
          display: customization.legend.visible,
          position: customization.legend.position,
          labels: {
            font: {
              size: customization.legend.fontSize,
              family: 'Inter, sans-serif',
            },
            color: customization.legend.color,
            padding: 20,
          },
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          backgroundColor: (() => {
            const bgColor = customization.tooltip.backgroundColor;
            if (bgColor.startsWith('rgba')) {
              return bgColor.replace(/[\d.]+\)$/, `${customization.tooltip.transparency})`);
            } else if (bgColor.startsWith('#')) {
              // Convert hex to rgba
              const hex = bgColor.replace('#', '');
              const r = parseInt(hex.substr(0, 2), 16);
              const g = parseInt(hex.substr(2, 2), 16);
              const b = parseInt(hex.substr(4, 2), 16);
              return `rgba(${r}, ${g}, ${b}, ${customization.tooltip.transparency})`;
            } else {
              return `rgba(0, 0, 0, ${customization.tooltip.transparency})`;
            }
          })(),
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#fff',
          borderWidth: 1,
          padding: 12,
          boxPadding: 6,
          usePointStyle: true,
          callbacks: {
            label: function(context: any) {
              let label = context.label || '';
              if (label) {
                label += ': ';
              }
              if (context.parsed !== null && context.parsed !== undefined) {
                const value = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
                if (customization.tooltip.customText) {
                  return customization.tooltip.customText.replace('{value}', value.toLocaleString());
                }
                return label + value.toLocaleString();
              }
              return label;
            }
          },
        },
        title: {
          display: customization.chartTitle.visible,
          text: customization.chartTitle.text || 'Chart Title',
          font: {
            size: customization.fontSizes.title,
            weight: 'bold',
            color: customization.titleColor,
          },
          padding: {
            top: 10,
            bottom: 10
          },
          align: customization.titleAlignment || 'center'
        },
        // Add data labels plugin
        datalabels: {
          display: customization.dataLabels.visible,
          color: customization.dataLabels.color,
          font: {
            size: customization.dataLabels.fontSize,
            weight: 'bold'
          },
          anchor: 'end',
          align: 'top',
          offset: 4,
          formatter: function(value: any) {
            if (customization.valueUnits === 'auto') {
              if (value >= 1000000000) return (value / 1000000000).toFixed(1) + 'B';
              if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
              if (value >= 1000) return (value / 1000).toFixed(1) + 'K';
            }
            return value.toLocaleString();
          }
        }
      },
      scales: {
        x: {
          display: customization.axisVisibility.x,
          title: {
            display: customization.axisTitles.x.visible,
            text: customization.axisTitles.x.text,
            font: { 
              size: customization.axisTitles.x.fontSize, 
              weight: customization.axisTitles.x.fontWeight === 'bold' ? 'bold' : 'normal',
              color: customization.axisTitles.x.color
            }
          },
          grid: {
            display: customization.gridlines.x.visible,
            color: customization.gridlines.x.color,
            borderDash: customization.gridlines.x.style === 'dotted' ? [2, 2] : 
                       customization.gridlines.x.style === 'dashed' ? [5, 5] : [],
            borderWidth: 1,
          },
          ticks: {
            font: {
              size: customization.fontSizes.axis,
            },
            color: customization.axisColors.x,
            // Apply label density control
            maxTicksLimit: customization.labelDensity === 'low' ? 5 : 
                          customization.labelDensity === 'medium' ? 10 : undefined,
          },
        },
        y: {
          display: customization.axisVisibility.y,
          type: customization.logarithmicScale ? 'logarithmic' : 'linear',
          title: {
            display: customization.axisTitles.y.visible,
            text: customization.axisTitles.y.text,
            font: { 
              size: customization.axisTitles.y.fontSize, 
              weight: customization.axisTitles.y.fontWeight === 'bold' ? 'bold' : 'normal',
              color: customization.axisTitles.y.color
            }
          },
          grid: {
            display: customization.gridlines.y.visible,
            color: customization.gridlines.y.color,
            borderDash: customization.gridlines.y.style === 'dotted' ? [2, 2] : 
                       customization.gridlines.y.style === 'dashed' ? [5, 5] : [],
            borderWidth: 1,
          },
          ticks: {
            font: {
              size: customization.fontSizes.axis,
            },
            color: customization.axisColors.y,
            callback: function(value: any, index: any, values: any) {
              if (customization.valueUnits === 'auto') {
                if (value >= 1000000000) return (value / 1000000000).toFixed(1) + 'B';
                if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M';
                if (value >= 1000) return (value / 1000).toFixed(1) + 'K';
              }
              return value.toLocaleString();
            },
          },
        },
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart',
      },
      elements: {
        point: {
          radius: customization.dataLabels.visible ? 4 : 3,
        },
        line: {
          borderWidth: 2,
        },
        bar: {
          borderWidth: 1,
        },
      },
    };
  };

  if (!isVisible) {
    return null; // Don't render anything when hidden - brush icon is handled in ElementRenderer
  }

  return (
    <div className="w-full h-full bg-white overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-gray-50 border-b border-gray-200 z-10">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-gray-800">Chart Customization</h3>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  // Preserve current title alignment when resetting
                  const currentAlignment = customization.titleAlignment;
                  setCustomization({
                    // Axis & Layout
                    axisTitles: {
                      x: { text: '', fontSize: 14, fontWeight: 'normal', color: '#000000', visible: true },
                      y: { text: '', fontSize: 14, fontWeight: 'normal', color: '#000000', visible: true }
                    },
                    gridlines: {
                      x: { visible: true, color: '#e5e5e5', style: 'solid', opacity: 1 },
                      y: { visible: true, color: '#e5e5e5', style: 'solid', opacity: 1 }
                    },
                    logarithmicScale: false,
                    smallMultiples: { enabled: false, column: '' },
                    axisVisibility: { x: true, y: true },
                    
                    // Color & Theme
                    axisColors: { x: '#000000', y: '#000000' },
                    backgroundColor: '#ffffff',
                    barColor: '#8B5CF6',
                    chartTitle: {
                      text: 'Chart Title',
                      visible: true
                    },
                    titleAlignment: currentAlignment, // Preserve current alignment
                    conditionalFormatting: { enabled: false, rules: [] },
                    legend: { visible: true, position: 'top', fontSize: 12, color: '#000000' },
                    titleColor: '#000000',
                    tooltip: { backgroundColor: 'rgba(0, 0, 0, 0.8)', transparency: 0.8, customText: '' },
                    transparency: 1,
                    borderRadius: 0,
                    borderColor: '#000000',
                    
                    // Interactivity
                    drillThrough: { enabled: false, targetPage: '' },
                    slicerSync: { enabled: false, slicers: [] },
                    
                    // Value Display
                    dataLabels: { visible: false, fontSize: 12, color: '#000000', format: 'auto' },
                    fontSizes: { axis: 12, labels: 12, title: 16 },
                    labelDensity: 'medium',
                    sortBy: { field: 'none', direction: 'asc' },
                    valueUnits: 'auto'
                  });
                  onCustomizationChange(null);
                }}
                className="text-xs font-medium text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50"
              >
                Reset All
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onToggleVisibility}
                className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2"
              >
                <EyeOff className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      

      {/* Content */}
      <div className="px-4 py-3">
        <Tabs defaultValue="axis" className="w-full">
          <TabsList className="flex w-full mb-4 bg-gray-100 p-1 rounded-lg gap-1">
            <TabsTrigger 
              value="axis" 
              className="flex-1 text-xs font-medium px-3 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm data-[state=active]:font-semibold data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 data-[state=inactive]:hover:bg-white/50"
            >
              Axis & Layout
            </TabsTrigger>
            <TabsTrigger 
              value="colors" 
              className="flex-1 text-xs font-medium px-3 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm data-[state=active]:font-semibold data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 data-[state=inactive]:hover:bg-white/50"
            >
              Colors
            </TabsTrigger>
            <TabsTrigger 
              value="display" 
              className="flex-1 text-xs font-medium px-3 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm data-[state=active]:font-semibold data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 data-[state=inactive]:hover:bg-white/50"
            >
              Value Display
            </TabsTrigger>
            <TabsTrigger 
              value="interactivity" 
              className="flex-1 text-xs font-medium px-3 py-2 rounded-md data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm data-[state=active]:font-semibold data-[state=inactive]:text-gray-600 data-[state=inactive]:hover:text-gray-800 data-[state=inactive]:hover:bg-white/50"
            >
              Interactivity
            </TabsTrigger>
          </TabsList>

          <TabsContent value="axis" className="space-y-4">
            {/* Chart Title */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-3 px-4 py-3">
                <CardTitle className="text-sm font-semibold text-gray-800">
                  Chart Title Customization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Chart Title</Label>
                  <div className="flex gap-3">
                    <Input
                      value={customization.chartTitle.text}
                      onChange={(e) => updateCustomization({
                        chartTitle: { ...customization.chartTitle, text: e.target.value }
                      })}
                      placeholder="Enter chart title"
                      className="flex-1"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={customization.chartTitle.visible}
                      onCheckedChange={(checked) => updateCustomization({
                        chartTitle: { ...customization.chartTitle, visible: !!checked }
                      })}
                    />
                    <Label className="text-xs text-gray-600">Visible</Label>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Title Alignment</Label>
                  <Select
                    value={customization.titleAlignment || 'center'}
                    onValueChange={(value: 'left' | 'center' | 'right') => updateCustomization({
                      titleAlignment: value
                    })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="left">Left</SelectItem>
                      <SelectItem value="center">Center</SelectItem>
                      <SelectItem value="right">Right</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Axis Titles */}
            <Card className="border border-gray-200 shadow-sm">
              <CardHeader className="pb-3 px-4 py-3">
                <CardTitle className="text-sm font-semibold text-gray-800">
                  Axis Title Customization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">X-Axis Title</Label>
                  <div className="flex gap-3">
                    <Input
                      value={customization.axisTitles.x.text}
                      onChange={(e) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          x: { ...customization.axisTitles.x, text: e.target.value }
                        }
                      })}
                      placeholder="Enter X-axis title"
                      className="flex-1"
                    />
                    <Select
                      value={customization.axisTitles.x.fontWeight}
                      onValueChange={(value) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          x: { ...customization.axisTitles.x, fontWeight: value }
                        }
                      })}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="bold">Bold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={customization.axisTitles.x.visible}
                      onCheckedChange={(checked) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          x: { ...customization.axisTitles.x, visible: !!checked }
                        }
                      })}
                    />
                    <Label className="text-xs text-gray-600">Visible</Label>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Y-Axis Title</Label>
                  <div className="flex gap-3">
                    <Input
                      value={customization.axisTitles.y.text}
                      onChange={(e) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          y: { ...customization.axisTitles.y, text: e.target.value }
                        }
                      })}
                      placeholder="Enter Y-axis title"
                      className="flex-1"
                    />
                    <Select
                      value={customization.axisTitles.y.fontWeight}
                      onValueChange={(value) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          y: { ...customization.axisTitles.y, fontWeight: value }
                        }
                      })}
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="bold">Bold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={customization.axisTitles.y.visible}
                      onCheckedChange={(checked) => updateCustomization({
                        axisTitles: {
                          ...customization.axisTitles,
                          y: { ...customization.axisTitles.y, visible: !!checked }
                        }
                      })}
                    />
                    <Label className="text-xs text-gray-600">Visible</Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gridlines */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Grid className="h-4 w-4 mr-2 text-green-600" />
                  Gridlines Visibility & Style
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">X-Axis Gridlines</Label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={customization.gridlines.x.visible}
                        onCheckedChange={(checked) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            x: { ...customization.gridlines.x, visible: !!checked }
                          }
                        })}
                      />
                      <Label className="text-xs text-gray-600">Visible</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-gray-600">Style:</Label>
                      <Select
                        value={customization.gridlines.x.style}
                        onValueChange={(value) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            x: { ...customization.gridlines.x, style: value }
                          }
                        })}
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solid">Solid</SelectItem>
                          <SelectItem value="dotted">Dotted</SelectItem>
                          <SelectItem value="dashed">Dashed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-gray-600">Color:</Label>
                      <ExcelColorPicker
                        value={customization.gridlines.x.color}
                        onChange={(color) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            x: { ...customization.gridlines.x, color: color }
                          }
                        })}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Y-Axis Gridlines</Label>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={customization.gridlines.y.visible}
                        onCheckedChange={(checked) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            y: { ...customization.gridlines.y, visible: !!checked }
                          }
                        })}
                      />
                      <Label className="text-xs text-gray-600">Visible</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-gray-600">Style:</Label>
                      <Select
                        value={customization.gridlines.y.style}
                        onValueChange={(value) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            y: { ...customization.gridlines.y, style: value }
                          }
                        })}
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="solid">Solid</SelectItem>
                          <SelectItem value="dotted">Dotted</SelectItem>
                          <SelectItem value="dashed">Dashed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-gray-600">Color:</Label>
                      <ExcelColorPicker
                        value={customization.gridlines.y.color}
                        onChange={(color) => updateCustomization({
                          gridlines: {
                            ...customization.gridlines,
                            y: { ...customization.gridlines.y, color: color }
                          }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Logarithmic Scale */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Logarithmic Scale</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.logarithmicScale}
                    onCheckedChange={(checked) => updateCustomization({
                      logarithmicScale: checked
                    })}
                  />
                  <Label className="text-xs">Enable logarithmic Y-axis</Label>
                </div>
              </CardContent>
            </Card>

            {/* Small Multiples */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Small Multiples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.smallMultiples.enabled}
                    onCheckedChange={(checked) => updateCustomization({
                      smallMultiples: { 
                        ...customization.smallMultiples, 
                        enabled: checked 
                      }
                    })}
                  />
                  <Label className="text-xs">Enable small multiples</Label>
                </div>
                {customization.smallMultiples.enabled && (
                  <div className="space-y-2">
                    <Label className="text-xs">Group by column:</Label>
                    <Select
                      value={customization.smallMultiples.column}
                      onValueChange={(value) => updateCustomization({
                        smallMultiples: { 
                          ...customization.smallMultiples, 
                          column: value 
                        }
                      })}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableColumns.map((column) => (
                          <SelectItem key={column} value={column}>
                            {column}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Axis Visibility */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Axis Visibility</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={customization.axisVisibility.x}
                    onCheckedChange={(checked) => updateCustomization({
                      axisVisibility: { ...customization.axisVisibility, x: !!checked }
                    })}
                  />
                  <Label className="text-xs">Show X-axis</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={customization.axisVisibility.y}
                    onCheckedChange={(checked) => updateCustomization({
                      axisVisibility: { ...customization.axisVisibility, y: !!checked }
                    })}
                  />
                  <Label className="text-xs">Show Y-axis</Label>
                </div>
              </CardContent>
            </Card>

            {/* Small Multiples */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Small Multiples</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.smallMultiples.enabled}
                    onCheckedChange={(checked) => updateCustomization({
                      smallMultiples: { 
                        ...customization.smallMultiples, 
                        enabled: checked 
                      }
                    })}
                  />
                  <Label className="text-xs">Enable small multiples</Label>
                </div>
                
                {customization.smallMultiples.enabled && (
                  <div className="space-y-2">
                    <Label className="text-xs">Group by column:</Label>
                    <Select
                      value={customization.smallMultiples.column}
                      onValueChange={(value) => updateCustomization({
                        smallMultiples: { 
                          ...customization.smallMultiples, 
                          column: value 
                        }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select column" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableColumns.map((column) => (
                          <SelectItem key={column} value={column}>
                            {column}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Legend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Legend</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={customization.legend.visible}
                    onCheckedChange={(checked) => updateCustomization({
                      legend: { ...customization.legend, visible: !!checked }
                    })}
                  />
                  <Label className="text-xs">Show legend</Label>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Position</Label>
                  <Select
                    value={customization.legend.position}
                    onValueChange={(value) => updateCustomization({
                      legend: { ...customization.legend, position: value as any }
                    })}
                  >
                    <SelectTrigger>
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
                <div className="space-y-2">
                  <Label className="text-xs">Legend Color</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="color"
                      value={customization.legend.color}
                      onChange={(e) => updateCustomization({
                        legend: { ...customization.legend, color: e.target.value }
                      })}
                      className="w-12 h-8"
                    />
                    <Label className="text-xs">Legend text color</Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transparency */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Transparency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label className="text-xs">Chart opacity: {Math.round(customization.transparency * 100)}%</Label>
                  <Slider
                    value={[customization.transparency]}
                    onValueChange={([value]) => updateCustomization({
                      transparency: value
                    })}
                    max={1}
                    min={0.1}
                    step={0.1}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="colors" className="space-y-6">
            {/* Background Color */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Palette className="h-4 w-4 mr-2 text-purple-600" />
                  Background Color
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Chart Background</Label>
                  <ExcelColorPicker
                    value={customization.backgroundColor}
                    onChange={(color) => updateCustomization({
                      backgroundColor: color
                    })}
                    label="Chart background color"
                  />
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-8 h-8 border border-gray-300 rounded"
                      style={{ backgroundColor: customization.backgroundColor }}
                    ></div>
                    <span className="text-xs text-gray-600">
                      Current: {customization.backgroundColor}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Axis Label Colors */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Type className="h-4 w-4 mr-2 text-blue-600" />
                  Axis Label Colors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">X-Axis Color</Label>
                  <ExcelColorPicker
                    value={customization.axisColors.x}
                    onChange={(color) => updateCustomization({
                      axisColors: { ...customization.axisColors, x: color }
                    })}
                    label="X-axis text color"
                  />
                </div>
                <Separator />
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Y-Axis Color</Label>
                  <ExcelColorPicker
                    value={customization.axisColors.y}
                    onChange={(color) => updateCustomization({
                      axisColors: { ...customization.axisColors, y: color }
                    })}
                    label="Y-axis text color"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Title Color */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Bold className="h-4 w-4 mr-2 text-indigo-600" />
                  Title Color Customization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Chart Title Color</Label>
                  <ExcelColorPicker
                    value={customization.titleColor}
                    onChange={(color) => updateCustomization({
                      titleColor: color
                    })}
                    label="Title color"
                  />
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 border border-gray-300 rounded"
                      style={{ backgroundColor: customization.titleColor }}
                    ></div>
                    <span className="text-xs text-gray-600">
                      Current: {customization.titleColor}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Data Point Colors */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Palette className="h-4 w-4 mr-2 text-green-600" />
                  Data Point Colors
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Bar Colors</Label>
                  <div className="flex items-center gap-2">
                    <ExcelColorPicker
                      value={customization.barColor || '#8B5CF6'}
                      onChange={(color) => updateCustomization({
                        barColor: color
                      })}
                      label="Primary bar color"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 border border-gray-300 rounded"
                      style={{ backgroundColor: customization.barColor || '#8B5CF6' }}
                    ></div>
                    <span className="text-xs text-gray-600">
                      Current: {customization.barColor || '#8B5CF6'}
                    </span>
                  </div>
                  <div className="text-xs text-gray-600">
                    This will change the color of all bars in the chart
                  </div>
                  {customization.conditionalFormatting.enabled && customization.conditionalFormatting.rules.length > 0 && (
                    <div className="text-xs text-orange-600 bg-orange-50 p-2 rounded border border-orange-200">
                      ⚠️ Note: Conditional formatting is enabled. Bar color changes will not apply while conditional formatting is active.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Conditional Formatting */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Filter className="h-4 w-4 mr-2 text-orange-600" />
                  Conditional Formatting
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.conditionalFormatting.enabled}
                    onCheckedChange={(checked) => updateCustomization({
                      conditionalFormatting: { 
                        ...customization.conditionalFormatting, 
                        enabled: checked 
                      }
                    })}
                  />
                  <Label className="text-xs text-gray-600">Enable conditional formatting</Label>
                </div>
                {customization.conditionalFormatting.enabled && (
                  <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded border border-blue-200">
                    ℹ️ Conditional formatting will override bar color settings. Individual bars will be colored based on your rules.
                  </div>
                )}
                
                {customization.conditionalFormatting.enabled && (
                  <div className="space-y-3">
                    {customization.conditionalFormatting.rules.map((rule, index) => (
                      <div key={index} className="p-3 border border-gray-200 rounded-md space-y-3 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs font-medium text-gray-700">Rule {index + 1}:</Label>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newRules = customization.conditionalFormatting.rules.filter((_, i) => i !== index);
                              updateCustomization({
                                conditionalFormatting: {
                                  ...customization.conditionalFormatting,
                                  rules: newRules
                                }
                              });
                            }}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 h-6 w-6 p-0"
                          >
                            ×
                          </Button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <Select
                            value={rule.operator}
                            onValueChange={(value) => {
                              const newRules = [...customization.conditionalFormatting.rules];
                              newRules[index].operator = value;
                              updateCustomization({
                                conditionalFormatting: {
                                  ...customization.conditionalFormatting,
                                  rules: newRules
                                }
                              });
                            }}
                          >
                            <SelectTrigger className="w-full text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="<">Less than</SelectItem>
                              <SelectItem value=">">Greater than</SelectItem>
                              <SelectItem value="<=">Less than or equal</SelectItem>
                              <SelectItem value=">=">Greater than or equal</SelectItem>
                              <SelectItem value="==">Equal to</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            value={rule.value}
                            onChange={(e) => {
                              const newRules = [...customization.conditionalFormatting.rules];
                              newRules[index].value = parseFloat(e.target.value) || 0;
                              updateCustomization({
                                conditionalFormatting: {
                                  ...customization.conditionalFormatting,
                                  rules: newRules
                                }
                              });
                            }}
                            className="w-full text-xs"
                            placeholder="Value"
                          />
                          <div className="flex justify-center">
                            <ExcelColorPicker
                              value={rule.color}
                              onChange={(color) => {
                                const newRules = [...customization.conditionalFormatting.rules];
                                newRules[index].color = color;
                                updateCustomization({
                                  conditionalFormatting: {
                                    ...customization.conditionalFormatting,
                                    rules: newRules
                                  }
                                });
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newRules = [...customization.conditionalFormatting.rules, {
                          condition: 'value',
                          operator: '<',
                          value: 1000,
                          color: '#ff0000'
                        }];
                        updateCustomization({
                          conditionalFormatting: {
                            ...customization.conditionalFormatting,
                            rules: newRules
                          }
                        });
                      }}
                      className="text-blue-600 border-blue-300 hover:bg-blue-50"
                    >
                      Add Rule
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Border Radius and Color */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Layers className="h-4 w-4 mr-2 text-green-600" />
                  Border Radius and Color
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Border radius: {customization.borderRadius}px</Label>
                  <Slider
                    value={[customization.borderRadius]}
                    onValueChange={([value]) => updateCustomization({
                      borderRadius: value
                    })}
                    max={20}
                    min={0}
                    step={1}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <ExcelColorPicker
                    value={customization.borderColor}
                    onChange={(color) => updateCustomization({
                      borderColor: color
                    })}
                    label="Border color"
                  />
                </div>
              </CardContent>
            </Card>



            {/* Tooltip Background Color and Transparency */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <MousePointer className="h-4 w-4 mr-2 text-[#20a7db]" />
                  Tooltip Background Color and Transparency
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Background color</Label>
                  <div className="flex items-center gap-3">
                    <ExcelColorPicker
                      value={customization.tooltip.backgroundColor}
                      onChange={(color) => updateCustomization({
                        tooltip: { ...customization.tooltip, backgroundColor: color }
                      })}
                      label="Tooltip background"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Background transparency: {Math.round(customization.tooltip.transparency * 100)}%</Label>
                  <Slider
                    value={[customization.tooltip.transparency]}
                    onValueChange={([value]) => updateCustomization({
                      tooltip: { ...customization.tooltip, transparency: value }
                    })}
                    max={1}
                    min={0.1}
                    step={0.1}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="interactivity" className="p-4 space-y-4">
            {/* Drill-through Setup */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Drill-through Setup</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.drillThrough.enabled}
                    onCheckedChange={(checked) => updateCustomization({
                      drillThrough: { 
                        ...customization.drillThrough, 
                        enabled: checked 
                      }
                    })}
                  />
                  <Label className="text-xs">Enable drill-through</Label>
                </div>
                
                {customization.drillThrough.enabled && (
                  <div className="space-y-2">
                    <Label className="text-xs">Target page:</Label>
                    <Input
                      value={customization.drillThrough.targetPage}
                      onChange={(e) => updateCustomization({
                        drillThrough: { 
                          ...customization.drillThrough, 
                          targetPage: e.target.value 
                        }
                      })}
                      placeholder="Enter target page URL or name"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Slicer Sync */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Slicer Sync Across Dashboards</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={customization.slicerSync.enabled}
                    onCheckedChange={(checked) => updateCustomization({
                      slicerSync: { 
                        ...customization.slicerSync, 
                        enabled: checked 
                      }
                    })}
                  />
                  <Label className="text-xs">Enable slicer sync</Label>
                </div>
                
                {customization.slicerSync.enabled && (
                  <div className="space-y-2">
                    <Label className="text-xs">Sync these slicers:</Label>
                    <div className="space-y-1">
                      {['Region', 'Product', 'Date Range', 'Category'].map((slicer) => (
                        <div key={slicer} className="flex items-center gap-2">
                          <Checkbox
                            checked={customization.slicerSync.slicers.includes(slicer)}
                            onCheckedChange={(checked) => {
                              const newSlicers = checked 
                                ? [...customization.slicerSync.slicers, slicer]
                                : customization.slicerSync.slicers.filter(s => s !== slicer);
                              updateCustomization({
                                slicerSync: { 
                                  ...customization.slicerSync, 
                                  slicers: newSlicers 
                                }
                              });
                            }}
                          />
                          <Label className="text-xs">{slicer}</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Tooltip Text */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Tooltip Text</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Custom tooltip text (use {'{value}'} for value)</Label>
                  <Input
                    value={customization.tooltip.customText}
                    onChange={(e) => updateCustomization({
                      tooltip: { ...customization.tooltip, customText: e.target.value }
                    })}
                    placeholder="Sales: ${value}, Region: {region}"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Transparency Adjustment */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Droplets className="h-4 w-4 mr-2 text-cyan-600" />
                  Transparency Adjustment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Chart Transparency: {Math.round(customization.transparency * 100)}%</Label>
                  <Slider
                    value={[customization.transparency]}
                    onValueChange={([value]) => updateCustomization({
                      transparency: value
                    })}
                    max={1}
                    min={0.1}
                    step={0.1}
                  />
                  <div className="text-xs text-gray-600">
                    Adjust the overall transparency of the chart
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Border Radius and Color */}
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-gray-900 flex items-center">
                  <Square className="h-4 w-4 mr-2 text-purple-600" />
                  Border Radius and Color
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Border Radius: {customization.borderRadius}px</Label>
                  <Slider
                    value={[customization.borderRadius]}
                    onValueChange={([value]) => updateCustomization({
                      borderRadius: value
                    })}
                    max={20}
                    min={0}
                    step={1}
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-gray-700">Border Color</Label>
                  <ExcelColorPicker
                    value={customization.borderColor}
                    onChange={(color) => updateCustomization({
                      borderColor: color
                    })}
                    label="Border color"
                  />
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-6 h-6 border border-gray-300 rounded"
                      style={{ backgroundColor: customization.borderColor }}
                    ></div>
                    <span className="text-xs text-gray-600">
                      Current: {customization.borderColor}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="display" className="p-4 space-y-4">
            {/* Data Labels */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Data Labels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={customization.dataLabels.visible}
                    onCheckedChange={(checked) => updateCustomization({
                      dataLabels: { ...customization.dataLabels, visible: !!checked }
                    })}
                  />
                  <Label className="text-xs">Show data labels</Label>
                </div>
                {customization.dataLabels.visible && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">Font size:</Label>
                      <Input
                        type="number"
                        value={customization.dataLabels.fontSize}
                        onChange={(e) => updateCustomization({
                          dataLabels: { ...customization.dataLabels, fontSize: parseInt(e.target.value) }
                        })}
                        className="w-16"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="text-xs">Color:</Label>
                      <Input
                        type="color"
                        value={customization.dataLabels.color}
                        onChange={(e) => updateCustomization({
                          dataLabels: { ...customization.dataLabels, color: e.target.value }
                        })}
                        className="w-8 h-6"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Font Sizes */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Font Sizes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Axis font size: {customization.fontSizes.axis}px</Label>
                  <Slider
                    value={[customization.fontSizes.axis]}
                    onValueChange={([value]) => updateCustomization({
                      fontSizes: { ...customization.fontSizes, axis: value }
                    })}
                    max={20}
                    min={8}
                    step={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Label font size: {customization.fontSizes.labels}px</Label>
                  <Slider
                    value={[customization.fontSizes.labels]}
                    onValueChange={([value]) => updateCustomization({
                      fontSizes: { ...customization.fontSizes, labels: value }
                    })}
                    max={20}
                    min={8}
                    step={1}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Title font size: {customization.fontSizes.title}px</Label>
                  <Slider
                    value={[customization.fontSizes.title]}
                    onValueChange={([value]) => updateCustomization({
                      fontSizes: { ...customization.fontSizes, title: value }
                    })}
                    max={24}
                    min={12}
                    step={1}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Value Units */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Value Display Units</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label className="text-xs">Display format</Label>
                  <Select
                    value={customization.valueUnits}
                    onValueChange={(value) => updateCustomization({
                      valueUnits: value as any
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="auto">Auto (K, M, B)</SelectItem>
                      <SelectItem value="none">None (Show full numbers)</SelectItem>
                      <SelectItem value="K">Thousands (K)</SelectItem>
                      <SelectItem value="M">Millions (M)</SelectItem>
                      <SelectItem value="B">Billions (B)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Label Density Control */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Label Density Control</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Label className="text-xs">Label density</Label>
                  <Select
                    value={customization.labelDensity}
                    onValueChange={(value) => updateCustomization({
                      labelDensity: value as any
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Show few labels)</SelectItem>
                      <SelectItem value="medium">Medium (Show some labels)</SelectItem>
                      <SelectItem value="high">High (Show all labels)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Sort by Field / Value */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Sort by Field / Value</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label className="text-xs">Sort by field:</Label>
                  <Select
                    value={customization.sortBy.field}
                    onValueChange={(value) => updateCustomization({
                      sortBy: { ...customization.sortBy, field: value }
                    })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select field to sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No sorting</SelectItem>
                      {availableColumns.map((column) => (
                        <SelectItem key={column} value={column}>
                          {column}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {customization.sortBy.field && customization.sortBy.field !== 'none' && (
                  <div className="space-y-2">
                    <Label className="text-xs">Sort direction:</Label>
                    <Select
                      value={customization.sortBy.direction}
                      onValueChange={(value) => updateCustomization({
                        sortBy: { ...customization.sortBy, direction: value as any }
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="asc">Ascending (A-Z, 1-9)</SelectItem>
                        <SelectItem value="desc">Descending (Z-A, 9-1)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ChartCustomizationPanel; 