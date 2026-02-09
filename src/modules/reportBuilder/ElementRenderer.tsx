// @ts-nocheck
import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, LogarithmicScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
// Data labels plugin for label formatting
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { ChevronDown, ArrowLeft, Download } from 'lucide-react';
import ChartDropZone from './ChartDropZone';
import QuickChartDropZone from './QuickChartDropZone';
import { TableElement } from './TableElement';
import DateRangeCalendar from './DateRangeCalendar';
import CanvasPivotTable from './CanvasPivotTable';


ChartJS.register(
CategoryScale,
LinearScale,
LogarithmicScale,
PointElement,
LineElement,
BarElement,
ArcElement,
Title,
Tooltip,
  Legend,
  Filler,
  // Register datalabels
  ChartDataLabels
);

const colorPalette = [
'#CDC1FF', '#FCC737', '#A8CD89', '#9694FF', '#A1EEBD',
'#4CC9FE', '#2E236C', '#E68369', '#FF7EE2', '#BBE9FF',
'#FFD1E3', '#FA7070', '#AD88C6', '#15F5BA', '#7ED7C1',
'#89B9AD', '#C7DCA7', '#FFC436', '#FF8989', '#9DB2BF'
];

// Helper function to convert hex to rgba
const hexToRgba = (hex: string, alpha: number): string => {
const r = parseInt(hex.slice(1, 3), 16);
const g = parseInt(hex.slice(3, 5), 16);
const b = parseInt(hex.slice(5, 7), 16);
return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const ChartControls = ({
onPeriodChange,
onGoBack,
currentPeriod = 'None',
onDateRangeChange,
hasDateColumn = true,
isChatbotChart = false,
dateRange = { start: null, end: null },
onDownloadChart // Add this prop
}) => {
const [isCalendarOpen, setIsCalendarOpen] = useState(false);

return (
<div className="absolute  right-10 flex items-center gap-2 ">
{/* Download button for chatbot charts */}
{isChatbotChart && onDownloadChart && (
<button
onClick={onDownloadChart}
className="flex items-center gap-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-md hover:bg-gray-50"
title="Download Chart as Image"
>
<Download className="w-4 h-4" />
Download
</button>
)}

{hasDateColumn && (
  <div className="relative">
    <button
      onClick={() => setIsCalendarOpen(!isCalendarOpen)}
      className="bg-white border border-gray-200 rounded-md py-1 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {dateRange.start && dateRange.end
        ? `${dateRange.start} - ${dateRange.end}`
        : "Select Date Range"
      }
    </button>
    
    {isCalendarOpen && (
      <div className="absolute left-0 mt-2 z-30 flex flex-col gap-1 p-2 bg-white rounded-lg shadow-lg ">
        <DateRangeCalendar
          onDateRangeChange={(range) => {
            onDateRangeChange(range);
            setIsCalendarOpen(false);
          }}
        />
        {dateRange.start && dateRange.end && (
          <button
            onClick={() => {
              onDateRangeChange({ start: null, end: null });
              setIsCalendarOpen(false);
            }}
            className=" px-3 py-1.5 bg-red-500 text-white text-sm font-semibold rounded-md hover:bg-red-600 transition-colors"
          >
            Clear Range
          </button>
        )}
      </div>
    )}
  </div>
)}
  
   {hasDateColumn && <div className="relative">
    <select 
      value={currentPeriod}
      onChange={(e) => onPeriodChange(e.target.value)}
      className="appearance-none bg-white border border-gray-200 rounded-md py-1 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      <option value="None">No Grouping</option>
      <option value="Daily">Daily</option>
      <option value="Weekly">Weekly</option>
      <option value="Monthly">Monthly</option>
      <option value="Quarterly">Quarterly</option>
      <option value="Yearly">Yearly</option>
    </select>
    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
  </div>}
  
  {currentPeriod !== 'None' && (
    <button
      onClick={onGoBack}
      className="flex items-center gap-1 px-2 py-1 text-sm text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-md hover:bg-gray-50"
    >
      <ArrowLeft className="w-4 h-4" />
      Back
    </button>
  )}
</div>
);
};

// Existing helper functions remain unchanged
const getUniqueColors = (count) => {
const hueStep = 360 / count;
return Array.from({ length: count }, (_, i) => {
const hue = (i * hueStep) % 360;
return `hsla(${hue}, 100%, 50%, 0.8)`;
});
};

const getBorderColor = (chartType, color) => {
const baseColor = color || '#9694FF';

switch (chartType) {
case 'pie':
case 'halfPie':
case 'hollowPie':
return 'rgba(255, 255, 255, 1)'; // White border for pie charts

case 'area':
case 'line':
case 'lineWithValues':
  return baseColor; // Solid color for lines

case 'bar':
case 'stackedBar':
case 'stripedBar':
  return baseColor; // Solid color for bars

default:
  return baseColor;
}
};

const getChartBackgroundColor = (chartType, index, dataLength, color) => {
const baseColor = color || colorPalette[index % colorPalette.length];

switch (chartType) {
case 'pie':
case 'halfPie':
case 'hollowPie':
// For pie charts, return array of colors for each slice
if (dataLength > 1) {
return getUniqueColors(dataLength);
}
return baseColor;

case 'area':
  // For area charts, use semi-transparent background
  return `${baseColor}40`; // 25% opacity

case 'bar':
case 'stackedBar':
case 'stripedBar':
  // For bar charts, use semi-transparent background
  return `${baseColor}80`; // 50% opacity

case 'line':
case 'lineWithValues':
  // For line charts, use transparent background
  return 'transparent';

default:
  return `${baseColor}80`; // Default 50% opacity
}
};

const getColors = (count) => {
const colors = [];
for (let i = 0; i < count; i++) {
colors.push(colorPalette[i % colorPalette.length]);
}
return colors;
};
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
// Updated chartOptions with period functionality and customizations
const getChartOptions = (period, xAxisLabel, yAxisLabel, customizations = null, elementTitle = null, chartType = '') => {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: {
            size: 12,
            family: 'Inter, sans-serif',
          },
          padding: 20,
        },
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#fff',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed !== null && context.parsed !== undefined) {
              const value = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
              if (context.dataset.isPercentage) {
                return label + value + '%';
              } else {
                return label + value.toLocaleString();
              }
            }
            return label;
          }
        },
      },
      
datalabels: {
        
      display: (context) => {
          const chart = context.chart;
          const value = context.dataset.data[context.dataIndex];

          // Global visibility check
          if (customizations?.dataLabels?.visible === false) { return false; }
          if (['pie', 'halfPie', 'hollowPie'].includes(chartType)) { return true; }

          
          // Logic for STACKED bars/columns - only show labels that fit without overlap
          if (['stackedBar', 'stackedColumn'].includes(chartType)) { 
            if (value === 0 || value === null || value === undefined) { return false; }

            // Get the bar element to measure its physical size
            const meta = chart.getDatasetMeta(context.datasetIndex);
            const element = meta.data[context.dataIndex];
            
            if (!element) return false;
            
            // Calculate segment height
            let segmentHeight = 0;
            if (element.height !== undefined && element.height !== null) { 
                segmentHeight = Math.abs(element.height);
            } else if (element.base !== undefined && element.y !== undefined) {
                segmentHeight = Math.abs(element.y - element.base);
            }
            
            // Calculate segment width
            let segmentWidth = element.width || 0;
            
            // Minimum height required to display a label (font size + padding)
            const fontSize = customizations?.dataLabels?.fontSize || 11;
            const minPixelHeight = fontSize + 8; // Font size + some padding
            const minPixelWidth = 20; // Minimum width for any label
            
            // Only display if segment is large enough to fit the label
            const passesHeightCheck = segmentHeight >= minPixelHeight;
            const passesWidthCheck = segmentWidth >= minPixelWidth;
            
            return passesHeightCheck && passesWidthCheck;
          } 

          // Logic for standard (non-stacked) Bar charts
          if (['bar', 'stripedBar', 'barLine'].includes(chartType)) {
            return true; 
          }

          return false;
        },

        formatter: (value, context) => {
          // Formatter for Pie charts
          if (['pie', 'halfPie', 'hollowPie'].includes(chartType)) {
            const label = context.chart.data.labels?.[context.dataIndex] || '';
            const MAX_CHARS = 20;
            return label.length > MAX_CHARS ? label.slice(0, MAX_CHARS) + '…': label;
          }

          
          // Formatter for stacked charts - show individual segment values, not sum
          if (['stackedBar', 'stackedColumn'].includes(chartType)) {
            // Format the individual segment value (not the total)
            if (Math.abs(value) >= 1000000) return (value / 1000000).toFixed(1) + 'M';
            if (Math.abs(value) >= 1000) return (value / 1000).toFixed(1) + 'K';
            return value.toLocaleString();
          }

          // Default formatter for standard bars
          if (typeof value === 'number') {
            if (Math.abs(value) >= 1000000) return (value / 1000000).toFixed(1) + 'M';
            if (Math.abs(value) >= 1000) return (value / 1000).toFixed(1) + 'K';
            return value.toLocaleString();
          }
          return value;
        },
         font: (context) => {
          let availableWidth = 0;

          
          if (['bar', 'stackedBar', 'stackedColumn', 'stripedBar', 'barLine'].includes(chartType)) {
         
            const bar = context.chart.getDatasetMeta(context.datasetIndex).data[context.dataIndex];
            if (!bar || bar.width < 5) return { size: 0 }; // Hide if bar is too narrow
            availableWidth = bar.width;
          } else {
         
            return { size: 11, family: 'Inter, sans-serif', weight: 'bold' };
          }
          
          const maxFontSize = 11;
          const minFontSize = 5;
        
          const dynamicSize = Math.floor((availableWidth - 5) / 1.2);
          const finalSize = clamp(dynamicSize, minFontSize, maxFontSize);
          
          return {
            size: finalSize,
            family: 'Inter, sans-serif',
            
          };
        },
        anchor: (context) => {
          // Position labels in the center of each segment for stacked charts
          if (['stackedBar', 'stackedColumn'].includes(chartType)) return 'center';
          // Position standard bar labels based on value
          if (['bar', 'stripedBar', 'barLine'].includes(chartType)) {
            const value = context.dataset.data[context.dataIndex];
            return value >= 0 ? 'end' : 'start';
          }
          return 'center'; // Pie
        },
        align: (context) => {
          // Center align labels within each segment for stacked charts
          if (['stackedBar', 'stackedColumn'].includes(chartType)) return 'center';
          if (['bar', 'stripedBar', 'barLine'].includes(chartType)) {
             const value = context.dataset.data[context.dataIndex];
            return value >= 0 ? 'top' : 'bottom';
          }
          return 'center'; // Pie
        },
        offset: -4,
        color: (context) => {
          if (['pie', 'halfPie', 'hollowPie'].includes(chartType)) return '#FFFFFF';
          return '#374151';
        },
      },
      title: {
        display: customizations?.title?.visible !== false,
        text: customizations?.title?.text || elementTitle || 'Chart Title',
        font: {
          size: customizations?.title?.fontSize || 14,
          weight: 'bold',
          color: customizations?.title?.color || '#000000'
        },
        padding: {
          top: 10,
          bottom: 5
        }
      }
    },
    scales: {
      x: {
        display: true,
        
        offset: true,
        
        grace: '5%',
        title: {
          display: customizations?.axisTitles?.xAxis?.visible !== false && (customizations?.axisTitles?.xAxis?.text || xAxisLabel),
          text: customizations?.axisTitles?.xAxis?.text || xAxisLabel || '',
          font: {
            size: customizations?.axisTitles?.xAxis?.fontSize || 14,
            weight: 'bold',
            color: customizations?.axisTitles?.xAxis?.color || '#000000'
          }
        },
        grid: {
          display: customizations?.gridlines?.visible !== false,
          color: customizations?.gridlines?.color || '#e0e0e0',
          borderDash: customizations?.gridlines?.style === 'dashed' ? [5, 5] :
                      customizations?.gridlines?.style === 'dotted' ? [1, 1] : [],
          // **NEW**: Offset gridlines too
          offset: true,
        },
        ticks: {
          font: {
            size: 11,
          },
          // **NEW**: Add padding to ticks
          padding: 10,
          callback: function(value) {
            const label = this.getLabelForValue(value);
            
            if (typeof label === 'string' && label.length > 12) {
              return label.substring(0, 12) + '...'; 
            }
            
            return label;
          }
        },
      },
      y: {
        display: true,
        // **NEW**: Add grace for better spacing
        grace: '5%',
        title: {
          display: customizations?.axisTitles?.yAxis?.visible !== false && (customizations?.axisTitles?.yAxis?.text || yAxisLabel),
          text: customizations?.axisTitles?.yAxis?.text || yAxisLabel || '',
          font: { 
            size: customizations?.axisTitles?.yAxis?.fontSize || 14, 
            weight: 'bold',
            color: customizations?.axisTitles?.yAxis?.color || '#000000'
          }
        },
        beginAtZero: !customizations?.logarithmicScale,
        type: customizations?.logarithmicScale ? 'logarithmic' : 'linear',
        grid: {
          display: customizations?.gridlines?.visible !== false,
          color: customizations?.gridlines?.color || '#e0e0e0',
          borderDash: customizations?.gridlines?.style === 'dashed' ? [5, 5] : 
                     customizations?.gridlines?.style === 'dotted' ? [1, 1] : [],
        },
        ticks: {
          font: {
            size: 11,
          },
          // **NEW**: Add padding to Y-axis ticks
          padding: 10,
          callback: function(value, index, values) {
            if (this.chart.data.datasets.some(dataset => dataset.isPercentage)) {
              return value + '%';
            }
            return value.toLocaleString();
          },
        },
      },
    },
    // **NEW**: Add layout padding for overall chart spacing
    layout: {
      padding: {
        left: 10,
        right: 10,
        top: 5,
        bottom: 5
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart',
    },
  };
};

