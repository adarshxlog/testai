"use client"

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import { Loader2, TrendingUp, Users, FileText } from "lucide-react"

export default function PayablesPage1() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getPayablesDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching payables dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M"
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K"
    }
    return num.toString()
  }

  const formatLargeNumber = (num: number) => {
    return num.toLocaleString()
  }

  const createScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4)
    return [0, step, step * 2, step * 3, maxValue]
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-slate-700 font-medium">Loading payables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg">
          <p className="text-red-600 mb-4 font-medium">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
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

  const totalPayables =
    dashboardData.agingBucket.days0To30 +
    dashboardData.agingBucket.days30To60 +
    dashboardData.agingBucket.days60To90 +
    dashboardData.agingBucket.moreThan90Days

  const pieData = [
    {
      name: "0-30 Days",
      value: dashboardData.agingBucket.days0To30,
      percentage: (dashboardData.agingBucket.days0To30 / totalPayables) * 100,
      color: "#10b981",
    },
    {
      name: "30-60 Days",
      value: dashboardData.agingBucket.days30To60,
      percentage: (dashboardData.agingBucket.days30To60 / totalPayables) * 100,
      color: "#f59e0b",
    },
    {
      name: "60-90 Days",
      value: dashboardData.agingBucket.days60To90,
      percentage: (dashboardData.agingBucket.days60To90 / totalPayables) * 100,
      color: "#ef4444",
    },
    {
      name: "> 90 Days",
      value: dashboardData.agingBucket.moreThan90Days,
      percentage: (dashboardData.agingBucket.moreThan90Days / totalPayables) * 100,
      color: "#dc2626",
    },
  ]

  const maxVendorAmount = Math.max(...dashboardData.topVendors.map((v) => v.amount))
  const maxInvoiceAmount = Math.max(...dashboardData.topInvoices.map((i) => i.amount))
  const vendorScaleLabels = createScaleLabels(maxVendorAmount)
  const invoiceScaleLabels = createScaleLabels(maxInvoiceAmount)

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        {/* <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Payables Dashboard</h1>
          <p className="text-slate-600">Monitor your outstanding payables and vendor relationships</p>
        </div> */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
          {/* Pie Chart Section */}
          <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
              <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
              Payables Aging Distribution
            </h2>
            <div className="flex items-center justify-between">
              <div className="relative">
                <ResponsiveContainer width={180} height={180}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx={90}
                      cy={90}
                      innerRadius={35}
                      outerRadius={75}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-xs text-slate-500">Total</div>
                    <div className="text-sm font-bold text-slate-800">{formatNumber(totalPayables)}</div>
                  </div>
                </div>
              </div>
              <div className="ml-4 space-y-2">
                {pieData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between min-w-[140px]">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                      <span className="text-xs text-slate-600">{item.name}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800">{item.percentage.toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Metrics Section */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Net Payables</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">{formatNumber(dashboardData.metrics.netPayables)}</div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-5 h-5 text-orange-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Vendors &gt; 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.vendorsWithMoreThan50PercentOS}
              </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center">
              <div className="flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-red-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Invoices &gt; 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.invoicesWithMoreThan50PercentOS}
              </div>
            </div>
          </div>

          {/* Aging Breakdown */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 text-center">Aging Breakdown</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center">
                <div className="text-green-700 font-medium text-sm mb-1">0 - 30 Days</div>
                <div className="text-lg font-bold text-green-800">
                  {formatNumber(dashboardData.agingBucket.days0To30)}
                </div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-3 text-center">
                <div className="text-yellow-700 font-medium text-sm mb-1">30 - 60 Days</div>
                <div className="text-lg font-bold text-yellow-800">
                  {formatNumber(dashboardData.agingBucket.days30To60)}
                </div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3 text-center">
                <div className="text-orange-700 font-medium text-sm mb-1">60 - 90 Days</div>
                <div className="text-lg font-bold text-orange-800">
                  {formatNumber(dashboardData.agingBucket.days60To90)}
                </div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3 text-center">
                <div className="text-red-700 font-medium text-sm mb-1">&gt; 90 Days</div>
                <div className="text-lg font-bold text-red-800">
                  {formatNumber(dashboardData.agingBucket.moreThan90Days)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top 10 Vendors */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Vendors by Outstanding Amount</h2>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                <div className="space-y-3 pr-2">
                  {dashboardData.topVendors.map((vendor, index) => (
                    <div key={index} className="flex items-center">
                      <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3">{vendor.name}</div>
                      <div className="flex-1 relative">
                        <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${(vendor.amount / maxVendorAmount) * 100}%`,
                              minWidth: "8px",
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 ml-3 w-16 text-right">
                        {formatNumber(vendor.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-3 px-28">
                {vendorScaleLabels.map((label, index) => (
                  <span key={index}>{formatNumber(label)}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Top 10 Invoices */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Invoices by Outstanding Amount</h2>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                <div className="space-y-3 pr-2">
                  {dashboardData.topInvoices.map((invoice, index) => (
                    <div key={index} className="flex items-center">
                      <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3">{invoice.name}</div>
                      <div className="flex-1 relative">
                        <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${(invoice.amount / maxInvoiceAmount) * 100}%`,
                              minWidth: "8px",
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 ml-3 w-16 text-right">
                        {formatNumber(invoice.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-3 px-28">
                {invoiceScaleLabels.map((label, index) => (
                  <span key={index}>{formatNumber(label)}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
