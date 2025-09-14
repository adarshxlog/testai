"use client"

import { useState, useEffect } from "react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts"
import { ChartTooltip } from "@/components/ui/chart"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900 text-sm">{label}</p>
        <p className="text-purple-600 text-sm">
          <span className="font-medium">Count: </span>
          {payload[0].value.toLocaleString()}
        </p>
      </div>
    )
  }
  return null
}

export default function SalesPage3() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [topCustomerCount, setTopCustomerCount] = useState(5);
  const [bottomCustomerCount, setBottomCustomerCount] = useState(5);

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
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
    )
  }

  if (!dashboardData) {
    return null
  }

   const allTopCustomers = [
    { customerName: "Morphis Management", totalSales: 7981944 },
    { customerName: "Procurity AI", totalSales: 6868201 },
    { customerName: "FynDNA Technologies", totalSales: 6018000 },
    { customerName: "Veeva Systems", totalSales: 4676829 },
    { customerName: "MARSH INDIA", totalSales: 3782197 },
    { customerName: "QuantumLeap Analytics", totalSales: 3550100 },
    { customerName: "Stellar Solutions Inc.", totalSales: 3210500 },
    { customerName: "Nexus Innovations", totalSales: 2980300 },
    { customerName: "Apex Dynamics Corp", totalSales: 2750600 },
    { customerName: "Zenith Data Systems", totalSales: 2500000 },
    { customerName: "Pioneer Technologies", totalSales: 2200400 },
    { customerName: "Fusion Works Ltd.", totalSales: 1950800 },
  ];

  const allBottomCustomers = [
    { customerName: "Foxtrot Beverages", totalSales: -2778 },
    { customerName: "ASA Corporate", totalSales: -44368 },
    { customerName: "ARJATE FARMS", totalSales: -59000 },
    { customerName: "JUGAAD", totalSales: -84566 },
    { customerName: "Valued Epistemics", totalSales: -245834 },
    { customerName: "Shadow Networks Ltd.", totalSales: -289000 },
    { customerName: "Mirage Holdings", totalSales: -310500 },
    { customerName: "Echo Services", totalSales: -334000 },
    { customerName: "Void Logistics", totalSales: -350000 },
    { customerName: "Nadir Ventures Inc.", totalSales: -375000 },
  ];

  const topCustomersData = allTopCustomers
    .slice(0, topCustomerCount)
    .map(customer => ({
      name: customer.customerName.length > 18 ? customer.customerName.substring(0, 18) + '...' : customer.customerName,
      value: customer.totalSales,
      fullName: customer.customerName
    }));

  const bottomCustomersData = allBottomCustomers
    .slice(0, bottomCustomerCount)
    .map(customer => ({
      name: customer.customerName.length > 22 ? customer.customerName.substring(0, 22) + '...' : customer.customerName,
      value: customer.totalSales,
      fullName: customer.customerName
    }));

  const salesTypeData = dashboardData.topSalesTypes.length > 0 
    ? dashboardData.topSalesTypes.map(salesType => ({
        name: salesType.salesType.length > 12 ? salesType.salesType.substring(0, 12) + '...' : salesType.salesType,
        value: salesType.salesTypeCount,
        fullName: salesType.salesType
      }))
    : [
        { name: "(Blank)", value: 1224469948, fullName: "(Blank)" },
        { name: "SALES ACCO...", value: 200080924, fullName: "SALES ACCOUNT" },
        { name: "Export Sales", value: 119679414, fullName: "Export Sales" },
        { name: "Sales Account", value: 25636850, fullName: "Sales Account" },
        { name: "IGST Sales", value: 5656958, fullName: "IGST Sales" },
        { name: "Intrast... Sales", value: 5615666, fullName: "Interstate Sales" },
        { name: "Sales IGST", value: 3644928, fullName: "Sales IGST" },
        { name: "TNGST B2B Sales", value: 2504820, fullName: "TNGST B2B Sales" },
        { name: "Sales @ 18%", value: 1215327, fullName: "Sales @ 18%" },
        { name: "Dome... Sales", value: 925907, fullName: "Domestic Sales" },
        { name: "React Resou...", value: 219553, fullName: "React Resources" },
        { name: "Interst... Sales @ 18%", value: 184140, fullName: "Interstate Sales @ 18%" },
        { name: "Income Recruit... and Project", value: 174597, fullName: "Income Recruitment and Project" },
        { name: "Rental Income", value: 0, fullName: "Rental Income" },
        { name: "Sales", value: 0, fullName: "Sales" },
      ];

  // Calculate max values for scaling
  const maxTopCustomerValue = allTopCustomers.length > 0 ? Math.max(...allTopCustomers.map(item => Math.abs(item.totalSales))) : 8000000;
  const maxBottomCustomerValue = allBottomCustomers.length > 0 ? Math.max(...allBottomCustomers.map(item => Math.abs(item.totalSales))) : 300000;
  
  const generateDropdownOptions = (totalItems: number) => {
    if (totalItems <= 5) {
      return [totalItems];
    }
    const options = [5];
    for (let i = 10; i < totalItems; i += 5) {
      options.push(i);
    }
    if (options[options.length - 1] !== totalItems) {
      options.push(totalItems);
    }
    return options;
  };


  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* Top Customers Card */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-2">
              <h2 className="text-base font-semibold">Top {topCustomerCount} Customers (Sales)</h2>
            </div>
              <div className="p-4 pb-2 flex items-center justify-end gap-2 border-b">
                <label htmlFor="top-count" className="text-sm font-medium text-gray-700">Show Top:</label>
                <select
                  id="top-count"
                  value={topCustomerCount}
                  onChange={(e) => setTopCustomerCount(parseInt(e.target.value, 10))}
                  className="p-1 border border-gray-300 rounded text-sm"
                >
                  {generateDropdownOptions(allTopCustomers.length).map(optionValue => (
                    <option key={optionValue} value={optionValue}>
                      {optionValue}
                    </option>
                  ))}
                </select>
              </div>
              <div className="p-4 pt-0 flex-1">
                <div className="space-y-3 h-48 overflow-y-auto pr-2">
                  {topCustomersData.map((item, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-28 text-xs font-medium text-gray-700 text-right pr-3 flex-shrink-0" title={item.fullName}>
                        {item.name}
                      </div>
                      <div className="flex-1 flex items-center">
                        <div className="h-6 bg-purple-500 rounded-r flex items-center justify-end pr-2" style={{ width: `${(Math.abs(item.value) / maxTopCustomerValue) * 100}%`, minWidth: "18px" }}>
                          <span className="text-white text-xs font-medium">{item.value.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-4 text-xs text-gray-500 ml-28">
                  <span>0</span>
                  <span>{(maxTopCustomerValue / 4).toLocaleString()}</span>
                  <span>{(maxTopCustomerValue / 2).toLocaleString()}</span>
                  <span>{((maxTopCustomerValue * 3) / 4).toLocaleString()}</span>
                  <span>{maxTopCustomerValue.toLocaleString()}</span>
                </div>
              </div>
          </div>

          {/* Bottom Customers Card */}
          <div className="bg-white rounded-lg border shadow-sm flex flex-col overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-2">
              <h2 className="text-base font-semibold">Bottom {bottomCustomerCount} Customers (Sales)</h2>
            </div>
            <div className="p-4 pb-2 flex items-center justify-end gap-2 border-b">
              <label htmlFor="bottom-count" className="text-sm font-medium text-gray-700">Show Bottom:</label>
              <select
                id="bottom-count"
                value={bottomCustomerCount}
                onChange={(e) => setBottomCustomerCount(parseInt(e.target.value, 10))}
                className="p-1 border border-gray-300 rounded text-sm"
              >
                {generateDropdownOptions(allBottomCustomers.length).map(optionValue => (
                  <option key={optionValue} value={optionValue}>
                    {optionValue}
                  </option>
                ))}
              </select>
            </div>
            <div className="p-4 pt-0 flex-1">
              <div className="space-y-3 h-48 overflow-y-auto pr-2">
                {bottomCustomersData.map((item, index) => (
                   <div key={index} className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-700 min-w-0 flex-1" title={item.fullName}>
                      {item.name}
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-semibold text-gray-900">{item.value.toLocaleString()}</span>
                      <div className="h-6 bg-purple-500 rounded-l" style={{ width: `${(Math.abs(item.value) / maxBottomCustomerValue) * 80}px`, minWidth: "8px", maxWidth: "80px" }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-3 text-xs text-gray-500">
                <span>-{maxBottomCustomerValue.toLocaleString()}</span>
                <span>-{(maxBottomCustomerValue * 0.75).toLocaleString()}</span>
                <span>-{(maxBottomCustomerValue * 0.5).toLocaleString()}</span>
                <span>-{(maxBottomCustomerValue * 0.25).toLocaleString()}</span>
                <span>0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Top 15 Sales Type */}
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="bg-purple-700 text-white text-center py-2">
            <h2 className="text-base font-semibold">Top 15 Sales Type</h2>
          </div>
          <div className="p-4">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTypeData} margin={{ top: 15, right: 20, left: 15, bottom: 80 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 12 }}
                    interval={0}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`
                      if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`
                      if (value >= 1000) return `${(value / 1000).toFixed(0)}K`
                      return value.toString()
                    }}
                  />
                  <ChartTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[3, 3, 0, 0]} stroke="#7c3aed" strokeWidth={1}>
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value: number) => value.toLocaleString()}
                      style={{ fontSize: 12, fill: "#6b7280" }}
                    />
                    {salesTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#8b5cf6" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data Summary */}
        <div className="bg-white border border-gray-300 p-3 rounded">
          <div className="text-xs text-gray-600">
            Data Summary: 
            <span className="ml-2">Top Customers: {allTopCustomers.length} records</span>
            <span className="ml-4">Bottom Customers: {allBottomCustomers.length} records</span>
            <span className="ml-4">Sales Types: {salesTypeData.length} types</span>
            {allTopCustomers.length > 0 && (
              <span className="ml-4">
                Highest Sales: {allTopCustomers[0]?.totalSales.toLocaleString()}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
