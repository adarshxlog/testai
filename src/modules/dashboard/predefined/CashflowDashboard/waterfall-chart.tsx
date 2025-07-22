"use client"

import { Bar, BarChart, XAxis, YAxis, ResponsiveContainer, Cell, LabelList } from "recharts"

const CustomLabel = (props: any) => {
  const { x, y, width, height, value } = props
  const labelY = value >= 0 ? y - 5 : y + height + 15

  return (
    <text x={x + width / 2} y={labelY} fill="#374151" textAnchor="middle" fontSize="12" fontWeight="500">
      {value}
    </text>
  )
}

export default function WaterfallChart() {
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

  return (
    <div className="bg-white rounded-lg border p-6">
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
            <Bar dataKey="value">
              <LabelList content={<CustomLabel />} />
              {waterfallData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex justify-end mt-4 space-x-6 text-sm">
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
  )
}
