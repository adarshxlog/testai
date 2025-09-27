import { useState, useEffect } from "react"
import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts"
import { Loader2, Calendar, RefreshCw } from "lucide-react"

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const value = payload[0].value
    return (
      <div className="bg-white p-2 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900 text-sm">{label}</p>
        <p className="text-purple-600 text-sm">
          <span className="font-medium">Count: </span>
          {value.toFixed(2)}
        </p>
      </div>
    )
  }
  return null
}

// Mock data structure
interface SalesData {
  topSalesTypes: Array<{
    salesType: string
    salesTypeCount: number
  }>
}

// Mock API function
const mockDashboardAPI = {
  getSalesDashboard: async (): Promise<{ data: SalesData }> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    return {
      data: {
        topSalesTypes: [
          { salesType: "(Blank)", salesTypeCount: 1224469948 },
          { salesType: "SALES ACCOUNT", salesTypeCount: 200080924 },
          { salesType: "Export Sales", salesTypeCount: 119679414 },
          { salesType: "Sales Account", salesTypeCount: 25636850 },
          { salesType: "IGST Sales", salesTypeCount: 5656958 },
          { salesType: "Interstate Sales", salesTypeCount: 5615666 },
          { salesType: "Sales IGST", salesTypeCount: 3644928 },
          { salesType: "TNGST B2B Sales", salesTypeCount: 2504820 },
          { salesType: "Sales @ 18%", salesTypeCount: 1215327 },
          { salesType: "Domestic Sales", salesTypeCount: 925907 },
          { salesType: "React Resources", salesTypeCount: 219553 },
          { salesType: "Interstate Sales @ 18%", salesTypeCount: 184140 },
          { salesType: "Income Recruitment and Project", salesTypeCount: 174597 },
          { salesType: "Rental Income", salesTypeCount: 0 },
          { salesType: "Sales", salesTypeCount: 0 }
        ]
      }
    }
  }
}

