"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"

const CustomLabel = (props: any) => {
  const { x, y, width, height, value } = props
  // Add a check for NaN values in the coordinates
  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null // Do not render the label if coordinates are invalid
  }
  const labelY = value >= 0 ? y - 5 : y + height + 15

  return (
    <text x={x + width / 2} y={labelY} fill="#374151" textAnchor="middle" fontSize="12" fontWeight="500">
      {value}
    </text>
  )
}

const StackedBarLabel = (props: any) => {
  const { x, y, width, height, value } = props

  // Add a check for NaN values in the coordinates
  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null // Do not render the label if coordinates are invalid
  }

  // Only show label if the segment is large enough and value is not 0
  if (!value || Math.abs(value) < 5 || height < 20) return null

  const labelY = y + height / 2 + 4

  return (
    <text x={x + width / 2} y={labelY} fill="white" textAnchor="middle" fontSize="11" fontWeight="600">
      {Math.abs(value)}
    </text>
  )
}

export default function CashflowPage2() {
  // Enhanced data for MoM Receipts by Ledger Group with more categories
  const receiptsData = [
    {
      month: "April\n2025",
      "Current Assets": 110,
      "Current Liabilities": 29,
      "Branch / Divisions": 8,
      "Indirect Expenses": 0,
      "Indirect Incomes": 12,
      "Suspense A/c": 6,
    },
    {
      month: "May\n2025",
      "Current Assets": 15,
      "Current Liabilities": 5,
      "Branch / Divisions": 3,
      "Indirect Expenses": 2,
      "Indirect Incomes": 8,
      "Suspense A/c": 4,
    },
  ]

  // Enhanced data for MoM Payments by Ledger Group with more categories
  const paymentsData = [
    {
      month: "April\n2025",
      "Current Liabilities": -123,
      "Capital Account": -20,
      "Branch / Divisions": -8,
      "Current Assets": -5,
      "Indirect Expenses": -12,
      Investments: -7,
      "Loans (Liability)": -10,
    },
    {
      month: "May\n2025",
      "Current Liabilities": -47,
      "Capital Account": -8,
      "Branch / Divisions": -3,
      "Current Assets": -2,
      "Indirect Expenses": -6,
      Investments: -4,
      "Loans (Liability)": -5,
    },
  ]

  // Data for Waterfall Chart
  const waterfallData = [
    { name: "Current\nAssets", value: 121, type: "start", color: "#22c55e" },
    { name: "Branch /\nDivisions", value: 3, type: "increase", color: "#22c55e" },
    { name: "Indirect\nIncomes", value: 2, type: "increase", color: "#22c55e" },
    { name: "Suspense A/c", value: 2, type: "increase", color: "#22c55e" },
    { name: "Loans\n(Liability)", value: -1, type: "decrease", color: "#ef4444" },
    { name: "Investments", value: -1, type: "decrease", color: "#ef4444" },
    { name: "Indirect\nExpenses", value: -1, type: "decrease", color: "#ef4444" },
    { name: "Capital\nAccount", value: -20, type: "decrease", color: "#ef4444" },
    { name: "Current\nLiabilities", value: -139, type: "decrease", color: "#ef4444" },
    { name: "Total", value: -34, type: "total", color: "#3b82f6" },
  ]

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
    Investments: { label: "Investments", color: "#8b5cf6" },
    "Loans (Liability)": { label: "Loans (Liability)", color: "#eab308" },
  }

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Top Row - Receipts and Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MoM Receipts Chart */}
        <div className="bg-white rounded-lg border">
          <div className="bg-purple-700 text-white p-4 rounded-t-lg">
            <h2 className="text-lg font-semibold text-center">MoM Receipts by Ledger Group</h2>
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={receiptsConfig} className="h-[300px]">
                <BarChart data={receiptsData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 200]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border rounded shadow-lg">
                            <p className="font-medium mb-2">{label}</p>
                            {payload.map(
                              (entry, index) =>
                                entry.value !== 0 && (
                                  <p key={index} className="text-sm" style={{ color: entry.color }}>
                                    {entry.dataKey}: {entry.value}
                                  </p>
                                ),
                            )}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="Current Assets" stackId="a" fill="#f97316">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Current Liabilities" stackId="a" fill="#7c3aed">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Branch / Divisions" stackId="a" fill="#3b82f6">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Indirect Incomes" stackId="a" fill="#ef4444">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Suspense A/c" stackId="a" fill="#06b6d4">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Indirect Expenses" stackId="a" fill="#ec4899">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">Ledger Secondary Group</div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span>Branch / Divisions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span>Current Assets</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-700"></div>
                  <span>Current Liabilities</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-pink-500"></div>
                  <span>Indirect Expenses</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span>Indirect Incomes</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-500"></div>
                  <span>Suspense A/c</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MoM Payments Chart */}
        <div className="bg-white rounded-lg border">
          <div className="bg-purple-700 text-white p-4 rounded-t-lg">
            <h2 className="text-lg font-semibold text-center">MoM Payments by Ledger Group</h2>
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={paymentsConfig} className="h-[300px]">
                <BarChart data={paymentsData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis domain={[-200, 0]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <ChartTooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border rounded shadow-lg">
                            <p className="font-medium mb-2">{label}</p>
                            {payload.map(
                              (entry, index) =>
                                entry.value !== 0 && (
                                  <p key={index} className="text-sm" style={{ color: entry.color }}>
                                    {entry.dataKey}: {entry.value}
                                  </p>
                                ),
                            )}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar dataKey="Current Liabilities" stackId="a" fill="#7c3aed">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Capital Account" stackId="a" fill="#1e40af">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Indirect Expenses" stackId="a" fill="#ec4899">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Loans (Liability)" stackId="a" fill="#eab308">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Branch / Divisions" stackId="a" fill="#3b82f6">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Investments" stackId="a" fill="#8b5cf6">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                  <Bar dataKey="Current Assets" stackId="a" fill="#f97316">
                    <LabelList content={<StackedBarLabel />} />
                  </Bar>
                </BarChart>
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">Ledger Secondary Group</div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span>Branch / Divisions</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-800"></div>
                  <span>Capital Account</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span>Current Assets</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-700"></div>
                  <span>Current Liabilities</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-pink-500"></div>
                  <span>Indirect Expenses</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                  <span>Investments</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span>Loans (Liability)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Waterfall Chart */}
      <div className="bg-white rounded-lg border">
        <div className="p-6 flex">
          <div className="flex-1">
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterfallData} margin={{ top: 30, right: 30, left: 20, bottom: 60 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, textAnchor: "middle" }}
                    interval={0}
                  />
                  <YAxis domain={[-50, 150]} axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <ChartTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border rounded shadow-lg">
                            <p className="font-medium">{payload[0].payload.name.replace("\n", " ")}</p>
                            <p className="text-sm">Value: {payload[0].value}</p>
                            <p className="text-xs text-gray-500 capitalize">Type: {payload[0].payload.type}</p>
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
            </div>
          </div>

          {/* Waterfall Chart Legend on the right */}
          <div className="ml-6 flex flex-col justify-center space-y-4 text-sm">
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
    </div>
  )
}
