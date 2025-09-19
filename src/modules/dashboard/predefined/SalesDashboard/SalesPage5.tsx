import React from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const CreditNotesPage: React.FC = () => {
  // Hardcoded table data (set to [] for empty table as in image)
  const tableData = []; // Change to the sample data if needed

  // Sample data for charts
  const customerSummaryData = [
    { name: 'BELOW2 IMPACT SOLUTIONS INDIA PRIVATE LIMITED', value: -153400 },
    { name: 'LAVENDEL CONSULTING PRIVATE LIMITED', value: -236000 },
  ];

  const salespersonSummaryData = [
    { name: 'Others', value: -1605390 },
  ];

  // Chart data for Customer Summary
  const customerChartData = {
    labels: customerSummaryData.map((item) => item.name),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: customerSummaryData.map((item) => item.value),
        backgroundColor: '#9D6BB3',
        borderColor: '#7B2D8E',
        borderWidth: 2,
        barThickness: 40,
      },
    ],
  };

  // Chart data for Salesperson Summary
  const salespersonChartData = {
    labels: salespersonSummaryData.map((item) => item.name),
    datasets: [
      {
        label: 'Credit Notes (INR)',
        data: salespersonSummaryData.map((item) => item.value),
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
        min: -250000, // Adjust based on data (slightly below max negative for customer chart)
        max: 0,
        ticks: {
          callback: (value: number) => `${(value / 1000000).toFixed(1)}M`,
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
          label: (context: any) => `${context.dataset.label}: ${context.raw.toLocaleString('en-IN')}`,
        },
      },
    },
    backgroundColor: 'transparent', // Ensure no background fill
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
    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="p-5 bg-gray-100 min-h-screen overflow-y-auto">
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
                      {row.amount < 0 ? '-' : ''}{formatAmount(Math.abs(row.amount))}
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
            <Bar data={customerChartData} options={chartOptions} />
          </div>
        </div>

        {/* CN Summary by Salesperson Chart */}
        <div className="flex-1 bg-white rounded-lg p-5 shadow-md">
          <div className="bg-purple-800 text-white p-3 rounded mb-4 text-center font-semibold">
            CN Summary by Salesperson
          </div>
          <div className="h-[300px]">
            <Bar data={salespersonChartData} options={salespersonChartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditNotesPage;