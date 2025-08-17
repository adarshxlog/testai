import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { dashboardAPI, OverviewDashboardData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

export default function OverviewDashboard() {
  const [dashboardData, setDashboardData] = useState<OverviewDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getOverviewDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching overview dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number): string => {
    return (amount / 100000).toFixed(2)
  }

  if (loading) {
    return (
      <div className="bg-slate-50 p-24 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading dashboard data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-slate-50 p-24 min-h-screen flex items-center justify-center">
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

  return (
    <div className="bg-slate-50 p-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">OVERVIEW</h1>
          <div className="w-64">
            <Select defaultValue="current-data">
              <SelectTrigger className="bg-white border-2 border-purple-300 rounded-lg px-4 py-3">
                <div className="text-left">
                  <div className="text-sm text-purple-600 font-medium">Data View</div>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current-data">Current Data</SelectItem>
                <SelectItem value="real-time">Real Time</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Revenue Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Revenue</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">
              {formatCurrency(dashboardData.revenue.current)}L
            </div>
            <div className="text-sm text-gray-600">
              Total Revenue from Sales
            </div>
          </div>

          {/* Profit/Loss Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Profit / Loss</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">
              {formatCurrency(dashboardData.profitLoss.current)}L
            </div>
            <div className="text-sm text-gray-600">
              Net Profit from P&L
            </div>
          </div>

          {/* Net Receivables Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Net Receivables</h3>
            <div className="text-2xl font-bold text-gray-900 mb-8">
              {formatCurrency(dashboardData.netReceivables.current)}L
            </div>
            <div className="mt-8">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {formatCurrency(dashboardData.netReceivables.netPayables)}L
              </div>
              <div className="text-lg font-semibold text-gray-800">Net Payables</div>
            </div>
          </div>

          {/* Collections Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Collections</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">
              {formatCurrency(dashboardData.collections.current)}L
            </div>
            <div className="text-sm text-gray-600">
              Total Collections Received
            </div>
          </div>

          {/* Cash Flow Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Cash Inflow</h3>
            <div className="text-2xl font-bold text-green-600 mb-6">
              {formatCurrency(dashboardData.cashFlow.inflow)}L
            </div>
            <div className="mt-6">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {formatCurrency(dashboardData.cashFlow.outflow)}L
              </div>
              <div className="text-lg font-semibold text-gray-800">Cash Outflow</div>
            </div>
          </div>

          {/* Cash Balance Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Opening Cash Balance</h3>
            <div className="text-2xl font-bold text-green-600 mb-6">
              {formatCurrency(dashboardData.cashFlow.openingBalance)}L
            </div>
            <div className="mt-6">
              <div className="text-2xl font-bold text-red-600 mb-2">
                {formatCurrency(dashboardData.cashFlow.closingBalance)}L
              </div>
              <div className="text-lg font-semibold text-gray-800">Closing Cash Balance</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}