// @ts-nocheck

import { useState, useEffect } from "react"
import { Area, AreaChart, Bar, BarChart, Line, LineChart, XAxis, YAxis, ResponsiveContainer, LabelList } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { dashboardAPI, CollectionsData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"
import { Chart } from "react-chartjs-2"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls";
import DashboardFilters, { CurrencyFormat, formatCurrency, formatDisplayValue } from "../components/DashboardFilters"
import { useLastUpdated } from "@/hooks/useLastUpdated"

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
  

 
  const { lastUpdatedKey, updateLastUpdated } = useLastUpdated()



  useEffect(() => {
    fetchDashboardData()
  }, [selectedYear, selectedMonth])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      // Note: You may need to update your API to accept year and month parameters
      
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getCollectionsDashboard(month, year)

      setDashboardData(response.data)
      updateLastUpdated()
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching collections dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  // Use formatting functions from DashboardFilters
  const formatCurrencyValue = (value: number) => formatCurrency(value, currencyFormat)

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

  // Chart data - no fallback data, show "No data available" when empty
  const monthlyCollectionData = dashboardData.monthlySalesVsCollection?.length > 0
    ? dashboardData.monthlySalesVsCollection.map(item => ({
        month: item.month,
        value: item.collections
      }))
    : [];

  const monthlySalesVsCollectionData = dashboardData.monthlySalesVsCollection?.length > 0
    ? dashboardData.monthlySalesVsCollection
    : [];

  const dailyCollectionData = dashboardData.dailyCollectionsTrend?.length > 0
    ? dashboardData.dailyCollectionsTrend
    : [];

  return (
    <div className="p-6 bg-gray-50 min-h-full">
      <div className="max-w-8xl mx-auto space-y-3">
        {/* Last Updated */}
        {/* {lastUpdated && (
          <div className="text-right text-xs text-slate-500">
            Last updated: {lastUpdated.toLocaleString()}
          </div>
        )} */}

        {/* Dashboard Filters */}
        <DashboardFilters
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          currencyFormat={currencyFormat}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={fetchDashboardData}
          loading={loading}
          dashboardType="collections"
          lastUpdatedKey={lastUpdatedKey}
        />

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-purple-700 text-white max-h-22">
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
                {dashboardData.previousDayCollection ? formatDisplayValue(dashboardData.previousDayCollection) : 'No data'}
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
              {monthlyCollectionData.length > 0 ? (
                <ChartContainer
                  config={{
                    value: {
                      label: "Collections",
                      color: "hsl(280, 100%, 70%)",
                    },
                  }}
                  className="h-[12rem] lg:h-[14rem] w-full mt-4"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <ChartZoomWrapper className="right-4">
                    <AreaChart data={monthlyCollectionData} className="p-1">
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => formatCurrencyValue(value)}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent />}
                        formatter={(value: number) => [formatCurrencyValue(value), "Collections"]}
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
                          formatter={(value) => formatCurrencyValue(value)}
                          style={{ fontSize: 10, fill: '#333' }}
                        />
                      </Area>
                    </AreaChart>
                    </ChartZoomWrapper>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[12rem] lg:h-[14rem] w-full mt-4 flex items-center justify-center text-gray-500">
                  No data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Monthly Sales vs Collection */}
          <Card className="min-h-[20rem] lg:min-h-[24rem]">
            <CardHeader className="bg-purple-700 text-white py-2 flex flex-row items-center justify-between z-10 relative">
              <CardTitle className="text-center text-sm lg:text-base">Monthly Sales vs Collection</CardTitle>
              <ZoomControls onZoomIn={zoomInSalesVsCollection} onZoomOut={zoomOutSalesVsCollection} onReset={resetZoomSalesVsCollection} />
            </CardHeader>
            <CardContent className="p-4 lg:p-6 relative">
              {monthlySalesVsCollectionData.length > 0 ? (
                <>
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
                    <ResponsiveContainer width="100%" height="100%">
                      <ChartZoomWrapper>
                      <BarChart data={monthlySalesVsCollectionData} className="p-1">
                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => formatCurrencyValue(value)}
                        />
                        <ChartTooltip
                          content={<ChartTooltipContent />}
                          formatter={(value: number, name: string) => [formatCurrencyValue(value), name]}
                        />
                        <Bar dataKey="sales" fill="#dc2626">
                          <LabelList
                            dataKey="sales"
                            position="top"
                            formatter={(value) => formatCurrencyValue(value)}
                            style={{ fontSize: 10, fill: '#333' }}
                          />
                        </Bar>
                        <Bar dataKey="collections" fill="#eab308">
                          <LabelList
                            dataKey="collections"
                            position="top"
                            formatter={(value) => formatCurrencyValue(value)}
                            style={{ fontSize: 10, fill: '#333' }}
                          />
                        </Bar>
                      </BarChart>
                      </ChartZoomWrapper>
                    </ResponsiveContainer>
                  </ChartContainer>
                </>
              ) : (
                <div className="h-[12rem] lg:h-[14rem] w-full mt-4 flex items-center justify-center text-gray-500">
                  No data available
                </div>
              )}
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