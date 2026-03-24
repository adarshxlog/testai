import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { dashboardAPI, SalesData } from '@/services/dashboard.api';
import { Loader2 } from 'lucide-react';

import DashboardFilters, { formatCurrency } from '../components/DashboardFilters';
import { ChartZoomWrapper } from '../../../../components/dashboard/ChartZoomWrapper';
import { ZoomControls } from '../../../../components/dashboard/ZoomControls';
import { useDashboardFilters } from '@/contexts/DashboardFiltersContext';


// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// Draw value labels at the end of each bar (inside, near the tip)
const createBarEndLabelsPlugin = (currencyFormat: "none" | "thousands" | "lakhs" | "crores") => ({
  id: 'barEndLabels',
  afterDatasetsDraw(chart, _args, pluginOptions) {
    const { ctx, data } = chart;
    ctx.save();

    const color = pluginOptions?.color || '#111';
    const fontSize = pluginOptions?.fontSize || 11;

    ctx.fillStyle = color;
    ctx.font = `500 ${fontSize}px Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      if (meta.hidden) return;

      meta.data.forEach((element: any, index: number) => {
        const raw = dataset.data[index] as number;
        if (raw == null) return;

        const x = element.x;
        const y = element.y;
        const isNegative = raw < 0;

        // Place label slightly inside near the bar tip to avoid clipping
        const offset = -8;
        const drawY = isNegative ? y - offset : y + offset;

        const label = formatCurrency(Math.abs(raw), currencyFormat);
        ctx.fillText(label, x, drawY);
      });
    });

    ctx.restore();
  },
});

const CreditNotesPage: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Use persisted filters from context with unique page ID
  const {
    selectedYears,
    selectedMonths,
    currencyFormat,
    setSelectedYears,
    setSelectedMonths,
    setCurrencyFormat,
  } = useDashboardFilters('sales-page-5');

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [customerChartZoom, setCustomerChartZoom] = useState(1);
  const [salespersonChartZoom, setSalespersonChartZoom] = useState(1);

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonths, selectedYears])



  useEffect(() => {
    // Force chart re-render when currency format changes
  }, [currencyFormat]);

  const zoomInCustomerChart = () => setCustomerChartZoom(prev => prev + 0.2);
  const zoomOutCustomerChart = () => setCustomerChartZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomCustomerChart = () => setCustomerChartZoom(1);

  
  const zoomInSalespersonChart = () => setSalespersonChartZoom(prev => prev + 0.2);
  const zoomOutSalespersonChart = () => setSalespersonChartZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomSalespersonChart = () => setSalespersonChartZoom(1);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
 
      
      const response = await dashboardAPI.getSalesDashboard(selectedMonths, selectedYears)


      setDashboardData(response.data);
      setLastUpdated(new Date());
      
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Error fetching sales dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string): string => {
    if (!dateString || dateString === '1970-01-01') return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const handleRefresh = () => {
    fetchDashboardData();
  };

  // Prepare table data from backend
  const tableData = dashboardData?.creditNotesCurrentMonth || [];

  // Prepare chart data for Customer Summary
  const customerSummaryData = dashboardData?.cnSummaryByCustomer || [];
  const customerChartData = {
    labels: customerSummaryData.map((item) => item.customerName.length > 30 ? item.customerName.substring(0, 30) + '...' : item.customerName),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: customerSummaryData.map((item) => item.totalCnAmount),
        backgroundColor: '#62c1e5',
        borderColor: '#20a7db',
        borderWidth: 2,
        barThickness: 40,
      },
    ],
  };

  // Prepare chart data for Salesperson Summary
  const salespersonSummaryData = dashboardData?.cnSummaryBySalesPerson || [];
  const salespersonChartData = {
    labels: salespersonSummaryData.map((item) => item.salesPersonName.length > 20 ? item.salesPersonName.substring(0, 20) + '...' : item.salesPersonName),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: salespersonSummaryData.map((item) => item.cnTotalAmount),
        backgroundColor: '#62c1e5',
        borderColor: '#20a7db',
        borderWidth: 2,
        barThickness: 60,
      },
    ],
  };

  // Calculate dynamic scale for chart based on data
  const getDynamicScale = (data: number[]) => {
    if (data.length === 0) return { min: 0, max: 250000 };

    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);

    // Check if all values are positive or negative
    if (minValue >= 0) {
      // All positive values
      return { min: 0, max: maxValue * 1.1 }; // Add 10% padding
    } else if (maxValue <= 0) {
      // All negative values
      return { min: minValue * 1.1, max: 0 }; // Add 10% padding
    } else {
      // Mixed positive and negative
      return { min: minValue * 1.1, max: maxValue * 1.1 };
    }
  };


  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: null, // disable hover interactions
      intersect: false,
    },
    hover: {
      mode: null, // no hover mode
    },
    scales: {
      y: {
        ...getDynamicScale(customerSummaryData.map(item => item.totalCnAmount)),
        ticks: {
          callback: (value: number) => formatCurrency(Math.abs(value), currencyFormat),
          color: '#000000',
          font: { size: 12 },
        },
        grid: {
          color: 'rgba(0,0,0,0.1)',
          drawBorder: true,
        },
      },
      x: {
        ticks: {
          color: '#666',
          font: { size: 11 },
          maxRotation: 0,
          minRotation: 0,
          autoSkip: false,
          // Split labels by spaces into multiple lines (max 2 words per line)
          callback: function(value: any, index: number) {
            const label = this.getLabelForValue(value);
            if (!label) return '';
            
            const words = label.split(' ');
            const lines: string[] = [];
            
            for (let i = 0; i < words.length; i += 2) {
              lines.push(words.slice(i, i + 2).join(' '));
            }
            
            return lines;
          },
        },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
      datalabels: { display: false },
    },
    backgroundColor: 'transparent',
  };
  

  // Custom options for salesperson chart
  const salespersonChartOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        ...getDynamicScale(salespersonSummaryData.map(item => item.cnTotalAmount)),
      },
    },
  };



  if (loading) {
    return (
      <div className="p-5 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading credit notes data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-5 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-5 bg-gray-100 min-h-screen overflow-y-auto">
      <DashboardFilters
        selectedMonths={selectedMonths}
        selectedYears={selectedYears}
        currencyFormat={currencyFormat}
        loading={loading}
        onMonthsChange={setSelectedMonths}
        onYearsChange={setSelectedYears}
        onCurrencyFormatChange={setCurrencyFormat}
        onRefresh={handleRefresh}
        dashboardType="sales"
      />

      
      {/* Main Table Section */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-5">
        <div className="gradient-primary text-white p-3 text-center font-semibold text-base sm:text-lg">
          Credit Notes for Current Month
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[600px]">
            <thead className="bg-gray-50">
              <tr className="border-b-2 border-gray-200">
                <th className="p-3 text-left font-semibold text-gray-700 border-r border-gray-200">Customer Name</th>
                <th className="p-3 text-left font-semibold text-gray-700 border-r border-gray-200">CN Number</th>
                <th className="p-3 text-left font-semibold text-gray-700 border-r border-gray-200">CN Against Invoice</th>
                <th className="p-3 text-left font-semibold text-gray-700 border-r border-gray-200">Bill Date</th>
                <th className="p-3 text-right font-semibold text-gray-700">Sum of Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {tableData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-gray-500 text-lg">
                    No credit notes data available for current month
                  </td>
                </tr>
              ) : (
                tableData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                    <td className="p-3 border-r border-gray-200" title={row.customerName}>
                      {row.customerName.length > 40 ? row.customerName.substring(0, 40) + '...' : row.customerName}
                    </td>
                    <td className="p-3 border-r border-gray-200">{row.cnNumber}</td>
                    <td className="p-3 border-r border-gray-200">{row.cnAgainstInvoice}</td>
                    <td className="p-3 border-r border-gray-200">{formatDate(row.billDate)}</td>
                    <td className="p-3 text-right font-mono">
                      {row.sumTotalAmount < 0 ? '-' : ''}₹{formatCurrency(Math.abs(row.sumTotalAmount), currencyFormat)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CN Summary by Customer Chart */}
        <div className="flex-1 bg-white rounded-lg p-5 shadow-md">
          <div className="gradient-primary text-white p-3 rounded mb-4 flex items-center justify-between">
            <span className="font-semibold">CN Summary by Customer</span>
            <ZoomControls
              onZoomIn={zoomInCustomerChart}
              onZoomOut={zoomOutCustomerChart}
              onReset={resetZoomCustomerChart}
            />
          </div>
          <div className="h-[220px] sm:h-[300px]">
            {customerSummaryData.length > 0 ? (
              
              <ChartZoomWrapper zoom={customerChartZoom}>
                <Bar key={`customer-${currencyFormat}`} data={customerChartData} options={chartOptions} plugins={[createBarEndLabelsPlugin(currencyFormat)]} />
              </ChartZoomWrapper>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No customer credit notes data available
              </div>
            )}
          </div>
        </div>

        {/* CN Summary by Salesperson Chart */}
        <div className="flex-1 bg-white rounded-lg p-5 shadow-md">
          <div className="gradient-primary text-white p-3 rounded mb-4 flex items-center justify-between">
            <span className="font-semibold">CN Summary by Salesperson</span>
            <ZoomControls
              onZoomIn={zoomInSalespersonChart}
              onZoomOut={zoomOutSalespersonChart}
              onReset={resetZoomSalespersonChart}
            />
          </div>
          <div className="h-[220px] sm:h-[300px]">
            {salespersonSummaryData.length > 0 ? (
              
              <ChartZoomWrapper zoom={salespersonChartZoom}>
                <Bar key={`salesperson-${currencyFormat}`} data={salespersonChartData} options={salespersonChartOptions} plugins={[createBarEndLabelsPlugin(currencyFormat)]} />
              </ChartZoomWrapper>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                No salesperson credit notes data available
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="mt-8 bg-white border border-gray-300 p-4 rounded-lg overflow-x-auto">
        <div className="text-sm text-gray-600 min-w-max">
          <span className="font-medium text-gray-800">Credit Notes Data Summary:</span>
          <span className="ml-2">Current Month Records: {tableData.length}</span>
          <span className="ml-4">Customers with CNs: {customerSummaryData.length}</span>
          <span className="ml-4">Sales Persons with CNs: {salespersonSummaryData.length}</span>
          <span className="ml-4">
            Total CN Amount: ₹{formatCurrency(Math.abs(tableData.reduce((sum, item) => sum + item.sumTotalAmount, 0)), currencyFormat)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default CreditNotesPage;