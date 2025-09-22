// @ts-nocheck
import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, LogarithmicScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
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

// Helper function to format values based on units
const formatValue = (value: number, units: string = 'auto', decimals: number = 0, numberFormat: string = 'general'): string => {
  let formattedValue = value;
  
  // Apply units conversion
  if (units === 'thousands') {
    formattedValue = value / 1000;
  } else if (units === 'millions') {
    formattedValue = value / 1000000;
  } else if (units === 'billions') {
    formattedValue = value / 1000000000;
  }
  
  // Apply number format
  if (numberFormat === 'currency') {
    return new Intl.NumberFormat('en-US', { 
      style: 'currency', 
      currency: 'USD',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(formattedValue);
  } else if (numberFormat === 'percentage') {
    return new Intl.NumberFormat('en-US', { 
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(formattedValue / 100);
  } else if (numberFormat === 'scientific') {
    return formattedValue.toExponential(decimals);
  } else if (numberFormat === 'number') {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(formattedValue);
  }
  
  // Default general format
  if (units !== 'auto') {
    const suffix = units === 'thousands' ? 'K' : units === 'millions' ? 'M' : units === 'billions' ? 'B' : '';
    return formattedValue.toFixed(decimals) + suffix;
  }
  
  return value.toLocaleString();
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
const [showCalendar, setShowCalendar] = useState(false);

const DateRangeButton = () => {
const [isOpen, setIsOpen] = useState(false);

return (
  <div className="relative">
    <button
      onClick={() => setIsOpen(!isOpen)}
      className="bg-white border border-gray-200 rounded-md py-1 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      {dateRange.start && dateRange.end
        ? `${dateRange.start} - ${dateRange.end}`
        : "Select Date Range"
      }
    </button>
    
    {isOpen && (
      <div className="absolute left-0 mt-2 z-30 flex flex-col gap-1 p-2 bg-white rounded-lg shadow-lg ">
        <DateRangeCalendar
          onDateRangeChange={(range) => {
            onDateRangeChange(range);
            setIsOpen(false);
          }}
        />
        {dateRange.start && dateRange.end && (
          <button
            onClick={() => {
              onDateRangeChange({ start: null, end: null });
              setIsOpen(false);
            }}
            className=" px-3 py-1.5 bg-red-500 text-white text-sm font-semibold rounded-md hover:bg-red-600 transition-colors"
          >
            Clear Range
          </button>
        )}
      </div>
    )}
  </div>
);
};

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

{hasDateColumn && <DateRangeButton />}
  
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

// Updated chartOptions with period functionality and customizations
const getChartOptions = (period, xAxisLabel, yAxisLabel, customizations = null, elementTitle = null) => {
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
datalabels: {
display: false,
color: '#000000',
font: {
size: 12,
weight: 'normal'
},
anchor: 'end',
align: 'top'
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
      title: function(context) {
        return customizations?.tooltipText || context[0]?.label || '';
      },
      label: function(context) {
        let label = context.label || '';
        if (label) {
          label += ': ';
        }
        if (context.parsed !== null && context.parsed !== undefined) {
          const value = context.parsed.y !== undefined ? context.parsed.y : context.parsed;
          if (context.dataset.isPercentage) {
            label += value.toFixed(2) + '%';
          } else {
            label += (typeof value.toLocaleString === 'function') ? value.toLocaleString() : value;
          }
        }
        return label;
      }
    },
  },
title: {
display: customizations?.title?.visible !== false, // Show title by default unless explicitly disabled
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
// Remove hardcoded align to allow customization to work
}
},
scales: {
x: {
display: true,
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
},
ticks: {
font: {
size: 11,
},
callback: function(value) {

const label = this.getLabelForValue(value);
      
      if (typeof label === 'string' && label.length > 12) {
        return label.substring(0, 12) + '...'; 
      }
      
      return label; // Return the original label if it's short enough
    }
  },
},
y: {
  display: true,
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
  reverse: customizations?.invertRange || false,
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
    callback: function(value, index, values) {
      if (this.chart.data.datasets.some(dataset => dataset.isPercentage)) {
        return value + '%';
      }
      return value.toLocaleString();
    },
  },
},
},
animation: {
duration: 0, // Disable animation to prevent loading effects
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
// Only update for structural changes that require re-rendering
const chart = chartRef.current;
if (chart && typeof chart.update === 'function') {
// Only update for structural changes, not color changes
const hasStructuralChange = element.customizations.maxAreaHeight || 
                           element.customizations.invertRange || 
                           element.customizations.dynamicAxisRange ||
                           element.customizations.labelDensity ||
                           element.customizations.sorting?.field !== 'none';
                           
if (hasStructuralChange) {
// Use a very subtle update
chart.update('none');
}
}
}
}, [element.customizations]);



