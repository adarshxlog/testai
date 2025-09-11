//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import { Loader2, TrendingUp, Users, FileText, AlertTriangle, Plus, Minus } from "lucide-react"

export default function PayablesPage2() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedVendors, setExpandedVendors] = useState<Set<number>>(new Set())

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

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M"
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K"
    }
    return num.toLocaleString()
  }

  const toggleVendor = (vendorIndex: number) => {
    const newExpanded = new Set(expandedVendors)
    if (newExpanded.has(vendorIndex)) {
      newExpanded.delete(vendorIndex)
    } else {
      newExpanded.add(vendorIndex)
    }
    setExpandedVendors(newExpanded)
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

  // Calculate totals from actual data
  const totalNetPayables = dashboardData.metrics.netPayables
  const totalVendors = dashboardData.metrics.vendorsWithMoreThan50PercentOS
  const totalInvoices = dashboardData.metrics.invoicesWithMoreThan50PercentOS

  const getScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4)
    return [0, step, step * 2, step * 3, maxValue]
  }

  const scaleLabels = getScaleLabels(maxAmount)

  return (
    <div className="min-h-[85vh] bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-red-100 text-sm font-medium mb-1">Long Due OS &gt;90 Days</div>
                <div className="text-3xl font-bold">{formatNumber(dashboardData.agingBucket.moreThan90Days)}</div>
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
                          <div className="flex-1 relative bg-gray-100 rounded-full h-6">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-purple-600 h-6 rounded-full flex items-center justify-end pr-2 transition-all duration-300"
                              style={{ width: `${Math.max((vendor.amount / maxAmount) * 100, 8)}%` }}
                            >
                              <span className="text-xs text-white font-semibold">{formatNumber(vendor.amount)}</span>
                            </div>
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
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
              <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-3">
                <h2 className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  LONG DUE VENDORS - INVOICE LEVEL BREAKUP
                </h2>
              </div>
              <div className="max-h-[15rem] overflow-auto custom-scrollbar">
                <table className="w-full text-xs">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 sticky top-0">
                    <tr>
                      <th className="p-3 text-left font-semibold text-gray-700">Vendor Name</th>
                      <th className="p-3 text-left font-semibold text-gray-700">Invoice Number</th>
                      <th className="p-3 text-right font-semibold text-gray-700">Inv Amount</th>
                      <th className="p-3 text-right font-semibold text-gray-700">Balance Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceLevelData.length > 0 ? (
                      invoiceLevelData.slice(0, 10).map((vendorGroup, vendorIndex) => {
                        const isExpanded = expandedVendors.has(vendorIndex)
                        return [
                          <tr
                            key={`vendor-${vendorIndex}`}
                            className="border-b border-gray-100 hover:bg-green-50 transition-colors"
                          >
                            <td className="p-3">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => toggleVendor(vendorIndex)}
                                  className="flex items-center justify-center w-4 h-4 rounded border border-green-300 hover:bg-green-100 transition-colors"
                                >
                                  {isExpanded ? (
                                    <Minus className="h-3 w-3 text-green-600" />
                                  ) : (
                                    <Plus className="h-3 w-3 text-green-600" />
                                  )}
                                </button>
                                <span className="font-medium text-gray-800">
                                  {vendorGroup.vendor.length > 20
                                    ? vendorGroup.vendor.substring(0, 20) + "..."
                                    : vendorGroup.vendor}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-gray-600 font-mono">
                              {isExpanded ? "" : `${vendorGroup.invoices.length} invoices`}
                            </td>
                            <td className="p-3 text-right text-gray-600">
                              {formatNumber(vendorGroup.invoices.reduce((sum, inv) => sum + inv.invAmount, 0))}
                            </td>
                            <td className="p-3 text-right">
                              <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                                {formatNumber(vendorGroup.invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0))}
                              </span>
                            </td>
                          </tr>,
                          ...(isExpanded
                            ? vendorGroup.invoices.slice(0, 5).map((invoice, invoiceIndex) => (
                                <tr
                                  key={`${vendorIndex}-${invoiceIndex}`}
                                  className="border-b border-gray-100 hover:bg-green-50 transition-colors bg-green-25"
                                >
                                  <td className="p-3 pl-8">
                                    <span className="text-gray-600 text-xs">└─</span>
                                  </td>
                                  <td className="p-3 text-gray-600 font-mono">{invoice.number}</td>
                                  <td className="p-3 text-right text-gray-600">{formatNumber(invoice.invAmount)}</td>
                                  <td className="p-3 text-right">
                                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-semibold">
                                      {formatNumber(invoice.balanceAmount)}
                                    </span>
                                  </td>
                                </tr>
                              ))
                            : [])
                        ]
                      }).flat()
                    ) : (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-gray-500">
                          <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                          <p>No invoice data available</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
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
