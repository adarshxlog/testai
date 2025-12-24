// @ts-nocheck
import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Palette, RotateCcw } from 'lucide-react';
import ExcelColorPicker from './ExcelColorPicker';

interface DataColorsSectionProps {
  selectedElement: any;
  customizations: any;
  updateCustomization: (path: string, value: any) => void;
}

// Default color palette for charts
const DEFAULT_COLOR_PALETTE = [
  '#9694FF', '#CDC1FF', '#FCC737', '#A8CD89', '#A1EEBD',
  '#4CC9FE', '#2E236C', '#E68369', '#FF7EE2', '#BBE9FF',
  '#FFD1E3', '#FA7070', '#AD88C6', '#15F5BA', '#7ED7C1',
  '#89B9AD', '#C7DCA7', '#FFC436', '#FF8989', '#9DB2BF'
];

// Generate unique colors using HSL
const generateUniqueColors = (count: number): string[] => {
  const hueStep = 360 / count;
  return Array.from({ length: count }, (_, i) => {
    const hue = (i * hueStep) % 360;
    return `hsl(${hue}, 70%, 60%)`;
  });
};

const DataColorsSection: React.FC<DataColorsSectionProps> = ({
  selectedElement,
  customizations,
  updateCustomization
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [showAllColors, setShowAllColors] = useState(false);

  // Determine chart type
  const chartType = selectedElement?.type || '';
  const isPieChart = ['pie', 'halfPie', 'hollowPie'].includes(chartType);
  const isBarChart = ['bar', 'stackedBar', 'stackedColumn', 'stripedBar', 'barLine'].includes(chartType);
  const isLineChart = ['line', 'lineWithValues', 'area'].includes(chartType);

  // Extract labels/categories from chart data
  const chartLabels = useMemo(() => {
    const chartData = selectedElement?.chartData;
    if (!chartData?.labels) return [];
    return chartData.labels;
  }, [selectedElement?.chartData]);

  // Extract dataset labels for multi-series charts
  const datasetLabels = useMemo(() => {
    const chartData = selectedElement?.chartData;
    if (!chartData?.datasets) return [];
    return chartData.datasets.map((ds: any, idx: number) => ds.label || `Series ${idx + 1}`);
  }, [selectedElement?.chartData]);

  // Get current colors from customizations or generate defaults
  const currentColors = useMemo(() => {
    const colorMap = customizations?.dataColorMap || {};
    const primaryColor = customizations?.dataColors?.primary || DEFAULT_COLOR_PALETTE[0];
    
    // For pie charts, we need colors for each label/slice
    if (isPieChart) {
      return chartLabels.map((label: string, idx: number) => {
        const key = String(label);
        return colorMap[key] || DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    }
    
    // For stacked bar charts, we need colors for each dataset (series)
    if (chartType === 'stackedBar' || chartType === 'stackedColumn') {
      return datasetLabels.map((label: string, idx: number) => {
        const key = String(label);
        return colorMap[key] || DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    }
    
    // For regular bar charts, we can color by category or use single color
    if (isBarChart) {
      return chartLabels.map((label: string, idx: number) => {
        const key = String(label);
        return colorMap[key] || primaryColor;
      });
    }
    
    // For line/area charts with multiple series
    if (isLineChart && datasetLabels.length > 1) {
      return datasetLabels.map((label: string, idx: number) => {
        const key = String(label);
        return colorMap[key] || DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    }
    
    return [primaryColor];
  }, [customizations, chartLabels, datasetLabels, isPieChart, isBarChart, isLineChart, chartType]);

  // Update individual color in the color map
  const updateIndividualColor = (key: string, color: string) => {
    const newColorMap = { ...(customizations?.dataColorMap || {}) };
    newColorMap[key] = color;
    updateCustomization('dataColorMap', newColorMap);
  };

  // Reset all colors to default palette
  const resetToDefaultColors = () => {
    const newColorMap: Record<string, string> = {};
    
    if (isPieChart) {
      chartLabels.forEach((label: string, idx: number) => {
        newColorMap[String(label)] = DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    } else if (chartType === 'stackedBar' || chartType === 'stackedColumn') {
      datasetLabels.forEach((label: string, idx: number) => {
        newColorMap[String(label)] = DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    } else if (isBarChart) {
      // For regular bar, clear the color map to use primary color
      updateCustomization('dataColorMap', {});
      return;
    } else if (isLineChart && datasetLabels.length > 1) {
      datasetLabels.forEach((label: string, idx: number) => {
        newColorMap[String(label)] = DEFAULT_COLOR_PALETTE[idx % DEFAULT_COLOR_PALETTE.length];
      });
    }
    
    updateCustomization('dataColorMap', newColorMap);
  };

  // Apply a single color to all items
  const applyColorToAll = (color: string) => {
    const newColorMap: Record<string, string> = {};
    
    if (isPieChart) {
      chartLabels.forEach((label: string) => {
        newColorMap[String(label)] = color;
      });
    } else if (chartType === 'stackedBar' || chartType === 'stackedColumn') {
      datasetLabels.forEach((label: string) => {
        newColorMap[String(label)] = color;
      });
    } else if (isBarChart) {
      chartLabels.forEach((label: string) => {
        newColorMap[String(label)] = color;
      });
    } else if (isLineChart && datasetLabels.length > 1) {
      datasetLabels.forEach((label: string) => {
        newColorMap[String(label)] = color;
      });
    }
    
    updateCustomization('dataColorMap', newColorMap);
    updateCustomization('dataColors.primary', color);
  };

  // Determine which items to show color pickers for
  const colorItems = useMemo(() => {
    if (isPieChart) {
      return chartLabels.map((label: string, idx: number) => ({
        key: String(label),
        label: String(label),
        color: currentColors[idx]
      }));
    }
    
    if (chartType === 'stackedBar' || chartType === 'stackedColumn') {
      return datasetLabels.map((label: string, idx: number) => ({
        key: String(label),
        label: String(label),
        color: currentColors[idx]
      }));
    }
    
    if (isBarChart) {
      return chartLabels.map((label: string, idx: number) => ({
        key: String(label),
        label: String(label),
        color: currentColors[idx]
      }));
    }
    
    if (isLineChart && datasetLabels.length > 1) {
      return datasetLabels.map((label: string, idx: number) => ({
        key: String(label),
        label: String(label),
        color: currentColors[idx]
      }));
    }
    
    return [];
  }, [isPieChart, isBarChart, isLineChart, chartType, chartLabels, datasetLabels, currentColors]);

  const visibleItems = showAllColors ? colorItems : colorItems.slice(0, 8);
  const hasMoreItems = colorItems.length > 8;

  if (colorItems.length === 0) {
    return (
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Data Colors
        </h3>
        <p className="text-xs text-gray-500">
          Add data to the chart to customize colors for each {isPieChart ? 'slice' : 'category'}.
        </p>
        
        {/* Single primary color picker when no data */}
        <ExcelColorPicker
          value={customizations?.dataColors?.primary || '#9694FF'}
          onChange={(color) => updateCustomization('dataColors.primary', color)}
          label="Primary Chart Color"
        />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Header with expand/collapse */}
      <div 
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          <Palette className="w-4 h-4" />
          {isPieChart ? 'Slice Colors' : 
           (chartType === 'stackedBar' || chartType === 'stackedColumn') ? 'Series Colors' :
           isLineChart ? 'Line Colors' : 'Bar Colors'}
          <span className="text-xs text-gray-500 font-normal">({colorItems.length})</span>
        </h3>
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </div>

      {isExpanded && (
        <>
          {/* Quick actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={resetToDefaultColors}
              className="flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
              title="Reset to default palette"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Colors
            </button>
            
            {/* Quick color presets */}
            <div className="flex items-center gap-1">
              <span className="text-xs text-gray-500">Quick:</span>
              {['#9694FF', '#4CC9FE', '#FCC737', '#FA7070', '#15F5BA'].map(color => (
                <button
                  key={color}
                  onClick={() => applyColorToAll(color)}
                  className="w-5 h-5 rounded border border-gray-300 hover:scale-110 transition-transform"
                  style={{ backgroundColor: color }}
                  title={`Apply ${color} to all`}
                />
              ))}
            </div>
          </div>

          {/* Primary color picker (for single-color mode) */}
          {!isPieChart && chartType !== 'stackedBar' && chartType !== 'stackedColumn' && (
            <div className="border-b border-gray-200 pb-3">
              <ExcelColorPicker
                value={customizations?.dataColors?.primary || '#9694FF'}
                onChange={(color) => {
                  updateCustomization('dataColors.primary', color);
                  // Clear color map when setting uniform color
                  if (Object.keys(customizations?.dataColorMap || {}).length === 0) {
                    applyColorToAll(color);
                  }
                }}
                label="Primary Color (All Bars)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Or customize individual {isPieChart ? 'slices' : 'categories'} below
              </p>
            </div>
          )}

          {/* Individual color pickers */}
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {visibleItems.map((item, idx) => (
              <div key={item.key} className="flex items-center gap-2 group">
                <div 
                  className="w-6 h-6 rounded border border-gray-300 cursor-pointer hover:scale-110 transition-transform flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                  onClick={() => {
                    const input = document.getElementById(`color-input-${idx}`);
                    if (input) input.click();
                  }}
                />
                <input
                  id={`color-input-${idx}`}
                  type="color"
                  value={item.color}
                  onChange={(e) => updateIndividualColor(item.key, e.target.value)}
                  className="sr-only"
                />
                <span 
                  className="text-xs text-gray-700 truncate flex-1" 
                  title={item.label}
                >
                  {item.label.length > 20 ? `${item.label.substring(0, 20)}...` : item.label}
                </span>
                <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.color}
                </span>
              </div>
            ))}
          </div>

          {/* Show more/less button */}
          {hasMoreItems && (
            <button
              onClick={() => setShowAllColors(!showAllColors)}
              className="text-xs text-blue-600 hover:text-blue-700 transition-colors"
            >
              {showAllColors ? 'Show Less' : `Show All (${colorItems.length - 8} more)`}
            </button>
          )}

          {/* Color palette generator */}
          <div className="border-t border-gray-200 pt-3 mt-3">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Generate Palette</h4>
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => {
                  const colors = generateUniqueColors(colorItems.length);
                  const newColorMap: Record<string, string> = {};
                  colorItems.forEach((item, idx) => {
                    newColorMap[item.key] = colors[idx];
                  });
                  updateCustomization('dataColorMap', newColorMap);
                }}
                className="px-2 py-1 text-xs bg-gradient-to-r from-red-400 via-yellow-400 to-blue-400 text-white rounded hover:opacity-90"
              >
                Rainbow
              </button>
              <button
                onClick={() => {
                  const baseHue = Math.random() * 360;
                  const colors = colorItems.map((_, idx) => 
                    `hsl(${baseHue}, ${70 - idx * 5}%, ${50 + idx * 3}%)`
                  );
                  const newColorMap: Record<string, string> = {};
                  colorItems.forEach((item, idx) => {
                    newColorMap[item.key] = colors[idx];
                  });
                  updateCustomization('dataColorMap', newColorMap);
                }}
                className="px-2 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Monochrome
              </button>
              <button
                onClick={() => {
                  const warmColors = ['#FF6B6B', '#FFA94D', '#FFD43B', '#FF8787', '#FFC078'];
                  const newColorMap: Record<string, string> = {};
                  colorItems.forEach((item, idx) => {
                    newColorMap[item.key] = warmColors[idx % warmColors.length];
                  });
                  updateCustomization('dataColorMap', newColorMap);
                }}
                className="px-2 py-1 text-xs bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Warm
              </button>
              <button
                onClick={() => {
                  const coolColors = ['#4CC9FE', '#74C0FC', '#A5D8FF', '#63E6BE', '#96F2D7'];
                  const newColorMap: Record<string, string> = {};
                  colorItems.forEach((item, idx) => {
                    newColorMap[item.key] = coolColors[idx % coolColors.length];
                  });
                  updateCustomization('dataColorMap', newColorMap);
                }}
                className="px-2 py-1 text-xs bg-cyan-500 text-white rounded hover:bg-cyan-600"
              >
                Cool
              </button>
              <button
                onClick={() => {
                  const pastelColors = ['#FFD8D8', '#D8FFDB', '#D8ECFF', '#FFE8D8', '#E8D8FF'];
                  const newColorMap: Record<string, string> = {};
                  colorItems.forEach((item, idx) => {
                    newColorMap[item.key] = pastelColors[idx % pastelColors.length];
                  });
                  updateCustomization('dataColorMap', newColorMap);
                }}
                className="px-2 py-1 text-xs bg-pink-300 text-white rounded hover:bg-pink-400"
              >
                Pastel
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default DataColorsSection;