useEffect(() => {
setCurrentPage(0);
}, [originalChartData, currentPeriod, dateRange]);
// Use filtered data when available, otherwise use original data
const effectiveData = filteredData || data;

// Initialize component
useEffect(() => {
setIsInitialized(true);
}, []);

// Reprocess chart data when filtered data changes
useEffect(() => {
// Only run if component is initialized and we have both filtered data and valid axis configuration
if (isInitialized &&
filteredData &&
filteredData.length > 0 &&
axisInfo &&
Object.keys(axisInfo).length > 0) {

// Check if we have valid axis configuration before processing
  const { xAxis, yAxis } = axisInfo;
  const xAxisArray = Array.isArray(xAxis) ? xAxis : [xAxis].filter(Boolean);
  const yAxisArray = Array.isArray(yAxis) ? yAxis : [yAxis].filter(Boolean);
  
  if (xAxisArray.length > 0 && yAxisArray.length > 0) {
    console.log("Reprocessing chart with filtered data");
    // Reprocess the chart with filtered data
    processChartData(filteredData, axisInfo);
  } else {
    console.log("Skipping chart reprocessing - no valid axis configuration");
  }
}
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
const dateRegex = /^\d{4}-\d{2}(-\d{2})?$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}\/\d{2}\/\d{2}$/; // Matches YYYY-MM or YYYY-MM-DD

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
// console.warn("Non-string date encountered:", label);
return new Date(label);
}

// console.log("Parsing date:", label);

// Check for DD/MM/YY format (current standard)
if (/^\d{2}\/\d{2}\/\d{2}$/.test(label)) {
const [day, month, year] = label.split('/').map(Number);
const date = new Date(2000 + year, month - 1, day);
// console.log(`  Parsed ${label} as DD/MM/YY:`, date);
return date;
}

// Check for MM/DD/YY format (old format)
if (/^\d{2}\/\d{2}\/\d{2}$/.test(label)) {
const [month, day, year] = label.split('/').map(Number);
const date = new Date(2000 + year, month - 1, day);
// console.log(`  Parsed ${label} as MM/DD/YY:`, date);
return date;
}

// Check for YYYY-MM-DD format
if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
const date = new Date(label);
// console.log(`  Parsed ${label} as YYYY-MM-DD:`, date);
return date;
}

// ISO date format attempt
try {
const date = new Date(label);
if (!isNaN(date.getTime())) {
// console.log(`  Parsed ${label} as standard date:`, date);
return date;
}
} catch (e) {
 // console.error(`Failed to parse date: ${label}`, e);
}

 // console.error(`  Unable to parse date: ${label}`);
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

// Apply ORDER BY
if (orderBy && orderBy.column) {
  const orderIndex = datasets.findIndex(dataset => dataset.label === orderBy.column);
  if (orderIndex !== -1) {
    const sortedIndices = labels.map((_, i) => i).sort((a, b) => {
      const valueA = datasets[orderIndex].data[a];
      const valueB = datasets[orderIndex].data[b];
      return orderBy.direction === 'asc' ? valueA - valueB : valueB - valueA;
    });

    labels = sortedIndices.map(i => labels[i]);
    datasets = datasets.map(dataset => ({
      ...dataset,
      data: sortedIndices.map(i => dataset.data[i])
    }));
  }
}

