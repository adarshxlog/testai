import { useState, useEffect } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { dashboardAPI, PayablesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

export default function PayablesPage3() {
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
    if (num === 0) return ""
    return num.toLocaleString()
  }

  const formatDate = (dateString: string): string => {
    if (!dateString) return ""
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      })
    } catch {
      return dateString
    }
  }

  if (loading) {
    return (
      <div className="w-full overflow-auto bg-white min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading detailed payables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="w-full overflow-auto bg-white min-h-screen flex items-center justify-center">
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

  if (!dashboardData || !dashboardData.detailedPayables) {
    return (
      <div className="w-full overflow-auto bg-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No detailed payables data available</p>
        </div>
      </div>
    )
  }

  const payablesData = dashboardData.detailedPayables

  return (
    <div className="w-full overflow-auto bg-white">
      <div className="min-w-[1200px]">
        {/* Header */}
        <div className="bg-purple-700 text-white text-center py-2 font-semibold text-sm">
          DETAILED PAYABLES TABLE ({payablesData.length} records)
        </div>

        {/* Table */}
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gray-100 border-b">
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Vendor Name</th>
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Invoice Number</th>
              <th className="border border-gray-300 px-2 py-1 text-left font-medium">Bill Date</th>
              <th className="border border-gray-300 px-2 py-1 text-center font-medium">Age</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">Invoice Amount</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">&gt;90 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">0-30 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">30-60 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">60-90 Days</th>
              <th className="border border-gray-300 px-2 py-1 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {payablesData.map((row, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs" title={row.vendorName}>
                      {row.vendorName.length > 30 
                        ? row.vendorName.substring(0, 30) + '...' 
                        : row.vendorName
                      }
                    </span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs">{row.invoiceNumber}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs">{formatDate(row.billDate)}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1">
                  <div className="flex items-center gap-2">
                    <Checkbox className="h-3 w-3" />
                    <span className="text-xs text-center">{row.age}</span>
                  </div>
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                  {formatNumber(row.invoiceAmount)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                  {formatNumber(row.moreThan90Days)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                  {formatNumber(row.zeroTo30Days)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                  {formatNumber(row.thirtyTo60Days)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs">
                  {formatNumber(row.sixtyTo90Days)}
                </td>
                <td className="border border-gray-300 px-2 py-1 text-right text-xs font-medium">
                  {formatNumber(row.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Summary Footer */}
        {payablesData.length > 0 && (
          <div className="bg-gray-100 p-3 border-t">
            <div className="text-xs text-gray-600">
              Showing {payablesData.length} payable records | 
              Total Outstanding: {formatNumber(payablesData.reduce((sum, row) => sum + row.total, 0))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
