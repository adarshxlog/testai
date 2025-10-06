"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import { Calendar, Loader2, RefreshCw, ZoomIn, ZoomOut, RotateCcw } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"

// Chart Zoom Wrapper Component
const ChartZoomWrapper = ({ children }: { children: React.ReactNode }) => {
  const [zoom, setZoom] = useState(100)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200))
  }

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50))
  }

  const handleReset = () => {
    setZoom(100)
    setPosition({ x: 0, y: 0 })
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom > 100) {
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    }
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoom > 100) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Zoom Controls */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-white rounded-lg shadow-sm border p-1">
        <button
          onClick={handleZoomOut}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-medium text-gray-600 px-2">{zoom}%</span>
        <button
          onClick={handleZoomIn}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Chart Container */}
      <div
        className={`h-full w-full ${zoom > 100 ? 'cursor-move' : 'cursor-default'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          style={{
            transform: `scale(${zoom / 100}) translate(${position.x}px, ${position.y}px)`,
            transformOrigin: 'center center',
            height: '100%',
            width: '100%'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

interface CustomerGrowth {
  name: string;
  currentYear: number;
  previousYear: number;
  percentage: number;
}

interface AverageSales {
  name: string;
  value: number;
}

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

const CustomXAxisTick = ({ x, y, payload }: any) => {
  if (!payload || !payload.value) return null;
  const words = payload.value.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2).join(' ');
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#666" fontSize={12}>
        <tspan x="0" dy="0">{line1}</tspan>
        {line2 && <tspan x="0" dy="15">{line2}</tspan>}
      </text>
    </g>
  );
};

export default function SalesPage2() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const currentDate = new Date()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard()
      setDashboardData(response.data)
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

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

  const getScaleSuffix = (format: CurrencyFormat): string => {
    switch (format) {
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

  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

  const handleRefresh = () => {
    fetchDashboardData()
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

  // Format customer growth data from backend
  const formattedCustomerGrowth: CustomerGrowth[] = (dashboardData.customerSalesGrowth || []).map(item => ({
    name: item.customerName,
    currentYear: scaleValue(item.currentYearSales),
    previousYear: scaleValue(item.previousYearSales),
    percentage: item.percentageGrowth || 0
  }))

  // Format average sales data from backend
  const formattedAverageSales: AverageSales[] = (dashboardData.averageSalesByCustomer || []).map(item => ({
    name: item.customerName,
    value: scaleValue(item.avgSales)
  }))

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
              onChange={(e) => setCurrencyFormat(e.target.value as CurrencyFormat)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
            >
              <option value="none">None</option>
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

      <div className="space-y-4">
        {/* Customer Sales Growth Chart */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <h3 className="text-white text-center text-base font-medium underline">
              Customer Sales Growth: Current vs Previous Year
            </h3>
          </div>
          <div className="p-4 h-96">
            <ChartZoomWrapper>
              <div className="h-full">
                {formattedCustomerGrowth.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={formattedCustomerGrowth} 
                      margin={{ top: 40, right: 30, left: 40, bottom: 40 }} 
                      barCategoryGap="20%"
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                      
                      <XAxis 
                        dataKey="name" 
                        height={80}
                        interval={0}
                        tickLine={false}
                        axisLine={false}
                        tick={<CustomXAxisTick />}
                        label={{ value: 'customer_name', position: 'insideBottom', offset: -25, style: { fill: '#666', fontSize: 12 } }}
                      />
                      
                      <YAxis 
                        tickFormatter={(value) => `${Number(value).toFixed(0)}${getScaleSuffix(currencyFormat)}`}
                        width={80}
                        tick={{ fontSize: 12 }}
                        stroke="#666"
                        allowDecimals={false}
                        tickCount={5}
                        domain={['auto', 'auto']}
                        label={{ value: 'Amount', angle: -90, position: 'insideLeft', textAnchor: 'middle', style: { fill: '#666', fontSize: 12 } }}
                      />

                      <Tooltip 
                        formatter={(value) => `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                        cursor={{ fill: 'rgba(233, 213, 255, 0.4)' }}
                      />
                      
                      <Bar 
                        dataKey="currentYear" 
                        fill="#6d28d9"
                        name="Current Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      >
                        <LabelList
                          dataKey="currentYear"
                          position="top"
                          offset={5}
                          formatter={(value: number) => {
                            if (Number(value) === 0) return '';
                            return `${Number(value).toFixed(0)}${getScaleSuffix(currencyFormat)}`;
                          }}
                          style={{ fontSize: '11px', fill: '#333', fontWeight: 'bold' }}
                        />
                      </Bar>
                      
                      <Bar 
                        dataKey="previousYear" 
                        fill="#c4b5fd"
                        name="Previous Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      >
                        <LabelList
                          dataKey="percentage"
                          content={(props: any) => {
                            const { x, y, width, height, value } = props;

                            if (value === null || isNaN(value) || height < 15) {
                              return null;
                            }

                            const isPositive = value >= 0;
                            const color = isPositive ? '#16a34a' : '#dc2626';

                            const labelX = x + width / 2;
                            const labelY = y - 12;

                            return (
                              <g transform={`translate(${labelX}, ${labelY})`}>
                                <rect x="-18" y="2" width="40" height="20" rx="4" fill="white" stroke={color} strokeWidth="1" />
                                <text x="0" y="12" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="bold" fill={color}>
                                  {`${Math.round(value)}%`}
                                  <tspan dx="3">{isPositive ? '▲' : '▼'}</tspan>
                                </text>
                              </g>
                            );
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <p className="text-sm">No customer sales growth data available</p>
                    </div>
                  </div>
                )}
              </div>
            </ChartZoomWrapper>
            
            <div className="flex justify-center mt-6 space-x-8 border-t pt-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-[#6d28d9] rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Current Year</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-[#c4b5fd] rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Previous Year</span>
              </div>
            </div>
          </div>
        </div>

        {/* Average Sales by Customer */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <h3 className="text-white text-center text-base font-medium">
              Average Sales by Customer
            </h3>
          </div>
          <div className="p-4 h-80">
            <ChartZoomWrapper>
              <div className="h-full">
                {formattedAverageSales.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={formattedAverageSales} 
                      margin={{ top: 20, right: 30, left: 40, bottom: 100 }}
                      barGap={0}
                      barCategoryGap={20}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        height={100}
                        interval={0}
                        tick={{ fontSize: 12 }}
                        padding={{ left: 10, right: 10 }}
                        label={{ value: 'customer_name', position: 'insideBottom', offset: -75, style: { fill: '#666', fontSize: 12 } }}
                      />
                      <YAxis 
                        tickFormatter={(value) => `${value.toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                        width={80}
                        tick={{ fontSize: 12 }}
                        allowDecimals={false}
                        label={{ value: 'Average Sales Amount', angle: -90, position: 'insideLeft', textAnchor: 'middle', style: { fill: '#666', fontSize: 12 }, dy: 55 }}
                      />
                      <Tooltip
                        formatter={(value) => `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          padding: '8px'
                        }}
                      />
                      <Bar 
                        dataKey="value" 
                        fill="#7c3aed"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      >
                        <LabelList
                          dataKey="value"
                          position="top"
                          formatter={(value: number) => `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                          style={{ fontSize: '11px', fill: '#666' }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <p className="text-sm">No average sales data available</p>
                    </div>
                  </div>
                )}
              </div>
            </ChartZoomWrapper>
          </div>
        </div>
      </div>
    </div>
  )
}