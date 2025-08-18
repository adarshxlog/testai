import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { dashboardAPI, PayablesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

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
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching payables dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(0) + "M"
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + "K"
    }
    return num.toString()
  }

  const formatLargeNumber = (num: number) => {
    return num.toLocaleString()
  }

  if (loading) {
    return (
      <div className="bg-slate-50 p-4 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading payables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-slate-50 p-4 min-h-screen flex items-center justify-center">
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

  // Create pie data from API response
  const pieData = [
    { 
      name: "> 90 Days", 
      value: dashboardData.agingBucket.moreThan90Days, 
      percentage: ((dashboardData.agingBucket.moreThan90Days / dashboardData.metrics.netPayables) * 100), 
      color: "#1e40af" 
    },
    { 
      name: "0-30 Days", 
      value: dashboardData.agingBucket.days0To30, 
      percentage: ((dashboardData.agingBucket.days0To30 / dashboardData.metrics.netPayables) * 100), 
      color: "#ef4444" 
    },
    { 
      name: "30-60 Days", 
      value: dashboardData.agingBucket.days30To60, 
      percentage: ((dashboardData.agingBucket.days30To60 / dashboardData.metrics.netPayables) * 100), 
      color: "#3b82f6" 
    },
    { 
      name: "60-90 Days", 
      value: dashboardData.agingBucket.days60To90, 
      percentage: ((dashboardData.agingBucket.days60To90 / dashboardData.metrics.netPayables) * 100), 
      color: "#8b5cf6" 
    },
  ]

  return (
    <div className="bg-slate-50 p-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Pie Chart Section */}
        <div className="bg-white border-2 border-blue-600 rounded-lg p-6">
          <h2 className="text-lg font-bold mb-4">Payables Aging Bucket</h2>
          <div className="flex items-center justify-between">
            <div className="relative">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx={100}
                    cy={100}
                    innerRadius={0}
                    outerRadius={80}
                    paddingAngle={0}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-16 left-12 text-xs">
                <div className="text-red-500 font-semibold">
                  {formatNumber(pieData[1].value)} ({pieData[1].percentage.toFixed(1)}%)
                </div>
              </div>
              <div className="absolute bottom-4 left-8 text-xs font-semibold">
                {formatNumber(pieData[0].value)} ({pieData[0].percentage.toFixed(1)}%)
              </div>
            </div>
            <div className="ml-4">
              <div className="text-lg font-bold mb-2">Bucket</div>
              <div className="space-y-2 text-sm">
                {pieData.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Section */}
        <div className="space-y-4">
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">Net Payables</div>
            <div className="text-2xl font-bold">{formatNumber(dashboardData.metrics.netPayables)}</div>
          </div>
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">
              No of Vendors
              <br />
              with {"> 50% OS"}
            </div>
            <div className="text-2xl font-bold">{dashboardData.metrics.vendorsWithMoreThan50PercentOS}</div>
          </div>
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">
              No of Invoices
              <br />
              with {"> 50% OS"}
            </div>
            <div className="text-2xl font-bold">{dashboardData.metrics.invoicesWithMoreThan50PercentOS}</div>
          </div>
        </div>

        {/* Aging Breakdown */}
        <div className="bg-white border-2 border-blue-600 rounded-lg p-6">
          <h2 className="text-blue-600 font-bold text-lg italic text-center mb-4">Payables - Aging</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">0 - 30</div>
              <div className="text-lg font-bold">{formatNumber(dashboardData.agingBucket.days0To30)}</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">30 - 60</div>
              <div className="text-lg font-bold">{formatNumber(dashboardData.agingBucket.days30To60)}</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">60 - 90</div>
              <div className="text-lg font-bold">{formatNumber(dashboardData.agingBucket.days60To90)}</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">{"> 90"}</div>
              <div className="text-lg font-bold">{formatNumber(dashboardData.agingBucket.moreThan90Days)}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top 10 Vendors */}
        <div className="bg-white border-2 border-gray-400 rounded-lg p-6">
          <h2 className="bg-purple-700 text-white font-bold text-lg p-3 -m-6 mb-6 rounded-t-lg">
            Top 10 Vendors by Outstanding Amount
          </h2>
          <div className="space-y-3">
            {dashboardData.topVendors.map((vendor, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium w-32 truncate">{vendor.name}</div>
                <div className="flex-1 mx-4">
                  <div
                    className="bg-purple-600 h-6 rounded"
                    style={{
                      width: `${(vendor.amount / Math.max(...dashboardData.topVendors.map(v => v.amount))) * 100}%`,
                      minWidth: "20px",
                    }}
                  />
                </div>
                <div className="text-sm font-semibold text-right w-20">
                  {formatLargeNumber(vendor.amount)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-4 border-t pt-2">
            <span>0</span>
            <span>1,000,000</span>
            <span>2,000,000</span>
            <span>3,000,000</span>
          </div>
        </div>

        {/* Top 10 Invoices */}
        <div className="bg-white border-2 border-gray-400 rounded-lg p-6">
          <h2 className="bg-purple-700 text-white font-bold text-lg p-3 -m-6 mb-6 rounded-t-lg">
            Top 10 Invoices by Outstanding Amount
          </h2>
          <div className="space-y-3">
            {dashboardData.topInvoices.map((invoice, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium w-32 truncate">{invoice.name}</div>
                <div className="flex-1 mx-4">
                  <div
                    className="bg-purple-600 h-6 rounded"
                    style={{
                      width: `${(invoice.amount / Math.max(...dashboardData.topInvoices.map(i => i.amount))) * 100}%`,
                      minWidth: "20px",
                    }}
                  />
                </div>
                <div className="text-sm font-semibold text-right w-20">
                  {formatLargeNumber(invoice.amount)}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-4 border-t pt-2">
            <span>0</span>
            <span>1,000,000</span>
            <span>2,000,000</span>
            <span>3,000,000</span>
          </div>
        </div>
      </div>
    </div>
  )
}