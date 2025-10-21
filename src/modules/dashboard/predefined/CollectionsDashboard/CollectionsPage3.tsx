// @ts-nocheck

import { useState, useEffect } from "react"
import { Loader2, TrendingUp, ChevronDown } from "lucide-react"
import { dashboardAPI, CollectionsData } from "@/services/dashboard.api"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls"


export default function CollectionsPage3() {
  const [dashboardData, setDashboardData] = useState<CollectionsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedMonth, setSelectedMonth] = useState("September")
  const [selectedYear, setSelectedYear] = useState(2025)
  const [currencyFormat, setCurrencyFormat] = useState("Thousands") // Options: Thousands, Lakhs, Crores
  const [salespersonZoom, setSalespersonZoom] = useState(1);
  const [customerZoom, setCustomerZoom] = useState(1);
  
  const zoomInSalesperson = () => setSalespersonZoom(prev => prev + 0.2);
  const zoomOutSalesperson = () => setSalespersonZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomSalesperson = () => setSalespersonZoom(1);

  // Functions for Chart 2: Customer Velocity
  const zoomInCustomer = () => setCustomerZoom(prev => prev + 0.2);
  const zoomOutCustomer = () => setCustomerZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomCustomer = () => setCustomerZoom(1);

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ]

  const years = Array.from({ length: 11 }, (_, i) => 2020 + i) // 2020 to 2030

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getCollectionsDashboard({
        month: selectedMonth,
        year: selectedYear,
      })
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching collections dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="h-[80vh] bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading velocity data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-[80vh] bg-gray-50 flex items-center justify-center">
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

  // Use dynamic data with fallbacks
  const salespersonData = dashboardData.velocityDaysBySalesPersonChart.length > 0 
    ? dashboardData.velocityDaysBySalesPersonChart.map(item => ({
        name: item.salesPersonName.length > 12 ? item.salesPersonName.substring(0, 12) + "..." : item.salesPersonName,
        value: item.avgVelocityDays,
        fullName: item.salesPersonName
      }))
    : []

  const customerData = dashboardData.velocityDaysByCustomerChart.length > 0 
    ? dashboardData.velocityDaysByCustomerChart.map(item => ({
        name: item.customerName.length > 15 ? item.customerName.substring(0, 15) + "..." : item.customerName,
        value: item.velocityDays,
        fullName: item.customerName
      }))
    : []

  const maxCustomer = dashboardData.maxCustomerVelocity || { customerName: "N/A", maxVelocityDays: 0 }
  const maxSalesPerson = dashboardData.maxSalesPersonVelocity || { salesPersonName: "N/A", maxVelocityDays: 0 }

  const maxScale = Math.max(
    Math.max(...salespersonData.map((item) => item.value), 0),
    Math.max(...customerData.map((item) => item.value), 0),
    100,
  )

  // Function to truncate names to prevent layout issues
  const truncateName = (name: string, maxLength: number = 10) => {
    return name.length > maxLength ? name.substring(0, maxLength) + "..." : name
  }

  const formatNumber = (num: number) => {
    return num.toLocaleString("en-IN", { maximumFractionDigits: 2 })
  }

  const renderChart = (data: typeof salespersonData, title: string) => (
    <div className="border border-gray-400 bg-white mb-4">
      <div className="bg-purple-700 text-white text-center py-2">
        <h2 className="text-lg font-semibold underline">{title}</h2>
      </div>
      <div className="p-4">
        {data.length > 0 ? (
          <div className="relative">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 text-xs text-gray-600">{formatNumber(Math.round(maxScale))}</div>
            <div className="absolute left-0 top-1/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.75))}</div>
            <div className="absolute left-0 top-1/2 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.5))}</div>
            <div className="absolute left-0 top-3/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.25))}</div>
            <div className="absolute left-0 bottom-0 text-xs text-gray-600">0</div>
            
            {/* Chart container with horizontal scroll */}
            <div className="ml-6 overflow-x-auto">
              <div className="h-48 flex items-end gap-2" style={{ minWidth: `${data.length * 60}px` }}>
                {data.map((item, index) => (
                  <div key={index} className="flex flex-col items-center h-full" style={{ minWidth: '50px' }}>
                    {/* Bar container with flex-end alignment */}
                    <div className="relative w-full flex flex-col justify-end h-full">
                      {/* Value label above bar */}
                      <div className="text-xs font-medium mb-1 text-gray-800 text-center">
                        {formatNumber(item.value)}
                      </div>
                      {/* Bar with calculated height */}
                      <div
                        className="bg-purple-700 w-full"
                        style={{
                          height: `${Math.max((item.value / maxScale) * 140, 6)}px`,
                        }}
                      />
                    </div>
                    {/* Name label below chart with reduced height */}
                    <div className="h-12 flex items-start justify-center mt-1">
                      <div 
                        className="text-xs text-center text-gray-800 leading-tight w-12"
                        title={item.fullName || item.name}
                      >
                        {truncateName(item.name, 8)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <TrendingUp className="h-8 w-8 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No {title.toLowerCase()} data available</p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="min-h-full bg-gray-50 ">
      <div className="p-4 space-y-4">
        <div className="bg-purple-600 text-white p-4 rounded-lg flex justify-between items-center">
          <h1 className="text-3xl font-bold">Collections Velocity</h1>
          <div className="flex items-end gap-4 text-right">
            <div>
              <label className="text-sm block">Currency Format</label>
              <div className="relative">
                <select
                  value={currencyFormat}
                  onChange={(e) => setCurrencyFormat(e.target.value)}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  <option value="Thousands">Thousands</option>
                  <option value="Lakhs">Lakhs</option>
                  <option value="Crores">Crores</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-sm block">Month</label>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-sm block">Year</label>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        {/* Top Information Boxes - Reduced padding and font size */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 ">
          <div className="border-2 border-gray-400 bg-white p-4 text-center">
            <div className="text-base font-medium text-gray-800">
              The Customer with Max Velocity days is {maxCustomer.customerName} with {formatNumber(maxCustomer.maxVelocityDays)} days
            </div>
          </div>
          <div className="border-2 border-gray-400 bg-white p-4 text-center">
            <div className="text-base font-medium text-gray-800">
              The Sales person with Max Velocity days is {maxSalesPerson.salesPersonName} with {formatNumber(maxSalesPerson.maxVelocityDays)} days
            </div>
          </div>
        </div>

        {/* Velocity Days by Salesperson Chart */}
        <div className="border border-gray-400 bg-white rounded-xl">
          <div className="bg-purple-700 text-white py-2 flex justify-between items-center px-4 rounded-xl">
            <h2 className="text-lg font-semibold underline">Velocity Days by Salesperson</h2>
            <ZoomControls
              onZoomIn={zoomInSalesperson}
              onZoomOut={zoomOutSalesperson}
              onReset={resetZoomSalesperson}
            />
          </div>
          <div className="p-4 h-72">
            <ChartZoomWrapper zoom={salespersonZoom}>
              {salespersonData.length > 0 ? (
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 text-xs text-gray-600">{formatNumber(Math.round(maxScale))}</div>
                  <div className="absolute left-0 top-1/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.75))}</div>
                  <div className="absolute left-0 top-1/2 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.5))}</div>
                  <div className="absolute left-0 top-3/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.25))}</div>
                  <div className="absolute left-0 bottom-12 text-xs text-gray-600">0</div>
                  <div className="ml-10 overflow-x-auto h-full">
                    <div className="h-full flex items-end gap-2" style={{ minWidth: `${salespersonData.length * 80}px` }}>
                      {salespersonData.map((item, index) => (
                        <div key={index} className="flex flex-col items-center h-full" style={{ minWidth: '70px' }}>
                          <div className="relative w-full flex flex-col justify-end h-full">
                            <div className="text-xs font-medium mb-1 text-gray-800 text-center">{formatNumber(item.value)}</div>
                            <div className="bg-purple-700 w-full" style={{ height: `${Math.max((item.value / maxScale) * 140, 6)}px` }} />
                          </div>
                          <div className="h-12 flex items-start justify-center mt-1">
                            <div className="text-xs text-center text-gray-800 leading-tight w-12" title={item.fullName || item.name}>{truncateName(item.name, 8)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No velocity data available for salespeople</p>
                </div>
              )}
            </ChartZoomWrapper>
          </div>
        </div>

        {/* Velocity Days by Customer Chart */}
        <div className="border border-gray-400 bg-white rounded-xl">
          <div className="bg-purple-700 text-white py-2 flex justify-between items-center px-4 rounded-xl">
            <h2 className="text-lg font-semibold underline">Velocity Days by Customer</h2>
            <ZoomControls
              onZoomIn={zoomInCustomer}
              onZoomOut={zoomOutCustomer}
              onReset={resetZoomCustomer}
            />
          </div>
          <div className="p-4 h-72">
            <ChartZoomWrapper zoom={customerZoom}>
              {customerData.length > 0 ? (
                <div className="relative h-full">
                  <div className="absolute left-0 top-0 text-xs text-gray-600">{formatNumber(Math.round(maxScale))}</div>
                  <div className="absolute left-0 top-1/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.75))}</div>
                  <div className="absolute left-0 top-1/2 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.5))}</div>
                  <div className="absolute left-0 top-3/4 text-xs text-gray-600">{formatNumber(Math.round(maxScale * 0.25))}</div>
                  <div className="absolute left-0 bottom-12 text-xs text-gray-600">0</div>
                  <div className="ml-10 overflow-x-auto h-full">
                    <div className="h-full flex items-end gap-2" style={{ minWidth: `${customerData.length * 80}px` }}>
                      {customerData.map((item, index) => (
                        <div key={index} className="flex flex-col items-center h-full" style={{ minWidth: '70px' }}>
                          <div className="relative w-full flex flex-col justify-end h-full">
                            <div className="text-xs font-medium mb-1 text-gray-800 text-center">{formatNumber(item.value)}</div>
                            <div className="bg-purple-700 w-full" style={{ height: `${Math.max((item.value / maxScale) * 140, 6)}px` }} />
                          </div>
                          <div className="h-12 flex items-start justify-center mt-1">
                            <div className="text-xs text-center text-gray-800 leading-tight w-12" title={item.fullName || item.name}>{truncateName(item.name, 8)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <TrendingUp className="h-8 w-8 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No velocity data available for customers</p>
                </div>
              )}
            </ChartZoomWrapper>
          </div>
        </div>

        {/* Data Summary - Reduced padding */}
        {/* <div className="bg-white border border-gray-300 p-3 rounded">
          <div className="text-xs text-gray-600">
            Data Summary: 
            <span className="ml-2">Max Customer Velocity: {maxCustomer.customerName} ({formatNumber(maxCustomer.maxVelocityDays)} days)</span>
            <span className="ml-3">Max Salesperson Velocity: {maxSalesPerson.salesPersonName} ({formatNumber(maxSalesPerson.maxVelocityDays)} days)</span>
            <span className="ml-3">Salesperson Records: {salespersonData.length}</span>
            <span className="ml-3">Customer Records: {customerData.length}</span>
          </div>
        </div> */}
      </div>
    </div>
  )
}