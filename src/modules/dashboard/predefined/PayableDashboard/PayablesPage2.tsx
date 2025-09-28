
//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import { Loader2, TrendingUp, Users, FileText, AlertTriangle, RefreshCcw, Calendar, DollarSign } from "lucide-react"
import DrillDownTable, { type DrillDownColumn } from "@/components/common/DrillDownTable"

export default function PayablesPage2() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  // Filter states
  const [selectedYear, setSelectedYear] = useState<number>(new Date("2025-09-23T16:08:00Z").getFullYear()) // 04:08 PM IST, September 23, 2025
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date("2025-09-23T16:08:00Z").getMonth() + 1) // September (9)
  const [currencyFormat, setCurrencyFormat] = useState<'thousands' | 'lakhs' | 'crores'>('thousands')

  // Generate year options (current year and 4 years back)
  const yearOptions = Array.from({ length: 5 }, (_, i) => new Date("2025-09-23T16:08:00Z").getFullYear() - i)
  
  // Month options
  const monthOptions = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ]

  useEffect(() => {
    fetchDashboardData()
  }, [selectedYear, selectedMonth])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getPayablesDashboard(selectedYear, selectedMonth)
      setDashboardData(response.data)
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching payables dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number): string => {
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
          return (num / 1000).toFixed(1) + "K"
        }
        return num.toString()
      
      case 'crores':
        if (num >= 10000000) {
          return (num / 10000000).toFixed(1) + "Cr"
        } else if (num >= 100000) {
          return (num / 100000).toFixed(1) + "L"
        } else if (num >= 1000) {
          return (num / 1000).toFixed(1) + "K"
        }
        return num.toString()
      
      default:
        return num.toString()
    }
  }

  const getScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4)
    return [0, step, step * 2, step * 3, maxValue]
  }

  if (loading) {
    return (
      <div className="min-h-[85vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center space-x-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg font-medium text-gray-700">Loading payables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[85vh] bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-6 text-lg">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Retry Loading
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  // Use actual data or fallback to default values
  const vendorPayablesData = dashboardData.vendorPayablesOver90 || []
  const vendorWiseData = dashboardData.vendorWisePercentage || []
  const invoiceLevelData = dashboardData.invoiceLevelBreakup || []

  const maxAmount = vendorPayablesData.length > 0 ? Math.max(...vendorPayablesData.map((v) => v.amount)) : 1

  // Calculate totals from actual data with null checks
  const totalNetPayables = dashboardData?.metrics?.netPayables || 0
  const totalVendors = dashboardData?.metrics?.vendorsWithMoreThan50PercentOS || 0
  const totalInvoices = dashboardData?.metrics?.invoicesWithMoreThan50PercentOS || 0

  const scaleLabels = getScaleLabels(maxAmount)

  return (
    <div className="min-h-[85vh] bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {lastUpdated && (
              <p className="text-xs text-slate-500">
                Last updated: {lastUpdated.toLocaleString()}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3">
              {/* Year Filter */}
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-600" />
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {yearOptions.map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>

              {/* Month Filter */}
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {monthOptions.map(month => (
                  <option key={month.value} value={month.value}>{month.label}</option>
                ))}
              </select>

              {/* Currency Format Filter */}
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 text-slate-600" />
                <select
                  value={currencyFormat}
                  onChange={(e) => setCurrencyFormat(e.target.value as 'thousands' | 'lakhs' | 'crores')}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="thousands">Thousands</option>
                  <option value="lakhs">Lakhs</option>
                  <option value="crores">Crores</option>
                </select>
              </div>

              {/* Refresh Button */}
              <button
                onClick={fetchDashboardData}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center space-x-2"
              >
                <RefreshCcw className="h-4 w-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-red-100 text-sm font-medium mb-1">Long Due OS &gt;90 Days</div>
                <div className="text-3xl font-bold">{formatNumber(dashboardData?.agingBucket?.moreThan90Days || 0)}</div>
              </div>
              <TrendingUp className="h-8 w-8 text-red-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-purple-100 text-sm font-medium mb-1">No of Vendors</div>
                <div className="text-3xl font-bold">{totalVendors}</div>
              </div>
              <Users className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-indigo-100 text-sm font-medium mb-1">No of Invoices</div>
                <div className="text-3xl font-bold">{totalInvoices}</div>
              </div>
              <FileText className="h-8 w-8 text-indigo-200" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div className="xl:col-span-3">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-2">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Vendors Payables with Outstanding &gt; 90 Days
                </h2>
              </div>
              <div className="p-6">
                {vendorPayablesData.length > 0 ? (
                  <div className="space-y-1">
                    <div className="max-h-[30rem] overflow-y-auto pr-2 custom-scrollbar">
                      {vendorPayablesData.slice(0, 20).map((vendor, index) => (
                        <div
                          key={index}
                          className="flex items-center py-2 hover:bg-gray-50 rounded-lg px-2 transition-colors"
                        >
                          <div
                            className="w-40 text-sm text-right pr-3 truncate font-medium text-gray-700"
                            title={vendor.name}
                          >
                            {vendor.name}
                          </div>
                          <div className="flex-1 relative">
                            <div
                              className="bg-gray-100 h-6 rounded-full"
                            >
                              <div
                                className="bg-gradient-to-r from-purple-500 to-purple-600 h-6 rounded-full transition-all duration-300"
                                style={{ width: `${Math.max((vendor.amount / maxAmount) * 100, 8)}%` }}
                              />
                            </div>
                          </div>
                          <div className="w-20 text-sm text-right font-semibold text-purple-700 ml-2">
                            {formatNumber(vendor.amount)}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-between text-xs text-gray-500 mt-4 ml-40 mr-2">
                      {scaleLabels.map((label, index) => (
                        <span key={index} className="text-center">
                          {formatNumber(label)}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No vendors with outstanding amounts greater than 90 days found</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-5">
            {/* Vendor Wise Outstanding */}
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-3">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  VENDOR WISE - %OUTSTANDING
                </h2>
              </div>
              <div className="max-h-[15rem] overflow-auto custom-scrollbar">
                <table className="w-full text-xs">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0">
                    <tr>
                      <th className="p-3 text-left font-semibold text-gray-700">Vendor Name</th>
                      <th className="p-3 text-right font-semibold text-gray-700">Inv Amount</th>
                      <th className="p-3 text-right font-semibold text-gray-700">Balance Amount</th>
                      <th className="p-3 text-right font-semibold text-gray-700">%_OS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vendorWiseData.length > 0 ? (
                      vendorWiseData.slice(0, 15).map((vendor, index) => (
                        <tr key={index} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                          <td className="p-3 font-medium text-gray-800" title={vendor.name}>
                            {vendor.name.length > 25 ? vendor.name.substring(0, 25) + "..." : vendor.name}
                          </td>
                          <td className="p-3 text-right text-gray-600">{formatNumber(vendor.invAmount)}</td>
                          <td className="p-3 text-right text-gray-600">{formatNumber(vendor.balanceAmount)}</td>
                          <td className="p-3 text-right">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-semibold">
                              {vendor.percentage.toFixed(2)}%
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-gray-500">
                          <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                          <p>No vendor data available</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Invoice Level Breakup */}
            <DrillDownTable
              data={invoiceLevelData.map((vendorGroup, index) => ({
                id: index,
                vendorName: vendorGroup.vendor,
                invoiceCount: `${vendorGroup.invoices.length} invoices`,
                invAmount: vendorGroup.invoices.reduce((sum, inv) => sum + inv.invAmount, 0),
                balanceAmount: vendorGroup.invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0),
                children: vendorGroup.invoices.map((invoice, invIndex) => ({
                  id: `${index}-${invIndex}`,
                  vendorName: "",
                  invoiceCount: invoice.number,
                  invAmount: invoice.invAmount,
                  balanceAmount: invoice.balanceAmount
                }))
              }))}
              columns={[
                { key: "vendorName", label: "Vendor Name", align: "left" },
                { key: "invoiceCount", label: "Invoice Number", align: "left" },
                { 
                  key: "invAmount", 
                  label: "Inv Amount", 
                  align: "right",
                  render: (value) => formatNumber(value)
                },
                { 
                  key: "balanceAmount", 
                  label: "Balance Amount", 
                  align: "right",
                  render: (value) => (
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                      {formatNumber(value)}
                    </span>
                  )
                }
              ]}
              title="LONG DUE VENDORS - INVOICE LEVEL BREAKUP"
              icon={FileText}
              colorTheme="green"
              maxHeight="15rem"
              maxItems={10}
              maxChildItems={5}
              emptyMessage="No invoice data available"
              emptyIcon={FileText}
              formatNumber={formatNumber}
            />
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  )
}
