// @ts-nocheck
import { useState, useEffect } from "react"
import React from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import { Calendar, Loader2, RefreshCw, ZoomIn, ZoomOut, RotateCcw, ArrowUp, ArrowDown, ChevronRight, ChevronDown } from "lucide-react"
import { dashboardAPI, SalesData } from '@/services/dashboard.api'
import LastUpdatedDisplay from "@/components/dashboard/LastUpdatedDisplay"

// Chart Zoom Wrapper Component
const ChartZoomWrapper = ({ children }) => {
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

  const handleMouseDown = (e) => {
    if (zoom > 100) {
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    }
  }

  const handleMouseMove = (e) => {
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

// Drill Down Table Component
const DrillDownTable = ({ data, columns, title, colorTheme, maxHeight, maxItems, emptyMessage, formatNumber }) => {
  const [expandedRows, setExpandedRows] = useState(new Set())

  const toggleRow = (rowId) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(rowId)) {
      newExpanded.delete(rowId)
    } else {
      newExpanded.add(rowId)
    }
    setExpandedRows(newExpanded)
  }

  const getRowColor = (index) => {
    return index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border mb-6">
      <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
        <h3 className="text-white text-center text-base font-medium">
          {title}
        </h3>
      </div>
      <div className="overflow-hidden">
        <div style={{ maxHeight }} className="overflow-y-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-200 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left font-semibold border border-gray-300 w-8"></th>
                {columns.map((col, index) => (
                  <th key={index} className={`px-3 py-3 font-semibold border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="p-4 text-center text-gray-500">
                    {emptyMessage}
                  </td>
                </tr>
              ) : (
                data.slice(0, maxItems).map((row, index) => (
                  <React.Fragment key={row.id}>
                    <tr className={getRowColor(index)} onClick={() => toggleRow(row.id)} style={{ cursor: 'pointer' }}>
                      <td className="px-3 py-2 border border-gray-300 text-center">
                        {row.children && row.children.length > 0 && (
                          expandedRows.has(row.id) ? 
                          <ChevronDown className="w-4 h-4 text-gray-600" /> : 
                          <ChevronRight className="w-4 h-4 text-gray-600" />
                        )}
                      </td>
                      {columns.map((col, colIndex) => (
                        <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                          {col.render ? col.render(row[col.key], row) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                    {expandedRows.has(row.id) && row.children && row.children.map((child, childIndex) => (
                      <tr key={child.id} className="bg-blue-50">
                        <td className="px-3 py-2 border border-gray-300"></td>
                        {columns.map((col, colIndex) => (
                          <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                            {col.render ? col.render(child[col.key], child) : child[col.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

const CustomXAxisTick = ({ x, y, payload }) => {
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

const SalesPage4: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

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

  const handleRefresh = () => {
    fetchDashboardData()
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

  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (Math.abs(value) / 1000).toFixed(2) + "K"
      case "lakhs":
        return (Math.abs(value) / 100000).toFixed(2) + "L"
      case "crores":
        return (Math.abs(value) / 10000000).toFixed(2) + "Cr"
      default:
        return new Intl.NumberFormat('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(Math.abs(value))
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

  const formatDate = (dateString: string): string => {
    if (!dateString || dateString === '1970-01-01') return 'N/A'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return dateString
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

  const currentDate = new Date()
  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

  const TrendIcon = ({ avgSales, currentSales }) => {
    if (currentSales > avgSales) return <ArrowUp className="w-4 h-4 text-green-600" />
    if (currentSales < avgSales) return <ArrowDown className="w-4 h-4 text-red-600" />
    return null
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

  // Process data from backend
  const currentMonthSales = dashboardData.salesCurrentMonth || []
  const comparisonData = dashboardData.avgSalesVsCurrentMonth || []
  const salesPersonData = dashboardData.salespersonSalesCurrentMonth?.map(item => ({
    name: item.salesPersonName,
    sales: scaleValue(item.totalSales)
  })) || []

  // Format current month sales for drill-down table
  const formattedCurrentMonthSales = currentMonthSales.map((row, index) => ({
    id: index,
    customerName: row.customerName || "N/A",
    invoiceNumber: "",
    billDate: "",
    totalAmount: "",
    children: [{
      id: `${index}-0`,
      customerName: "",
      invoiceNumber: row.invoiceNumber || "N/A",
      billDate: formatDate(row.billDate),
      totalAmount: row.totalAmountSum
    }]
  }))

  // Format comparison data for drill-down table
  const formattedComparisonData = comparisonData.map((row, index) => ({
    id: index,
    customerName: row.customerName,
    avgSales: "",
    currentSales: "",
    trend: "",
    children: [{
      id: `${index}-0`,
      customerName: "",
      avgSales: row.avgSalesLast3Months,
      currentSales: row.currentMonthSales,
      avgSalesRaw: row.avgSalesLast3Months,
      currentSalesRaw: row.currentMonthSales
    }]
  }))

  // Calculate totals
  const totalCurrentMonthRevenue = currentMonthSales.reduce((sum, item) => sum + item.totalAmountSum, 0)

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      {/* Header with Filters */}
      {/* <div className="bg-white rounded-lg shadow-sm border mb-4 p-4"> */}
        {/* <div className="flex items-center justify-between"> */}
          {/* Left side - Last updated */}
          {/* <div className="flex items-center text-sm text-gray-600">
            <span>Last updated: {lastUpdated.toLocaleDateString('en-US', { 
              month: 'numeric', 
              day: 'numeric', 
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })}</span>
          </div> */}


        {/* </div> */}
      {/* </div> */}

      <div className="space-y-4">
        {/* Sales for Current Month - Drill Down Table */}
        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <div className="flex items-center justify-between px-4">
              <h3 className="text-white text-base font-medium">
                Sales for Current Month
              </h3>
              {/* <LastUpdatedDisplay
                dashboardType="sales"
                showRefresh={true}
                onRefresh={fetchDashboardData}
                className="text-gray-600 text-white"
              /> */}
              {/* Right side - Filters */}
              <div className="flex items-center gap-4">
                {/* Calendar icon */}
                <Calendar className="w-5 h-5 text-white" />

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
                <span className="text-lg font-semibold text-white">₹</span>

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
                  className="flex items-center gap-2 px-4 py-2 bg-white text-purple-700 rounded-md hover:bg-gray-100 transition-colors text-sm font-medium"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </button>
              </div>
            </div>
          </div>
          <div className="overflow-hidden">
            <div style={{ maxHeight: "500px" }} className="overflow-y-auto">
              <table className="w-full text-sm border-collapse">
                <thead className="bg-gray-200 sticky top-0">
                  <tr>
                    <th className="px-3 py-3 text-left font-semibold border border-gray-300 w-8"></th>
                    {[
                      { key: "customerName", label: "Customer Name", align: "left" },
                      { key: "invoiceNumber", label: "Invoice Number", align: "left" },
                      { key: "billDate", label: "Bill Date", align: "left" },
                      { key: "totalAmount", label: `Sum of Total Amount (${getScaleSuffix(currencyFormat)})`, align: "right" }
                    ].map((col, index) => (
                      <th key={index} className={`px-3 py-3 font-semibold border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {formattedCurrentMonthSales.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">
                        No sales data available
                      </td>
                    </tr>
                  ) : (
                    formattedCurrentMonthSales.map((row, index) => (
                      <React.Fragment key={row.id}>
                        <tr className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'} onClick={() => toggleRow(row.id)} style={{ cursor: 'pointer' }}>
                          <td className="px-3 py-2 border border-gray-300 text-center">
                            {row.children && row.children.length > 0 && (
                              expandedRows.has(row.id) ? 
                              <ChevronDown className="w-4 h-4 text-gray-600" /> : 
                              <ChevronRight className="w-4 h-4 text-gray-600" />
                            )}
                          </td>
                          {[
                            { key: "customerName", render: (value) => value || "" },
                            { key: "invoiceNumber", render: (value) => value || "" },
                            { key: "billDate", render: (value) => value || "" },
                            { 
                              key: "totalAmount", 
                              render: (value) => value ? `${value < 0 ? '-' : ''}₹${formatCurrency(Math.abs(value))}` : "", 
                              align: "right"
                            }
                          ].map((col, colIndex) => (
                            <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                              {col.render ? col.render(row[col.key], row) : row[col.key]}
                            </td>
                          ))}
                        </tr>
                        {expandedRows.has(row.id) && row.children && row.children.map((child, childIndex) => (
                          <tr key={child.id} className="bg-blue-50">
                            <td className="px-3 py-2 border border-gray-300"></td>
                            {[
                              { key: "invoiceNumber", render: (value) => value || "" },
                              { key: "billDate", render: (value) => value || "" },
                              { 
                                key: "totalAmount", 
                                render: (value) => value ? `${value < 0 ? '-' : ''}₹${formatCurrency(Math.abs(value))}` : "", 
                                align: "right"
                              }
                            ].map((col, colIndex) => (
                              <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                                {col.render ? col.render(child[col.key], child) : child[col.key]}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Avg Sales vs Current Month Sales - Drill Down Table */}
        <DrillDownTable
          data={formattedComparisonData}
          columns={[
            { 
              key: "customerName", 
              label: "Customer Name", 
              align: "left",
              render: (value) => value || ""
            },
            { 
              key: "avgSales", 
              label: `Avg Sales - Last 3 Months (${getScaleSuffix(currencyFormat)})`, 
              align: "right",
              render: (value) => value ? `₹${formatCurrency(value)}` : ""
            },
            { 
              key: "currentSales", 
              label: `Current Month Sales (${getScaleSuffix(currencyFormat)})`, 
              align: "right",
              render: (value, row) => value ? (
                <div className="flex items-center justify-end">
                  <span className="font-mono mr-1">₹{formatCurrency(value)}</span>
                  <TrendIcon avgSales={row.avgSalesRaw} currentSales={row.currentSalesRaw} />
                </div>
              ) : ""
            }
          ]}
          title="Avg Sales vs Current Month Sales (Customer-wise)"
          colorTheme="purple"
          maxHeight="500px"
          maxItems={9}
          emptyMessage="No comparison data available"
          formatNumber={(num) => formatCurrency(num)}
        />

        {/* Salesperson Sales for Current Month */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <h3 className="text-white text-center text-base font-medium">
              Salesperson Sales for Current Month
            </h3>
          </div>
          <div className="p-4 h-96">
            <ChartZoomWrapper>
              <div className="h-full">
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
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        angle={-45}
                        textAnchor="end"
                        height={120}
                        interval={0}
                        fontSize={10}
                        stroke="#666"
                        padding={{ left: 10, right: 10 }}
                        label={{ value: 'Salesperson Name', position: 'insideBottom', offset: -75, style: { fill: '#666', fontSize: 12 } }}
                      />
                      <YAxis 
                        tickFormatter={(value) => `${Number(value).toFixed(0)}${getScaleSuffix(currencyFormat)}`}
                        width={80}
                        fontSize={12}
                        stroke="#666"
                        allowDecimals={false}
                        label={{ value: 'Sales Amount', angle: -90, position: 'insideLeft', textAnchor: 'middle', style: { fill: '#666', fontSize: 12 }, dy: 55 }}
                      />
                      <Tooltip
                        formatter={(value) => `₹${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          padding: '8px'
                        }}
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
                          formatter={(value) => `${Number(value).toFixed(1)}${getScaleSuffix(currencyFormat)}`}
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
                                  {`${Number(value).toFixed(1)}${getScaleSuffix(currencyFormat)}`}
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
            </ChartZoomWrapper>
          </div>
        </div>

        {/* Data Summary */}
        <div className="bg-white border border-gray-300 p-3 rounded-lg">
          <div className="text-xs text-gray-600">
            <span className="font-medium text-gray-800">Data Summary:</span>
            <span className="ml-2">Current Month Sales: {currentMonthSales.length} records</span>
            <span className="ml-4">Customer Comparisons: {comparisonData.length} customers</span>
            <span className="ml-4">Sales Team: {salesPersonData.length} members</span>
            <span className="ml-4">
              Total Current Month Revenue: ₹{formatCurrency(totalCurrentMonthRevenue)}
            </span>
            {salesPersonData.length > 0 && (
              <span className="ml-4">
                Top Performer: {salesPersonData[0].name} (₹{formatCurrency(salesPersonData[0].sales * (currencyFormat === "thousands" ? 1000 : currencyFormat === "lakhs" ? 100000 : currencyFormat === "crores" ? 10000000 : 1))})
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SalesPage4