import { useState, useEffect } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { dashboardAPI, PayablesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

export default function PayablesPage2() {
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
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching payables dashboard:', err)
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

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading payables data...</span>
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

  // Use actual data or fallback to default values
  const vendorPayablesData = dashboardData.vendorPayablesOver90 || []
  const vendorWiseData = dashboardData.vendorWisePercentage || []
  const invoiceLevelData = dashboardData.invoiceLevelBreakup || []

  const maxAmount = vendorPayablesData.length > 0 
    ? Math.max(...vendorPayablesData.map((v) => v.amount))
    : 1

  // Calculate totals from actual data
  const totalNetPayables = dashboardData.metrics.netPayables
  const totalVendors = dashboardData.metrics.vendorsWithMoreThan50PercentOS
  const totalInvoices = dashboardData.metrics.invoicesWithMoreThan50PercentOS

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Top Metrics */}
      <div className="flex gap-4 mb-6">
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[200px]">
          <div className="text-sm font-medium">Long Due OS &gt;90 Days</div>
          <div className="text-2xl font-bold mt-1">{formatNumber(dashboardData.agingBucket.moreThan90Days)}</div>
        </div>
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[150px]">
          <div className="text-sm font-medium">No of Vendors</div>
          <div className="text-2xl font-bold mt-1">{totalVendors}</div>
        </div>
        <div className="bg-purple-700 text-white p-4 rounded text-center min-w-[150px]">
          <div className="text-sm font-medium">No of Invoices</div>
          <div className="text-2xl font-bold mt-1">{totalInvoices}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side - Bar Chart */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-lg font-semibold">Vendors Payables with Outstanding &gt; 90 Days</h2>
            </div>
            <div className="p-4">
              {vendorPayablesData.length > 0 ? (
                <div className="space-y-2">
                  {vendorPayablesData.slice(0, 20).map((vendor, index) => (
                    <div key={index} className="flex items-center">
                      <div className="w-48 text-xs text-right pr-2 truncate" title={vendor.name}>
                        {vendor.name}
                      </div>
                      <div className="flex-1 relative">
                        <div
                          className="bg-purple-600 h-4 rounded-r"
                          style={{ width: `${(vendor.amount / maxAmount) * 100}%`, minWidth: "20px" }}
                        ></div>
                        <span className="absolute right-2 top-0 text-xs text-white leading-4">
                          {formatNumber(vendor.amount)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No vendors with outstanding amounts greater 90 days found
                </div>
              )}
              <div className="flex justify-between text-xs text-gray-500 mt-4">
                <span>0</span>
                <span>{formatNumber(maxAmount / 2)}</span>
                <span>{formatNumber(maxAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Tables */}
        <div className="space-y-6">
          {/* Vendor Wise Outstanding */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-sm font-semibold">VENDOR WISE - %OUTSTANDING</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left border">Vendor Name</th>
                    <th className="p-2 text-right border">Inv Amount</th>
                    <th className="p-2 text-right border">Balance Amount</th>
                    <th className="p-2 text-right border">%_OS</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorWiseData.length > 0 ? (
                    vendorWiseData.slice(0, 15).map((vendor, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2 border text-xs" title={vendor.name}>
                          {vendor.name.length > 30 ? vendor.name.substring(0, 30) + '...' : vendor.name}
                        </td>
                        <td className="p-2 border text-right">{formatNumber(vendor.invAmount)}</td>
                        <td className="p-2 border text-right">{formatNumber(vendor.balanceAmount)}</td>
                        <td className="p-2 border text-right">{vendor.percentage.toFixed(2)}%</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">
                        No vendor data available
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Invoice Level Breakup */}
          <div className="bg-white rounded-lg shadow">
            <div className="bg-purple-700 text-white p-3 rounded-t-lg">
              <h2 className="text-sm font-semibold">LONG DUE VENDORS - INVOICE LEVEL BREAKUP</h2>
            </div>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 text-left border">Vendor Name</th>
                    <th className="p-2 text-left border">Invoice Number</th>
                    <th className="p-2 text-right border">Inv Amount</th>
                    <th className="p-2 text-right border">Balance Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceLevelData.length > 0 ? (
                    invoiceLevelData.slice(0, 10).map((vendorGroup, vendorIndex) =>
                      vendorGroup.invoices.slice(0, 5).map((invoice, invoiceIndex) => (
                        <tr key={`${vendorIndex}-${invoiceIndex}`} className="border-b">
                          <td className="p-2 border">
                            <div className="flex items-center gap-2">
                              <Checkbox className="h-3 w-3" />
                              <span className="text-xs">
                                {invoiceIndex === 0 ? (
                                  vendorGroup.vendor.length > 25 
                                    ? vendorGroup.vendor.substring(0, 25) + '...' 
                                    : vendorGroup.vendor
                                ) : ""}
                              </span>
                            </div>
                          </td>
                          <td className="p-2 border">{invoice.number}</td>
                          <td className="p-2 border text-right">{formatNumber(invoice.invAmount)}</td>
                          <td className="p-2 border text-right">{formatNumber(invoice.balanceAmount)}</td>
                        </tr>
                      ))
                    )
                  ) : (
                    <tr>
                      <td colSpan={4} className="p-4 text-center text-gray-500">
                        No invoice data available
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
  )
}