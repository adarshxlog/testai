//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"

// Interface for Revenue Comparison data
interface CustomerRevenueComparison {
  customerName: string;
  apr25: number | null;
  mar25: number | null;
  feb25: number | null;
  jan25: number | null;
  dec24: number | null;
  nov24: number | null;
  total: number;
  trend: "up" | "down" | "neutral" | "mixed";
}

const formatCurrency = (value: number | null) => {
  if (value === null) return ""
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(value))
}

const getTrendIcon = (trend: string) => {
  if (trend === "up") return <TrendingUp className="w-3 h-3 text-green-600" />
  if (trend === "down") return <TrendingDown className="w-3 h-3 text-red-600" />
  return null
}

const calculateTrend = (recent: number | null, previous: number | null): "up" | "down" | "neutral" => {
  if (recent === null || previous === null) return "neutral"
  if (recent > previous) return "up"
  if (recent < previous) return "down"
  return "neutral"
}

export default function SalesPage6() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard()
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

  // Sample data for revenue comparison - this would come from API in real implementation
  const revenueData: CustomerRevenueComparison[] = [
    {
      customerName: "91DE SOLUTIONS PRIVATE LIMITED",
      apr25: 343478.96,
      mar25: null,
      feb25: null,
      jan25: null,
      dec24: null,
      nov24: null,
      total: 343478.96,
      trend: "up",
    },
    {
      customerName: "A-1 Fence Products Company Pvt Ltd",
      apr25: 206500.0,
      mar25: 165200.0,
      feb25: 165200.0,
      jan25: 165200.0,
      dec24: 165200.0,
      nov24: 165200.0,
      total: 1032500.0,
      trend: "up",
    },
    {
      customerName: "ABILITIES INDIA PISTONS & RINGS LTD",
      apr25: 70800.0,
      mar25: 70800.0,
      feb25: 70800.0,
      jan25: 70800.0,
      dec24: 70800.0,
      nov24: 70800.0,
      total: 424800.0,
      trend: "neutral",
    },
    {
      customerName: "Acalpo Pte Ltd",
      apr25: 213492.74,
      mar25: 214371.46,
      feb25: 251845.94,
      jan25: 216076.06,
      dec24: 213165.08,
      nov24: 210650.49,
      total: 1285600.77,
      trend: "down",
    },
    {
      customerName: "Acranolife Genomics Pvt Ltd",
      apr25: null,
      mar25: 147500.0,
      feb25: 472553.7,
      jan25: 442500.0,
      dec24: 295000.0,
      nov24: 295000.0,
      total: 1652553.7,
      trend: "up",
    },
    {
      customerName: "AGD Biomedicals Pvt. Ltd.",
      apr25: 136290.0,
      mar25: 136290.0,
      feb25: 136290.0,
      jan25: 136290.0,
      dec24: 136290.0,
      nov24: 136290.0,
      total: 817740.0,
      trend: "neutral",
    },
    {
      customerName: "Agnikul Cosmos Private Limited",
      apr25: null,
      mar25: null,
      feb25: null,
      jan25: null,
      dec24: 118000.0,
      nov24: 118000.0,
      total: 236000.0,
      trend: "neutral",
    },
    {
      customerName: "Ahlsburg Commercial Office Private Limited",
      apr25: null,
      mar25: null,
      feb25: null,
      jan25: -12250.0,
      dec24: null,
      nov24: null,
      total: -12250.0,
      trend: "down",
    },
    {
      customerName: "Ana International Pte Ltd",
      apr25: 30000.0,
      mar25: 30000.0,
      feb25: 180000.0,
      jan25: null,
      dec24: null,
      nov24: null,
      total: 240000.0,
      trend: "up",
    },
    {
      customerName: "Annova Solutions Private Limited",
      apr25: 106200.0,
      mar25: 106200.0,
      feb25: 106200.0,
      jan25: 106200.0,
      dec24: 106200.0,
      nov24: 106200.0,
      total: 637200.0,
      trend: "neutral",
    },
    {
      customerName: "AON INDIA INSURANCE BROKERS PRIVATE LIMITED",
      apr25: 43407.96,
      mar25: 1022642.35,
      feb25: null,
      jan25: 37518.0,
      dec24: 39575.94,
      nov24: 39944.0,
      total: 1183088.25,
      trend: "mixed",
    },
    {
      customerName: "APAR INDUSTRIES LIMITED",
      apr25: null,
      mar25: 108000.0,
      feb25: null,
      jan25: null,
      dec24: null,
      nov24: null,
      total: 108000.0,
      trend: "up",
    },
    {
      customerName: "Apurva Natvar Parikh & Co. Pvt. Ltd.",
      apr25: 472000.0,
      mar25: 755200.0,
      feb25: 263200.0,
      jan25: 401200.0,
      dec24: 47200.0,
      nov24: 224200.0,
      total: 2183000.0,
      trend: "mixed",
    },
    {
      customerName: "Archimedis Digital Private Limited",
      apr25: null,
      mar25: null,
      feb25: null,
      jan25: 177000.0,
      dec24: 177000.0,
      nov24: 177000.0,
      total: 531000.0,
      trend: "neutral",
    },
    {
      customerName: "ARS Steels & Alloy International Pvt Ltd",
      apr25: 177000.0,
      mar25: 177000.0,
      feb25: 177000.0,
      jan25: 177000.0,
      dec24: 177000.0,
      nov24: 177000.0,
      total: 1062000.0,
      trend: "neutral",
    },
  ]

  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        {/* Customer Revenue Comparison Table */}
        <div className="w-full overflow-hidden bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="bg-purple-700 text-white p-4">
            <h2 className="text-lg font-semibold text-center">
              Customer Revenue Comparison : Current Month vs Previous Month
            </h2>
          </div>
          <div
            style={{
              height: "calc(85vh - 120px)",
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
                  <th className="text-center p-3 font-semibold border-r">Apr-25</th>
                  <th className="text-center p-3 font-semibold border-r">Mar-25</th>
                  <th className="text-center p-3 font-semibold border-r">Feb-25</th>
                  <th className="text-center p-3 font-semibold border-r">Jan-25</th>
                  <th className="text-center p-3 font-semibold border-r">Dec-24</th>
                  <th className="text-center p-3 font-semibold border-r">Nov-24</th>
                  <th className="text-center p-3 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {revenueData.map((row, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-3 border-r font-medium customer-name">{row.customerName}</td>
                    <td className="p-3 border-r text-center">
                      {row.apr25 && (
                        <div className="flex items-center justify-center gap-1">
                          <span className="currency-text">{formatCurrency(row.apr25)}</span>
                          {getTrendIcon(calculateTrend(row.apr25, row.mar25))}
                        </div>
                      )}
                    </td>
                    <td className="p-3 border-r text-center">
                      {row.mar25 && (
                        <div className="flex items-center justify-center gap-1">
                          <span className="currency-text">{formatCurrency(row.mar25)}</span>
                          {getTrendIcon(calculateTrend(row.mar25, row.feb25))}
                        </div>
                      )}
                    </td>
                    <td className="p-3 border-r text-center">
                      {row.feb25 && (
                        <div className="flex items-center justify-center gap-1">
                          <span className="currency-text">{formatCurrency(row.feb25)}</span>
                          {getTrendIcon(calculateTrend(row.feb25, row.jan25))}
                        </div>
                      )}
                    </td>
                    <td className="p-3 border-r text-center">
                      {row.jan25 && (
                        <div className="flex items-center justify-center gap-1">
                          <span
                            className={row.jan25 < 0 ? "negative-text" : "currency-text"}
                          >
                            {formatCurrency(row.jan25)}
                          </span>
                          {getTrendIcon(calculateTrend(row.jan25, row.dec24))}
                        </div>
                      )}
                    </td>
                    <td className="p-3 border-r text-center">
                      {row.dec24 && (
                        <div className="flex items-center justify-center gap-1">
                          <span className="currency-text">{formatCurrency(row.dec24)}</span>
                          {getTrendIcon(calculateTrend(row.dec24, row.nov24))}
                        </div>
                      )}
                    </td>
                    <td className="p-3 border-r text-center">
                      {row.nov24 && (
                        <div className="flex items-center justify-center gap-1">
                          <span className="currency-text">{formatCurrency(row.nov24)}</span>
                          {getTrendIcon(row.trend)}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-center font-semibold">
                      <span
                        className={row.total < 0 ? "negative-text" : "currency-text"}
                      >
                        {formatCurrency(row.total)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Data Summary */}
        <div className="bg-white border border-gray-300 p-3 rounded mt-4">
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
              Total Revenue: {revenueData.reduce((sum, r) => sum + r.total, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}