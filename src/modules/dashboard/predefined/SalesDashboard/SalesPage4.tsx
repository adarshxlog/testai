// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList } from 'recharts';
import { ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { dashboardAPI, SalesData } from '@/services/dashboard.api';
import LastUpdatedDisplay from '@/components/dashboard/LastUpdatedDisplay';

const SalesPage4: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getSalesDashboard();
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
      console.error('Error fetching sales dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount: number) => {
    return amount.toLocaleString('en-IN', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    });
  };

  const formatSalesValue = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toFixed(0);
  };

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

  const getTrendIcon = (avgSales: number, currentSales: number) => {
    if (currentSales > avgSales) return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (currentSales < avgSales) return <ArrowDown className="w-4 h-4 text-red-600" />;
    return null;
  };

  const getTrend = (avgSales: number, currentSales: number): string => {
    if (currentSales > avgSales) return "up";
    if (currentSales < avgSales) return "down";
    return "same";
  };

  const CustomXAxisTick = (props: any) => {
    const { x, y, payload } = props;
    const words = payload.value.split(' ').slice(0, 3); // Limit to first 3 words
    
    return (
      <g transform={`translate(${x},${y})`}>
        <text 
          x={0} 
          y={0} 
          dy={16} 
          textAnchor="middle" 
          fill="#666"
          fontSize="12"
          fontFamily="Arial, sans-serif"
        >
          {words.map((word: string, index: number) => (
            <tspan key={index} x={0} dy={index === 0 ? 0 : 14}>
              {word}
            </tspan>
          ))}
        </text>
      </g>
    );
  };

  if (loading) {
    return (
      <div className="p-2 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-2 bg-gray-50 min-h-screen flex items-center justify-center">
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

  if (!dashboardData) {
    return null;
  }

  // Process data from backend
  const currentMonthSales = dashboardData.salesCurrentMonth || [];
  const comparisonData = dashboardData.avgSalesVsCurrentMonth || [];
  const salesPersonData = dashboardData.salespersonSalesCurrentMonth?.map(item => ({
    name: item.salesPersonName,
    sales: item.totalSales / 100000 // Convert to lakhs for display
  })) || [];

  // Calculate totals for comparison table
  const totalAvgSales = comparisonData.reduce((sum, item) => sum + item.avgSalesLast3Months, 0);
  const totalCurrentSales = comparisonData.reduce((sum, item) => sum + item.currentMonthSales, 0);

  return (
    <div className="p-2 bg-gray-50 min-h-screen overflow-y-auto">
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>

      {/* Sales for Current Month */}
      <div className="mb-4 max-h-60">
        <div className="bg-purple-700 text-white p-2 text-center font-semibold text-lg flex items-center justify-between">
          Sales for Current Month
          <LastUpdatedDisplay
            dashboardType="overview"
            showRefresh={true}
            onRefresh={fetchDashboardData}
            className="text-white"
          />
        </div>
        <div className="bg-white shadow-md rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto max-h-48 overflow-y-auto custom-scrollbar">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-1.5 border-b border-gray-300 font-semibold text-gray-700">Customer Name</th>
                  <th className="text-left p-1.5 border-b border-gray-300 font-semibold text-gray-700">Invoice Number</th>
                  <th className="text-left p-1.5 border-b border-gray-300 font-semibold text-gray-700">Bill Date</th>
                  <th className="text-right p-1.5 border-b border-gray-300 font-semibold text-gray-700">Sum of Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {currentMonthSales.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-gray-500">
                      No sales data available for current month
                    </td>
                  </tr>
                ) : (
                  currentMonthSales.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="p-1.5 border-b border-gray-200">
                        <div className="flex items-center">
                          {row.customerName}
                        </div>
                      </td>
                      <td className="p-1.5 border-b border-gray-200">
                        <div className="flex items-center">
                          {row.invoiceNumber}
                        </div>
                      </td>
                      <td className="p-1.5 border-b border-gray-200">{formatDate(row.billDate)}</td>
                      <td className="p-1.5 border-b border-gray-200 text-right font-mono">
                        {row.totalAmountSum < 0 ? '-' : ''}₹{formatAmount(Math.abs(row.totalAmountSum))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Avg Sales vs Current Month Sales */}
      <div className="mb-4 max-h-60">
        <div className="bg-purple-700 text-white p-2 text-center font-semibold text-lg">
          Avg Sales vs Current Month Sales (Customer-wise)
        </div>
        <div className="bg-white shadow-md rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto max-h-48 overflow-y-auto custom-scrollbar">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-1.5 border-b border-gray-300 font-semibold text-gray-700">Customer Name</th>
                  <th className="text-right p-1.5 border-b border-gray-300 font-semibold text-gray-700">Avg Sales - Last 3 Months</th>
                  <th className="text-right p-1.5 border-b border-gray-300 font-semibold text-gray-700">Current Month Sales</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center text-gray-500">
                      No comparison data available
                    </td>
                  </tr>
                ) : (
                  comparisonData.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="p-1.5 border-b border-gray-200">{row.customerName}</td>
                      <td className="p-1.5 border-b border-gray-200 text-right font-mono">
                        ₹{formatAmount(row.avgSalesLast3Months)}
                      </td>
                      <td className="p-1.5 border-b border-gray-200 text-right">
                        <div className="flex items-center justify-end">
                          <span className="font-mono mr-1">₹{formatAmount(row.currentMonthSales)}</span>
                          {getTrendIcon(row.avgSalesLast3Months, row.currentMonthSales)}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
                {comparisonData.length > 0 && (
                  <tr className="bg-gray-100 font-semibold">
                    <td className="p-1.5 border-b border-gray-300">Total</td>
                    <td className="p-1.5 border-b border-gray-300 text-right font-mono">₹{formatAmount(totalAvgSales)}</td>
                    <td className="p-1.5 border-b border-gray-300 text-right font-mono">₹{formatAmount(totalCurrentSales)}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Salesperson Sales for Current Month */}
      <div>
        <div className="bg-purple-700 text-white p-2 text-center font-semibold text-lg">
          Salesperson Sales for Current Month
        </div>
        <div className="bg-white shadow-md rounded-b-lg p-2 max-h-60">
          <div className="overflow-x-auto custom-scrollbar" style={{ minWidth: '1200px' }}>
            <div className="h-96">
              {salesPersonData.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No salesperson data available for current month
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={salesPersonData} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                    barGap={4}
                    barCategoryGap={8}
                  >
                    <XAxis 
                      dataKey="name" 
                      tick={<CustomXAxisTick />}
                      angle={-45}
                      textAnchor="end"
                      height={120}
                      interval={0}
                      fontSize={10}
                      stroke="#666"
                      padding={{ left: 10, right: 10 }}
                    />
                    <YAxis 
                      domain={[0, 'dataMax']}
                      tickFormatter={(value) => formatSalesValue(value * 100000)}
                      width={60}
                      fontSize={12}
                      stroke="#666"
                      allowDecimals={false}
                    />
                    <Bar 
                      dataKey="sales" 
                      fill="#7c3aed"
                      radius={[2, 2, 0, 0]}
                      maxBarSize={20}
                    >
                      <LabelList
                        dataKey="sales"
                        position="top"
                        formatter={(value) => formatSalesValue(value * 100000)}
                        content={({ x, y, width, height, value }) => {
                          if (
                            value === undefined ||
                            isNaN(Number(x)) ||
                            isNaN(Number(y)) ||
                            isNaN(Number(width)) ||
                            isNaN(Number(height)) ||
                            Number(height) < 10
                          ) return null;
                          return (
                            <g>
                              <text
                                x={Number(x) + Number(width) / 2}
                                y={Number(y) - 10}
                                fill="#666"
                                textAnchor="middle"
                                fontSize={10}
                                fontWeight="bold"
                                dominantBaseline="auto"
                              >
                                {formatSalesValue(value * 100000)}
                              </text>
                            </g>
                          );
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      <div className="mt-8 bg-white border border-gray-300 p-4 rounded-lg">
        <div className="text-sm text-gray-600">
          <span className="font-medium text-gray-800">Sales Page 4 Data Summary:</span>
          <span className="ml-2">Current Month Sales Records: {currentMonthSales.length}</span>
          <span className="ml-4">Customer Comparisons: {comparisonData.length}</span>
          <span className="ml-4">Active Salespersons: {salesPersonData.length}</span>
          <span className="ml-4">
            Total Current Month: ₹{formatAmount(currentMonthSales.reduce((sum, item) => sum + item.totalAmountSum, 0))}
          </span>
        </div>
      </div>
    </div>
  );
};

export default SalesPage4;
