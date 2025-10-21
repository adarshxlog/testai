// @ts-nocheck

"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LineChart, Line, Area, ComposedChart, LabelList, PieChart, Pie, Cell, Legend, Tooltip } from "recharts"
import { ChevronDown, Loader2 } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls"

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

export default function SalesPage1() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")

  // Date selection state - Default to "All" (0 means all)
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState<number>(0) // 0 means "All"
  const [selectedYear, setSelectedYear] = useState<number>(0) // 0 means "All"

  const [monthlySalesZoom, setMonthlySalesZoom] = useState(1);
  const [revenueComparisonZoom, setRevenueComparisonZoom] = useState(1);
  const [dailySalesZoom, setDailySalesZoom] = useState(1);

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])
  
  const zoomInMonthlySales = () => setMonthlySalesZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutMonthlySales = () => setMonthlySalesZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomMonthlySales = () => setMonthlySalesZoom(1);

  const zoomInRevenueComparison = () => setRevenueComparisonZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutRevenueComparison = () => setRevenueComparisonZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomRevenueComparison = () => setRevenueComparisonZoom(1);
  
  const zoomInDailySales = () => setDailySalesZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutDailySales = () => setDailySalesZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomDailySales = () => setDailySalesZoom(1);

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // If "All" is selected, don't pass month/year parameters
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      
      const response = await dashboardAPI.getSalesDashboard(month, year)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  // Helper function to format numbers to 2 decimal places
  const formatNumber = (value: number): number => {
    return Math.round(value * 100) / 100
  }

  const formatCurrency = (value: number): string => {
    const formattedValue = formatNumber(value)
    switch (currencyFormat) {
      case "thousands":
        return (formattedValue / 1000).toFixed(2) + "K"
      case "lakhs":
        return (formattedValue / 100000).toFixed(2) + "L"
      case "crores":
        return (formattedValue / 10000000).toFixed(2) + "Cr"
      default:
        return formattedValue.toLocaleString()
    }
  }

  const formatDisplayValue = (value: number): string => {
    const formattedValue = formatNumber(value)
    if (formattedValue >= 10000000) {
      return (formattedValue / 10000000).toFixed(2) + "Cr"
    } else if (formattedValue >= 100000) {
      return (formattedValue / 100000).toFixed(2) + "L"
    } else if (formattedValue >= 1000) {
      return (formattedValue / 1000).toFixed(2) + "K"
    }
    return formattedValue.toString()
  }

  // Generate month options with "All" option
  const months = [
    { value: 0, label: "All" },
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

  // Generate year options with "All" option (current year ± 5 years)
  const years = [
    { value: 0, label: "All" },
    ...Array.from({ length: 11 }, (_, i) => {
      const year = currentDate.getFullYear() - 5 + i
      return { value: year, label: year.toString() }
    })
  ]

  if (loading) {
    return (
      <div className="min-h-screen w-full p-4 bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen w-full p-4 bg-gray-50 flex items-center justify-center">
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

  // Process monthly sales data
  const processMonthlyData = () => {
    return dashboardData.monthlySalesTrend.map(item => {
      const [year, month] = item.month.split('-')
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const shortYear = year.substring(2)
      return {
        month: `${monthNames[parseInt(month) - 1]}-${shortYear}`,
        value: formatNumber(item.totalSales / 100000) // Convert to lakhs and format
      }
    })
  }

  // Process revenue comparison data
  const processRevenueComparison = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    
    // Get all unique years from the data
    const years = [...new Set(dashboardData.revenueComparison.map(r => r.year))].sort()
    const currentYear = Math.max(...years)
    const previousYear = currentYear - 1
    
    // Get all months that have data in either year
    const allMonths = [...new Set(dashboardData.revenueComparison.map(r => r.month))].sort((a, b) => a - b)
    
    // Create data structure with all months
    const result = allMonths.map(month => {
      const currentYearData = dashboardData.revenueComparison.find(
        item => item.year === currentYear && item.month === month
      )
      const previousYearData = dashboardData.revenueComparison.find(
        item => item.year === previousYear && item.month === month
      )
      
      return {
        month: monthNames[month - 1],
        current: currentYearData ? formatNumber(currentYearData.revenue / 1000000) : null,
        previous: previousYearData ? formatNumber(previousYearData.revenue / 1000000) : null
      }
    })
    
    return result
  }

  // Process region data for pie chart
  const processRegionData = () => {
    return dashboardData.salesByRegion
      .filter(region => region.state && region.totalSales > 0)
      .slice(0, 6) // Top 6 regions
      .map(region => ({
        name: region.state,
        value: formatNumber(region.totalSales / 100000), // Convert to lakhs and format
        rawValue: formatNumber(region.totalSales)
      }))
  }

  // Process daily sales data
  const processDailyData = () => {
    return dashboardData.dailySalesTrend
      .filter(item => item.billDate && item.totalAmount !== 0)
      .sort((a, b) => new Date(a.billDate).getTime() - new Date(b.billDate).getTime())
      .slice(-30) // Last 30 days
      .map(item => ({
        date: new Date(item.billDate).toLocaleDateString('en-US', { 
          month: 'numeric', 
          day: 'numeric',
          year: '2-digit'
        }),
        value: formatNumber(item.totalAmount / 100000),
        rawValue: formatNumber(item.totalAmount)
      }))
  }

  // Get current day sales (latest entry)
  const getCurrentDaySales = () => {
    if (dashboardData.dailySalesTrend.length > 0) {
      const latestDay = dashboardData.dailySalesTrend[0]
      return latestDay.totalAmount
    }
    return 0
  }

  const monthlyData = processMonthlyData()
  const revenueComparisonData = processRevenueComparison()
  const regionData = processRegionData()
  const dailyData = processDailyData()
  const currentDaySales = getCurrentDaySales()

  // Define colors for pie chart
  const COLORS = ['#7B2D8E', '#9C4AA8', '#B968C7', '#D687E6', '#E1BEE7', '#F3E5F5']

  // Custom label for pie chart with outer positioning
  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
    const RADIAN = Math.PI / 180
    const radius = outerRadius + 30 // Position label outside the pie
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    if (percent < 0.005) return null // Don't show label if slice is too small

    return (
      <text
        x={x}
        y={y}
        fill="#374151"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize="12px"
        fontWeight="600"
      >
        {`${(percent * 100).toFixed(1)}%`}
      </text>
    )
  }

  // Custom label renderer for smart positioning
  const CustomLabel = (props: any) => {
    const { x, y, value, index, dataKey } = props
    
    if (!value) return null
    
    // Get the data point
    const dataPoint = revenueComparisonData[index]
    const currentValue = dataPoint.current || 0
    const previousValue = dataPoint.previous || 0
    
    // Determine position based on which line is higher
    let yOffset = -10
    
    if (dataKey === 'current') {
      // If current is less than previous, show label at bottom
      if (currentValue < previousValue) {
        yOffset = 15
      }
    } else if (dataKey === 'previous') {
      // If previous is less than current, show label at bottom
      if (previousValue < currentValue) {
        yOffset = 15
      }
    }
    
    return (
      <text
        x={x}
        y={y + yOffset}
        fill={dataKey === 'current' ? '#000000' : '#7B2D8E'}
        fontSize="10px"
        fontWeight={dataKey === 'current' ? '700' : '500'}
        textAnchor="middle"
      >
        {value.toFixed(1)}
      </text>
    )
  }

  return (
    <div className="min-h-screen w-full p-4 bg-gray-50">
      <div className="w-full max-w-none space-y-2">
        {/* Top Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="w-full lg:col-span-6 flex flex-col gap-4">
            {/* Monthly Sales Trend */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-gray-200 p-4">
              <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
                <h2 className="font-semibold text-sm">Monthly Sales Trend</h2>
                <ZoomControls onZoomIn={zoomInMonthlySales} onZoomOut={zoomOutMonthlySales} onReset={resetZoomMonthlySales} />
              </div>
              <div className="h-48">
                {monthlyData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                      <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                      <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                    </svg>
                    No data available
                  </div>
                ) : (
                  <ChartZoomWrapper zoom={monthlySalesZoom}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10 }}
                          domain={[0, 'dataMax']}
                        />
                        <Bar dataKey="value" fill="#7B2D8E" radius={[2, 2, 0, 0]}>
                          <LabelList
                            dataKey="value"
                            position="top"
                            style={{ fontSize: "10px", fill: "#374151", fontWeight: "500" }}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartZoomWrapper>
                )}
              </div>
            </div>

            {/* Revenue Comparison */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-gray-200 p-4">
              <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
                <h2 className="font-semibold text-sm">Revenue Comparison: This Year vs Last Year</h2>
                <ZoomControls onZoomIn={zoomInRevenueComparison} onZoomOut={zoomOutRevenueComparison} onReset={resetZoomRevenueComparison} />
              </div>
              <div className="h-48">
                {revenueComparisonData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                      <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                      <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                    </svg>
                    No data available
                  </div>
                ) : (
                  <ChartZoomWrapper zoom={revenueComparisonZoom}>
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={revenueComparisonData} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} domain={[0, 'dataMax + 10']} />
                        
                        {/* Previous Year - Area Chart */}
                        <Area
                          type="monotone"
                          dataKey="previous"
                          stroke="#D1C4E9"
                          fill="#f7e4fcff"
                          fillOpacity={0.6}
                          strokeWidth={1}
                          dot={{ fill: "#D1C4E9", strokeWidth: 1, r: 3 }}
                          connectNulls={false}
                        >
                          <LabelList content={<CustomLabel dataKey="previous" />} />
                        </Area>
                        
                        {/* Current Year - Line Chart (overlapping) */}
                        <Line
                          type="monotone"
                          dataKey="current"
                          stroke="#1F2937"
                          strokeWidth={2}
                          dot={{ fill: "#1F2937", strokeWidth: 2, r: 3 }}
                          connectNulls={false}
                        >
                          <LabelList content={<CustomLabel dataKey="current" />} />
                        </Line>
                        
                        <Tooltip 
                          formatter={(value: number, name: string) => {
                            if (!value) return ['N/A', name === 'current' ? 'Current Year' : 'Previous Year']
                            return [`${value.toFixed(2)}M`, name === 'current' ? 'Current Year' : 'Previous Year']
                          }}
                          contentStyle={{ fontSize: '12px' }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </ChartZoomWrapper>
                )}
              </div>
              <div className="flex justify-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-gray-800"></div>
                  <span className="text-xs text-gray-600">Current Year (Line)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-purple-300"></div>
                  <span className="text-xs text-gray-600">Previous Year (Area)</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6 gap-4">
            <div className="flex gap-2 min-h-32">
              {/* Currency Format */}
              <div className="lg:col-span-3 bg-white rounded-lg border border-gray-200 p-6 w-full">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Currency Format</label>
                  <div className="relative">
                    <select 
                      className="w-full p-1.5 border border-gray-300 rounded-md appearance-none bg-white pr-8 text-sm"
                      value={currencyFormat}
                      onChange={(e) => setCurrencyFormat(e.target.value as CurrencyFormat)}
                    >
                      <option value="none">None</option>
                      <option value="thousands">Thousands</option>
                      <option value="lakhs">Lakhs</option>
                      <option value="crores">Crores</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>

              {/* Month & Year */}
              <div className="lg:col-span-3 bg-white rounded-lg border border-gray-200 p-6 w-full">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Month & Year</label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <select 
                        className="w-full p-1.5 border border-gray-300 rounded-md appearance-none bg-white pr-6 text-xs"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      >
                        {months.map((month) => (
                          <option key={month.value} value={month.value}>
                            {month.value === 0 ? month.label : month.label.substring(0, 3)}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                    <div className="relative flex-1">
                      <select 
                        className="w-full p-1.5 border border-gray-300 rounded-md appearance-none bg-white pr-6 text-xs"
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      >
                        {years.map((year) => (
                          <option key={year.value} value={year.value}>
                            {year.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-1 top-1/2 transform -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:grid lg:grid-cols-6 gap-2">
              {/* Sales by Region - PIE CHART */}
              <div className="lg:col-span-4 bg-white rounded-lg border border-gray-200 p-4 ">
                <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4">
                  <h2 className="font-semibold text-sm">Sales by Region</h2>
                </div>
                <div className="h-72 ">
                  {regionData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-sm font-medium py-8">
                      <svg width="32" height="32" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                        <circle cx="16" cy="16" r="14" stroke="#cbd5e1" strokeWidth="2"/>
                        <path d="M16 8v8l4 4" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      No data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="130%">
                      <PieChart>
                        <Pie
                          data={regionData}
                          cx="50%"
                          cy="50%"
                          labelLine={{
                            stroke: '#94a3b8',
                            strokeWidth: 1
                          }}
                          label={renderCustomLabel}
                          outerRadius={130}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {regionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number) => [`${value.toFixed(2)}L`, 'Sales']}
                          contentStyle={{ fontSize: '12px' }}
                        />
                        <Legend 
                          verticalAlign="bottom" 
                          height={66}
                          iconType="square"
                          iconSize={10}
                          wrapperStyle={{ fontSize: '12px' }}
                          formatter={(value, entry: any) => `${value} (${entry.payload.value.toFixed(2)}L)`}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* All Sales Metrics Stacked */}
              <div className="lg:col-span-2 space-y-2">
                {/* YTD Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">YTD Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-xl font-bold text-gray-900">{formatCurrency(dashboardData.ytdSales)}</div>
                  </div>
                </div>

                {/* MTD Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">MTD Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {dashboardData.mtdSales ? formatCurrency(dashboardData.mtdSales) : "(Blank)"}
                    </div>
                  </div>
                </div>

                {/* Previous Day Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">Previous Day Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {dashboardData.previousDaySales ? 
                        formatCurrency(dashboardData.previousDaySales.totalSales) : 
                        "N/A"
                      }
                    </div>
                  </div>
                </div>

                {/* Current Day Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">Current Day Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-xl font-bold text-gray-900">{formatCurrency(currentDaySales)}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Daily Sales Trend */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="bg-purple-700 text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
            <h2 className="font-semibold text-sm">Daily Sales Trend</h2>
            <ZoomControls onZoomIn={zoomInDailySales} onZoomOut={zoomOutDailySales} onReset={resetZoomDailySales} />
          </div>
          <div className="h-64">
            {dailyData.length === 0 ? (
              <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                  <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                  <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                </svg>
                No data available
              </div>
            ) : (
              <ChartZoomWrapper zoom={dailySalesZoom}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData.slice(0, 15)} margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                    <XAxis 
                      dataKey="date" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 10 }}
                      angle={0}
                      textAnchor="end"
                      height={40}
                    />
                    <YAxis
                      axisLine={true}
                      tickLine={true}
                      tick={{ fontSize: 10 }}
                      domain={['dataMin - 5', 'dataMax + 5']}
                      width={60}
                    />
                    <Line
                      type="linear"
                      dataKey="value"
                      stroke="#000000"
                      strokeWidth={2}
                      dot={{ fill: "#000000", strokeWidth: 2, r: 3 }}
                      connectNulls={false}
                    >
                      <LabelList
                        dataKey="value"
                        position="top"
                        style={{ fontSize: "0.7rem", fill: "#1E40AF", fontWeight: "700" }}
                        formatter={(value: number) => value > 0 ? value.toFixed(2) : ''}
                      />
                    </Line>
                  </LineChart>
                </ResponsiveContainer>
              </ChartZoomWrapper>
            )}
          </div>
          {dailyData.length > 0 && (
            <div className="mt-2 text-xs text-gray-500 text-center">
              Showing last 30 days • Values in Lakhs • Date range: {dailyData[0]?.date} to {dailyData[dailyData.length - 1]?.date}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}