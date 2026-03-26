//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import DashboardFilters, { formatCurrency } from '../components/DashboardFilters';
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

// Interface for Revenue Comparison data with dynamic month keys
interface CustomerRevenueComparisonRaw {
  customerName: string;
  total: number;
  [key: string]: string | number; // Dynamic month keys like "2025-02", "2025-01", etc.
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

// Format month key "2025-02" to "Feb-25"
const formatMonthKey = (key: string): string => {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const [year, month] = key.split('-')
  const monthIndex = parseInt(month, 10) - 1
  const shortYear = year.slice(-2)
  return `${monthNames[monthIndex]}-${shortYear}`
}

// Extract dynamic month keys from API response (excluding customerName and total)
const extractMonthKeys = (data: CustomerRevenueComparisonRaw[]): string[] => {
  if (!data || data.length === 0) return []

  const firstItem = data[0]
  const monthKeys = Object.keys(firstItem).filter(key =>
    key !== 'customerName' && key !== 'total' && /^\d{4}-\d{2}$/.test(key)
  )

  // Sort by date descending (most recent first)
  return monthKeys.sort((a, b) => b.localeCompare(a))
}

export default function SalesPage6() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Use persisted filters from context with unique page ID
  const {
    selectedYears,
    selectedMonths,
    currencyFormat,
    setSelectedYears,
    setSelectedMonths,
    setCurrencyFormat,
  } = useDashboardFilters('sales-page-6');

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonths, selectedYears])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // If "All" is selected, don't pass month/year parameters
      // const month = selectedMonth === 0 ? undefined : selectedMonth
      // const year = selectedYear === 0 ? undefined : selectedYear
      
      const response = await dashboardAPI.getSalesDashboard(selectedMonths, selectedYears)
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

  // Get raw data from API
  const rawData: CustomerRevenueComparisonRaw[] = dashboardData.customerRevenueComparison || []

  // Extract dynamic month keys from the API response
  const monthKeys = extractMonthKeys(rawData)

  // Sort data by total revenue (descending)
  const sortedData = [...rawData].sort((a, b) => b.total - a.total)

  return (
    <div className="p-2 sm:p-4 bg-gray-50 min-h-screen sm:h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        <DashboardFilters
          selectedMonths={selectedMonths}
          selectedYears={selectedYears}
          currencyFormat={currencyFormat}
          loading={loading}
          onMonthsChange={setSelectedMonths}
          onYearsChange={setSelectedYears}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={handleRefresh}
          dashboardType="sales"
          hideAllYearOption={true}
        />
        
        {/* Customer Revenue Comparison Table */}
        <div className="w-full overflow-hidden bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="gradient-primary text-white p-4">
            <h2 className="text-sm sm:text-lg font-semibold text-center">
              Customer Revenue Comparison : Current Month vs Previous Month
            </h2>
          </div>
          <div
            style={{
              height: "calc(60vh)",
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
            <table className="w-full text-xs sm:text-sm revenue-table min-w-[500px]">
              <thead>
                <tr>
                  <th className="text-left p-3 font-semibold border-r">Customer Name</th>
                  {monthKeys.map((key) => (
                    <th key={key} className="text-center p-3 font-semibold border-r">
                      {formatMonthKey(key)}
                    </th>
                  ))}
                  <th className="text-center p-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {sortedData.length === 0 ? (
                  <tr>
                    <td colSpan={monthKeys.length + 2} className="p-8 text-center text-gray-500">
                      No customer revenue data available
                    </td>
                  </tr>
                ) : (
                  sortedData.map((row, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-3 border-r font-medium customer-name">{row.customerName}</td>
                      {monthKeys.map((key, colIndex) => {
                        const value = row[key] as number
                        const nextKey = monthKeys[colIndex + 1]
                        const nextValue = nextKey ? (row[nextKey] as number) : null
                        return (
                          <td key={key} className="p-3 border-r text-center">
                            {value && value !== 0 ? (
                              <div className="flex items-center justify-center gap-1">
                                <span className={value < 0 ? "negative-text" : "currency-text"}>
                                  {formatCurrency(value, currencyFormat)}
                                </span>
                                {getTrendIcon(calculateTrend(value, nextValue))}
                              </div>
                            ) : null}
                          </td>
                        )
                      })}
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