const BarLineChart = forwardRef(({ data, options }, ref) => {
return (
<Bar
ref={ref}
data={{
...data,
datasets: data.datasets.map((dataset, index) => ({
...dataset,
type: index === 0 ? 'bar' : 'line',
})),
}}
options={options}
/>
);
});

// Main ElementRenderer component with new period functionality
function ElementRenderer({ element,isChatbotChart = false, onUpdate, onDownloadChart, filteredData, onDataUpdate}) {
const [data, setData] = useState(element.data || null);
const [chartData, setChartData] = useState(element.chartData || null);
const [originalChartData, setOriginalChartData] = useState(element.chartData || null);
const [error, setError] = useState(null);
const [axisInfo, setAxisInfo] = useState(element.axisInfo || { xAxis: [], yAxis: [] });
const [showDropZone, setShowDropZone] = useState(!element.chartData);
const [currentPeriod, setCurrentPeriod] = useState('None');
const [dateRange, setDateRange] = useState({ start: null, end: null });
const [currentPage, setCurrentPage] = useState(0);

const [customChartOptions, setCustomChartOptions] = useState(null);
const [chartUpdateTrigger, setChartUpdateTrigger] = useState(0);
const chartRef = useRef(null);
const [isInitialized, setIsInitialized] = useState(false);

// Update chart options when customizations change (without destroying chart)
useEffect(() => {
if (element.customizations && chartRef.current) {
// Just update the chart options without destroying the chart
const chart = chartRef.current;
if (chart && typeof chart.update === 'function') {
chart.update('none'); // Use 'none' to prevent animation
}
}
}, [element.customizations]);



useEffect(() => {
setCurrentPage(0);
}, [originalChartData, currentPeriod, dateRange]);
// Keep axisInfo in sync with incoming element prop updates
useEffect(() => {
  if (element && element.axisInfo) {
    setAxisInfo(element.axisInfo);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [JSON.stringify(element?.axisInfo || {})]);

// Use filtered data when available, otherwise use original data
const effectiveData = filteredData || data;

// Initialize component
useEffect(() => {
setIsInitialized(true);
}, []);

// Reprocess chart data when filtered data changes (with guard to prevent loops)
const lastFilterSigRef = useRef<string>('');
// Store a deep copy of the original raw data for reset purposes
const originalDataRef = useRef<any[] | null>(null);
useEffect(() => {
  if (data && data.length > 0 && !originalDataRef.current) {
    originalDataRef.current = JSON.parse(JSON.stringify(data));
  }
}, [data]);

useEffect(() => {
  if (!isInitialized) return;
  if (!axisInfo || Object.keys(axisInfo).length === 0) return;

  const { xAxis, yAxis } = axisInfo;
  const xAxisArray = Array.isArray(xAxis) ? xAxis : [xAxis].filter(Boolean);
  const yAxisArray = Array.isArray(yAxis) ? yAxis : [yAxis].filter(Boolean);
  if (xAxisArray.length === 0 || yAxisArray.length === 0) return;

  // When filteredData is cleared (undefined/null/empty), revert to original data
  if (!filteredData || filteredData.length === 0) {
    const originalData = originalDataRef.current || data;
    if (originalData && originalData.length > 0) {
      console.log("Filters cleared — reverting chart to original data");
      lastFilterSigRef.current = '';
      processChartData(originalData, axisInfo);
      setChartUpdateTrigger((v) => v + 1);
    }
    return;
  }

  // Fingerprint with a hash of first+last row values for more accuracy
  const firstRow = JSON.stringify(filteredData[0] || {});
  const lastRow = JSON.stringify(filteredData[filteredData.length - 1] || {});
  const filterSig = `${filteredData.length}|${firstRow}|${lastRow}`;
  if (lastFilterSigRef.current === filterSig) return;
  lastFilterSigRef.current = filterSig;

  console.log("Reprocessing chart with filtered data");
  processChartData(filteredData, axisInfo);
  setChartUpdateTrigger((v) => v + 1);
}, [isInitialized, filteredData, axisInfo]);

// Update parent with data when it changes
useEffect(() => {
if (data && onDataUpdate) {
onDataUpdate(data);
}
}, [data, onDataUpdate]);

// Load saved customization when element data changes
useEffect(() => {
if (element.customChartOptions) {
setCustomChartOptions(element.customChartOptions);
} else {
// Only reset to null if there's no saved customization
setCustomChartOptions(null);
}
}, [element.customChartOptions]);


// Cleanup effect to destroy chart when component unmounts
useEffect(() => {
return () => {
if (chartRef.current && typeof chartRef.current.destroy === 'function') {
try {
chartRef.current.destroy();
} catch (error) {
// Ignore errors during cleanup
}
}
};
}, []); // Only cleanup on unmount



useEffect(() => {
if (chartRef.current && chartData) {
try {
const chart = chartRef.current;
if (chart && typeof chart.update === 'function') {
// Only update if data actually changed
const hasDataChanged = JSON.stringify(chart.data) !== JSON.stringify(chartData);
if (hasDataChanged) {
chart.data = chartData;
}
chart.options.devicePixelRatio = 2;
chart.update('none'); // Use 'none' to prevent animation on every update
}
} catch (error) {
console.warn('Chart update failed:', error);
}
}
}, [chartData, customChartOptions]);

const standardizeDate = (dateStr) => {
if (!dateStr) return null;

// Already a Date object
if (dateStr instanceof Date) {
return dateStr;
}

try {
// Handle DD/MM/YY format (current format from DateRangeCalendar)
if (/^\d{2}\/\d{2}\/\d{2}$/.test(dateStr)) {
const [day, month, year] = dateStr.split('/').map(Number);
const date = new Date(2000 + year, month - 1, day);
return date;
}

// Handle MM/DD/YY format (old format from API)
if (/^\d{2}\/\d{2}\/\d{2}$/.test(dateStr)) {
  const [month, day, year] = dateStr.split('/').map(Number);
  const date = new Date(2000 + year, month - 1, day);
  // console.log(`  Parsed ${dateStr} as MM/DD/YY:`, date);
  return date;
}

// Handle ISO date format
const date = new Date(dateStr);
if (!isNaN(date.getTime())) {
  // console.log(`  Parsed ${dateStr} as standard date:`, date);
  return date;
}

// console.warn(`  Unrecognized date format: ${dateStr}`);
return null;
} catch (e) {
// console.error(`Error parsing date: ${dateStr}`, e);
return null;
}
};

const transformDataByPeriod = (data, period) => {
if (!data || period === 'None') return data;

const transformed = {...data};
const dateRegex = /^\d{4}-\d{2}(-\d{2})?$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}\/\d{2}\/\d{2}$|^\d{2}-\d{2}-\d{4}$/; // Matches YYYY-MM or YYYY-MM-DD

if (!transformed.labels.some(label => dateRegex.test(label))) {
return data;
}

const groupedData = {};
transformed.labels.forEach((label, index) => {
let periodKey;
const date = parseChartDate(label); // Use the parseChartDate helper

switch(period) {
  case 'Yearly':
    periodKey = date.getFullYear().toString();
    break;
  case 'Quarterly':
    const quarter = Math.floor(date.getMonth() / 3) + 1;
    periodKey = `${date.getFullYear()} Q${quarter}`;
    break;
  case 'Monthly':
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear().toString().slice(-2);
    periodKey = `${month}/${year}`; // MM/YY format for monthly view
    break;
  default:
    // Format as DD/MM/YY
    const day = date.getDate().toString().padStart(2, '0');
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const y = date.getFullYear().toString().slice(-2);
    periodKey = `${day}/${m}/${y}`;
}

if (!groupedData[periodKey]) {
  groupedData[periodKey] = {
    values: transformed.datasets.map(() => []),
    stats: transformed.datasets.map(() => ({
      highest: -Infinity,
      lowest: Infinity,
      sum: 0,
      count: 0
    }))
  };
}

transformed.datasets.forEach((dataset, datasetIndex) => {
  const value = dataset.data[index];
  groupedData[periodKey].values[datasetIndex].push(value);
  
  // Update statistics
  const stats = groupedData[periodKey].stats[datasetIndex];
  stats.highest = Math.max(stats.highest, value);
  stats.lowest = Math.min(stats.lowest, value);
  stats.sum += value;
  stats.count++;
});
});

const newLabels = Object.keys(groupedData);
const newDatasets = [];

transformed.datasets.forEach((dataset, datasetIndex) => {
// Create main dataset
const mainData = newLabels.map(label => {
const stats = groupedData[label].stats[datasetIndex];
return stats.sum / stats.count; // Average value
});

// Create highest dataset
const highestData = newLabels.map(label => 
  groupedData[label].stats[datasetIndex].highest
);

// Create lowest dataset
const lowestData = newLabels.map(label => 
  groupedData[label].stats[datasetIndex].lowest
);

const baseColor = colorPalette[datasetIndex % colorPalette.length];
const darkenColor = (color, percent) => {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return "#" + (0x1000000 + 
    (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 + 
    (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 + 
    (B < 255 ? (B < 1 ? 0 : B) : 255)
  ).toString(16).slice(1);
};

// Add all three datasets
newDatasets.push(
  {
    ...dataset,
    label: `${dataset.label} (Avg)`,
    data: mainData,
    backgroundColor: `${baseColor}80`,
    borderColor: baseColor,
  },
  {
    ...dataset,
    label: `${dataset.label} (High)`,
    data: highestData,
    backgroundColor: 'transparent',
    borderColor: darkenColor(baseColor, -20),
    borderDash: [5, 5],
  },
  {
    ...dataset,
    label: `${dataset.label} (Low)`,
    data: lowestData,
    backgroundColor: 'transparent',
    borderColor: darkenColor(baseColor, 20),
    borderDash: [2, 2],
  }
);
});

return {
labels: newLabels,
datasets: newDatasets
};
};

const parseChartDate = (label) => {
  if (typeof label !== 'string') {
    return new Date(label);
  }

  // Check for DD-MM-YYYY format (NEW - from chatbot queries)
  if (/^\d{2}-\d{2}-\d{4}$/.test(label)) {
    const [day, month, year] = label.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  // Check for DD/MM/YY format (current standard)
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(label)) {
    const [day, month, year] = label.split('/').map(Number);
    const fullYear = year < 50 ? 2000 + year : 1900 + year;
    return new Date(fullYear, month - 1, day);
  }

  // Check for MM/DD/YY format (old format)
  if (/^\d{2}\/\d{2}\/\d{2}$/.test(label)) {
    const [month, day, year] = label.split('/').map(Number);
    const fullYear = year < 50 ? 2000 + year : 1900 + year;
    return new Date(fullYear, month - 1, day);
  }

  // Check for YYYY-MM-DD format
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const [year, month, day] = label.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  // Check for YYYY-MM format (for monthly aggregation)
  if (/^\d{4}-\d{2}$/.test(label)) {
    const [year, month] = label.split('-').map(Number);
    return new Date(year, month - 1, 1);
  }

  // ISO date format attempt
  try {
    const date = new Date(label);
    if (!isNaN(date.getTime())) {
      return date;
    }
  } catch (e) {
    // Continue to return epoch
  }

  console.error(`  Unable to parse date: ${label}`);
  return new Date(0); // Return epoch if parsing fails
};

const handlePeriodChange = (period) => {
setCurrentPeriod(period);


const transformedData = transformDataByPeriod(
  originalChartData || chartData, 
  period
);

setChartData(transformedData);
if (chartRef.current) {
  chartRef.current.update();
}
};

const handleDateRangeChange = (range) => {

if (!range || !range.start || !range.end) {
  setDateRange({ start: null, end: null });
  // Restore the chart to its original, unfiltered state
  if (originalChartData) {
    setChartData(originalChartData);
  }
} else {
  
  setDateRange(range);

  const fromDate = standardizeDate(range.start);
  const toDate = standardizeDate(range.end);
  
  if (!fromDate || !toDate) {
    console.error('Invalid date range provided:', range);
    return;
  }
  
  if (originalChartData) {
    const filteredData = filterDataByDateRange(
      originalChartData, 
      { from: fromDate, to: toDate }
    );
    setChartData(filteredData);
  }
}
if (chartRef.current) {
  chartRef.current.update();
}
};

const filterDataByDateRange = (data, range) => {
if (!range.from || !range.to) return data;

// console.log("Filtering data by range:", range);

// Create deep copy to avoid modifying the original data
const filteredData = {
  labels: [...data.labels],
  datasets: data.datasets.map(ds => ({...ds, data: [...ds.data]}))
};

// Ensure from and to are Date objects
const startDate = range.from instanceof Date ? range.from : new Date(range.from);
const endDate = range.to instanceof Date ? range.to : new Date(range.to);

// console.log("Date range:", startDate, "to", endDate);

// Build filtered data based on date range
const filteredIndices = [];

for (let i = 0; i < data.labels.length; i++) {
  try {
    const dateStr = data.labels[i];
    // Use standardized parsing function
    const date = parseChartDate(dateStr);
    
    // Only include dates that fall within our range
    if (date >= startDate && date <= endDate) {
      filteredIndices.push(i);
    }
  } catch (e) {
    // console.warn(`Failed to parse date at index ${i}: ${data.labels[i]}`, e);
  }
}

// If no data points match the filter, return original data with warning
if (filteredIndices.length === 0) {
  console.warn("No data points found in the selected date range", data.labels);
  return {
    labels: [],
    datasets: data.datasets.map(dataset => ({ ...dataset, data: [] }))
  };
}

// console.log(`Filtered from ${data.labels.length} to ${filteredIndices.length} points`);

// Create filtered data with only points in the date range
return {
  labels: filteredIndices.map(i => data.labels[i]),
  datasets: data.datasets.map(dataset => ({
    ...dataset,
    data: filteredIndices.map(i => dataset.data[i])
  }))
};
};

const handleGoBack = () => {
// Check if this is a chatbot chart based on the ID


if (isChatbotChart) {
  // For chatbot charts, just reset to the original data without showing drop zone
  setCurrentPeriod('None');
  if (originalChartData) {
    setChartData(originalChartData);
  }
} else {
  // For regular report builder charts, show drop zone
  
  setCurrentPeriod('None');
  if (originalChartData) {
    setChartData(originalChartData);
  }
}
};

const handleDataSelect = (selectedData, newAxisInfo) => {
console.log("Selected Data:", selectedData);
console.log("Axis Info:", newAxisInfo);
setAxisInfo(newAxisInfo);
setError(null);

if (selectedData && selectedData.length > 0) {
  if (element.type === 'table') {
    setData(selectedData);
    onUpdate(element.id, { data: selectedData });
    // Notify parent about data change for slicers
    if (onDataUpdate) {
      onDataUpdate(selectedData);
    }
  } else {
    // Check if we have valid axis configuration before processing
    const { xAxis, yAxis } = newAxisInfo || {};
    const xAxisArray = Array.isArray(xAxis) ? xAxis : [xAxis].filter(Boolean);
    const yAxisArray = Array.isArray(yAxis) ? yAxis : [yAxis].filter(Boolean);
    
    if (xAxisArray.length > 0 && yAxisArray.length > 0) {
      processChartData(selectedData, newAxisInfo);
    } else {
      console.log("No valid axis configuration, skipping chart processing");
      setError("Please configure both X-axis and Y-axis before generating the chart.");
    }
    
    // Notify parent about data change for slicers
    if (onDataUpdate) {
      onDataUpdate(selectedData);
    }
  }
} else {
  setError("No data returned from the query. Please check your selection and try again.");
}
};





// Update the processChartData function to handle both old and new formats
const processChartData = (selectedData, axisConfig) => {
console.log("Processing Chart Data: ", selectedData);
console.log("Axis Config: ", axisConfig);

setError(null);

// Validate input data
if (!selectedData || !Array.isArray(selectedData) || selectedData.length === 0) {
console.log("No data provided, skipping chart processing");
return; // Don't throw error, just return early
}

// Extract stackBy from axisConfig
let { xAxis, yAxis, orderBy, groupByColumns, stackBy } = axisConfig;

// Ensure arrays
const xAxisArray = Array.isArray(xAxis) ? xAxis : [xAxis].filter(Boolean);
const yAxisArray = Array.isArray(yAxis) ? yAxis : [yAxis].filter(Boolean);
const stackByArray = Array.isArray(stackBy) ? stackBy : [stackBy].filter(Boolean);

// Validate axis configuration
if (xAxisArray.length === 0) {
console.log("No X-axis configuration, skipping chart processing");
return; // Don't throw error, just return early
}
if (yAxisArray.length === 0) {
console.log("No Y-axis configuration, skipping chart processing");
return; // Don't throw error, just return early
}

const isIntelligentGrouping = xAxisArray.some(x => x.hasOwnProperty('grouping')) ||
yAxisArray.some(y => y.hasOwnProperty('aggregation'));

let processedData = selectedData;

try {
let labels, datasets;

if (isIntelligentGrouping) {
  // Pass stackByArray to the processing function
  [labels, datasets] = processIntelligentGroupingData(selectedData, xAxisArray, yAxisArray, stackByArray);
} else {
  const isAggregatedData = selectedData[0] && selectedData[0].hasOwnProperty('period');
  if (isAggregatedData) {
    [labels, datasets] = processAggregatedData(selectedData, yAxisArray);
  } else {
    [labels, datasets] = processRegularData(selectedData, xAxisArray, yAxisArray, groupByColumns, stackByArray);
  }
}

if (!datasets || datasets.length === 0) {
  throw new Error("No valid data available for the selected columns. Please ensure Y-axis columns contain numeric data.");
}

// Validate that datasets contain valid data
const hasValidData = datasets.some(dataset => 
  dataset.data && dataset.data.length > 0 && 
  dataset.data.some(value => value !== null && value !== undefined && !isNaN(value))
);

if (!hasValidData) {
  // Try a simple fallback processing
  console.log("Attempting fallback data processing...");
  [labels, datasets] = processSimpleData(selectedData, xAxisArray, yAxisArray);
  
  if (!datasets || datasets.length === 0) {
    throw new Error("No valid numeric data found in the selected Y-axis columns. Please check your data selection.");
  }
}




const newChartData = { labels, datasets, rawData: selectedData };
setChartData(newChartData);
setOriginalChartData(newChartData); // Store original data for period transformations
onUpdate(element.id, { chartData: newChartData, axisInfo: axisConfig });
} catch (error) {
// console.error('Error processing chart data:', error);
setError(`Error processing data: ${error.message}. Please check if the selected columns are compatible with the chart type.`);
return;
}
};

// Add new function to process intelligent grouping data
const processIntelligentGroupingData = (rawData, xAxisArray, yAxisArray, stackBy = []) => {
console.log("Processing intelligent grouping data:", { rawData, xAxisArray, yAxisArray });

if (!rawData || !Array.isArray(rawData) || rawData.length === 0) {
throw new Error("No data provided");
}

// Group data based on X-axis grouping
const grouped = {};

rawData.forEach(row => {
// Create grouping key based on X-axis configuration
const groupKey = xAxisArray.map(x => {
// Handle both path format and direct column name
let columnName;
if (x.path && x.path.includes('.')) {
columnName = x.path.split('.').pop();
} else if (x.columnName) {
columnName = x.columnName;
} else {
columnName = x.path || x;
}

let value = row[columnName];
  
  // Apply grouping logic if specified
  if (x.grouping && x.grouping !== 'none' && value !== null && value !== undefined) {
    value = applyGroupingLogic(value, x.grouping, x.analysis);
  }
  
  return value || 'N/A';
}).join('|');

if (!grouped[groupKey]) {
  grouped[groupKey] = [];
}
grouped[groupKey].push(row);
});

// Extract labels
const labels = Object.keys(grouped);

// Handle stackedColumn with stackBy
if (element.type === 'stackedColumn' && stackBy && stackBy.length > 0) {
// Combine all stackBy fields to create a composite stack key
const stackFields = stackBy.map(sb => {
if (sb.path && sb.path.includes('.')) {
return sb.path.split('.').pop();
} else if (sb.columnName) {
return sb.columnName;
} else {
return sb.path || sb;
}
});

// Get unique combinations of stackBy values
const stackValues = [
  ...new Set(
    rawData.map(row =>
      stackFields.map(field => row[field] ?? 'N/A').join('|')
    )
  )
].filter(v => v != null);

// Create one dataset for each unique stack combination
const datasets = stackValues.map((stackValue, stackIndex) => {
  const stackParts = stackValue.split('|');
  // For each X-axis category, get the Y-axis value for this stack segment
  const data = labels.map(label => {
    // Filter rows for this X-axis category AND stack combination
    const rows = grouped[label].filter(row =>
      stackFields.every((field, i) => (row[field] ?? 'N/A') === stackParts[i])
    );

    // Sum all Y-axis values for this combination
    let totalValue = 0;
    yAxisArray.forEach(y => {
      let yColumnName;
      if (y.path && y.path.includes('.')) {
        yColumnName = y.path.split('.').pop();
      } else if (y.columnName) {
        yColumnName = y.columnName;
      } else {
        yColumnName = y.path || y;
      }
      
      const values = rows.map(row => row[yColumnName]).filter(v => v !== null && v !== undefined);

      if (values.length > 0) {
        if (y.aggregation) {
          totalValue += applyAggregationLogic(values, y.aggregation);
        } else {
          totalValue += values.reduce((sum, val) => sum + (parseFloat(val) || 0), 0);
        }
      }
    });

    return totalValue;
  });

  const color = colorPalette[stackIndex % colorPalette.length];

  return {
    label: stackValue.replace(/\|/g, ' | '), // Show all stack fields in legend
    data: data,
    backgroundColor: `${color}CC`,
    borderColor: color,
    borderWidth: 1,
    stack: 'stack1',
  };
});

return [labels, datasets];
}

// Process Y-axis data with aggregation
const datasets = yAxisArray.map((y, index) => {
let columnName;
if (y.path && y.path.includes('.')) {
columnName = y.path.split('.').pop();
} else if (y.columnName) {
columnName = y.columnName;
} else {
columnName = y.path || y;
}

const data = labels.map(label => {
  const rows = grouped[label];
  const values = rows.map(row => row[columnName]).filter(v => v !== null && v !== undefined);
  
  // Apply aggregation if specified
  if (y.aggregation && values.length > 0) {
    return applyAggregationLogic(values, y.aggregation);
  } else if (values.length > 0) {
    // Default to first value if no aggregation
    return parseFloat(values[0]) || values[0];
  } else {
    return 0;
  }
});

const color = colorPalette[index % colorPalette.length];

return {
  label: columnName,
  data: data,
  backgroundColor: getChartBackgroundColor(element.type, index, data.length, color),
  borderColor: getBorderColor(element.type, color),
  borderWidth: 2,
  fill: element.type === 'area',
  tension: 0.4,
};
});

return [labels, datasets];
};

// Add simple data processing function as fallback
const processSimpleData = (selectedData, xAxisArray, yAxisArray) => {
console.log("Processing simple data:", { selectedData, xAxisArray, yAxisArray });

if (!selectedData || selectedData.length === 0) {
return [[], []];
}

// Get X-axis column name
let xColumnName;
if (xAxisArray[0]) {
if (xAxisArray[0].path && xAxisArray[0].path.includes('.')) {
xColumnName = xAxisArray[0].path.split('.').pop();
} else if (xAxisArray[0].columnName) {
xColumnName = xAxisArray[0].columnName;
} else {
xColumnName = xAxisArray[0].path || xAxisArray[0];
}
}

// Get Y-axis column names
const yColumnNames = yAxisArray.map(y => {
if (y.path && y.path.includes('.')) {
return y.path.split('.').pop();
} else if (y.columnName) {
return y.columnName;
} else {
return y.path || y;
}
});

// Extract labels from X-axis
const labels = [...new Set(selectedData.map(row => row[xColumnName]).filter(v => v !== null && v !== undefined))];

// Create datasets for each Y-axis column
const datasets = yColumnNames.map((yColumnName, index) => {
const data = labels.map(label => {
const matchingRows = selectedData.filter(row => row[xColumnName] === label);
const values = matchingRows.map(row => row[yColumnName]).filter(v => v !== null && v !== undefined);

if (values.length === 0) return 0;
  
  // Try to parse as numbers
  const numericValues = values.map(v => parseFloat(v)).filter(v => !isNaN(v));
  if (numericValues.length > 0) {
    return numericValues.reduce((sum, val) => sum + val, 0);
  }
  
  return values.length; // Fallback to count
});

const color = colorPalette[index % colorPalette.length];

return {
  label: yColumnName,
  data: data,
  backgroundColor: getChartBackgroundColor(element.type, index, data.length, color),
  borderColor: getBorderColor(element.type, color),
  borderWidth: 2,
  fill: element.type === 'area',
  tension: 0.4,
};
});

return [labels, datasets];
};

// Add grouping logic function
const applyGroupingLogic = (value, groupingType, analysis) => {
if (analysis.type === 'date') {
const date = new Date(value);
if (isNaN(date.getTime())) return value;

switch (groupingType) {
  case 'day':
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  case 'week':
    const weekStart = new Date(date);
    const day = weekStart.getDay();
    const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
    weekStart.setDate(diff);
    return `Week of ${weekStart.toISOString().split('T')[0]}`;
  case 'month':
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  case 'quarter':
    const quarter = Math.floor(date.getMonth() / 3) + 1;
    return `${date.getFullYear()}-Q${quarter}`;
  case 'year':
    return date.getFullYear().toString();
  default:
    return value;
}
} else if (analysis.type === 'continuous' && groupingType.startsWith('range_')) {
// Implement range grouping logic here if needed
return value;
}

return value;
};

// Add aggregation logic function
const applyAggregationLogic = (values, aggregationType) => {
if (!values || values.length === 0) {
return 0;
}

const numericValues = values.map(v => parseFloat(v)).filter(v => !isNaN(v));

switch (aggregationType) {
case 'sum':
return numericValues.reduce((sum, val) => sum + val, 0);
case 'avg':
case 'average':
return numericValues.length > 0 ? numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length : 0;
case 'count':
return values.length;
case 'min':
return numericValues.length > 0 ? Math.min(...numericValues) : 0;
case 'max':
return numericValues.length > 0 ? Math.max(...numericValues) : 0;
case 'distinct':
return new Set(values).size;
default:
return numericValues.length > 0 ? numericValues.reduce((sum, val) => sum + val, 0) : values.length;
}
};

// Add missing processAggregatedData function
const processAggregatedData = (selectedData, yAxis) => {
const labels = selectedData.map((item) => item.period);
const metrics = yAxis.map((y) => {
if (y.path && y.path.includes('.')) {
return y.path.split(".")[1];
} else if (y.columnName) {
return y.columnName;
} else {
return y.path || y;
}
});

const datasets = metrics.flatMap((metric, metricIndex) => {
if (
selectedData[0][metric] &&
typeof selectedData[0][metric] === "string"
) {
try {
const parsedData = selectedData.map((item) =>
JSON.parse(item[metric])
);
const highestData = parsedData.map(
(item) => parseFloat(item.highest) || 0
);
const lowestData = parsedData.map(
(item) => parseFloat(item.lowest) || 0
);
const averageData = parsedData.map(
(item) => parseFloat(item.average) || 0
);

const colors = getColors(3);
    const baseIndex = metricIndex * 3;

    return [
      {
        label: `${metric} (Highest)`,
        data: highestData,
        backgroundColor: colors[baseIndex] + "80",
        borderColor: colors[baseIndex],
        borderWidth: 2,
        fill: element.type === "area",
      },
      {
        label: `${metric} (Lowest)`,
        data: lowestData,
        backgroundColor: colors[baseIndex + 1] + "80",
        borderColor: colors[baseIndex + 1],
        borderWidth: 2,
        fill: element.type === "area",
      },
      {
        label: `${metric} (Average)`,
        data: averageData,
        backgroundColor: colors[baseIndex + 2] + "80",
        borderColor: colors[baseIndex + 2],
        borderWidth: 2,
        fill: element.type === "area",
      },
    ];
  } catch (error) {
    // console.error(`Error parsing data for ${metric}:`, error);
    return [];
  }
} else {
  const data = selectedData.map((item) => parseFloat(item[metric]) || 0);
  const color = colorPalette[metricIndex % colorPalette.length];
  return [
    {
      label: metric,
      data: data,
      backgroundColor: color + "80",
      borderColor: color,
      borderWidth: 2,
      fill: element.type === "area",
    },
  ];
}
});

return [labels, datasets];
};

// Add missing processRegularData function
const processRegularData = (
selectedData,
xAxisArray,
yAxis,
groupByColumns
) => {
let groupedData = selectedData;

if (groupByColumns && groupByColumns.length > 0) {
const groupByPaths = groupByColumns.map((col) => col.path);
groupedData = Object.values(
selectedData.reduce((acc, row) => {
const key = groupByPaths
.map((path) => {
if (path.includes('.')) {
return row[path.split(".")[1]];
} else {
return row[path];
}
})
.join("|");
if (!acc[key]) {
acc[key] = { ...row };
} else {
yAxis.forEach((y) => {
if (y.aggregationFunction) {
const [, column] = y.path.split("(");
const [col1, col2] = args
.slice(0, -1)
.split(",")
.map((s) => s.trim());
const [, column1] = col1.split(".");
const [, column2] = col2.split(".");

yData = labels.map((label) => {
            const matchingRows = groupedData.filter((row) =>
              xAxisArray.some((x) => {
                let xColumn;
                if (x.path && x.path.includes('.')) {
                  xColumn = x.path.split(".")[1];
                } else if (x.columnName) {
                  xColumn = x.columnName;
                } else {
                  xColumn = x.path || x;
                }
                return row[xColumn] === label;
              })
            );

            const value1 = matchingRows.reduce(
              (sum, row) => sum + (parseFloat(row[column1]) || 0),
              0
            );
            const value2 = matchingRows.reduce(
              (sum, row) => sum + (parseFloat(row[column2]) || 0),
              0
            );

            switch (y.aggregationFunction) {
              case "ADD":
                return value1 + value2;
              case "SUBTRACT":
                return value1 - value2;
              case "MULTIPLY":
                return value1 * value2;
              case "DIVIDE":
                return value2 !== 0 ? value1 / value2 : 0;
              case "PERCENTAGE":
                return value2 !== 0 ? (value1 / value2) * 100 : 0;
              default:
                return 0;
            }
          });
        } else if (y.aggregationFunction === "COUNT_BY") {
          const [countColumn, byColumn] = y.path
            .match(/\((.*?)\)/)[1]
            .split(",")
            .map((s) => s.trim());
          const [, countColumnName] = countColumn.split(".");
          const [, byColumnName] = byColumn.split(".");

          yData = labels.map((label) => {
            const matchingRows = groupedData.filter((row) =>
              xAxisArray.some((x) => {
                let xColumn;
                if (x.path && x.path.includes('.')) {
                  xColumn = x.path.split(".")[1];
                } else if (x.columnName) {
                  xColumn = x.columnName;
                } else {
                  xColumn = x.path || x;
                }
                return row[xColumn] === label;
              })
            );

            const uniqueValues = new Set(
              matchingRows.map((row) => row[byColumnName])
            );
            return uniqueValues.size;
          });
        } else {
          let yColumn;
          if (y.path && y.path.includes('.')) {
            yColumn = y.path.split(".")[1];
          } else if (y.columnName) {
            yColumn = y.columnName;
          } else {
            yColumn = y.path || y;
          }
          
          yData = labels.map((label) => {
            const matchingRows = groupedData.filter((row) =>
              xAxisArray.some((x) => {
                let xColumn;
                if (x.path && x.path.includes('.')) {
                  xColumn = x.path.split(".")[1];
                } else if (x.columnName) {
                  xColumn = x.columnName;
                } else {
                  xColumn = x.path || x;
                }
                return row[xColumn] === label;
              })
            );

            switch (y.aggregationFunction) {
              case "SUM":
                return matchingRows.reduce(
                  (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
                  0
                );
              case "AVG":
                return matchingRows.length > 0
                  ? matchingRows.reduce(
                      (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
                      0
                    ) / matchingRows.length
                  : 0;
              case "COUNT":
                return matchingRows.length;
              case "MIN":
                return matchingRows.length > 0
                  ? Math.min(
                      ...matchingRows.map(
                        (row) => parseFloat(row[yColumn]) || 0
                      )
                    )
                  : 0;
              case "MAX":
                return matchingRows.length > 0
                  ? Math.max(
                      ...matchingRows.map(
                        (row) => parseFloat(row[yColumn]) || 0
                      )
                    )
                  : 0;
              default:
                return matchingRows.length > 0
                  ? matchingRows.reduce(
                      (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
                      0
                    ) / matchingRows.length
                  : 0;
            }
          });
        }
      }
  )}
    return acc;
  }, {})
);
}

// Determine base X column (first X field)
let baseXColumn = (() => {
  const x = xAxisArray[0];
  if (!x) return undefined;
  if (x.path && x.path.includes('.')) return x.path.split('.')[1];
  if (x.columnName) return x.columnName;
  return x.path || x;
})();

// Build labels from base X column
let labels = baseXColumn
  ? [...new Set(groupedData.map((row) => row[baseXColumn]).filter((v) => v !== undefined && v !== null))]
  : [];

// Concatenate labels if enabled
if (element?.customizations?.concatLabels?.enabled && Array.isArray(element.customizations.concatLabels.columns) && element.customizations.concatLabels.columns.length > 0 && baseXColumn) {
  const sep = element.customizations.concatLabels.separator || ' - ';
  const cols = element.customizations.concatLabels.columns as any[];
  // Map base label -> first composite we encounter
  const compositeByBase: Record<string, string> = {};
  groupedData.forEach((row: any) => {
    const base = String(row[baseXColumn]);
    if (!compositeByBase[base]) {
      const parts = [row[baseXColumn], ...cols.filter((c) => c !== baseXColumn).map((c) => row[c]).filter((v) => v !== undefined && v !== null && v !== '')];
      compositeByBase[base] = parts.join(sep);
    }
  });
  labels = labels.map((l) => compositeByBase[String(l)] || String(l));
}

const datasets = yAxis
.map((y, index) => {
let yData;

if (
    ["ADD", "SUBTRACT", "MULTIPLY", "DIVIDE", "PERCENTAGE"].includes(
      y.aggregationFunction
    )
  ) {
    const [func, args] = y.path.split("(");
    const [col1, col2] = args
      .slice(0, -1)
      .split(",")
      .map((s) => s.trim());
    const [, column1] = col1.split(".");
    const [, column2] = col2.split(".");

    yData = labels.map((label) => {
      const matchingRows = groupedData.filter((row) =>
        xAxisArray.some((x) => {
          let xColumn;
          if (x.path && x.path.includes('.')) {
            xColumn = x.path.split(".")[1];
          } else if (x.columnName) {
            xColumn = x.columnName;
          } else {
            xColumn = x.path || x;
          }
          return row[xColumn] === label;
        })
      );

      const value1 = matchingRows.reduce(
        (sum, row) => sum + (parseFloat(row[column1]) || 0),
        0
      );
      const value2 = matchingRows.reduce(
        (sum, row) => sum + (parseFloat(row[column2]) || 0),
        0
      );

      switch (y.aggregationFunction) {
        case "ADD":
          return value1 + value2;
        case "SUBTRACT":
          return value1 - value2;
        case "MULTIPLY":
          return value1 * value2;
        case "DIVIDE":
          return value2 !== 0 ? value1 / value2 : 0;
        case "PERCENTAGE":
          return value2 !== 0 ? (value1 / value2) * 100 : 0;
        default:
          return 0;
      }
    });
  } else if (y.aggregationFunction === "COUNT_BY") {
    const [countColumn, byColumn] = y.path
      .match(/\((.*?)\)/)[1]
      .split(",")
      .map((s) => s.trim());
    const [, countColumnName] = countColumn.split(".");
    const [, byColumnName] = byColumn.split(".");

    yData = labels.map((label) => {
      const matchingRows = groupedData.filter((row) =>
        xAxisArray.some((x) => {
          let xColumn;
          if (x.path && x.path.includes('.')) {
            xColumn = x.path.split(".")[1];
          } else if (x.columnName) {
            xColumn = x.columnName;
          } else {
            xColumn = x.path || x;
          }
          return row[xColumn] === label;
        })
      );

      const uniqueValues = new Set(
        matchingRows.map((row) => row[byColumnName])
      );
      return uniqueValues.size;
    });
  } else {
    let yColumn;
    if (y.path && y.path.includes('.')) {
      yColumn = y.path.split(".")[1];
    } else if (y.columnName) {
      yColumn = y.columnName;
    } else {
      yColumn = y.path || y;
    }
    
    yData = labels.map((label) => {
      const matchingRows = groupedData.filter((row) =>
        xAxisArray.some((x) => {
          let xColumn;
          if (x.path && x.path.includes('.')) {
            xColumn = x.path.split(".")[1];
          } else if (x.columnName) {
            xColumn = x.columnName;
          } else {
            xColumn = x.path || x;
          }
          return row[xColumn] === label;
        })
      );

      switch (y.aggregationFunction) {
        case "SUM":
          return matchingRows.reduce(
            (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
            0
          );
        case "AVG":
          return matchingRows.length > 0
            ? matchingRows.reduce(
                (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
                0
              ) / matchingRows.length
            : 0;
        case "COUNT":
          return matchingRows.length;
        case "MIN":
          return matchingRows.length > 0
            ? Math.min(
                ...matchingRows.map(
                  (row) => parseFloat(row[yColumn]) || 0
                )
              )
            : 0;
        case "MAX":
          return matchingRows.length > 0
            ? Math.max(
                ...matchingRows.map(
                  (row) => parseFloat(row[yColumn]) || 0
                )
              )
            : 0;
        default:
          return matchingRows.length > 0
            ? matchingRows.reduce(
                (sum, row) => sum + (parseFloat(row[yColumn]) || 0),
                0
              ) / matchingRows.length
            : 0;
      }
    });
  }

  if (y.aggregationFunction === "PERCENTAGE") {
    yData = yData.map((value) => Math.min(Math.max(value, 0), 100));
  }

  if (yData.every((val) => val === null || isNaN(val))) {
    // console.error(
    //   `No valid numeric data available for ${y.path}. Please check your selection.`
    // );
    return null;
  }

  const color = colorPalette[index % colorPalette.length];

  const isPercentage = y.aggregationFunction === "PERCENTAGE";

  return {
    label: y.path,
    data: yData,
    backgroundColor: getChartBackgroundColor(
      element.type,
      index,
      yData.length,
      color
    ),
    borderColor: getBorderColor(element.type, color),
    borderWidth: 2,
    fill: element.type === "area" || element.type === "stackedBar",
    tension: 0.4,
    ...(element.type === "barLine" && index > 0 && { type: "line" }),
    isPercentage: isPercentage,
  };
})
.filter((dataset) => dataset !== null);

return [labels, datasets];
};


const renderChart = () => {

const normalizeColumnName = (col?: string) => {
  if (!col) return col;
  return col.includes('.') ? col.split('.').pop() : col;
};



const isDataEmpty = !chartData || chartData.labels.length === 0 || chartData.datasets.every(ds => ds.data.length === 0);
const isChatbotChart = element.id && typeof element.id === 'string' && element.id.toString().includes('chart-');

const hasDateColumn = detectDateColumns();

const ITEMS_PER_PAGE = 100;
const totalItems = chartData ? chartData.labels.length : 0;
const isPaginated = totalItems > ITEMS_PER_PAGE;
const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

// Function to handle page changes
const handlePageChange = (newPage) => {
  if (newPage >= 0 && newPage < totalPages) {
    setCurrentPage(newPage);
  }
};
let processedChartData = chartData;





const ChartComponent = {
  bar: Bar,
  stackedBar: Bar,
  stackedColumn: Bar, // Stacked column uses Bar
  stripedBar: Bar,
  line: Line,
  lineWithValues: Line,
  area: Line,
  pie: Pie,
  halfPie: Pie,
  hollowPie: Doughnut,
  barLine: BarLineChart,
}[element.type] || Bar;

const xAxisLabel = axisInfo?.xAxis?.[0]?.columnName || axisInfo?.xAxis?.[0]?.label || 'X Axis';
const yAxisLabel = axisInfo?.yAxis?.[0]?.columnName || axisInfo?.yAxis?.[0]?.label || 'Y Axis';

// Get base chart options with customizations
const baseChartOptions = getChartOptions(currentPeriod, xAxisLabel, yAxisLabel, element.customizations, element.title,element.type);

// Apply customizations directly to base options
let finalChartOptions = { ...baseChartOptions };

// Apply element customizations
if (element.customizations) {
  
  // Apply gridlines
  if (element.customizations.gridlines) {
    if (finalChartOptions.scales?.x?.grid) {
      finalChartOptions.scales.x.grid.display = element.customizations.gridlines.visible !== false;
      if (element.customizations.gridlines.color) {
        finalChartOptions.scales.x.grid.color = element.customizations.gridlines.color;
      }
      if (element.customizations.gridlines.style) {
        finalChartOptions.scales.x.grid.borderDash = element.customizations.gridlines.style === 'dashed' ? [5, 5] : 
                                                   element.customizations.gridlines.style === 'dotted' ? [1, 1] : [];
      }
    }
    if (finalChartOptions.scales?.y?.grid) {
      finalChartOptions.scales.y.grid.display = element.customizations.gridlines.visible !== false;
      if (element.customizations.gridlines.color) {
        finalChartOptions.scales.y.grid.color = element.customizations.gridlines.color;
      }
      if (element.customizations.gridlines.style) {
        finalChartOptions.scales.y.grid.borderDash = element.customizations.gridlines.style === 'dashed' ? [5, 5] : 
                                                   element.customizations.gridlines.style === 'dotted' ? [1, 1] : [];
      }
    }
  }
  
  // Apply logarithmic scale
  if (element.customizations.logarithmicScale && finalChartOptions.scales?.y) {
    finalChartOptions.scales.y.type = 'logarithmic';
    finalChartOptions.scales.y.beginAtZero = false;
  }
  
  // Apply background color
  if (element.customizations.backgroundColor) {
    finalChartOptions.backgroundColor = element.customizations.backgroundColor;
  }
  
  // Apply data colors to chart options
  if (element.customizations.dataColors) {
    const dataColors = element.customizations.dataColors;
    
    // Apply colors to datasets if they exist
    if (finalChartOptions.datasets) {
      finalChartOptions.datasets = finalChartOptions.datasets.map((dataset, index) => {
        const newDataset = { ...dataset };
        if (index === 0 && dataColors.primary) {
          newDataset.backgroundColor = dataColors.primary;
          newDataset.borderColor = dataColors.primary;
        } else if (index === 1 && dataColors.secondary) {
          newDataset.backgroundColor = dataColors.secondary;
          newDataset.borderColor = dataColors.secondary;
        } else if (index === 2 && dataColors.accent) {
          newDataset.backgroundColor = dataColors.accent;
          newDataset.borderColor = dataColors.accent;
        }
        return newDataset;
      });
    }
    
    // Apply colors to legend
    finalChartOptions.plugins = {
      ...finalChartOptions.plugins,
      legend: {
        ...finalChartOptions.plugins?.legend,
        labels: {
          ...finalChartOptions.plugins?.legend?.labels,
          usePointStyle: true,
          generateLabels: function(chart) {
            const original = ChartJS.defaults.plugins.legend.labels.generateLabels;
            const labels = original.call(this, chart);
            if (element.customizations.dataColors && element.customizations.dataColors.primary) {
              labels.forEach((label) => {
                label.fillStyle = element.customizations.dataColors.primary;
              });
            }
            return labels;
          }
        }
      }
    };
  }
}

// (Sorting applied later to processedChartData)

// Merge with additional customization options if any
if (customChartOptions) {
  finalChartOptions = { 
    ...finalChartOptions, 
    ...customChartOptions,
    plugins: {
      ...finalChartOptions.plugins,
      ...customChartOptions.plugins
    },
    scales: customChartOptions.scales ? {
      ...finalChartOptions.scales,
      ...customChartOptions.scales
    } : finalChartOptions.scales
  };
}



 const chartSpecificOptions = {
...finalChartOptions,

...( (element.type === "stackedBar" || element.type === "stackedColumn") && {
scales: {
  x: {
    ...finalChartOptions.scales?.x,
    stacked: true, 
  },
  y: {
    ...finalChartOptions.scales?.y,
    stacked: true, 
  },
},
}),
};


if (['pie', 'halfPie', 'hollowPie'].includes(element.type)) {
  delete chartSpecificOptions.scales;
}

if (element.type === 'area') {
  chartSpecificOptions.elements = {
    ...chartSpecificOptions.elements,
    line: { fill: true }
  };
}

// Force a new object reference to ensure Chart.js detects changes
let finalOptions = getChartOptions(
currentPeriod,
element.axisInfo?.xAxis?.[0]?.label || element.xAxisColumn || 'X Axis',
element.axisInfo?.yAxis?.[0]?.label || element.yAxisColumns?.[0] || 'Y Axis',
element.customizations,
element.title,
element.type
);

// Add background color to Chart.js options if specified
if (customChartOptions?.backgroundColor) {
  finalOptions.backgroundColor = customChartOptions.backgroundColor;
}

// Apply customizations from element.customizations
if (element.customizations) {
  // Apply title customizations
  if (element.customizations.title) {
    if (finalOptions.plugins?.title) {
      finalOptions.plugins.title.display = element.customizations.title.visible !== false;
      finalOptions.plugins.title.text = element.customizations.title.text || element.title || 'Chart Title';
      if (element.customizations.title.fontSize) {
        finalOptions.plugins.title.font.size = element.customizations.title.fontSize;
      }
      if (element.customizations.title.color) {
        finalOptions.plugins.title.font.color = element.customizations.title.color;
      }
    }
  }

  // Apply axis titles
  if (element.customizations.axisTitles) {
    if (element.customizations.axisTitles.xAxis && finalOptions.scales?.x?.title) {
      finalOptions.scales.x.title.text = element.customizations.axisTitles.xAxis.text || xAxisLabel;
      finalOptions.scales.x.title.display = element.customizations.axisTitles.xAxis.visible !== false;
      if (element.customizations.axisTitles.xAxis.fontSize) {
        finalOptions.scales.x.title.font.size = element.customizations.axisTitles.xAxis.fontSize;
      }
      if (element.customizations.axisTitles.xAxis.color) {
        finalOptions.scales.x.title.font.color = element.customizations.axisTitles.xAxis.color;
      }
    }
    
    if (element.customizations.axisTitles.yAxis && finalOptions.scales?.y?.title) {
      finalOptions.scales.y.title.text = element.customizations.axisTitles.yAxis.text || yAxisLabel;
      finalOptions.scales.y.title.display = element.customizations.axisTitles.yAxis.visible !== false;
      if (element.customizations.axisTitles.yAxis.fontSize) {
        finalOptions.scales.y.title.font.size = element.customizations.axisTitles.yAxis.fontSize;
      }
      if (element.customizations.axisTitles.yAxis.color) {
        finalOptions.scales.y.title.font.color = element.customizations.axisTitles.yAxis.color;
      }
    }
  }

  // Apply gridlines
  if (element.customizations.gridlines) {
    if (finalOptions.scales?.x?.grid) {
      finalOptions.scales.x.grid.display = element.customizations.gridlines.visible !== false;
      if (element.customizations.gridlines.color) {
        finalOptions.scales.x.grid.color = element.customizations.gridlines.color;
      }
      if (element.customizations.gridlines.style) {
        finalOptions.scales.x.grid.borderDash = element.customizations.gridlines.style === 'dashed' ? [5, 5] : 
                                               element.customizations.gridlines.style === 'dotted' ? [1, 1] : [];
      }
    }
    if (finalOptions.scales?.y?.grid) {
      finalOptions.scales.y.grid.display = element.customizations.gridlines.visible !== false;
      if (element.customizations.gridlines.color) {
        finalOptions.scales.y.grid.color = element.customizations.gridlines.color;
      }
      if (element.customizations.gridlines.style) {
        finalOptions.scales.y.grid.borderDash = element.customizations.gridlines.style === 'dashed' ? [5, 5] : 
                                               element.customizations.gridlines.style === 'dotted' ? [1, 1] : [];
      }
    }
  }

  // Apply background color
  if (element.customizations.backgroundColor) {
    finalOptions.backgroundColor = element.customizations.backgroundColor;
  }

  // Apply data colors - IMPORTANT: Apply to chartData before rendering
  if (element.customizations.dataColors && element.customizations.dataColors.primary) {
    const primaryColor = element.customizations.dataColors.primary;
    if (chartData && chartData.datasets) {
      chartData.datasets = chartData.datasets.map((dataset) => {
        const newDataset = { ...dataset };
        
        // Apply primary color to all datasets
        newDataset.backgroundColor = primaryColor;
        newDataset.borderColor = primaryColor;
        
        return newDataset;
      });
    }
  }

  // Apply legend customizations
  if (element.customizations.legend) {
    if (finalOptions.plugins?.legend) {
      finalOptions.plugins.legend.display = element.customizations.legend.visible !== false;
      if (element.customizations.legend.position) {
        finalOptions.plugins.legend.position = element.customizations.legend.position;
      }
      if (element.customizations.legend.fontSize) {
        finalOptions.plugins.legend.labels.font.size = element.customizations.legend.fontSize;
      }
      if (element.customizations.legend.color) {
        finalOptions.plugins.legend.labels.color = element.customizations.legend.color;
      }
    }
  }

  // Apply font sizes
  if (element.customizations.fontSizes) {
    if (element.customizations.fontSizes.axis && finalOptions.scales?.x?.ticks) {
      finalOptions.scales.x.ticks.font.size = element.customizations.fontSizes.axis;
    }
    if (element.customizations.fontSizes.axis && finalOptions.scales?.y?.ticks) {
      finalOptions.scales.y.ticks.font.size = element.customizations.fontSizes.axis;
    }
    if (element.customizations.fontSizes.labels && finalOptions.plugins?.legend?.labels) {
      finalOptions.plugins.legend.labels.font.size = element.customizations.fontSizes.labels;
    }
  }

  // Apply axis tick label customizations (individual X and Y axis styling)
  if (element.customizations.axisTicks) {
    // X-Axis tick labels
    if (element.customizations.axisTicks.xAxis && finalOptions.scales?.x?.ticks) {
      if (element.customizations.axisTicks.xAxis.fontSize) {
        finalOptions.scales.x.ticks.font = {
          ...finalOptions.scales.x.ticks.font,
          size: element.customizations.axisTicks.xAxis.fontSize
        };
      }
      if (element.customizations.axisTicks.xAxis.color) {
        finalOptions.scales.x.ticks.color = element.customizations.axisTicks.xAxis.color;
      }
      if (element.customizations.axisTicks.xAxis.fontWeight) {
        finalOptions.scales.x.ticks.font = {
          ...finalOptions.scales.x.ticks.font,
          weight: element.customizations.axisTicks.xAxis.fontWeight
        };
      }
    }
    // Y-Axis tick labels
    if (element.customizations.axisTicks.yAxis && finalOptions.scales?.y?.ticks) {
      if (element.customizations.axisTicks.yAxis.fontSize) {
        finalOptions.scales.y.ticks.font = {
          ...finalOptions.scales.y.ticks.font,
          size: element.customizations.axisTicks.yAxis.fontSize
        };
      }
      if (element.customizations.axisTicks.yAxis.color) {
        finalOptions.scales.y.ticks.color = element.customizations.axisTicks.yAxis.color;
      }
      if (element.customizations.axisTicks.yAxis.fontWeight) {
        finalOptions.scales.y.ticks.font = {
          ...finalOptions.scales.y.ticks.font,
          weight: element.customizations.axisTicks.yAxis.fontWeight
        };
      }
    }
  }

  // Apply scale customizations
  if (element.customizations.scale) {
    if (element.customizations.scale.logarithmic && finalOptions.scales?.y) {
      finalOptions.scales.y.type = 'logarithmic';
    }
  }

  // Apply logarithmic scale from new structure
  if (element.customizations.logarithmicScale && finalOptions.scales?.y) {
    finalOptions.scales.y.type = 'logarithmic';
  }

  // Apply axis visibility
  if (element.customizations.axisVisibility) {
    if (finalOptions.scales?.x) {
      finalOptions.scales.x.display = element.customizations.axisVisibility.xAxis !== false;
    }
    if (finalOptions.scales?.y) {
      finalOptions.scales.y.display = element.customizations.axisVisibility.yAxis !== false;
    }
  }

  // Apply data labels & positioning
  if (element.customizations.dataLabels) {
    if (finalOptions.plugins?.datalabels) {
       const isStackedChart = ['stackedBar', 'stackedColumn'].includes(element.type);
      const showLabels = element.customizations.dataLabels.visible;
      
      // For stacked charts, show labels on individual segments that have enough space
      if (isStackedChart) {
        const customFontSize = element.customizations.dataLabels.fontSize || 11;
        
        finalOptions.plugins.datalabels.display = (context: any) => {
          if (!showLabels) return false;
          
          const value = context.dataset.data[context.dataIndex];
          if (value === 0 || value === null || value === undefined) return false;
          
          
          const meta = context.chart.getDatasetMeta(context.datasetIndex);
          const element = meta.data[context.dataIndex];
          
          if (!element) return false;
          
          
          let segmentHeight = 0;
          if (element.height !== undefined && element.height !== null) { 
            segmentHeight = Math.abs(element.height);
          } else if (element.base !== undefined && element.y !== undefined) {
            segmentHeight = Math.abs(element.y - element.base);
          }
          
          const segmentWidth = element.width || 0;
          
          const minPixelHeight = customFontSize + 6; // + padding
          const minPixelWidth = 20;
          
          return segmentHeight >= minPixelHeight && segmentWidth >= minPixelWidth;
        };
        
        finalOptions.plugins.datalabels.font = (context: any) => {
          const bar = context.chart.getDatasetMeta(context.datasetIndex).data[context.dataIndex];
          if (!bar || bar.width < 5) return { size: 0 };
          
          const maxFontSize = customFontSize;
          const minFontSize = 5;
          const availableWidth = bar.width;
          const dynamicSize = Math.floor((availableWidth - 5) / 1.2);
          const finalSize = Math.max(minFontSize, Math.min(dynamicSize, maxFontSize));
          
          return {
            size: finalSize,
            family: 'Inter, sans-serif',
          };
        };
        
        finalOptions.plugins.datalabels.anchor = 'center';
        finalOptions.plugins.datalabels.align = 'center';
        
      } else {
        finalOptions.plugins.datalabels.display = showLabels;
        
        if (element.customizations.dataLabels.fontSize) {
          finalOptions.plugins.datalabels.font = { size: element.customizations.dataLabels.fontSize };
        }
      }
      
      if (element.customizations.dataLabels.color) {
        finalOptions.plugins.datalabels.color = element.customizations.dataLabels.color;
      }
      
      // Number formatting for label text
      const units = element.customizations?.valueFormat?.units || 'auto';
      const formatAuto = (n: number) => {
        if (Math.abs(n) >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + 'B';
        if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
        if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(1) + 'K';
        return n.toLocaleString();
      };
      
      const formatValue = (num: number) => {
        if (isNaN(num)) return num;
        
        if (units === 'none') return num.toLocaleString();
        if (units === 'auto') return formatAuto(num);
        if (units === 'K' || units === 'thousands') return (num / 1_000).toFixed(1) + 'K';
        if (units === 'M' || units === 'millions') return (num / 1_000_000).toFixed(1) + 'M';
        if (units === 'B' || units === 'billions') return (num / 1_000_000_000).toFixed(1) + 'B';
        return num.toLocaleString();
      };

      // For ALL charts (including stacked), show individual segment values, NOT sums
      finalOptions.plugins.datalabels.formatter = (value: any) => {
        const num = Number(value);
        if (isNaN(num)) return value;
        return formatValue(num);
      };
      
      // Position handling for non-stacked charts only
      if (!isStackedChart && element.customizations.dataLabels.position) {
        const pos = element.customizations.dataLabels.position;
        if (pos === 'top') {
          finalOptions.plugins.datalabels.anchor = 'end';
          finalOptions.plugins.datalabels.align = 'top';
        } else if (pos === 'bottom') {
          finalOptions.plugins.datalabels.anchor = 'start';
          finalOptions.plugins.datalabels.align = 'bottom';
        } else if (pos === 'center') {
          finalOptions.plugins.datalabels.anchor = 'center';
          finalOptions.plugins.datalabels.align = 'center';
        }
      }
    }
  }

  // Apply tooltip customizations
  if (element.customizations.tooltip) {
    if (finalOptions.plugins?.tooltip) {
      if (element.customizations.tooltip.backgroundColor) {
        finalOptions.plugins.tooltip.backgroundColor = element.customizations.tooltip.backgroundColor;
      }
      if (element.customizations.tooltip.transparency !== undefined) {
        const bgColor = element.customizations.tooltip.backgroundColor || '#000000';
        const rgba = hexToRgba(bgColor, element.customizations.tooltip.transparency);
        finalOptions.plugins.tooltip.backgroundColor = rgba;
      }
    }
  }
  
  // Label density & units
  if (element.customizations.valueFormat?.units && finalOptions.scales?.y?.ticks) {
    const units = element.customizations.valueFormat.units;
    // Only apply custom formatting if not 'none'
    if (units !== 'none') {
      finalOptions.scales.y.ticks.callback = function(value: any) {
        const num = Number(value);
        if (isNaN(num)) return value;
        
        if (units === 'auto') {
          if (Math.abs(num) >= 1_000_000_000) return (num / 1_000_000_000).toFixed(1) + 'B';
          if (Math.abs(num) >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
          if (Math.abs(num) >= 1_000) return (num / 1_000).toFixed(1) + 'K';
          return num.toLocaleString();
        } else if (units === 'K' || units === 'thousands') {
          return (num / 1_000).toFixed(1) + 'K';
        } else if (units === 'M' || units === 'millions') {
          return (num / 1_000_000).toFixed(1) + 'M';
        } else if (units === 'B' || units === 'billions') {
          return (num / 1_000_000_000).toFixed(1) + 'B';
        }
        return num.toLocaleString();
      } as any;
    }
  }
  if (element.customizations.labelDensity && finalOptions.scales?.x?.ticks) {
    finalOptions.scales.x.ticks.maxTicksLimit = element.customizations.labelDensity === 'low' ? 5 : element.customizations.labelDensity === 'medium' ? 10 : undefined;
  }

  // Dynamic axis range & invert
  if (element.customizations.dynamicAxisRange?.enabled && chartData?.datasets?.length) {
    const allValues = chartData.datasets.flatMap((ds: any) => ds.data || []).filter((v: any) => typeof v === 'number');
    if (allValues.length) {
      const min = Math.min(...allValues);
      const max = Math.max(...allValues);
      const pad = (element.customizations.dynamicAxisRange.paddingPercent || 10) / 100;
      finalOptions.scales.y.min = min - (max - min) * pad;
      finalOptions.scales.y.max = max + (max - min) * pad;
    }
  }
  if (element.customizations.invertRange && finalOptions.scales?.y) {
    finalOptions.scales.y.reverse = true;
  }

  // Force Chart.js to recognize the color changes by ensuring the options are properly structured
  if (finalOptions?.plugins?.title?.font) {
    finalOptions.plugins.title.font.color = finalOptions.plugins.title.font.color;
    // Also set the color directly on the title object
    finalOptions.plugins.title.color = finalOptions.plugins.title.font.color;
  }
  if (finalOptions?.scales?.x?.title?.font) {
    finalOptions.scales.x.title.font.color = finalOptions.scales.x.title.font.color;
    // Also set the color directly on the title object
    finalOptions.scales.x.title.color = finalOptions.scales.x.title.font.color;
  }
  if (finalOptions?.scales?.y?.title?.font) {
    finalOptions.scales.y.title.font.color = finalOptions.scales.y.title.font.color;
    // Also set the color directly on the title object
    finalOptions.scales.y.title.color = finalOptions.scales.y.title.font.color;
  }
}





// Apply conditional formatting & data color mapping to chart data if customization options exist

if (customChartOptions && customChartOptions.conditionalFormatting && customChartOptions.conditionalFormatting.enabled && customChartOptions.conditionalFormatting.rules && customChartOptions.conditionalFormatting.rules.length > 0) {
  // Apply conditional formatting logic here
  processedChartData = {
    ...chartData,
    datasets: chartData.datasets.map((dataset, index) => {
      const newDataset = { ...dataset };
      if (newDataset.data) {
        newDataset.backgroundColor = newDataset.data.map((value) => {
          for (const rule of customChartOptions.conditionalFormatting.rules) {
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
          return newDataset.backgroundColor;
        });
      }
      return newDataset;
    })
  };
}

// Apply category color mapping (for categorical datasets like bar/line labels)
if (element?.customizations?.dataColorMap && processedChartData?.labels && processedChartData?.datasets?.length) {
  const colorMap = element.customizations.dataColorMap as any;
  const isLineChart = ['line', 'lineWithValues', 'area'].includes(element.type);
  const isBarLineChart = element.type === 'barLine';
  processedChartData = {
    ...processedChartData,
    datasets: processedChartData.datasets.map((ds: any, idx: number) => {
      const baseColor = element?.customizations?.dataColors?.primary || ds.backgroundColor || 'rgba(150,150,255,0.7)';
      const bg = (processedChartData.labels || []).map((label: any) => {
        const key = String(label);
        return colorMap[key] || baseColor;
      });
      // For barLine charts, non-first datasets are lines
      const isLineDataset = isLineChart || (isBarLineChart && idx > 0);
      return { 
        ...ds, 
        backgroundColor: isLineDataset ? (element.type === 'area' ? `${baseColor}40` : 'transparent') : bg, 
        borderColor: bg, 
        borderWidth: isLineDataset ? 2 : (ds.borderWidth || 0),
        // Preserve the type property for barLine charts
        ...(isBarLineChart && { type: idx === 0 ? 'bar' : 'line' })
      };
    })
  } as any;
}

// If no conditional formatting or mapping, apply single Chart Color (fill) to all datasets
if ((!element?.customizations?.dataColorMap || Object.keys(element.customizations.dataColorMap).length === 0)
  && (!customChartOptions?.conditionalFormatting?.enabled)
  && element?.customizations?.dataColors?.primary
  && processedChartData?.datasets?.length) {
  const col = element.customizations.dataColors.primary as string;
  const isLineChart = ['line', 'lineWithValues', 'area'].includes(element.type);
  const isBarLineChart = element.type === 'barLine';
  processedChartData = {
    ...processedChartData,
    datasets: processedChartData.datasets.map((ds: any, idx: number) => {
      // For barLine charts, preserve line type for non-first datasets
      const isLineDataset = isLineChart || (isBarLineChart && idx > 0);
      return { 
        ...ds, 
        backgroundColor: isLineDataset ? (element.type === 'area' ? `${col}40` : 'transparent') : col, 
        borderColor: col, 
        borderWidth: isLineDataset ? 2 : (ds.borderWidth || 0),
        // Preserve the type property for barLine charts
        ...(isBarLineChart && { type: idx === 0 ? 'bar' : 'line' })
      };
    })
  } as any;
}

// Apply sorting by field/value using processedChartData (mutable)
// if (element?.customizations?.sorting && processedChartData?.labels && processedChartData?.datasets?.length) {
//   const { field, direction } = element.customizations.sorting;
//   if (field && field !== 'none') {
//     let indices: number[] = [];
//     if (field === 'value') {
//       indices = processedChartData.labels.map((_: any, i: number) => i).sort((a: number, b: number) => {
//         const va = Number(processedChartData.datasets[0].data[a] || 0);
//         const vb = Number(processedChartData.datasets[0].data[b] || 0);
//         return (direction || 'asc') === 'asc' ? va - vb : vb - va;
//       });
//     } else {
//       indices = processedChartData.labels.map((_: any, i: number) => i).sort((a: number, b: number) => {
//         const la = String((processedChartData as any).labels[a] ?? '');
//         const lb = String((processedChartData as any).labels[b] ?? '');
//         return (direction || 'asc') === 'asc' ? la.localeCompare(lb) : lb.localeCompare(la);
//       });
//     }
//     processedChartData = {
//       ...processedChartData,
//       labels: indices.map(i => (processedChartData as any).labels[i]),
//       datasets: processedChartData.datasets.map((ds: any) => ({
//         ...ds,
//         data: indices.map(i => ds.data[i])
//       }))
//     } as any;
    
//   }
// }




processedChartData?.datasets?.forEach((ds: any, idx: number) => {
  console.log(`Dataset ${idx}`, {
    label: ds.label,
    type: ds.type,
    dataSample: ds.data?.slice(0, 5),
    isPercentage: ds.isPercentage,
    backgroundColor: Array.isArray(ds.backgroundColor)
      ? 'array'
      : ds.backgroundColor,
    borderColor: ds.borderColor,
  });
});





const orderBy = element?.axisInfo?.orderBy;

if (
  orderBy?.column &&
  orderBy?.direction &&
  processedChartData?.labels?.length &&
  processedChartData?.datasets?.length
) {
  const normalize = (v?: string) =>
    typeof v === 'string'
      ? v.split('.').pop()?.trim().toLowerCase()
      : undefined;

  const targetColumn = normalize(orderBy.column);

  // Try to resolve dataset by label
  let sortDatasetIndex = processedChartData.datasets.findIndex(
    ds => normalize(ds.label) === targetColumn
  );
  const isLabelSort = sortDatasetIndex === -1;
  // Fallback ONLY if not found
  if (sortDatasetIndex === -1) {
    sortDatasetIndex = 0;
  }

  const indices = processedChartData.labels
  .map((_, i) => i)
  .sort((a, b) => {
    // LABEL SORT (ledger_group, category, etc.)
    if (isLabelSort) {
      const la = String(processedChartData.labels[a] ?? '');
      const lb = String(processedChartData.labels[b] ?? '');

      return orderBy.direction === 'desc'
        ? lb.localeCompare(la)
        : la.localeCompare(lb);
    }

    // VALUE SORT (ledger_amount, sales, etc.)
    const va = Number(
      processedChartData.datasets[sortDatasetIndex].data[a] ?? 0
    );
    const vb = Number(
      processedChartData.datasets[sortDatasetIndex].data[b] ?? 0
    );

    return orderBy.direction === 'desc' ? vb - va : va - vb;
  });

  processedChartData = {
    ...processedChartData,
    labels: indices.map(i => processedChartData.labels[i]),
    datasets: processedChartData.datasets.map(ds => ({
      ...ds,
      data: indices.map(i => ds.data[i]),
    })),
  };
}

const finalChartData = isPaginated
  ? (() => {
      const startIndex = currentPage * ITEMS_PER_PAGE;
      const endIndex = startIndex + ITEMS_PER_PAGE;
      return {
        labels: processedChartData.labels.slice(startIndex, endIndex),
        datasets: processedChartData.datasets.map(ds => ({
          ...ds,
          data: ds.data.slice(startIndex, endIndex),
        })),
      };
    })()
  : processedChartData;



if (element.type === "stackedBar" || element.type === "stackedColumn") {
  const colorMap = element?.customizations?.dataColorMap || {};
  const hasCustomColors = Object.keys(colorMap).length > 0;
  
  processedChartData = {
    ...processedChartData,
    datasets: processedChartData.datasets.map((ds, idx) => {
      const datasetLabel = ds.label || `Series ${idx + 1}`;
      const customColor = hasCustomColors ? colorMap[datasetLabel] : null;
      
      return {
        ...ds,
        stack: "stack1",
        backgroundColor: customColor || colorPalette[idx % colorPalette.length],
        borderColor: customColor || colorPalette[idx % colorPalette.length],
      };
    }),
  };
}

// Apply custom colors for line/area charts with multiple datasets
if (['line', 'lineWithValues', 'area'].includes(element.type) && processedChartData?.datasets?.length > 1) {
  const colorMap = element?.customizations?.dataColorMap || {};
  const hasCustomColors = Object.keys(colorMap).length > 0;
  
  if (hasCustomColors) {
    processedChartData = {
      ...processedChartData,
      datasets: processedChartData.datasets.map((ds, idx) => {
        const datasetLabel = ds.label || `Series ${idx + 1}`;
        const customColor = colorMap[datasetLabel];
        
        if (customColor) {
          return {
            ...ds,
            borderColor: customColor,
            backgroundColor: element.type === 'area' ? `${customColor}40` : 'transparent',
            pointBackgroundColor: customColor,
          };
        }
        return ds;
      }),
    };
  }
}

const pieChartData = {
  labels: chartData.labels,
  datasets: [{
    data: chartData.datasets[0].data,
    backgroundColor: (() => {
      // Check if we have custom colors from the dataColorMap
      const colorMap = element?.customizations?.dataColorMap || {};
      const hasCustomColors = Object.keys(colorMap).length > 0;
      
      if (hasCustomColors) {
        // Use custom colors from the color map
        return chartData.labels.map((label: string, idx: number) => {
          const key = String(label);
          return colorMap[key] || colorPalette[idx % colorPalette.length];
        });
      }
      
      // Fall back to unique generated colors
      return getUniqueColors(chartData.datasets[0].data.length);
    })(),
    borderColor: 'rgba(255, 255, 255, 1)',
    borderWidth: 2,
    isPercentage: chartData.datasets[0].isPercentage,
  }],
};

// Calculate total for percentage computation in pie legend
const pieTotal = pieChartData.datasets[0].data.reduce((a, b) => a + b, 0);
const stopPropagation = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

const pieOptions = {
  ...chartSpecificOptions,
  plugins: {
    ...chartSpecificOptions.plugins,
    legend: {
      display: false, // Hide default legend, we'll show custom one
    },
    tooltip: {
      enabled: true,
      ...chartSpecificOptions.plugins.tooltip,
      callbacks: {
        label: function(context) {
          const label = context.label || '';
          const value = context.raw;
          const percentage = ((value / context.dataset.data.reduce((a, b) => a + b, 0)) * 100).toFixed(2);
          return `${label}: ${value.toLocaleString()} (${percentage}%)`;
        }
      }
    }
  },
  ...(element.type === 'halfPie' && {
    rotation: -90,
    circumference: 180,
  }),
};

if (element.customizations?.title?.color && pieOptions.plugins?.title) {
  pieOptions.plugins.title.color = element.customizations.title.color;

  // Also sync font color (Chart.js v4 compatibility)
  pieOptions.plugins.title.font = {
    ...pieOptions.plugins.title.font,
    color: element.customizations.title.color,
  };
}

if (element.customizations?.tooltip && pieOptions.plugins?.tooltip) {
  const bg =
    element.customizations.tooltip.backgroundColor || '#000000';

  if (element.customizations.tooltip.transparency !== undefined) {
    pieOptions.plugins.tooltip.backgroundColor = hexToRgba(
      bg,
      element.customizations.tooltip.transparency
    );
  } else {
    pieOptions.plugins.tooltip.backgroundColor = bg;
  }
}
// Check if this is a pie chart type
const isPieChartType = ['pie', 'halfPie', 'hollowPie'].includes(element.type);

const formatValueByUnits = (value: any, units: string = 'auto') => {
  const num = Number(value);
  if (isNaN(num)) return value;

  const trim = (n: number) =>
    n.toFixed(2).replace(/\.?0+$/, '');

  switch (units) {
    case 'none':
      return num.toLocaleString();

    case 'K':
    case 'thousands':
      return trim(num / 1_000) + 'K';

    case 'M':
    case 'millions':
      return trim(num / 1_000_000) + 'M';

    case 'B':
    case 'billions':
      return trim(num / 1_000_000_000) + 'B';

    case 'auto':
    default:
      if (Math.abs(num) >= 1_000_000_000) return trim(num / 1_000_000_000) + 'B';
      if (Math.abs(num) >= 1_000_000) return trim(num / 1_000_000) + 'M';
      if (Math.abs(num) >= 1_000) return trim(num / 1_000) + 'K';
      return num.toLocaleString();
  }
};

return (
   <div className="relative w-full h-full overflow-hidden"
     style={{
       // Apply wrapper-level drop shadow to guarantee visibility even if inner card blends
       filter: element.customizations?.shadow?.enabled 
         ? `drop-shadow(0 ${element.customizations.shadow.offset || 2}px ${element.customizations.shadow.blur || 6}px ${element.customizations.shadow.color || 'rgba(0,0,0,0.25)'})` 
         : 'none'
     }}
   >
    {/* Main chart container */}
    <div className="w-full h-full relative overflow-hidden">
      <div 
        id={`chart-${element.id}`} 
        className={`relative w-full h-full rounded-lg shadow-sm overflow-visible ${element.customizations?.backgroundColor ? 'custom-chart-background' : ''}`}
        style={{ 
          backgroundColor: element.customizations?.backgroundColor || 'transparent',
          opacity: element.customizations?.transparency !== undefined ? element.customizations.transparency : 1,
          borderRadius: element.customizations?.border?.radius ? `${element.customizations.border.radius}px` : '0',
          border: element.customizations?.border?.color ? `${element.customizations.border.width || 1}px solid ${element.customizations.border.color}` : 'none',
          boxShadow: element.customizations?.shadow?.enabled ? `0 ${element.customizations.shadow.offset || 2}px ${element.customizations.shadow.blur || 6}px ${element.customizations.shadow.color || 'rgba(0,0,0,0.25)'}` : 'none',
          filter: element.customizations?.shadow?.enabled 
            ? `drop-shadow(0 ${element.customizations.shadow.offset || 2}px ${element.customizations.shadow.blur || 6}px ${element.customizations.shadow.color || 'rgba(0,0,0,0.25)'})` 
            : 'none'
        }}
        data-background-color={element.customizations?.backgroundColor || 'transparent'}
      >
        <ChartControls 
          onPeriodChange={handlePeriodChange}
          onGoBack={handleGoBack}
          currentPeriod={currentPeriod}
          onDateRangeChange={handleDateRangeChange}
           hasDateColumn={hasDateColumn}
          isChatbotChart={isChatbotChart}
          dateRange={dateRange}
          onDownloadChart={onDownloadChart}
        />
        

        
        <div className="w-full h-full p-2 pt-8 flex flex-col">
          <div className="flex-1 min-h-0">
            {isDataEmpty ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500">No data available for the given date range.</p>
              </div>
            ) : (
              <>
                 {/* Main chart wrapper: flex for chart + legend side-by-side (scrollable container fix) */}
                <div className={`flex w-full h-full ${isPieChartType ? 'items-center justify-center gap-4' : 'flex-col'}`}>
                
                  {/* Chart Canvas Container */}
                  <div className={`flex items-center justify-center ${isPieChartType ? 'w-3/4 h-full' : 'w-full h-full'}`}>
                {(() => {
                  // Final data just before render; force fill color when requested
                  const isBarChart = ['bar', 'stackedBar', 'stackedColumn', 'stripedBar', 'barLine'].includes(element.type);
                  let renderData: any =['pie', 'halfPie', 'hollowPie'].includes(element.type) ? pieChartData : finalChartData;
                  const hasRules = !!customChartOptions?.conditionalFormatting?.enabled;
                  const hasMap = !!(element?.customizations?.dataColorMap && Object.keys(element.customizations.dataColorMap).length > 0);
                  const chartColor = element?.customizations?.dataColors?.primary;
                  const isStackedChart = element.type === 'stackedBar' || element.type === 'stackedColumn';
                  
                  // Apply single primary color if set and no other overrides
                  const isLineType = ['line', 'lineWithValues', 'area'].includes(element.type);
                  const isBarLineType = element.type === 'barLine';
                  if (!['pie', 'halfPie', 'hollowPie'].includes(element.type) && chartColor && !hasRules && !hasMap && renderData?.datasets) {
                    renderData = {
                      ...renderData,
                      datasets: renderData.datasets.map((ds: any, idx: number) => {
                        // For barLine charts, non-first datasets are lines
                        const isLineDataset = isLineType || (isBarLineType && idx > 0);
                        return {
                          ...ds,
                          backgroundColor: isLineDataset ? (element.type === 'area' ? `${chartColor}40` : 'transparent') : chartColor,
                          borderColor: chartColor,
                          borderWidth: isLineDataset ? 2 : (ds.borderWidth || 0),
                          // Preserve the type property for barLine charts
                          ...(isBarLineType && { type: idx === 0 ? 'bar' : 'line' })
                        };
                      })
                    } as any;
                  }
                  
                  
                  // For stacked bar/column charts, apply colors per dataset (series)
                  if (isStackedChart && hasMap && renderData?.datasets) {
                    const colorMap = element.customizations.dataColorMap as any;
                    renderData = {
                      ...renderData,
                      datasets: renderData.datasets.map((ds: any, idx: number) => {
                        const datasetLabel = ds.label || `Series ${idx + 1}`;
                        const customColor = colorMap[datasetLabel];
                        const fallbackColor = colorPalette[idx % colorPalette.length];
                        const finalColor = customColor || fallbackColor;
                        return {
                          ...ds,
                          backgroundColor: finalColor,
                          borderColor: finalColor,
                          borderWidth: 1,
                          stack: 'stack1'
                        };
                      })
                    } as any;
                  }
                  // For non-stacked charts, apply category mapping if exists
                  else if (!['pie', 'halfPie', 'hollowPie'].includes(element.type) && !isStackedChart && hasMap && renderData?.datasets) {
                    const colorMap = element.customizations.dataColorMap as any;
                    const base = chartColor || (renderData.datasets[0]?.backgroundColor as any) || '#9694FF';
                    renderData = {
                      ...renderData,
                      datasets: renderData.datasets.map((ds: any, dsIdx: number) => {
                        const baseFill = Array.isArray(ds.backgroundColor) ? ds.backgroundColor : undefined;
                        const bg = (renderData.labels || []).map((label: any, idx: number) => {
                          const key = String(label);
                          const mapped = colorMap[key];
                          if (mapped) return mapped;
                          return baseFill ? (baseFill[idx] || base) : base;
                        });
                        // For barLine charts, non-first datasets are lines
                        const isLineDataset = isLineType || (isBarLineType && dsIdx > 0);
                        return { 
                          ...ds, 
                          backgroundColor: isLineDataset ? (element.type === 'area' ? `${base}40` : 'transparent') : bg, 
                          borderColor: bg, 
                          borderWidth: isLineDataset ? 2 : (ds.borderWidth || 0),
                          // Preserve the type property for barLine charts
                          ...(isBarLineType && { type: dsIdx === 0 ? 'bar' : 'line' })
                        };
                      })
                    } as any;
                  }
                  
                  // For pie charts, render with custom legend on the right
                 if (isPieChartType) {
  return (
    <div className="flex w-full h-full items-center gap-4">
      
      {/* ================= PIE CHART (NO SCROLL) ================= */}
      <div className="flex-[5.6] h-full flex items-center justify-center">
    <ChartComponent
      key={`chart-${element.id}-${element.type}-${chartUpdateTrigger}`}
      ref={chartRef}
      data={renderData}
      options={pieOptions}
      redraw={false}
      {...(element.customizations?.altText
        ? { 'aria-label': element.customizations.altText }
        : {})}
    />
  </div>

      {/* ================= SCROLLABLE LEGEND ONLY ================= */}
      <div
        className="w-42 h-full border-l pl-8 overscroll-contain"
        onMouseDown={stopPropagation}
        onPointerDown={stopPropagation}
         onWheel={stopPropagation}
        >
        <div className="h-full overflow-y-auto pr-2 space-y-1.5">

          {pieChartData.labels.map((label: string, idx: number) => {
            const value = pieChartData.datasets[0].data[idx];
            const percentage =
              pieTotal > 0
                ? ((value / pieTotal) * 100).toFixed(1)
                : '0';

            const bgColor = Array.isArray(
              pieChartData.datasets[0].backgroundColor
            )
              ? pieChartData.datasets[0].backgroundColor[idx]
              : pieChartData.datasets[0].backgroundColor;


            return (
              <div
                key={idx}
                className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-50"
              >
                {/* Color */}
                <div
                  className="w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: bgColor }}
                />

                {/* LABEL (priority) */}
                <div className="flex-1 min-w-0">
                  <div
                    className="text-xs font-medium text-gray-700 truncate"
                    title={label}
                  >
                    {label}
                  </div>
                </div>

                {/* VALUE */}
                <div className="flex-shrink-0 text-right whitespace-nowrap">
                  <span className="text-xs font-semibold text-gray-800">
                    {formatValueByUnits(value, element.customizations?.valueFormat?.units)}
                  </span>
                </div>
              </div>
            );
          })}

        </div>
      </div>
    </div>
  );
}

                  
                  return (
       
                <ChartComponent
                  key={`chart-${element.id}-${element.type}-${chartUpdateTrigger}`}
                  ref={chartRef}
                  data={renderData}
                  options={finalOptions}
                  redraw={false}
                  {...(element.customizations?.altText ? { 'aria-label': element.customizations.altText } : {})}
                  style={{ maxHeight: element.customizations?.maxHeight && element.customizations.maxHeight > 0 ? `${element.customizations.maxHeight}px` : undefined }}
                    />
                  );
                })()}
                  

                {/* Small multiples grid */}
                {element.customizations?.smallMultiples?.enabled && element.customizations?.smallMultiples?.groupBy && Array.isArray(element.chartData?.rawData) && element.chartData.rawData.length > 0 && (
                  <div className="w-full mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                    {(() => {
                      const g = element.customizations.smallMultiples.groupBy;
                      const rows = element.chartData.rawData as any[];
                      const groups = Array.from(new Set(rows.map(r => r[g])));
                      const maxY = Math.max(...processedChartData.datasets.flatMap((ds: any) => ds.data).filter((n: any) => typeof n === 'number'));
                      return groups.map((val) => {
                        const sub = rows.filter(r => r[g] === val);
                        // Build simple chart data (reuse base x/y columns if possible)
                        const xLabel = baseXColumn || 'x';
                        const yCol = (axisInfo?.yAxis?.[0]?.columnName) || (axisInfo?.yAxis?.[0]?.path?.split('.')?.pop());
                        const labelsSM = sub.map(r => r[xLabel]).slice(0, 12);
                        const dataSM = sub.map(r => Number(r[yCol] || 0)).slice(0, 12);
                        const smData = { labels: labelsSM, datasets: [{ label: String(val), data: dataSM, backgroundColor: '#8B5CF6' }] } as any;
                        const smOptions = {
                          ...finalOptions,
                          scales: { x: { ...finalOptions.scales?.x }, y: { ...finalOptions.scales?.y, suggestedMax: maxY } }
                        } as any;
                        const Comp = ChartComponent;
                        return (
                          <div key={String(val)} className="p-2 border rounded">
                            <div className="text-xs font-medium mb-1">{String(val)}</div>
                            <Comp data={smData} options={smOptions} />
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
                </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
   

  </div>
);
};

const renderChartOrDropZone = () => {


// Check if we have valid chart data
const hasValidChartData = chartData && 
                         chartData.labels && 
                         chartData.labels.length > 0 && 
                         chartData.datasets && 
                         chartData.datasets.length > 0 &&
                         chartData.datasets.some(ds => ds.data && ds.data.length > 0);

if (!showDropZone && chartData ) {
  return renderChart();
} else if (error) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-red-100 p-4 rounded-lg">
      <p className="text-red-600">{error}</p>
    </div>
  );
} else if (isChatbotChart) {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 p-4 rounded-lg">
      <p className="text-gray-600">Chart data unavailable</p>
    </div>
  );
} else {
  // Use QuickChartDropZone for all chart types
  return (
    <div className="w-full h-full bg-gray-50 rounded-lg overflow-auto">
      <QuickChartDropZone
        onDataSelect={(selectedData, newAxisInfo) => {
          handleDataSelect(selectedData, newAxisInfo);
          setShowDropZone(false);
        }}
        chartType={element.type}
        axisInfo={axisInfo}
      />
    </div>
  );
}
};

// Update the detectDateColumns function to check only axis columns
const detectDateColumns = () => {
  // If no chart data or axis info is available, return false
  if (!originalChartData || !originalChartData.labels || originalChartData.labels.length === 0) {
    return false;
  }

  // NEW: Check the actual data assigned to axes, not all data
  // Get the column names from axisInfo
  const xAxisColumns = Array.isArray(axisInfo?.xAxis) 
    ? axisInfo.xAxis.map(x => x.columnName || x.label || x.path?.split('.').pop()).filter(Boolean)
    : [];

  const yAxisColumns = Array.isArray(axisInfo?.yAxis)
    ? axisInfo.yAxis.map(y => y.columnName || y.label || y.path?.split('.').pop()).filter(Boolean)
    : [];

  // Combine all axis columns
  const axisColumns = [...xAxisColumns, ...yAxisColumns];

  // If we have raw data from the source, check those specific columns
  if (element.data && Array.isArray(element.data) && element.data.length > 0) {
    const sampleRow = element.data[0];
    
    // Check if any of the axis columns contain date values
    for (const columnName of axisColumns) {
      if (columnName in sampleRow) {
        const value = sampleRow[columnName];
        if (value && typeof value === 'string') {
          // Check various date formats
          const dateRegex = /^\d{4}-\d{2}(-\d{2})?$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}\/\d{2}\/\d{2}$|^\d{2}-\d{2}-\d{4}$/;
          if (dateRegex.test(value)) {
            console.log(`Date column detected: ${columnName} with value: ${value}`);
            return true;
          }
          
          // Try parsing as a date
          const parsedDate = new Date(value);
          if (!isNaN(parsedDate.getTime()) && value.match(/\d{4}/)) {
            console.log(`Date column detected (parsed): ${columnName} with value: ${value}`);
            return true;
          }
        }
      }
    }
  }

  // Fallback: Check if labels themselves are dates (for already processed chart data)
  const dateRegex = /^\d{4}-\d{2}(-\d{2})?$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}\/\d{2}\/\d{2}$|^\d{2}-\d{2}-\d{4}$/;
  const hasDateLabels = originalChartData.labels.some(label => 
    typeof label === 'string' && dateRegex.test(label)
  );

  if (hasDateLabels) {
    console.log('Date detected in chart labels');
    return hasDateLabels;
  }

  // Additional check: If the x-axis column name suggests it's a date
  const dateNamePattern = /(date|time|day|month|year|period|timestamp|created|updated)_?(at)?/i;
  const hasDateColumnName = xAxisColumns.some(col => dateNamePattern.test(col));
  
  if (hasDateColumnName) {
    console.log('Date column detected by name pattern:', xAxisColumns);
    return true;
  }

  return false;
};

switch (element.type) {
case 'table':
return data ? (
<TableElement data={data} />
) : (
<QuickChartDropZone onDataSelect={handleDataSelect} chartType={element.type} axisInfo={axisInfo} />
);
case 'pivotTable':
return data ? (
<CanvasPivotTable data={data} onUpdate={onUpdate} elementId={element.id} />
) : (
<div className="w-full h-full flex items-center justify-center bg-gray-100 p-4 rounded-lg">
<p className="text-gray-600">No data available for pivot table</p>
</div>
);
case 'bar':
case 'stackedBar':
case 'stackedColumn': // <-- Add this line!
case 'stripedBar':
case 'line':
case 'lineWithValues':
case 'area':
case 'pie':
case 'halfPie':
case 'hollowPie':
case 'barLine':
return renderChartOrDropZone();

case 'text':
  return (
    <div
      contentEditable
      suppressContentEditableWarning
      className="w-full h-full p-2 bg-white rounded-lg shadow-sm"
      onBlur={(e) => onUpdate(element.id, { content: e.target.textContent })}
    >
      {element.content || 'Double click to edit'}
    </div>
  );
case 'image':
  return (
    <div className="w-full h-full bg-white rounded-lg shadow-sm overflow-hidden">
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
              onUpdate(element.id, { imageUrl: e.target.result });
            };
            reader.readAsDataURL(file);
          }
        }}
        className="absolute inset-0 opacity-0 cursor-pointer"
      />
      {element.imageUrl ? (
        <img
          src={element.imageUrl}
          alt=""
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center border-2 border-dashed border-gray-300 text-gray-400">
          Click to upload image
        </div>
      )}
    </div>
  );
case 'shape':
  return (
    <div
      className="w-full h-full bg-blue-500 rounded-lg"
      style={{ clipPath: element.shape === 'circle' ? 'circle(50% at 50% 50%)' : 'none' }}
    />
  );
case 'emoji':
  return (
    <div className="w-full h-full flex items-center justify-center text-6xl bg-white rounded-lg shadow-sm">
      {element.content || '😊'}
    </div>
  );
default:
  return <div>Unsupported element type</div>;
}
}

export default ElementRenderer;