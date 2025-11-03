//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import DashboardFilters, { formatCurrency } from '../components/DashboardFilters';

// Interface for Revenue Comparison data
interface CustomerRevenueComparison {
  customerName: string;
  currentMonth: number | null;
  prevMonth1: number | null;
  prevMonth2: number | null;
  prevMonth3: number | null;
  prevMonth4: number | null;
  prevMonth5: number | null;
  total: number;
  trend: "up" | "down" | "neutral" | "mixed";
}



const getTrendIcon = (trend: string) => {
  if (trend === "up") return <TrendingUp className="w-3 h-3 text-green-600" />
  if (trend === "down") return <TrendingDown className="w-3 h-3 text-red-600" />
  return null
}

const calculateTrend = (recent: number | null, previous: number | null): "up" | "down" | "neutral" => {
  if (recent === null || previous === null || recent === 0 || previous === 0) return "neutral"
  if (recent > previous) return "up"
  if (recent < previous) return "down"
  return "neutral"
}

const calculateOverallTrend = (data: CustomerRevenueComparison): "up" | "down" | "neutral" | "mixed" => {
  const values = [data.currentMonth, data.prevMonth1, data.prevMonth2, data.prevMonth3, data.prevMonth4, data.prevMonth5].filter(v => v !== null && v !== 0)
  if (values.length < 2) return "neutral"
  
  let upCount = 0
  let downCount = 0
  
  for (let i = 1; i < values.length; i++) {
    if (values[i-1] > values[i]) upCount++
    else if (values[i-1] < values[i]) downCount++
  }
  
  if (upCount > downCount) return "up"
  if (downCount > upCount) return "down"
  if (upCount > 0 && downCount > 0) return "mixed"
  return "neutral"
}

