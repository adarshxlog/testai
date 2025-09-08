"use client"

import { useState, useEffect } from "react"
import { Loader2, TrendingUp } from "lucide-react"
import { dashboardAPI, CollectionsData } from "@/services/dashboard.api"

export default function CollectionsPage3() {
  const [dashboardData, setDashboardData] = useState<CollectionsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getCollectionsDashboard()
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
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading velocity data...</span>
        </div>
      </div>
    )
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
    )
  }

  if (!dashboardData) {
    return null
  }

  // Use dynamic data with fallbacks
  const salespersonData = dashboardData.velocityDaysBySalesPersonChart.length > 0 
    ? dashboardData.velocityDaysBySalesPersonChart.map(item => ({
        name: item.salesPersonName.length > 15 ? item.salesPersonName.substring(0, 15) + "..." : item.salesPersonName,
        value: item.avgVelocityDays,
        fullName: item.salesPersonName
      }))
    : []

  const customerData = dashboardData.velocityDaysByCustomerChart.length > 0 
    ? dashboardData.velocityDaysByCustomerChart.map(item => ({
        name: item.customerName.length > 20 ? item.customerName.substring(0, 20) + "..." : item.customerName,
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
  const truncateName = (name: string, maxLength: number = 12) => {
    return name.length > maxLength ? name.substring(0, maxLength) + "..." : name
  }

  const renderChart = (data: typeof salespersonData, title: string) => (
    <div className="border border-gray-400 bg-white mb-8">
      <div className="bg-purple-700 text-white text-center py-3">
        <h2 className="text-xl font-semibold underline">{title}</h2>
      </div>
      <div className="p-6">
        {data.length > 0 ? (
          <div className="relative">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 text-sm text-gray-600">{Math.round(maxScale)}</div>
            <div className="absolute left-0 top-1/4 text-sm text-gray-600">{Math.round(maxScale * 0.75)}</div>
            <div className="absolute left-0 top-1/2 text-sm text-gray-600">{Math.round(maxScale * 0.5)}</div>
            <div className="absolute left-0 top-3/4 text-sm text-gray-600">{Math.round(maxScale * 0.25)}</div>
            <div className="absolute left-0 bottom-0 text-sm text-gray-600">0</div>
            
            {/* Chart container with fixed height */}
            <div className="ml-8 h-80 flex items-end justify-between gap-2">
              {data.map((item, index) => (
                <div key={index} className="flex flex-col items-center flex-1 h-full">
                  {/* Bar container with flex-end alignment */}
                  <div className="relative w-full flex flex-col justify-end h-full">
                    {/* Value label above bar */}
                    <div className="text-xs font-medium mb-1 text-gray-800 text-center">
                      {item.value.toFixed(1)}
                    </div>
                    {/* Bar with calculated height */}
                    <div
                      className="bg-purple-700 w-full"
                      style={{
                        height: `${Math.max((item.value / maxScale) * 240, 8)}px`, // 240px is roughly 60% of 400px (h-80 = 320px)
                      }}
                    />
                  </div>
                  {/* Name label below chart with fixed height */}
                  <div className="h-16 flex items-start justify-center mt-2">
                    <div 
                      className="text-xs text-center text-gray-800 leading-tight max-w-16"
                      title={item.fullName || item.name} // Show full name on hover
                    >
                      {truncateName(item.name, 10)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No {title.toLowerCase()} data available</p>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Top Information Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Customer with Max Velocity days is {maxCustomer.customerName} with {maxCustomer.maxVelocityDays} days
          </div>
        </div>
        <div className="border-2 border-gray-400 bg-white p-6 text-center">
          <div className="text-lg font-medium text-gray-800">
            The Sales person with Max Velocity days is {maxSalesPerson.salesPersonName} with {maxSalesPerson.maxVelocityDays} days
          </div>
        </div>
      </div>

      {/* Charts */}
      {renderChart(salespersonData, "Velocity Days by Salesperson")}
      {renderChart(customerData, "Velocity Days by Customer")}

      {/* Data Summary */}
      <div className="mt-4 bg-white border border-gray-300 p-4 rounded">
        <div className="text-sm text-gray-600">
          Data Summary: 
          <span className="ml-2">Max Customer Velocity: {maxCustomer.customerName} ({maxCustomer.maxVelocityDays} days)</span>
          <span className="ml-4">Max Salesperson Velocity: {maxSalesPerson.salesPersonName} ({maxSalesPerson.maxVelocityDays} days)</span>
          <span className="ml-4">Salesperson Records: {salespersonData.length}</span>
          <span className="ml-4">Customer Records: {customerData.length}</span>
        </div>
      </div>
    </div>
  )
}
