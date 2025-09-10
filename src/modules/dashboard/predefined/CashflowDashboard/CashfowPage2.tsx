// @ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList, CartesianGrid } from "recharts"
import { dashboardAPI, CashflowData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

const CustomLabel = (props: any) => {
  const { x, y, width, height, value } = props
  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null
  }
  const labelY = value >= 0 ? y - 5 : y + height + 15

  return (
    <text x={x + width / 2} y={labelY} fill="#374151" textAnchor="middle" fontSize="12" fontWeight="500">
      {Math.abs(value).toFixed(3)}
    </text>
  )
}

const StackedBarLabel = (props: any) => {
  const { x, y, width, height, value } = props

  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null
  }

  if (!value || Math.abs(value) < 5 || height < 20) return null

  const labelY = y + height / 2 + 4

  return (
    <text x={x + width / 2} y={labelY} fill="white" textAnchor="middle" fontSize="11" fontWeight="600">
      {Math.abs(value / 100000).toFixed(1)}L
    </text>
  )
}

export default function CashflowPage2() {
  const [dashboardData, setDashboardData] = useState<CashflowData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getCashflowDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching cashflow dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading cashflow data...</span>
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

  // Process receipts data for MoM chart
  const processReceiptsData = () => {
    const monthlyData: { [month: string]: any } = {}
    
    dashboardData.monthlyReceiptsByGroup.forEach(item => {
      const monthKey = item.month
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey }
      }
      monthlyData[monthKey][item.ledgerSecondaryGroup] = item.totalReceipts / 100000 // Convert to Lakhs
    })
    
    return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))
  }

  // Process payments data for MoM chart
  const processPaymentsData = () => {
    const monthlyData: { [month: string]: any } = {}
    
    dashboardData.monthlyPaymentsByGroup.forEach(item => {
      const monthKey = item.month
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey }
      }
      // Convert to negative values for payments and to Lakhs
      monthlyData[monthKey][item.ledgerSecondaryGroup] = -(Math.abs(item.totalPayments) / 100000)
    })
    
    return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))
  }

  // Process waterfall chart data
  const processWaterfallData = () => {
    return dashboardData.waterfallChartData
      .filter(item => item.ledgerSecondaryGroup !== 'Total' && item.ledgerSecondaryGroup !== 'Unknown')
      .map(item => ({
        name: item.ledgerSecondaryGroup.length > 15 
          ? item.ledgerSecondaryGroup.substring(0, 15) + '...' 
          : item.ledgerSecondaryGroup,
        value: item.totalValue / 100000, // Convert to Lakhs
        type: item.totalValue >= 0 ? 'increase' : 'decrease',
        color: item.totalValue >= 0 ? '#22c55e' : '#ef4444'
      }))
      .concat([{
        name: 'Total',
        value: dashboardData.waterfallChartData.find(item => item.ledgerSecondaryGroup === 'Total')?.totalValue / 100000 || 0,
        type: 'total',
        color: '#3b82f6'
      }])
  }

  const receiptsData = processReceiptsData()
  const paymentsData = processPaymentsData()
  const waterfallData = processWaterfallData()

  const receiptsConfig = {
    "Current Assets": { label: "Current Assets", color: "#f97316" },
    "Current Liabilities": { label: "Current Liabilities", color: "#7c3aed" },
    "Branch / Divisions": { label: "Branch / Divisions", color: "#3b82f6" },
    "Indirect Expenses": { label: "Indirect Expenses", color: "#ec4899" },
    "Indirect Incomes": { label: "Indirect Incomes", color: "#ef4444" },
    "Suspense A/c": { label: "Suspense A/c", color: "#06b6d4" },
  }

  const paymentsConfig = {
    "Current Liabilities": { label: "Current Liabilities", color: "#7c3aed" },
    "Capital Account": { label: "Capital Account", color: "#1e40af" },
    "Branch / Divisions": { label: "Branch / Divisions", color: "#3b82f6" },
    "Current Assets": { label: "Current Assets", color: "#f97316" },
    "Indirect Expenses": { label: "Indirect Expenses", color: "#ec4899" },
    "Investments": { label: "Investments", color: "#8b5cf6" },
    "Loans (Liability)": { label: "Loans (Liability)", color: "#eab308" },
    "Suspense A/c": { label: "Suspense A/c", color: "#06b6d4" },
    "Indirect Incomes": { label: "Indirect Incomes", color: "#ef4444" },
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Top Row - Receipts and Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MoM Receipts Chart */}
        <div className="bg-white rounded-lg border shadow">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg">
            <h2 className="text-lg font-semibold text-center">MoM Receipts by Ledger Group</h2>
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={receiptsConfig} className="h-[300px]">
                {receiptsData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                      <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                      <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                    </svg>
                    No data available
                  </div>
                ) : (
                  <BarChart
                    data={receiptsData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                    barSize={28}
                    barCategoryGap="20%"
                    barGap={2}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => {
                        // Format: "2024-01" => "Jan 24"
                        const [year, month] = value.split('-')
                        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
                        return `${monthNames[parseInt(month, 10) - 1]} '${year.slice(-2)}`
                      }}
                      interval="preserveStartEnd" // Only show first and last by default, or auto
                      minTickGap={20} // Increase gap to avoid overlap
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis
                      domain={[0, 'dataMax']}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value}L`}
                      allowDecimals={false}
                    />
                    <ChartTooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-3 border rounded shadow">
                              <p className="font-medium">{label}</p>
                              {payload.map((entry, index) => (
                                <p key={index} style={{ color: entry.color }}>
                                  {entry.dataKey}: {entry.value?.toFixed(2)}L
                                </p>
                              ))}
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    {Object.keys(receiptsConfig).map((key) => (
                      <Bar
                        key={key}
                        dataKey={key}
                        stackId="receipts"
                        fill={receiptsConfig[key as keyof typeof receiptsConfig].color}
                      >
                        <LabelList content={<StackedBarLabel />} />
                      </Bar>
                    ))}
                  </BarChart>
                )}
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">Ledger Secondary Group</div>
              <div className="space-y-2 text-xs">
                {Object.entries(receiptsConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }}></div>
                    <span>{config.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MoM Payments Chart */}
        <div className="bg-white rounded-lg border shadow">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg">
            <h2 className="text-lg font-semibold text-center">MoM Payments by Ledger Group</h2>
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={paymentsConfig} className="h-[300px]">
                {paymentsData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                      <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                      <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                    </svg>
                    No data available
                  </div>
                ) : (
                  <BarChart
                    data={paymentsData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 30 }}
                    barSize={28}
                    barCategoryGap="20%"
                    barGap={2}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => {
                        // Format: "2024-01" => "Jan 24"
                        const [year, month] = value.split('-')
                        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
                        return `${monthNames[parseInt(month, 10) - 1]} '${year.slice(-2)}`
                      }}
                      interval="preserveStartEnd" // Only show first and last by default, or auto
                      minTickGap={20} // Increase gap to avoid overlap
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis
                      domain={['dataMin', 0]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${Math.abs(value)}L`}
                      allowDecimals={false}
                    />
                    <ChartTooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-3 border rounded shadow">
                              <p className="font-medium">{label}</p>
                              {payload.map((entry, index) => (
                                <p key={index} style={{ color: entry.color }}>
                                  {entry.dataKey}: {Math.abs(entry.value || 0).toFixed(2)}L
                                </p>
                              ))}
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    {Object.keys(paymentsConfig).map((key) => (
                      <Bar
                        key={key}
                        dataKey={key}
                        stackId="payments"
                        fill={paymentsConfig[key as keyof typeof paymentsConfig].color}
                      >
                        <LabelList content={<StackedBarLabel />} />
                      </Bar>
                    ))}
                  </BarChart>
                )}
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">Ledger Secondary Group</div>
              <div className="space-y-2 text-xs">
                {Object.entries(paymentsConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: config.color }}></div>
                    <span>{config.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Waterfall Chart */}
      <div className="bg-white rounded-lg border shadow">
        <div className="bg-purple-700 text-white p-2 rounded-t-lg">
          <h2 className="text-lg font-semibold text-center">Cashflow Summary (Lakhs)</h2>
        </div>
        <div className="p-6 flex flex-col lg:flex-row">
          <div className="flex-1">
            <div className="h-[320px] flex items-center justify-center">
              {waterfallData.length === 0 ? (
                <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                  <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2"><circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/><path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/></svg>
                  No data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={waterfallData}
                    margin={{ top: 30, right: 30, left: 20, bottom: 40 }}
                    barSize={28}
                    barCategoryGap="20%"
                    barGap={2}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 13, textAnchor: "middle" }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      minTickGap={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => `${value}L`}
                      allowDecimals={false}
                    />
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white p-3 border rounded shadow">
                              <p className="font-medium">{data.name}</p>
                              <p>Value: {data.value.toFixed(3)} Lakhs</p>
                              <p>Type: {data.type}</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="value">
                      <LabelList content={<CustomLabel />} />
                      {waterfallData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          {/* Waterfall Chart Legend below on mobile, right on desktop */}
          <div className="flex flex-row lg:flex-col justify-center items-center lg:ml-6 mt-4 lg:mt-0 space-x-4 lg:space-x-0 lg:space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Increase</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Decrease</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Summary */}
      {/* <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
        <div className="text-sm text-gray-600">
          Data Summary: 
          <span className="ml-2">Receipt Records: {dashboardData.monthlyReceiptsByGroup.length}</span>
          <span className="ml-4">Payment Records: {dashboardData.monthlyPaymentsByGroup.length}</span>
          <span className="ml-4">Ledger Groups: {dashboardData.waterfallChartData.length}</span>
          <span className="ml-4">Currency: INR (Lakhs)</span>
        </div>
      </div> */}
    </div>
  )
}
