// @ts-nocheck
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList } from 'recharts';
import { ArrowUp, ArrowDown } from 'lucide-react';

const SalesDashboard = () => {
  const currentMonthSales = [
    { customer: "Covasant Technologies Private Limited", invoice: "9/Apr/2025-26", billDate: "21 April 2025", amount: 18.585 },
    { customer: "", invoice: "90/Apr/2025-26", billDate: "28 April 2025", amount: 2.832 },
    { customer: "Veeva Systems Inc.", invoice: "GOS-2526-007", billDate: "30 April 2025", amount: 16.914 },
    { customer: "Morphis Management Services LLP", invoice: "22/Apr/2025-26", billDate: "25 April 2025", amount: 12.98 },
    { customer: "", invoice: "100/Apr/2025-26", billDate: "29 April 2025", amount: 2.163 },
    { customer: "Procurity.AI", invoice: "GOS-2526-006", billDate: "30 April 2025", amount: 13.492 },
    { customer: "FynDNA Techcorp Private Limited", invoice: "16/Apr/2025-26", billDate: "24 April 2025", amount: 10.03 },
    { customer: "enParadigm Performance Solutions Pvt Ltd", invoice: "105/Apr/2025-26", billDate: "29 April 2025", amount: 3.54 },
    { customer: "", invoice: "106/Apr/2025-26", billDate: "29 April 2025", amount: 3.54 },
    { customer: "", invoice: "6/Apr/2025-26", billDate: "15 April 2025", amount: 3.54 },
    { customer: "", invoice: "", billDate: "29 April 2025", amount: -3.54 },
    { customer: "Quantum Consumer Solutions Private Limited", invoice: "38/Apr/2025-26", billDate: "25 April 2025", amount: 6.844 },
    { customer: "RAPG Developments Pvt. Ltd", invoice: "37/Apr/2025-26", billDate: "25 April 2025", amount: 5.90 },
    { customer: "Wholsum Foods Pvt Ltd", invoice: "40/Apr/2025-26", billDate: "25 April 2025", amount: 5.90 },
    { customer: "Nexgen Integrated Systems Private Limited", invoice: "3/Apr/2025-26", billDate: "14 April 2025", amount: 1.85 },
    { customer: "", invoice: "2/Apr/2025-26", billDate: "14 April 2025", amount: 1.77 }
  ];

  const comparisonData = [
    { customer: "Covasant Technologies Private Limited", avgSales: 6.99032, currentSales: 21.417, trend: "up" },
    { customer: "Morphis Management Services LLP", avgSales: 15.265, currentSales: 15.143, trend: "down" },
    { customer: "FynDNA Techcorp Private Limited", avgSales: 10.03, currentSales: 10.03, trend: "same" },
    { customer: "enParadigm Performance Solutions Pvt Ltd", avgSales: 3.54, currentSales: 7.08, trend: "up" },
    { customer: "Quantum Consumer Solutions Private Limited", avgSales: 4.689, currentSales: 6.844, trend: "up" },
    { customer: "RAPG Developments Pvt. Ltd", avgSales: 5.90, currentSales: 5.90, trend: "same" },
    { customer: "Wholsum Foods Pvt Ltd", avgSales: 5.90, currentSales: 5.90, trend: "same" },
    { customer: "Nexgen Integrated Systems Private Limited", avgSales: 1.927, currentSales: 5.154, trend: "up" },
    { customer: "Apurva Natvar Parikh & Co. Pvt. Ltd.", avgSales: 4.798, currentSales: 4.72, trend: "down" }
  ];

  const salesPersonData = [
    { name: "Bharti", sales: 2.8 },
    { name: "Shivam Devi", sales: 2.5 },
    { name: "Chintan Shah", sales: 2.1 },
    { name: "Sachin Singh", sales: 1.8 },
    { name: "Hitesh Kothari", sales: 1.8 },
    { name: "Dinesh Jain", sales: 1.6 },
    { name: "Paresh Panchal", sales: 1.4 },
    { name: "Sachin Vyas", sales: 1.1 },
    { name: "Pranay Sheth", sales: 1.1 },
    { name: "Tanuj", sales: 1.1 },
    { name: "Gaurav Kumar", sales: 0.9 },
    { name: "Rajesh Talwar", sales: 0.9 },
    { name: "Mukesh Jain", sales: 0.8 },
    { name: "Soumitry Rath", sales: 0.8 },
    { name: "Suman Sen", sales: 0.8 },
    { name: "Mani Agarwal", sales: 0.7 },
    { name: "Ramesh Gupta", sales: 0.6 },
    { name: "Abhijeya Kumar", sales: 0.6 },
    { name: "K. Rangappa", sales: 0.6 },
    { name: "Mahik", sales: 0.5 },
    { name: "Dhruv", sales: 0.5 },
    { name: "Shilpa Nair", sales: 0.5 },
    { name: "Jay Desai", sales: 0.5 },
    { name: "Mukesh", sales: 0.4 },
    { name: "Smith", sales: 0.3 },
    { name: "Rishi", sales: 0.3 },
    { name: "Suma Chatter", sales: 0.3 },
    { name: "Rajesh Malkar", sales: 0.2 },
    { name: "Balakrishna Kau", sales: 0.2 },
    { name: "Jagadish", sales: 0.2 },
    { name: "Milan Patel", sales: 0.1 },
    { name: "Prahlad Patel", sales: 0.1 },
    { name: "Pradeep Sharma", sales: 0.1 }
  ];

  const formatAmount = (amount) => {
    return amount.toLocaleString('en-IN', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2 
    });
  };

  const formatSalesValue = (value) => {
    if (value >= 1) return `${value.toFixed(2)}M`;
    return `${(value * 1000).toFixed(0)}K`;
  };

  const TrendIcon = ({ trend }) => {
    if (trend === "up") return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (trend === "down") return <ArrowDown className="w-4 h-4 text-red-600" />;
    return null;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen overflow-y-auto">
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
      <div className="mb-8">
        <div className="bg-purple-700 text-white p-3 text-center font-semibold text-lg">
          Sales for Current Month
        </div>
        <div className="bg-white shadow-md rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-700">Customer Name</th>
                  <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-700">Invoice Number</th>
                  <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-700">Bill Date</th>
                  <th className="text-right p-3 border-b border-gray-300 font-semibold text-gray-700">Sum of Total Amount</th>
                </tr>
              </thead>
              <tbody>
                {currentMonthSales.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="p-3 border-b border-gray-200">
                      <div className="flex items-center">
                        <input type="checkbox" className="mr-2 text-purple-600" />
                        {row.customer}
                      </div>
                    </td>
                    <td className="p-3 border-b border-gray-200">
                      <div className="flex items-center">
                        <input type="checkbox" className="mr-2 text-purple-600" />
                        {row.invoice}
                      </div>
                    </td>
                    <td className="p-3 border-b border-gray-200">{row.billDate}</td>
                    <td className="p-3 border-b border-gray-200 text-right font-mono">
                      {row.amount < 0 ? '-' : ''}{formatAmount(Math.abs(row.amount))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Avg Sales vs Current Month Sales */}
      <div className="mb-8">
        <div className="bg-purple-700 text-white p-3 text-center font-semibold text-lg">
          Avg Sales vs Current Month Sales (Customer-wise)
        </div>
        <div className="bg-white shadow-md rounded-b-lg overflow-hidden">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto custom-scrollbar">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-700">Customer Name</th>
                  <th className="text-right p-3 border-b border-gray-300 font-semibold text-gray-700">Avg Sales - Last 3 Months</th>
                  <th className="text-right p-3 border-b border-gray-300 font-semibold text-gray-700">Current Month Sales</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((row, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="p-3 border-b border-gray-200">{row.customer}</td>
                    <td className="p-3 border-b border-gray-200 text-right font-mono">
                      {formatAmount(row.avgSales)}
                    </td>
                    <td className="p-3 border-b border-gray-200 text-right">
                      <div className="flex items-center justify-end">
                        <span className="font-mono mr-1">{formatAmount(row.currentSales)}</span>
                        <TrendIcon trend={row.trend} />
                      </div>
                    </td>
                  </tr>
                ))}
                <tr className="bg-gray-100 font-semibold">
                  <td className="p-3 border-b border-gray-300">Total</td>
                  <td className="p-3 border-b border-gray-300 text-right font-mono">2,06,32,657.68</td>
                  <td className="p-3 border-b border-gray-300 text-right font-mono">2,39,81,142.03</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Salesperson Sales for Current Month */}
      <div>
        <div className="bg-purple-700 text-white p-3 text-center font-semibold text-lg">
          Salesperson Sales for Current Month
        </div>
        <div className="bg-white shadow-md rounded-b-lg p-6 overflow-y-auto">
          <div className="overflow-x-auto custom-scrollbar" style={{ minWidth: '1200px' }}>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={salesPersonData} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                  barGap={4}
                  barCategoryGap={8}
                >
                  <XAxis 
                    dataKey="name" 
                    angle={-45}
                    textAnchor="end"
                    height={120}
                    interval={0}
                    fontSize={10}
                    stroke="#666"
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis 
                    domain={[0, 3]}
                    tickFormatter={(value) => `${value}M`}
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
                      formatter={(value) => formatSalesValue(value)}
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
                              {formatSalesValue(value)}
                            </text>
                          </g>
                        );
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesDashboard;