// Apply customizations-based sorting
if (element.customizations?.sorting?.field && element.customizations.sorting.field !== 'none') {
  let sortedIndices;
  
  if (element.customizations.sorting.field === 'value') {
    // Sort by the first dataset's values
    if (datasets.length > 0) {
      sortedIndices = labels.map((_, i) => i).sort((a, b) => {
        const valueA = datasets[0].data[a];
        const valueB = datasets[0].data[b];
        return element.customizations.sorting.direction === 'asc' ? valueA - valueB : valueB - valueA;
      });
    }
  } else if (element.customizations.sorting.field === 'label') {
    // Sort by labels alphabetically
    sortedIndices = labels.map((_, i) => i).sort((a, b) => {
      const labelA = labels[a];
      const labelB = labels[b];
      return element.customizations.sorting.direction === 'asc' 
        ? labelA.localeCompare(labelB) 
        : labelB.localeCompare(labelA);
    });
  }

  if (sortedIndices) {
    labels = sortedIndices.map(i => labels[i]);
    datasets = datasets.map(dataset => ({
      ...dataset,
      data: sortedIndices.map(i => dataset.data[i])
    }));
  }
}

const newChartData = { labels, datasets };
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

const labels = [
...new Set(
xAxisArray.flatMap((x) => {
let xColumn;
if (x.path && x.path.includes('.')) {
xColumn = x.path.split(".")[1];
} else if (x.columnName) {
xColumn = x.columnName;
} else {
xColumn = x.path || x;
}
return groupedData.map((row) => row[xColumn]);
})
),
];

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

// Slice the data for the current page
const paginatedData = isPaginated ? (() => {
  const startIndex = currentPage * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  
  return {
    labels: chartData.labels.slice(startIndex, endIndex),
    datasets: chartData.datasets.map(dataset => ({
      ...dataset,
      data: dataset.data.slice(startIndex, endIndex)
    }))
  };
})() : chartData;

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
const baseChartOptions = getChartOptions(currentPeriod, xAxisLabel, yAxisLabel, hasDateColumn, element.customizations, element.title);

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

