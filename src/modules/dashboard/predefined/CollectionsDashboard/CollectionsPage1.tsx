// @ts-nocheck

import { useState, useEffect } from "react"
import { Area, AreaChart, Bar, BarChart, Line, LineChart, XAxis, YAxis, ResponsiveContainer, LabelList } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { dashboardAPI, CollectionsData } from "@/services/dashboard.api"
import { Calendar, Loader2 } from "lucide-react"
import { Chart } from "react-chartjs-2"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls";

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

// Updated interface to include missing properties
interface ExtendedCollectionsData extends CollectionsData {
  previousDayCollection?: number
  customerVelocityData?: Array<{
    customerName: string
    velocityDays: number
  }>
}

export default function CollectionsPage1() {
  const [dashboardData, setDashboardData] = useState<ExtendedCollectionsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // This state controls the currency format for all charts.
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("none")
  const [selectedYear, setSelectedYear] = useState<number>(2025)
  const [selectedMonth, setSelectedMonth] = useState<number>(9)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [monthlyTrendZoom, setMonthlyTrendZoom] = useState(1);
  const [salesVsCollectionZoom, setSalesVsCollectionZoom] = useState(1);
  const [dailyTrendZoom, setDailyTrendZoom] = useState(1);



  // Generate year options (current year and 4 years back)
  const yearOptions = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  const zoomInMonthlyTrend = () => setMonthlyTrendZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutMonthlyTrend = () => setMonthlyTrendZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomMonthlyTrend = () => setMonthlyTrendZoom(1);

  
  const zoomInSalesVsCollection = () => setSalesVsCollectionZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutSalesVsCollection = () => setSalesVsCollectionZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomSalesVsCollection = () => setSalesVsCollectionZoom(1);

  
  const zoomInDailyTrend = () => setDailyTrendZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutDailyTrend = () => setDailyTrendZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomDailyTrend = () => setDailyTrendZoom(1);
  
  // Month options
  const monthOptions = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ]

  useEffect(() => {
    fetchDashboardData()
  }, [selectedYear, selectedMonth])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      // Note: You may need to update your API to accept year and month parameters
      const response = await dashboardAPI.getCollectionsDashboard()
      setDashboardData({
        ...response.data,
        previousDayCollection: response.data.previousDayCollection || 1500000, // Default fallback
        customerVelocityData: response.data.customerVelocityData || [] // Default fallback
      })
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching collections dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  // Updated currency formatting function
  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (value / 1000).toFixed(2) + "K"
      case "lakhs":
        return (value / 100000).toFixed(2) + "L"
      case "crores":
        return (value / 10000000).toFixed(2) + "Cr"
      default:
        if (value >= 1_000_000_000) {
          return (value / 1_000_000_000).toFixed(2) + "B";
        } else if (value >= 1_000_000) {
          return (value / 1_000_000).toFixed(2) + "M";
        } else if (value >= 1_000) {
          return (value / 1_000).toFixed(1) + "K";
        } else {
          return value.toString();
        }
    }
  }

  // This function is for the top KPI card and is independent of the dropdown.
  const formatDisplayValue = (value: number): string => {
    if (value >= 10000000) {
      return (value / 1000000).toFixed(2) + "M"
    } else if (value >= 100000) {
      return (value / 100000).toFixed(2) + "L"
    } else if (value >= 1000) {
      return (value / 1000).toFixed(2) + "K"
    }
    return value.toString()
  }

  // Process customer velocity data: deduplicate and sort
  const processedCustomerData = (dashboardData?.customerVelocityData || [])
    .filter((item, index, self) =>
      index === self.findIndex(t => 
        t.customerName === item.customerName && t.velocityDays === item.velocityDays
      )
    )
    .sort((a, b) => b.velocityDays - a.velocityDays)
    .slice(0, 15) // Limit to top 15

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading collections data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  
  if (!dashboardData) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <p>No data available.</p>
      </div>
    );
  }

  // Chart data remains as raw numbers. Formatting is handled by the chart components.
  const monthlyCollectionData = dashboardData.monthlySalesVsCollection.length > 0
  ? dashboardData.monthlySalesVsCollection.map(item => ({
      month: item.month,
      value: item.collections
    }))
  : [
      { month: "Nov-24", value: 18607283 },
      { month: "Dec-24", value: 21248065 },
      { month: "Jan-25", value: 20298032 },
      { month: "Feb-25", value: 24072008 },
      { month: "Mar-25", value: 21270173 },
      { month: "Apr-25", value: 23823880 },
    ];

  const monthlySalesVsCollectionData = dashboardData.monthlySalesVsCollection.length > 0
  ? dashboardData.monthlySalesVsCollection
  : [
      { month: "Nov-24", sales: 23391573, collections: 18607283 },
      { month: "Dec-24", sales: 23700518, collections: 21248065 },
      { month: "Jan-25", sales: 23423139, collections: 20298032 },
      { month: "Feb-25", sales: 23335935, collections: 24072008 },
      { month: "Mar-25", sales: 30492684, collections: 21270173 },
      { month: "Apr-25", sales: 28593021, collections: 23823880 },
    ];

  const dailyCollectionData = dashboardData.dailyCollectionsTrend.length > 0
    ? dashboardData.dailyCollectionsTrend
    : [
        { date: "5/1/2025", value: 147500 },
        { date: "5/2/2025", value: 1449360 },
        { date: "5/3/2025", value: 289100 },
        { date: "5/4/2025", value: 477900 },
        { date: "5/5/2025", value: 3240432 },
        { date: "5/6/2025", value: 1298500 },
        { date: "5/7/2025", value: 709666 },
        { date: "5/8/2025", value: 1992529 },
        { date: "5/9/2025", value: 395300 },
        { date: "5/15/2025", value: 269237 },
        { date: "5/16/2025", value: 1500000 },
        { date: "5/17/2025", value: 2000000 },
        { date: "5/18/2025", value: 3000000 },
        { date: "5/19/2025", value: 4000000 },
        { date: "5/20/2025", value: 5000000 },
        { date: "5/21/2025", value: 6000000 },
      ];
  
  

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <div className="max-w-8xl mx-auto space-y-3">
        {/* Last Updated */}
        {/* {lastUpdated && (
          <div className="text-right text-xs text-slate-500">
            Last updated: {lastUpdated.toLocaleString()}
          </div>
        )} */}

        {/* Top KPI Cards - Updated to 7 columns */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          <Card className="bg-purple-700 text-white max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Collections - MTD</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatDisplayValue(dashboardData.collectionsMTD)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-200 max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-small text-purple-700">Previous Day Collection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">
                {formatDisplayValue(dashboardData.previousDayCollection || 0)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-purple-700 text-white max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Avg Velocity Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData.avgVelocityDays.toFixed(2)}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-purple-700 text-white max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Sales to Collection %</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {dashboardData.salesToCollectionPercentage.toFixed(2)}%
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border-2 border-purple-300 max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Currency Format</CardTitle>
            </CardHeader>
            <CardContent>
              {/* This Select component updates the state, triggering a re-render */}
              <Select value={currencyFormat} onValueChange={(value: CurrencyFormat) => setCurrencyFormat(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="thousands">Thousands</SelectItem>
                  <SelectItem value="lakhs">Lakhs</SelectItem>
                  <SelectItem value="crores">Crores</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Year Selector Card */}
          <Card className="bg-white border-2 border-purple-300 max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Year</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-600" />
                <Select 
                  value={selectedYear.toString()} 
                  onValueChange={(value) => setSelectedYear(Number(value))}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearOptions.map(year => (
                      <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Month Selector Card */}
          <Card className="bg-white border-2 border-purple-300 max-h-28">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Month</CardTitle>
            </CardHeader>
            <CardContent>
              <Select 
                value={selectedMonth.toString()} 
                onValueChange={(value) => setSelectedMonth(Number(value))}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthOptions.map(month => (
                    <SelectItem key={month.value} value={month.value.toString()}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Middle Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Monthly Collection Trend */}
          <Card className="min-h-[20rem] lg:min-h-[24rem]">
            <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
              <CardTitle className="text-sm lg-text-base">Monthly Collection Trend</CardTitle>
              <ZoomControls onZoomIn={zoomInMonthlyTrend} onZoomOut={zoomOutMonthlyTrend} onReset={resetZoomMonthlyTrend} />
            </CardHeader>
            <CardContent className="p-4 lg:p-6 relative">
              <ChartContainer
                config={{
                  value: {
                    label: "Collections",
                    color: "hsl(280, 100%, 70%)",
                  },
                }}
                className="h-[12rem] lg:h-[14rem] w-full mt-4"
              >
                <ChartZoomWrapper zoom={monthlyTrendZoom}>
                <ResponsiveContainer width="100%" height="100%">
                  
                  <AreaChart data={monthlyCollectionData} >
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} padding={{ left: 20, right: 30 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      // The Y-Axis is formatted using the state-aware function
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      // The tooltip is also formatted using the state-aware function
                      formatter={(value: number) => [formatCurrency(value), "Collections"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorValue)"
                      dot={{ fill: "#8b5cf6", strokeWidth: 1, r: 3 }}
                      
                    >
                      <LabelList
                        dataKey="value"
                        position="top"
                        formatter={(value) => formatCurrency(value)}
                        style={{ fontSize: 10, fill: '#333' }}
                      />
                    </Area>
                  </AreaChart>
                  
                </ResponsiveContainer>
                </ChartZoomWrapper>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Monthly Sales vs Collection */}
          <Card className="min-h-[20rem] lg:min-h-[24rem]">
            <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
              <CardTitle className="text-center text-sm lg:text-base">Monthly Sales vs Collection</CardTitle>
              <ZoomControls onZoomIn={zoomInSalesVsCollection} onZoomOut={zoomOutSalesVsCollection} onReset={resetZoomSalesVsCollection} />
            </CardHeader>
            <CardContent className="p-4 lg:p-6 relative">
              <div className="absolute top-8 lg:top-4 lg:right-28 flex flex-row gap-1 z-20 bg-white/90 rounded px-2 py-1">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 lg:w-3 lg:h-3 bg-red-600 rounded-full"></div>
                  <span className="text-xs lg:text-sm font-medium">Sales</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 lg:w-3 lg:h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-xs lg:text-sm font-medium">Collections</span>
                </div>
              </div>
              <ChartContainer
                config={{
                  sales: {
                    label: "Sales",
                    color: "#dc2626",
                  },
                  collections: {
                    label: "Collections",
                    color: "#eab308",
                  },
                }}
                className="h-[12rem] lg:h-[14rem] w-full relative mt-4"
              >
                <ChartZoomWrapper zoom={salesVsCollectionZoom}>
                <ResponsiveContainer width="100%" height="100%">
                   
                  <BarChart data={monthlySalesVsCollectionData} barGap={8} className="p-1">
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      // The Y-Axis is formatted using the state-aware function
                      tickFormatter={(value) => formatCurrency(value)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      // The tooltip is also formatted using the state-aware function
                      formatter={(value: number, name: string) => [formatCurrency(value), name]}
                    />
                    <Bar dataKey="sales" fill="#dc2626">
                      <LabelList
                        dataKey="sales"
                        position="top"
                        formatter={(value) => formatCurrency(value)}
                        style={{ fontSize: 10, fill: '#333' }}
                      />
                    </Bar>
                    <Bar dataKey="collections" fill="#eab308">
                      <LabelList
                        dataKey="collections"
                        position="top"
                        formatter={(value) => formatCurrency(value)}
                        style={{ fontSize: 10, fill: '#333' }}
                      />
                    </Bar>
                  </BarChart>
                  
                </ResponsiveContainer>
                </ChartZoomWrapper>
                
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Daily Collection Trend */}
        <Card>
          <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
            <CardTitle className="text-center">Daily Collection Trend</CardTitle>
            <ZoomControls onZoomIn={zoomInDailyTrend} onZoomOut={zoomOutDailyTrend} onReset={resetZoomDailyTrend} />
          </CardHeader>
          <CardContent className="p-6">
            <ChartContainer
              config={{
                value: {
                  label: "Daily Collections",
                  color: "hsl(280, 100%, 70%)",
                },
              }}
              className="h-[13rem] w-[100%]"
            >
             <ChartZoomWrapper zoom={dailyTrendZoom}>
              <ResponsiveContainer width="100%" height="100%">
                
                <LineChart data={dailyCollectionData}>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} padding={{ left: 20, right: 30 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    padding={{ top: 20}}
                    // The Y-Axis is formatted using the state-aware function
                    tickFormatter={(value) => formatCurrency(value)}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    // The tooltip is also formatted using the state-aware function
                    formatter={(value: number) => [formatCurrency(value), "Collections"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#8b5cf6" }}
                  >
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value) => formatCurrency(value)}
                      style={{ fontSize: 10, fill: '#333' }}
                      dy={-8}
                    />
                  </Line>
                </LineChart>
                
               </ResponsiveContainer>
              </ChartZoomWrapper>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}