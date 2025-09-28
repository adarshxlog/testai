import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// TypeScript interfaces
type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores";


// This is a custom plugin to draw the data labels on the chart.
const customDatalabelPlugin = {
  id: 'customDatalabelPlugin',
  afterDatasetsDraw(chart: ChartJS) {
    const { ctx } = chart;
    ctx.save();
    
    // Style for the text
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = '#666';
    ctx.textAlign = 'center';
   
    ctx.textBaseline = 'top';

    // Loop through each bar to draw its value
    chart.getDatasetMeta(0).data.forEach((datapoint, index) => {
      const value = chart.data.datasets[0].data[index] as number;

      const yPos = datapoint.y + 5;
      ctx.fillText(value.toString(), datapoint.x, yPos);
    });
    ctx.restore();
  }
};


const CreditNotesPage: React.FC = () => {
  // Hardcoded table data (set to [] for empty table as in image)
  const tableData = []; 

  // Sample data for charts
  const customerSummaryData = [
    { name: 'BELOW2 IMPACT SOLUTIONS INDIA PRIVATE LIMITED', value: -153400 },
    { name: 'LAVENDEL CONSULTING PRIVATE LIMITED', value: -236000 },
  ];

  const salespersonSummaryData = [
    { name: 'Others', value: -1605390 },
  ];

  const currentDate = new Date("2025-09-23T13:07:53+05:30"); // Matches screenshot time
  const [currencyFormat, setCurrencyFormat] = React.useState<CurrencyFormat>("none");
  const [selectedMonth, setSelectedMonth] = React.useState<number>(currentDate.getMonth() + 1); // September (9)
  const [selectedYear, setSelectedYear] = React.useState<number>(currentDate.getFullYear()); // 2025

  // Currency formatting functions
  const scaleValue = (value: number): number => {
    switch (currencyFormat) {
      case "thousands":
        return value / 1000;
      case "lakhs":
        return value / 100000;
      case "crores":
        return value / 10000000;
      default:
        return value;
    }
  };

  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (value / 1000).toFixed(2) + "K";
      case "lakhs":
        return (value / 100000).toFixed(2) + "L";
      case "crores":
        return (value / 10000000).toFixed(2) + "Cr";
      default:
        return value.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
    }
  };

  const getScaleSuffix = (format: CurrencyFormat): string => {
    switch (format) {
      case "thousands":
        return "K";
      case "lakhs":
        return "L";
      case "crores":
        return "Cr";
      default:
        return "";
    }
  };

  // Month and year options
  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i);

  // Scaled chart data
  const scaledCustomerSummaryData = customerSummaryData.map(item => ({
    name: item.name,
    value: scaleValue(item.value),
  }));

  const scaledSalespersonSummaryData = salespersonSummaryData.map(item => ({
    name: item.name,
    value: scaleValue(item.value),
  }));

  // Chart data for Customer Summary
  const customerChartData = {
    labels: scaledCustomerSummaryData.map((item) => item.name),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: scaledCustomerSummaryData.map((item) => item.value),
        backgroundColor: '#9D6BB3',
        borderColor: '#7B2D8E',
        borderWidth: 2,
        barThickness: 40,
      },
    ],
  };

  // Chart data for Salesperson Summary
  const salespersonChartData = {
    labels: scaledSalespersonSummaryData.map((item) => item.name),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: scaledSalespersonSummaryData.map((item) => item.value),
        backgroundColor: '#9D6BB3',
        borderColor: '#7B2D8E',
        borderWidth: 2,
        barThickness: 60, // Slightly wider for single bar
      },
    ],
  };

  // Chart options (no reverse, no background gradient)
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        min: -250000, 
        max: 0,
        ticks: {
          callback: (value: number) => `${(value / 1000000).toFixed(1)}${getScaleSuffix(currencyFormat)}`,
          color: '#666',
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
          font: { size: 12 },
          maxRotation: 45,
        },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.dataset.label}: ${formatCurrency(context.raw)}`,
        },
      },
    },
    backgroundColor: 'transparent',
  };

  // Custom options for salesperson chart (wider range)
  const salespersonChartOptions = {
    ...chartOptions,
    scales: {
      ...chartOptions.scales,
      y: {
        ...chartOptions.scales.y,
        min: -1700000,
      },
    },
  };

  // Format amount for table
  const formatAmount = (amount: number) => {
    return formatCurrency(amount);
  };

  return (
    <div className="p-5 bg-gray-100 min-h-screen overflow-y-auto">

      {/* Filters Section */}
      <div className="flex items-center bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
        {/* Last updated - Left side */}
        <div className="flex items-center gap-2 text-gray-600 flex-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
          </svg>
          <span className="text-sm font-medium">
            Last updated: 9/23/2025, 1:11:49 PM
          </span>
        </div>

        {/* Right side - Dropdowns and Refresh Button */}
        <div className="flex items-center gap-3">
          {/* Calendar Icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
          </svg>

          {/* Year */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm font-medium bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[80px]"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          {/* Month */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm font-medium bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[120px]"
          >
            {months.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>

          {/* Currency Symbol */}
          <span className="text-gray-500 text-lg font-medium">$</span>

          {/* Currency */}
          <select
            value={currencyFormat}
            onChange={(e) => setCurrencyFormat(e.target.value as CurrencyFormat)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm font-medium bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[120px]"
          >
            <option value="none">None</option>
            <option value="thousands">Thousands</option>
            <option value="lakhs">Lakhs</option>
            <option value="crores">Crores</option>
          </select>

          {/* Refresh Button */}
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium transition-colors duration-200 shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v6h6M20 20v-6h-6M5 19A9 9 0 0119 5M5 5a9 9 0 0114 14"
              />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-5">
        <div className="bg-purple-800 text-white p-3 text-center font-semibold text-lg">
          Credit Notes for Current Month
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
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
                    No data available
                  </td>
                </tr>
              ) : (
                tableData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                    <td className="p-3 border-r border-gray-200">{row.customer}</td>
                    <td className="p-3 border-r border-gray-200">{row.cnNumber}</td>
                    <td className="p-3 border-r border-gray-200">{row.cnAgainstInvoice}</td>
                    <td className="p-3 border-r border-gray-200">{row.billDate}</td>
                    <td className="p-3 text-right font-mono">
                      {row.amount < 0 ? '-' : ''}{formatAmount(row.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts Section */}
      <div className="flex flex-col md:flex-row gap-5">
        {/* CN Summary by Customer Chart */}
        <div className="flex-1 bg-white rounded-lg p-5 shadow-md">
          <div className="bg-purple-800 text-white p-3 rounded mb-4 text-center font-semibold">
            CN Summary by Customer
          </div>
          <div className="h-[300px]">
            {/* Pass the custom plugin to the Bar component */}
            <Bar data={customerChartData} options={chartOptions} plugins={[customDatalabelPlugin]} />
          </div>
        </div>

        {/* CN Summary by Salesperson Chart */}
        <div className="flex-1 bg-white rounded-lg p-5 shadow-md">
          <div className="bg-purple-800 text-white p-3 rounded mb-4 text-center font-semibold">
            CN Summary by Salesperson
          </div>
          <div className="h-[300px]">
             {/* Pass the custom plugin to the Bar component */}
            <Bar data={salespersonChartData} options={salespersonChartOptions} plugins={[customDatalabelPlugin]} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditNotesPage;