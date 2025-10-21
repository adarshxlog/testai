"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip,LabelList } from "recharts"
import FunnelChart from "@/components/dashboard/FunnelChart"
import CustomerPieChart from "@/components/dashboard/PieCharts"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls"

import DashboardFilters, { CurrencyFormat } from "../components/DashboardFilters"
import { ChartZoomWrapper } from "../components/ChartZoomWrapper"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import DashboardFilters, { CurrencyFormat, formatCurrency } from "../components/DashboardFilters"

export default function SalesPage3() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [pieChartZoom, setPieChartZoom] = useState(1);
  const [lineChartZoom, setLineChartZoom] = useState(1);
  const [selectedYear, setSelectedYear] = useState<number>(0) // 0 means "All"
  const [selectedMonth, setSelectedMonth] = useState<number>(0) // 0 means "All"
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  // Force re-render when currency format changes
  useEffect(() => {
    // This will trigger a re-render with updated formatted values
  }, [currencyFormat])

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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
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
 
  const zoomInPieChart = () => setPieChartZoom(prev => prev + 0.2);
  const zoomOutPieChart = () => setPieChartZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomPieChart = () => setPieChartZoom(1);


  const zoomInLineChart = () => setLineChartZoom(prev => prev + 0.2);
  const zoomOutLineChart = () => setLineChartZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomLineChart = () => setLineChartZoom(1);


  // Process top customers data for FunnelChart (API only, no static fallback)
  const topCustomersData = (dashboardData.topCustomers || []).map(customer => ({
    label: customer.customerName.length > 25 ? customer.customerName.substring(0, 25) + '...' : customer.customerName,
    value: customer.totalSales,
    formattedValue: formatCurrency(customer.totalSales, currencyFormat)
  }))

  const displayedTopCustomers = topCustomersData.slice(0, Math.min(topCustomerCount, topCustomersData.length))

  // Process bottom customers data for PieChart (API only, no static fallback)
  const bottomCustomersData = (dashboardData.bottomCustomers || []).map((customer, index) => {
        const colors = ["#E91E63", "#1565C0", "#FF7043", "#7B1FA2", "#8E24AA"]
        const totalNegative = (dashboardData.bottomCustomers || []).reduce((sum, c) => sum + Math.abs(c.totalSales), 0)
        const percentage = totalNegative > 0 ? (Math.abs(customer.totalSales) / totalNegative) * 100 : 0
        
        return {
          name: customer.customerName.length > 30 ? customer.customerName.substring(0, 30) + '...' : customer.customerName,
          value: Math.abs(customer.totalSales), // Use absolute value for pie chart
          formattedValue: formatCurrency(Math.abs(customer.totalSales), currencyFormat),
          percentage: percentage,
          color: colors[index % colors.length]
        }
      })

  const displayedBottomCustomers = bottomCustomersData.slice(0, Math.min(bottomCustomerCount, bottomCustomersData.length))

  // Process sales types data for LineChart with word wrapping
  const salesTypeData = dashboardData.topSalesTypes.length > 0 
    ? dashboardData.topSalesTypes.map(salesType => {
        // Split the name by spaces and join with line breaks for display
        const words = salesType.salesType.split(' ')
        const displayName = words.length > 1 
          ? words.map((word, index) => (
              <tspan key={index} x={0} dy={index === 0 ? 0 : 12}>
                {word}
              </tspan>
            ))
          : salesType.salesType
        
        return {
          name: salesType.salesType, // Keep original for data key
          displayName: displayName,
          value: salesType.salesTypeCount,
          formattedValue: formatCurrency(salesType.salesTypeCount, currencyFormat),
          fullName: salesType.salesType
        }
      })
    : [
        { name: "TNGST B2B Sales", value: 5615666, formattedValue: formatCurrency(5615666, currencyFormat), fullName: "TNGST B2B Sales" },
        { name: "Sales IGST", value: 5650558, formattedValue: formatCurrency(5650558, currencyFormat), fullName: "Sales IGST" },
        { name: "SALES ACCO", value: 200080924, formattedValue: formatCurrency(200080924, currencyFormat), fullName: "SALES ACCOUNT" },
        { name: "Sales Account", value: 112679414, formattedValue: formatCurrency(112679414, currencyFormat), fullName: "Sales Account" },
        { name: "Sales @ 18%", value: 3044928, formattedValue: formatCurrency(3044928, currencyFormat), fullName: "Sales @ 18%" },
      ]

  // Custom tick component for wrapped text
  const CustomXAxisTick = (props) => {
    const { x, y, payload } = props
    const words = payload.value.split(' ').slice(0, 3) // Limit to first 3 words
    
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
          {words.map((word, index) => (
            <tspan key={index} x={0} dy={index === 0 ? 0 : 14}>
              {word}
            </tspan>
          ))}
        </text>
      </g>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-2">
      <div className="max-w-8xl mx-auto space-y-2">
        {/* Dashboard Filters */}
        <DashboardFilters
          selectedYear={selectedYear === 0 ? new Date().getFullYear() : selectedYear}
          selectedMonth={selectedMonth === 0 ? new Date().getMonth() + 1 : selectedMonth}
          currencyFormat={currencyFormat}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={fetchDashboardData}
          loading={loading}
          dashboardType="sales"
        />
        {/* Top Row - Two Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {/* Top Customers Card */}
          <Card className="bg-white border border-gray-200">
            <CardHeader className="bg-purple-700 text-white py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-medium">Top Customers (Sales)</CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Show:</span>
                  <Select value={topCustomerCount.toString()} onValueChange={(val) => setTopCustomerCount(parseInt(val))}>
                    <SelectTrigger className="h-8 w-20 bg-purple-600 border-purple-500" />
                    <SelectContent>
                      {[5,10].filter(opt => opt <= topCustomersData.length).map(opt => (
                        <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-4">
              
              <FunnelChart data={topCustomersData}  />
            </CardContent>
          </Card>

          {/* Bottom Customers Card */}
          <Card className="bg-white border border-gray-200 overflow-x-hidden">
             <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
              <CardTitle className="text-lg  font-medium">Bottom 5 Customers (Sales)</CardTitle>
              
                {/* <LastUpdatedDisplay
                  dashboardType="sales"
                  showRefresh={true}
                  onRefresh={fetchDashboardData}
                  className="text-white"
                /> */}
                <ZoomControls
                  onZoomIn={zoomInPieChart}
                  onZoomOut={zoomOutPieChart}
                  onReset={resetZoomPieChart}
                />
              
            <CardHeader className="bg-purple-700 text-white py-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-medium">Bottom Customers (Sales)</CardTitle>
                <div className="flex items-center gap-2">
                  <span className="text-sm">Show:</span>
                  <Select value={bottomCustomerCount.toString()} onValueChange={(val) => setBottomCustomerCount(parseInt(val))}>
                    <SelectTrigger className="h-8 w-20 bg-purple-600 border-purple-500" />
                    <SelectContent>
                      {[5,10].filter(opt => opt <= bottomCustomersData.length).map(opt => (
                        <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ChartZoomWrapper zoom={pieChartZoom}>
                <ResponsiveContainer width="100%" height="100%">
                  <CustomerPieChart data={bottomCustomersData} />
                </ResponsiveContainer>
              
              <ChartZoomWrapper>
              <CustomerPieChart data={displayedBottomCustomers} />
              </ChartZoomWrapper>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row - Line Chart */}
        <Card className="bg-white border border-gray-200">
          <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
            <CardTitle className="text-center">Top Sales Types</CardTitle>
           
             <ZoomControls
              onZoomIn={zoomInLineChart}
              onZoomOut={zoomOutLineChart}
              onReset={resetZoomLineChart}
             />
            
          </CardHeader>
          <CardContent className="pt-4 h-[280px] lg:h-[500px]">
            <ChartZoomWrapper zoom={lineChartZoom}>
              <ResponsiveContainer width="100%" height="100%">
              
              <LineChart 
                data={salesTypeData}
                margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
              >
                <XAxis 
                  dataKey="name"
                  tick={<CustomXAxisTick />}
                  height={80}
                  interval={0}
                  tickMargin={20}
                />
                <YAxis
                  domain={[0, 'dataMax']}
                  tickFormatter={(value) => {
                    if (value >= 1000) return (value / 1000).toFixed(0) + "K"
                    return value.toString()
                  }}
                  fontSize={10}
                />
                <Tooltip 
                  formatter={(value, name, props) => {
                    const formattedValue = props.payload?.formattedValue || value.toLocaleString()
                    return [formattedValue, "Sales Count"]
                  }}
                  labelFormatter={(label) => {
                    const item = salesTypeData.find(d => d.name === label)
                    return `Sales Type: ${item ? item.fullName : label}`
                  }}
                  contentStyle={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #e5e7eb" }}
                  itemStyle={{ color: "#374151" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#8b5cf6" 
                  strokeWidth={2} 
                  dot={{ stroke: "#6b7280", strokeWidth: 2, r: 4 }}
                  activeDot={{ stroke: "#4f46e5", strokeWidth: 2, r: 6 }}
                  >
                  <LabelList
                    dataKey="value"
                    position="top"
                    formatter={(value) => value.toLocaleString()}
                    style={{ fontSize: 10, fill: '#333' }}
                    dy={-8}
                    />
                  </Line>
              
                
              </LineChart>
              </ResponsiveContainer>
              </ChartZoomWrapper>
            
          </CardContent>
        </Card>
      </div>
    </div>
  )
}