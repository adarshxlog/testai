"use client"

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import { Loader2, TrendingUp, Users, FileText, RefreshCcw, AlertTriangle, Calendar } from "lucide-react"

export default function PayablesPage1() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<'thousands' | 'lakhs' | 'crores'>('lakhs')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getPayablesDashboard()
      setDashboardData(response.data)
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching payables dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  // Currency formatting - thousands, lakhs, and crores only
  const formatNumber = (num: number) => {
    switch (currencyFormat) {
      case 'thousands':
        if (num >= 1000) {
          return (num / 1000).toFixed(1) + "K"
        }
        return num.toString()
        
      case 'lakhs':
        if (num >= 100000) {
          return (num / 100000).toFixed(1) + "L"
        } else if (num >= 1000) {
          return (num / 1000).toFixed(0) + "K"
        }
        return num.toString()
        
      case 'crores':
        if (num >= 10000000) {
          return (num / 10000000).toFixed(1) + "Cr"
        } else if (num >= 100000) {
          return (num / 100000).toFixed(1) + "L"
        } else if (num >= 1000) {
          return (num / 1000).toFixed(0) + "K"
        }
        return num.toString()
        
      default:
        return num.toString()
    }
  }

  const formatLargeNumber = (num: number) => {
    return new Intl.NumberFormat('en-IN').format(num)
  }

  const createScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4)
    return [0, step, step * 2, step * 3, maxValue]
  }

  // Custom tooltip for pie chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-2 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800 text-sm">{data.name}</p>
          <p className="text-blue-600 text-xs">Amount: {formatNumber(data.value)}</p>
          <p className="text-slate-600 text-xs">Percentage: {data.percentage.toFixed(1)}%</p>
        </div>
      )
    }
    return null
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
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4 font-medium">Error loading dashboard</p>
          <p className="text-slate-600 text-sm mb-6">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center space-x-2"
          >
            <RefreshCcw className="h-4 w-4" />
            <span>Retry</span>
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
      color: "#4ade80", // Light Green
    },
    {
      name: "30-60 Days",
      value: dashboardData.agingBucket.days30To60,
      percentage: (dashboardData.agingBucket.days30To60 / totalPayables) * 100,
      color: "#facc15", // Yellow
    },
    {
      name: "60-90 Days",
      value: dashboardData.agingBucket.days60To90,
      percentage: (dashboardData.agingBucket.days60To90 / totalPayables) * 100,
      color: "#fb923c", // Orange
    },
    {
      name: "> 90 Days",
      value: dashboardData.agingBucket.moreThan90Days,
      percentage: (dashboardData.agingBucket.moreThan90Days / totalPayables) * 100,
      color: "#f87171", // Light Red
    },
  ].filter(item => item.value > 0) // Remove zero value slices

  const maxVendorAmount = Math.max(...dashboardData.topVendors.map((v) => v.amount))
  const maxInvoiceAmount = Math.max(...dashboardData.topInvoices.map((i) => i.amount))
  const vendorScaleLabels = createScaleLabels(maxVendorAmount)
  const invoiceScaleLabels = createScaleLabels(maxInvoiceAmount)

  // Calculate risk metrics
  const overdueAmount = dashboardData.agingBucket.days60To90 + dashboardData.agingBucket.moreThan90Days
  const riskPercentage = (overdueAmount / totalPayables) * 100

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header with last updated info and currency format selector */}
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-slate-800">Payables Dashboard</h1>
            {lastUpdated && (
              <p className="text-sm text-slate-500 flex items-center mt-1">
                <Calendar className="h-4 w-4 mr-1" />
                Last updated: {lastUpdated.toLocaleString('en-IN')}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            {/* Currency Format Selector */}
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium text-slate-700">Format:</label>
              <select
                value={currencyFormat}
                onChange={(e) => setCurrencyFormat(e.target.value as 'thousands' | 'lakhs' | 'crores')}
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="thousands">Thousands (K)</option>
                <option value="lakhs">Lakhs (L)</option>
                <option value="crores">Crores (Cr)</option>
              </select>
            </div>
            
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center space-x-2 disabled:opacity-50"
            >
              <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
          {/* Enhanced Pie Chart Section with Separate Labels */}
          <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <div className="flex justify-between items-center mb-3">
              <h2 className="text-lg font-semibold text-slate-800 flex items-center">
                <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
                Payables Aging Distribution
              </h2>
              {riskPercentage > 30 && (
                <div className="flex items-center text-red-600 text-xs">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  High Risk
                </div>
              )}
            </div>
            <div className="flex flex-col items-center">
              <div className="relative mb-6">
                <ResponsiveContainer width={240} height={240}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx={120}
                      cy={120}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      labelLine={false}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-xs text-slate-500">Total</div>
                    <div className="text-2xl font-bold text-slate-900">{formatNumber(totalPayables)}</div>
                    <div className="text-xs text-slate-600">({formatLargeNumber(totalPayables)})</div>
                  </div>
                </div>
              </div>
              {/* Separate Labels Section */}
              <div className="w-full space-y-3">
                {pieData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between px-4 py-2 bg-gray-50 rounded-lg shadow-sm hover:bg-gray-100 transition-colors">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm text-slate-800 font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm text-slate-800 font-semibold">{item.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Metrics Section */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Net Payables</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">{formatNumber(dashboardData.metrics.netPayables)}</div>
              <div className="text-xs text-slate-500 mt-1">{formatLargeNumber(dashboardData.metrics.netPayables)}</div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-5 h-5 text-orange-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Vendors &gt 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.vendorsWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Need attention</div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-red-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Invoices &gt 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.invoicesWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Outstanding</div>
            </div>
          </div>

          {/* Enhanced Aging Breakdown */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 text-center">Aging Breakdown</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-green-700 font-medium text-sm mb-1">0 - 30 Days</div>
                <div className="text-lg font-bold text-green-800">
                  {formatNumber(dashboardData.agingBucket.days0To30)}
                </div>
                <div className="text-xs text-green-600 mt-1">Current</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-yellow-700 font-medium text-sm mb-1">30 - 60 Days</div>
                <div className="text-lg font-bold text-yellow-800">
                  {formatNumber(dashboardData.agingBucket.days30To60)}
                </div>
                <div className="text-xs text-yellow-600 mt-1">Due soon</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-orange-700 font-medium text-sm mb-1">60 - 90 Days</div>
                <div className="text-lg font-bold text-orange-800">
                  {formatNumber(dashboardData.agingBucket.days60To90)}
                </div>
                <div className="text-xs text-orange-600 mt-1">Overdue</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-red-700 font-medium text-sm mb-1">&gt 90 Days</div>
                <div className="text-lg font-bold text-red-800">
                  {formatNumber(dashboardData.agingBucket.moreThan90Days)}
                </div>
                <div className="text-xs text-red-600 mt-1">Critical</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Enhanced Top 10 Vendors */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Vendors by Outstanding Amount</h2>
              <p className="text-purple-100 text-sm mt-1">Highest outstanding balances</p>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                <div className="space-y-3 pr-2">
                  {dashboardData.topVendors.map((vendor, index) => (
                    <div key={index} className="flex items-center group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                      <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3" title={vendor.name}>
                        {vendor.name}
                      </div>
                      <div className="flex-1 relative">
                        <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-500 group-hover:from-purple-600 group-hover:to-purple-700"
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

          {/* Enhanced Top 10 Invoices */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Invoices by Outstanding Amount</h2>
              <p className="text-purple-100 text-sm mt-1">Largest outstanding invoices</p>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                <div className="space-y-3 pr-2">
                  {dashboardData.topInvoices.map((invoice, index) => (
                    <div key={index} className="flex items-center group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                      <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3" title={invoice.name}>
                        {invoice.name}
                      </div>
                      <div className="flex-1 relative">
                        <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-500 group-hover:from-purple-600 group-hover:to-purple-700"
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