// Get chart options with customizations
let finalOptions = getChartOptions(
currentPeriod,
element.axisInfo?.xAxis?.[0]?.label || element.xAxisColumn || 'X Axis',
element.axisInfo?.yAxis?.[0]?.label || element.yAxisColumns?.[0] || 'Y Axis',
element.customizations,
element.title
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

  // Apply axis color (only to ticks, not gridlines)
  if (element.customizations.axisColor) {
    if (finalOptions.scales?.x?.ticks) {
      finalOptions.scales.x.ticks.color = element.customizations.axisColor;
    }
    if (finalOptions.scales?.y?.ticks) {
      finalOptions.scales.y.ticks.color = element.customizations.axisColor;
    }
    // Don't apply axis color to gridlines - they should use their own color setting
  }

  // Apply conditional formatting or data colors
  if (element.customizations.conditionalFormatting?.enabled && chartData && chartData.datasets) {
    // Apply custom conditional formatting rules
    chartData.datasets.forEach((dataset) => {
      if (dataset.data && Array.isArray(dataset.data)) {
        dataset.backgroundColor = dataset.data.map(val => {
          if (typeof val !== 'number') return element.customizations.dataColors?.primary || '#9694FF';
          
          // Check each rule in order
          for (const rule of element.customizations.conditionalFormatting.rules) {
            let matches = false;
            
            switch (rule.condition) {
              case 'less_than':
                matches = val < rule.value;
                break;
              case 'greater_than':
                matches = val > rule.value;
                break;
              case 'equal_to':
                matches = val === rule.value;
                break;
              case 'between':
                // For between, we'll use the value as the lower bound and add 1000 as upper bound
                matches = val >= rule.value && val <= (rule.value + 1000);
                break;
            }
            
            if (matches) {
              return rule.color;
            }
          }
          
          // Return default color if no rules match
          return element.customizations.dataColors?.primary || '#9694FF';
        });
        
        dataset.borderColor = dataset.backgroundColor;
      }
    });
  } else if (element.customizations.dataColors && element.customizations.dataColors.primary) {
    // Apply standard data colors
    const primaryColor = element.customizations.dataColors.primary;
    if (chartData && chartData.datasets) {
      // Apply colors directly to the datasets without creating new objects
      chartData.datasets.forEach((dataset) => {
        dataset.backgroundColor = primaryColor;
        dataset.borderColor = primaryColor;
      });
    }
    
    // Also apply data color to data labels if they don't have a specific color set
    if (element.customizations.dataLabels && !element.customizations.dataLabels.color) {
      if (finalOptions.plugins?.datalabels) {
        finalOptions.plugins.datalabels.color = primaryColor;
      }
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

  // Apply data labels
  if (element.customizations.dataLabels) {
    if (finalOptions.plugins?.datalabels) {
      finalOptions.plugins.datalabels.display = element.customizations.dataLabels.visible;
      if (element.customizations.dataLabels.fontSize) {
        finalOptions.plugins.datalabels.font.size = element.customizations.dataLabels.fontSize;
      }
      if (element.customizations.dataLabels.color) {
        finalOptions.plugins.datalabels.color = element.customizations.dataLabels.color;
      }
      if (element.customizations.dataLabels.position) {
        finalOptions.plugins.datalabels.anchor = element.customizations.dataLabels.position === 'top' ? 'end' : 
                                                element.customizations.dataLabels.position === 'bottom' ? 'start' : 'center';
        finalOptions.plugins.datalabels.align = element.customizations.dataLabels.position === 'top' ? 'top' : 
                                               element.customizations.dataLabels.position === 'bottom' ? 'bottom' : 'center';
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

  // Apply max area height - this should be a minimum height, not maximum
  if (element.customizations.maxAreaHeight) {
    finalOptions.maintainAspectRatio = false;
    // Don't limit height, just ensure minimum height
  }

  // Apply invert range
  if (element.customizations.invertRange && finalOptions.scales?.y) {
    finalOptions.scales.y.reverse = true;
  }

  // Apply dynamic axis range
  if (element.customizations.dynamicAxisRange && finalOptions.scales?.y) {
    finalOptions.scales.y.beginAtZero = false;
    // Calculate min/max from data for dynamic range
    if (chartData && chartData.datasets && chartData.datasets.length > 0) {
      const allValues = chartData.datasets.flatMap(dataset => dataset.data).filter(val => typeof val === 'number');
      if (allValues.length > 0) {
        const min = Math.min(...allValues);
        const max = Math.max(...allValues);
        const padding = (max - min) * 0.1; // 10% padding
        finalOptions.scales.y.min = Math.max(0, min - padding);
        finalOptions.scales.y.max = max + padding;
      }
    }
  }

  // Apply label density control
  if (element.customizations.labelDensity && finalOptions.scales?.x?.ticks) {
    finalOptions.scales.x.ticks.maxTicksLimit = Math.max(1, Math.floor((element.customizations.labelDensity / 100) * 10));
  }
  if (element.customizations.labelDensity && finalOptions.scales?.y?.ticks) {
    finalOptions.scales.y.ticks.maxTicksLimit = Math.max(1, Math.floor((element.customizations.labelDensity / 100) * 10));
  }

  // Apply small multiples
  if (element.customizations.smallMultiples && chartData && chartData.datasets) {
    // Create multiple datasets for small multiples
    const originalDataset = chartData.datasets[0];
    if (originalDataset && originalDataset.data.length > 0) {
      // Split data into groups for small multiples (e.g., every 3 data points)
      const groupSize = Math.max(1, Math.floor(originalDataset.data.length / 3));
      const newDatasets = [];
      
      for (let i = 0; i < originalDataset.data.length; i += groupSize) {
        const groupData = originalDataset.data.slice(i, i + groupSize);
        
        newDatasets.push({
          ...originalDataset,
          data: groupData,
          label: `Group ${Math.floor(i / groupSize) + 1}`,
          backgroundColor: `hsl(${(Math.floor(i / groupSize) * 60) % 360}, 70%, 60%)`
        });
      }
      
      // Update chart data with multiple datasets
      chartData.datasets = newDatasets;
    }
  }

  // Apply shadow effects
  if (element.customizations.shadow && element.customizations.shadow.enabled) {
    finalOptions.plugins = finalOptions.plugins || {};
    finalOptions.plugins.shadow = {
      enabled: true,
      color: element.customizations.shadow.color || '#000000',
      blur: element.customizations.shadow.blur || 4,
      offsetX: element.customizations.shadow.offset || 2,
      offsetY: element.customizations.shadow.offset || 2
    };
  }

  // Apply border radius and color
  if (element.customizations.border && element.customizations.border.visible) {
    finalOptions.plugins = finalOptions.plugins || {};
    finalOptions.plugins.border = {
      enabled: true,
      color: element.customizations.border.color || '#000000',
      width: element.customizations.border.width || 1,
      radius: element.customizations.border.radius || 0
    };
  }

  // Apply transparency
  if (element.customizations.transparency !== undefined && element.customizations.transparency < 1) {
    finalOptions.plugins = finalOptions.plugins || {};
    finalOptions.plugins.transparency = {
      enabled: true,
      alpha: element.customizations.transparency
    };
  }

  // Apply data labels formatting
  if (element.customizations.dataLabels && element.customizations.dataLabels.formatting) {
    if (finalOptions.plugins?.datalabels) {
      if (element.customizations.dataLabels.formatting.bold) {
        finalOptions.plugins.datalabels.font.weight = 'bold';
      }
      if (element.customizations.dataLabels.formatting.italic) {
        finalOptions.plugins.datalabels.font.style = 'italic';
      }
    }
  }

  // Apply value format units and number format
  if (element.customizations.valueFormat) {
    if (finalOptions.scales?.y?.ticks) {
      finalOptions.scales.y.ticks.callback = function(value) {
        const decimals = element.customizations.valueFormat.decimals || 0;
        const numberFormat = element.customizations.valueFormat.numberFormat || 'general';
        const units = element.customizations.valueFormat.units || 'auto';
        
        let formattedValue = value;
        
        // Apply units first
        if (units === 'thousands') {
          formattedValue = value / 1000;
        } else if (units === 'millions') {
          formattedValue = value / 1000000;
        } else if (units === 'billions') {
          formattedValue = value / 1000000000;
        }
        
        // Apply number format
        if (numberFormat === 'currency') {
          return '$' + formattedValue.toFixed(decimals).toLocaleString();
        } else if (numberFormat === 'percentage') {
          return (formattedValue * 100).toFixed(decimals) + '%';
        } else if (numberFormat === 'scientific') {
          return formattedValue.toExponential(decimals);
        } else if (numberFormat === 'number') {
          return formattedValue.toFixed(decimals).toLocaleString();
        } else {
          // General format
          if (units !== 'auto') {
            const unitSuffix = units === 'thousands' ? 'K' : units === 'millions' ? 'M' : units === 'billions' ? 'B' : '';
            return formattedValue.toFixed(decimals) + unitSuffix;
          }
          return formattedValue.toFixed(decimals).toLocaleString();
        }
      };
    }
  }

  // Apply responsive scaling
  if (element.customizations.responsiveScaling !== undefined) {
    finalOptions.responsive = element.customizations.responsiveScaling;
    finalOptions.maintainAspectRatio = !element.customizations.responsiveScaling;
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





// Apply conditional formatting to chart data if customization options exist

let processedChartData = chartData;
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

if (element.type === "stackedBar" || element.type === "stackedColumn") {
  processedChartData = {
    ...processedChartData,
    datasets: processedChartData.datasets.map((ds, idx) => ({
      ...ds,
      stack: "stack1",
      backgroundColor: colorPalette[idx % colorPalette.length],
    })),
  };
}

const pieChartData = {
  labels: chartData.labels,
  datasets: [{
    data: chartData.datasets[0].data,
    backgroundColor: getUniqueColors(chartData.datasets[0].data.length),
    borderColor: 'rgba(255, 255, 255, 1)',
    borderWidth: 2,
    isPercentage: chartData.datasets[0].isPercentage,
  }],
};

const pieOptions = {
  ...chartSpecificOptions,
  plugins: {
    ...chartSpecificOptions.plugins,
    legend: {
      ...chartSpecificOptions.plugins.legend,
      position: 'bottom',
    },
    tooltip: {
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

return (
   <div className="relative w-full h-full overflow-visible">
    {/* Main chart container */}
    <div className="w-full h-full relative overflow-visible">
      <div 
        id={`chart-${element.id}`} 
        className={`relative w-full h-full rounded-lg shadow-sm overflow-visible ${element.customizations?.backgroundColor ? 'custom-chart-background' : ''}`}
        style={{ 
          backgroundColor: element.customizations?.backgroundColor || 'transparent',
          opacity: element.customizations?.transparency !== undefined ? element.customizations.transparency : 1,
          borderRadius: element.customizations?.border?.radius ? `${element.customizations.border.radius}px` : '0',
          border: element.customizations?.border?.color ? `${element.customizations.border.width || 1}px solid ${element.customizations.border.color}` : 'none',
          boxShadow: element.customizations?.shadow?.enabled ? 
            `${element.customizations.shadow.offset || 2}px ${element.customizations.shadow.offset || 2}px ${element.customizations.shadow.blur || 4}px ${element.customizations.shadow.color || '#000000'}` : 
            'none'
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
        
        {/* Filter Icon */}
        {element.customizations?.filterIconToggle && (
          <div className="absolute top-2 right-2 z-10">
            <button 
              className="p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
              title="Filter Options"
            >
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>
        )}

        
        <div 
          className="w-full h-full p-2 pt-8 flex flex-col"
          style={{
            minHeight: element.customizations?.maxAreaHeight ? `${element.customizations.maxAreaHeight}px` : 'auto'
          }}
          role="img"
          aria-label={element.customizations?.altText || `Chart showing ${element.title || 'data visualization'}`}
        >
          <div className="flex-1 min-h-0">
            {isDataEmpty ? (
              <div className="w-full h-full flex items-center justify-center bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-500">No data available for the given date range.</p>
              </div>
            ) : (
              <>
                <ChartComponent
                  key={`chart-${element.id}-${element.type}`}
                  ref={chartRef}
                  data={['pie', 'halfPie', 'hollowPie'].includes(element.type) ? pieChartData : (customChartOptions?.processedChartData || processedChartData)}
                  options={['pie', 'halfPie', 'hollowPie'].includes(element.type) ? pieOptions : finalOptions}
                  redraw={false}
                />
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

const detectDateColumns = () => {
// If no chart data is available, return false
if (!originalChartData || !originalChartData.labels || originalChartData.labels.length === 0) {
return false;
}

// Check if any labels have date-like format
const dateRegex = /^\d{4}-\d{2}(-\d{2})?$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}\/\d{2}\/\d{2}$/;
const hasDateLabels = originalChartData.labels.some(label => 
  typeof label === 'string' && dateRegex.test(label)
);

// If we have access to raw data (for chatbot charts), check there too
if (element.chartData && element.chartData.rawData) {
  const sample = element.chartData.rawData[0];
  if (sample) {
    for (const key in sample) {
      const value = String(sample[key]);
      if (dateRegex.test(value)) {
        return true;
      }
    }
  }
}

return hasDateLabels;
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
<CanvasPivotTable data={data} onUpdate={onUpdate} elementId={element.id} customizations={element.customizations} />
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