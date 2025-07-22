"use client"

import { useState } from "react"
import { Area, AreaChart, Bar, BarChart, Line, LineChart, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

// Sample data matching the image
const monthlyCollectionData = [
  { month: "Nov-24", value: 18607283 },
  { month: "Dec-24", value: 21248065 },
  { month: "Jan-25", value: 20298032 },
  { month: "Feb-25", value: 24072008 },
  { month: "Mar-25", value: 21270173 },
  { month: "Apr-25", value: 23823880 },
]

const monthlySalesVsCollectionData = [
  { month: "Nov-24", sales: 23391573, collections: 18607283 },
  { month: "Dec-24", sales: 23700518, collections: 21248065 },
  { month: "Jan-25", sales: 23423139, collections: 20298032 },
  { month: "Feb-25", sales: 23335935, collections: 24072008 },
  { month: "Mar-25", sales: 30492684, collections: 21270173 },
  { month: "Apr-25", sales: 28593021, collections: 23823880 },
]

const dailyCollectionData = [
  { date: "5/1/2025", value: 147500 },
  { date: "5/2/2025", value: 1449360 },
  { date: "5/3/2025", value: 289100 },
  { date: "5/4/2025", value: 477900 },
  { date: "5/5/2025", value: 3240432 },
  { date: "5/6/2025", value: 1298500 },
  { date: "5/7/2025", value: 709666 },
  { date: "5/8/2025", value: 1992529 },
  { date: "5/9/2025", value: 395300 },
  { date: "5/15/2025", value: 269237 },
]

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

export default function CollectionsPage1() {
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("none")

  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (value / 1000).toFixed(2) + "K"
      case "lakhs":
        return (value / 100000).toFixed(2) + "L"
      case "crores":
        return (value / 10000000).toFixed(2) + "Cr"
      default:
        return value.toLocaleString()
    }
  }

  const formatDisplayValue = (value: number): string => {
    if (value >= 10000000) {
      return (value / 1000000).toFixed(2) + "M"
    } else if (value >= 100000) {
      return (value / 100000).toFixed(2) + "L"
    } else if (value >= 1000) {
      return (value / 1000).toFixed(2) + "K"
    }
    return value.toString()
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card className="bg-purple-700 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Collections - MTD</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">23.82M</div>
            </CardContent>
          </Card>

          <Card className="bg-gray-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Previous Day Collection</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-600">(Blank)</div>
            </CardContent>
          </Card>

          <Card className="bg-purple-700 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Avg Velocity Days</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">20.73</div>
            </CardContent>
          </Card>

          <Card className="bg-purple-700 text-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Sales to Collection %</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">93.77%</div>
            </CardContent>
          </Card>

          <Card className="bg-white border-2 border-purple-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Currency Format</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={currencyFormat} onValueChange={(value: CurrencyFormat) => setCurrencyFormat(value)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="thousands">Thousands</SelectItem>
                  <SelectItem value="lakhs">Lakhs</SelectItem>
                  <SelectItem value="crores">Crores</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        {/* Middle Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Collection Trend */}
          <Card>
            <CardHeader className="bg-purple-700 text-white">
              <CardTitle className="text-center">Monthly Collection Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <ChartContainer
                config={{
                  value: {
                    label: "Collections",
                    color: "hsl(280, 100%, 70%)",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyCollectionData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => formatDisplayValue(value)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      formatter={(value: number) => [formatCurrency(value), "Collections"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorValue)"
                      dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Monthly Sales vs Collection */}
          <Card>
            <CardHeader className="bg-purple-700 text-white">
              <CardTitle className="text-center">Monthly Sales vs Collection</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flex items-center justify-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                  <span className="text-sm">Sales</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm">Collections</span>
                </div>
              </div>
              <ChartContainer
                config={{
                  sales: {
                    label: "Sales",
                    color: "#dc2626",
                  },
                  collections: {
                    label: "Collections",
                    color: "#eab308",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlySalesVsCollectionData} barCategoryGap="20%">
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) => formatDisplayValue(value)}
                    />
                    <ChartTooltip
                      content={<ChartTooltipContent />}
                      formatter={(value: number, name: string) => [formatCurrency(value), name]}
                    />
                    <Bar dataKey="sales" fill="#dc2626" radius={[2, 2, 0, 0]} />
                    <Bar dataKey="collections" fill="#eab308" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Daily Collection Trend */}
        <Card>
          <CardHeader className="bg-purple-700 text-white">
            <CardTitle className="text-center">Daily Collection Trend</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ChartContainer
              config={{
                value: {
                  label: "Daily Collections",
                  color: "hsl(280, 100%, 70%)",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyCollectionData}>
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => formatDisplayValue(value)}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                    formatter={(value: number) => [formatCurrency(value), "Collections"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#8b5cf6"
                    strokeWidth={3}
                    dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#8b5cf6" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