export default function SalesPage6() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<"none" | "thousands" | "lakhs" | "crores">("thousands")
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1) // 0 means "All"
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()) // 0 means "All"
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // If "All" is selected, don't pass month/year parameters
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      
      const response = await dashboardAPI.getSalesDashboard(month, year)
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

  // Process backend data for the revenue comparison table
  const revenueData: CustomerRevenueComparison[] = dashboardData.customerRevenueComparison?.map(item => ({
    customerName: item.customerName,
    currentMonth: item.currentMonth || null,
    prevMonth1: item.prevMonth1 || null,
    prevMonth2: item.prevMonth2 || null,
    prevMonth3: item.prevMonth3 || null,
    prevMonth4: item.prevMonth4 || null,
    prevMonth5: item.prevMonth5 || null,
    total: item.total,
    trend: "neutral" // Will be calculated below
  })) || []

  // Calculate trends for each customer
  revenueData.forEach(customer => {
    customer.trend = calculateOverallTrend(customer)
  })

  // Sort by total revenue (descending)
  revenueData.sort((a, b) => b.total - a.total)

  // Get current date for column headers
  const getCurrentMonthLabels = () => {
    const now = new Date()
    const labels = []
    
    for (let i = 0; i <= 5; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      const year = date.getFullYear().toString().slice(-2)
      labels.push(`${monthNames[date.getMonth()]}-${year}`)
    }
    
    return labels
  }

  const monthLabels = getCurrentMonthLabels()

  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        <DashboardFilters
          selectedMonth={selectedMonth === 0 ? new Date().getMonth() + 1 : selectedMonth}
          selectedYear={selectedYear === 0 ? new Date().getFullYear() : selectedYear}
          currencyFormat={currencyFormat}
          lastUpdated={lastUpdated}
          loading={loading}
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={handleRefresh}
          dashboardType="sales"
        />
        
        {/* Customer Revenue Comparison Table */}
        <div className="w-full overflow-hidden bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="bg-purple-700 text-white p-4">
            <h2 className="text-lg font-semibold text-center">
              Customer Revenue Comparison : Current Month vs Previous Month
            </h2>
          </div>
          <div
            style={{
              height: "calc(70vh)",
              backgroundColor: "#ffffff !important",
              background: "#ffffff !important",
              overflow: "auto",
            }}
          >
            <style jsx>{`
              .revenue-table {
                background-color: #ffffff !important;
                background: #ffffff !important;
              }
              .revenue-table * {
                background-color: #ffffff !important;
                background: #ffffff !important;
              }
              .revenue-table thead th {
                background-color: #f3f4f6 !important;
                background: #f3f4f6 !important;
                color: #111827 !important;
                position: sticky;
                top: 0;
                z-index: 10;
              }
              .revenue-table tbody td {
                background-color: #ffffff !important;
                background: #ffffff !important;
              }
              .customer-name {
                color: #000000 !important;
              }
              .currency-text {
                color: #000000 !important;
              }
              .negative-text {
                color: #ffffff !important;
                background-color: #dc2626 !important;
                padding: 2px 6px;
                border-radius: 4px;
              }
            `}</style>
            <table className="w-full text-sm revenue-table">
              <thead>
                <tr>
                  <th className="text-left p-3 font-semibold border-r">Customer Name</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[0]}</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[1]}</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[2]}</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[3]}</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[4]}</th>
                  <th className="text-center p-3 font-semibold border-r">{monthLabels[5]}</th>
                  <th className="text-center p-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {revenueData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500">
                      No customer revenue data available
                    </td>
                  </tr>
                ) : (
                  revenueData.map((row, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-3 border-r font-medium customer-name">{row.customerName}</td>
                      <td className="p-3 border-r text-center">
                        {row.currentMonth && row.currentMonth !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span className="currency-text">{formatCurrency(row.currentMonth, currencyFormat)}</span>
                            {getTrendIcon(calculateTrend(row.currentMonth, row.prevMonth1))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 border-r text-center">
                        {row.prevMonth1 && row.prevMonth1 !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span className="currency-text">{formatCurrency(row.prevMonth1, currencyFormat)}</span>
                            {getTrendIcon(calculateTrend(row.prevMonth1, row.prevMonth2))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 border-r text-center">
                        {row.prevMonth2 && row.prevMonth2 !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span className="currency-text">{formatCurrency(row.prevMonth2, currencyFormat)}</span>
                            {getTrendIcon(calculateTrend(row.prevMonth2, row.prevMonth3))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 border-r text-center">
                        {row.prevMonth3 && row.prevMonth3 !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span
                              className={row.prevMonth3 < 0 ? "negative-text" : "currency-text"}
                            >
                              {formatCurrency(row.prevMonth3, currencyFormat)}
                            </span>
                            {getTrendIcon(calculateTrend(row.prevMonth3, row.prevMonth4))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 border-r text-center">
                        {row.prevMonth4 && row.prevMonth4 !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span className="currency-text">{formatCurrency(row.prevMonth4, currencyFormat)}</span>
                            {getTrendIcon(calculateTrend(row.prevMonth4, row.prevMonth5))}
                          </div>
                        )}
                      </td>
                      <td className="p-3 border-r text-center">
                        {row.prevMonth5 && row.prevMonth5 !== 0 && (
                          <div className="flex items-center justify-center gap-1">
                            <span className="currency-text">{formatCurrency(row.prevMonth5, currencyFormat)}</span>
                            {getTrendIcon(row.trend)}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-center font-semibold">
                        <span
                          className={row.total < 0 ? "negative-text" : "currency-text"}
                        >
                          {formatCurrency(row.total, currencyFormat)}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Data Summary */}
        {/* <div className="bg-white border border-gray-300 p-3 rounded mt-4">
          <div className="text-xs text-gray-600">
            Data Summary: 
            <span className="ml-2">Revenue Comparison: {revenueData.length} customers</span>
            <span className="ml-4">
              Positive Revenue: {revenueData.filter(r => r.total > 0).length} customers
            </span>
            <span className="ml-4">
              Negative Revenue: {revenueData.filter(r => r.total < 0).length} customers
            </span>
            <span className="ml-4">
              Total Revenue: ₹{revenueData.reduce((sum, r) => sum + r.total, 0).toLocaleString()}
            </span>
          </div>
        </div> */}
      </div>
    </div>
  )
}