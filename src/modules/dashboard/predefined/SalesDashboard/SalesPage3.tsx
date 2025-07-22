"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts"
import { ChartTooltip } from "@/components/ui/chart"

const topCustomersData = [
  { name: "Morphis Mana...", value: 7981944, fullName: "Morphis Management" },
  { name: "Procurity AI", value: 6868201, fullName: "Procurity AI" },
  { name: "FynDNA Techc...", value: 6018000, fullName: "FynDNA Technologies" },
  { name: "Veeva Systems ...", value: 4676829, fullName: "Veeva Systems" },
  { name: "MARSH INDIA ...", value: 3782197, fullName: "MARSH INDIA" },
]

const bottomCustomersData = [
  { name: "Foxtrot Beverag...", value: -2778, fullName: "Foxtrot Beverages" },
  { name: "ASA Corporate ...", value: -44368, fullName: "ASA Corporate" },
  { name: "ARJATE FARMS ...", value: -59000, fullName: "ARJATE FARMS" },
  { name: "JUGAAD", value: -84566, fullName: "JUGAAD" },
  { name: "Valued Epistemi...", value: -245834, fullName: "Valued Epistemics" },
]

const salesTypeData = [
  { name: "(Blank)", value: 1224469948 },
  { name: "SALES ACCO...", value: 200080924 },
  { name: "Export Sales", value: 119679414 },
  { name: "Sales Account", value: 25636850 },
  { name: "IGST Sales", value: 5656958 },
  { name: "Intrast... Sales", value: 5615666 },
  { name: "Sales IGST", value: 3644928 },
  { name: "TNGST B2B Sales", value: 2504820 },
  { name: "Sales @ 18%", value: 1215327 },
  { name: "Dome... Sales", value: 925907 },
  { name: "React Resou...", value: 219553 },
  { name: "Interst... Sales @ 18%", value: 184140 },
  { name: "Income Recruit... and Project", value: 174597 },
  { name: "Rental Income", value: 0 },
  { name: "Sales", value: 0 },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-medium text-gray-900">{label}</p>
        <p className="text-purple-600">
          <span className="font-medium">Sales: </span>
          {payload[0].value.toLocaleString()}
        </p>
      </div>
    )
  }
  return null
}

export default function SalesPage3() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Row - Top 5 and Bottom 5 Customers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 5 Customers */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-3">
              <h2 className="text-lg font-semibold">Top 5 Customers (Sales)</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {topCustomersData.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <div className="w-32 text-sm font-medium text-gray-700 text-right pr-4 flex-shrink-0">
                      {item.name}
                    </div>
                    <div className="flex-1 flex items-center">
                      <div
                        className="h-8 bg-purple-500 rounded-r flex items-center justify-end pr-2"
                        style={{
                          width: `${(item.value / 8000000) * 100}%`,
                          minWidth: "60px",
                        }}
                      >
                        <span className="text-white text-xs font-medium">{item.value.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* X-axis labels */}
              <div className="flex justify-between mt-6 text-xs text-gray-500 ml-32">
                <span>0</span>
                <span>2,000,000</span>
                <span>4,000,000</span>
                <span>6,000,000</span>
                <span>8,000,000</span>
              </div>
            </div>
          </div>

          {/* Bottom 5 Customers */}
          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <div className="bg-purple-700 text-white text-center py-3">
              <h2 className="text-lg font-semibold">Bottom 5 Customers (Sales)</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {bottomCustomersData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 min-w-0 flex-1">{item.name}</span>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm font-semibold text-gray-900">{item.value.toLocaleString()}</span>
                      <div
                        className="h-6 bg-purple-500 rounded-l"
                        style={{
                          width: `${Math.abs(item.value / 300000) * 100}px`,
                          minWidth: "10px",
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* X-axis labels */}
              <div className="flex justify-between mt-4 text-xs text-gray-500">
                <span>-300,000</span>
                <span>-200,000</span>
                <span>-100,000</span>
                <span>0</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Top 15 Sales Type */}
        <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
          <div className="bg-purple-700 text-white text-center py-3">
            <h2 className="text-lg font-semibold">Top 15 Sales Type</h2>
          </div>
          <div className="p-6">
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={salesTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 100 }}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    angle={-45}
                    textAnchor="end"
                    height={100}
                    tick={{ fontSize: 10 }}
                    interval={0}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 10 }}
                    tickFormatter={(value) => {
                      if (value >= 1000000000) return `${(value / 1000000000).toFixed(1)}B`
                      if (value >= 1000000) return `${(value / 1000000).toFixed(0)}M`
                      if (value >= 1000) return `${(value / 1000).toFixed(0)}K`
                      return value.toString()
                    }}
                  />
                  <ChartTooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} stroke="#7c3aed" strokeWidth={1}>
                    <LabelList
                      dataKey="value"
                      position="top"
                      formatter={(value: number) => value.toLocaleString()}
                      style={{ fontSize: 10, fill: "#6b7280" }} // Adjust color and size as needed
                    />
                    {salesTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill="#8b5cf6" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