export default function SalesPage3() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [topCustomerCount, setTopCustomerCount] = useState(5)
  const [bottomCustomerCount, setBottomCustomerCount] = useState(5)
  const [currencyFormat, setCurrencyFormat] = useState<"thousands" | "lakhs" | "crores">("thousands")
  const [selectedMonth, setSelectedMonth] = useState<number>(9) // September
  const [selectedYear, setSelectedYear] = useState<number>(2025)
  const [lastUpdated] = useState<Date>(new Date("2025-09-23T12:51:36Z"))

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await mockDashboardAPI.getSalesDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = () => {
    fetchDashboardData()
  }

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
  ]

  const years = Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - 5 + i)

  // Currency formatting functions
  const scaleValue = (value: number): number => {
    switch (currencyFormat) {
      case "thousands":
        return value / 1000
      case "lakhs":
        return value / 100000
      case "crores":
        return value / 10000000
      default:
        return value
    }
  }

  const formatCurrency = (value: number): string => {
    const absValue = Math.abs(value)
    const sign = value < 0 ? '-' : ''
    
    switch (currencyFormat) {
      case "thousands":
        return sign + (absValue / 1000).toFixed(2) + "K"
      case "lakhs":
        return sign + (absValue / 100000).toFixed(2) + "L"
      case "crores":
        return sign + (absValue / 10000000).toFixed(2) + "Cr"
      default:
        return value.toLocaleString()
    }
  }

  const getScaleSuffix = (): string => {
    switch (currencyFormat) {
      case "thousands":
        return "K"
      case "lakhs":
        return "L"
      case "crores":
        return "Cr"
      default:
        return ""
    }
  }

  if (loading) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex items-center justify-center">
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
  ]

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
  ]

  const topCustomersData = allTopCustomers
    .slice(0, topCustomerCount)
    .map(customer => ({
      name: customer.customerName.length > 18 ? customer.customerName.substring(0, 18) + '...' : customer.customerName,
      value: customer.totalSales,
      fullName: customer.customerName
    }))

  const bottomCustomersData = allBottomCustomers
    .slice(0, bottomCustomerCount)
    .map(customer => ({
      name: customer.customerName.length > 22 ? customer.customerName.substring(0, 22) + '...' : customer.customerName,
      value: customer.totalSales,
      fullName: customer.customerName
    }))

  const salesTypeData = dashboardData.topSalesTypes.length > 0 
    ? dashboardData.topSalesTypes.map(salesType => ({
        name: salesType.salesType.length > 12 ? salesType.salesType.substring(0, 12) + '...' : salesType.salesType,
        value: scaleValue(salesType.salesTypeCount),
        fullName: salesType.salesType
      }))
    : [
        { name: "(Blank)", value: scaleValue(1224469948), fullName: "(Blank)" },
        { name: "SALES ACCO...", value: scaleValue(200080924), fullName: "SALES ACCOUNT" },
        { name: "Export Sales", value: scaleValue(119679414), fullName: "Export Sales" },
        { name: "Sales Account", value: scaleValue(25636850), fullName: "Sales Account" },
        { name: "IGST Sales", value: scaleValue(5656958), fullName: "IGST Sales" },
        { name: "Intrast... Sales", value: scaleValue(5615666), fullName: "Interstate Sales" },
        { name: "Sales IGST", value: scaleValue(3644928), fullName: "Sales IGST" },
        { name: "TNGST B2B Sales", value: scaleValue(2504820), fullName: "TNGST B2B Sales" },
        { name: "Sales @ 18%", value: scaleValue(1215327), fullName: "Sales @ 18%" },
        { name: "Dome... Sales", value: scaleValue(925907), fullName: "Domestic Sales" },
        { name: "React Resou...", value: scaleValue(219553), fullName: "React Resources" },
        { name: "Interst... Sales @ 18%", value: scaleValue(184140), fullName: "Interstate Sales @ 18%" },
        { name: "Income Recruit... and Project", value: scaleValue(174597), fullName: "Income Recruitment and Project" },
        { name: "Rental Income", value: scaleValue(0), fullName: "Rental Income" },
        { name: "Sales", value: scaleValue(0), fullName: "Sales" },
      ]

  // Calculate max values for scaling
  const maxTopCustomerValue = allTopCustomers.length > 0 ? Math.max(...allTopCustomers.map(item => Math.abs(item.totalSales))) : 8000000
  const maxBottomCustomerValue = 375000 // Set to 375k to match original image axis
  
  const generateDropdownOptions = (totalItems: number) => {
    if (totalItems <= 5) {
      return [totalItems]
    }
    const options = [5]
    for (let i = 10; i < totalItems; i += 5) {
      options.push(i)
    }
    if (options[options.length - 1] !== totalItems) {
      options.push(totalItems)
    }
    return options
  }

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      {/* Header with Filters - Horizontal Layout */}
      <div className="bg-white rounded-lg shadow-sm border mb-4 p-4">
        <div className="flex items-center justify-between">
          {/* Left side - Last updated */}
          <div className="flex items-center text-sm text-gray-600">
            <span>Last updated: {lastUpdated.toLocaleDateString('en-US', { 
              month: 'numeric', 
              day: 'numeric', 
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })}</span>
          </div>

          {/* Right side - Filters */}
          <div className="flex items-center gap-4">
            {/* Calendar icon */}
            <Calendar className="w-5 h-5 text-gray-500" />

            {/* Year Selector */}
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[80px]"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            {/* Month Selector */}
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
            >
              {months.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>

            {/* Currency Symbol */}
            <span className="text-lg font-semibold text-gray-600">$</span>

            {/* Currency Format Selector */}
            <select 
              value={currencyFormat} 
              onChange={(e) => setCurrencyFormat(e.target.value as "thousands" | "lakhs" | "crores")}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
            >
              <option value="thousands">Thousands</option>
              <option value="lakhs">Lakhs</option>
              <option value="crores">Crores</option>
            </select>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* Top  Customers Card */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-2">
              <h2 className="text-base font-semibold">Top Customers (Sales)</h2>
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
                    <div className="flex-1 flex items-center gap-2">
                      <div 
                        className="h-6 bg-purple-500 rounded" 
                        style={{ width: `${(Math.abs(item.value) / maxTopCustomerValue) * 80}%`, minWidth: "18px" }}>
                      </div>
                      <span className="text-gray-800 text-xs font-medium">
                        {formatCurrency(item.value)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex mt-4 text-xs text-gray-500">
                <div className="w-28 shrink-0 pr-3" />
                <div className="flex-1" style={{ paddingRight: '15%' }}>
                  <div className="flex justify-between w-full">
                    <span>0</span>
                    <span>{(maxTopCustomerValue / 4).toLocaleString()}</span>
                    <span>{(maxTopCustomerValue / 2).toLocaleString()}</span>
                    <span>{((maxTopCustomerValue * 3) / 4).toLocaleString()}</span>
                    <span>{maxTopCustomerValue.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Customers Card */}
          <div className="bg-white rounded-lg border shadow-sm flex flex-col overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-2">
              <h2 className="text-base font-semibold">Bottom Customers (Sales)</h2>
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
                   <div key={index} className="flex items-center">
                    <div className="w-[40%] pr-2">
                      <span className="text-xs font-medium text-gray-700 truncate" title={item.fullName}>
                        {item.name}
                      </span>
                    </div>
                    <div className="w-[60%] flex-1 flex items-center justify-end space-x-2">
                      <span className="text-xs font-semibold text-gray-900">{formatCurrency(item.value)}</span>
                      <div 
                        className="h-6 bg-purple-500 rounded" 
                        style={{ 
                          width: `${(Math.abs(item.value) / maxBottomCustomerValue) * 100}%`
                        }} 
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex mt-3 text-xs text-gray-500">
                <div className="w-[40%]" /> {/* Spacer */}
                <div className="w-[60%] flex justify-between">
                  <span>-{maxBottomCustomerValue.toLocaleString()}</span>
                  <span></span> {/* Empty spans for alignment */}
                  <span>-{(maxBottomCustomerValue * 0.5).toLocaleString()}</span>
                  <span></span>
                  <span>0</span>
                </div>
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
                      const suffix = getScaleSuffix()
                      if (value >= 1000) return `${(value / 1000).toFixed(1)}K${suffix}`
                      return `${value.toFixed(1)}${suffix}`
                    }}
                  />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[3, 3, 0, 0]} stroke="#7c3aed" strokeWidth={1}>
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value: number) => `${value.toFixed(2)}${getScaleSuffix()}`}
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
                Highest Sales: {formatCurrency(allTopCustomers[0]?.totalSales)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}