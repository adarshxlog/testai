"use client"

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const monthlyTrendData = [
  { month: "Nov-24", sales: 22607 },
  { month: "Dec-24", sales: 21776 },
  { month: "Jan-25", sales: 19141 },
  { month: "Feb-25", sales: 23654 },
  { month: "Mar-25", sales: 28860 },
  { month: "Apr-25", sales: 28498 },
]

const revenueComparisonData = [
  { month: "Apr-25", currentYear: 24, previousYear: 18, change: 35 },
  { month: "Mar-25", currentYear: 24, previousYear: 18, change: 36 },
  { month: "Feb-25", currentYear: 21, previousYear: 16, change: 33 },
  { month: "Jan-25", currentYear: 17, previousYear: 18, change: -7 },
]

const regionData = [
  { name: "MH", value: 15601, percentage: 78.0, color: "#3B82F6" },
  { name: "KA", value: 2874, percentage: 14.4, color: "#1E40AF" },
  { name: "HR", value: 1002, percentage: 5.0, color: "#F97316" },
  { name: "TS", value: 101, percentage: 0.5, color: "#7C3AED" },
  { name: "DL", value: 101, percentage: 0.5, color: "#EC4899" },
  { name: "UP", value: 101, percentage: 0.5, color: "#8B5CF6" },
]

const dailyTrendData = [
  { date: "4/7/2025", sales: 47 },
  { date: "4/14/2025", sales: 362 },
  { date: "4/15/2025", sales: 420 },
  { date: "4/16/2025", sales: 89 },
  { date: "4/21/2025", sales: 1859 },
  { date: "4/22/2025", sales: 696 },
  { date: "4/23/2025", sales: 322 },
  { date: "4/24/2025", sales: 1103 },
  { date: "4/25/2025", sales: 14916 },
  { date: "4/26/2025", sales: 47 },
  { date: "4/28/2025", sales: 1856 },
  { date: "4/29/2025", sales: 1414 },
  { date: "4/30/2025", sales: 851 },
]

export default function SalesPage1() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column - Monthly Sales Trend + Revenue Comparison */}
        <div className="col-span-12 lg:col-span-5 space-y-4">
          {/* Monthly Sales Trend */}
          <Card className="h-64">
            <CardHeader className="bg-purple-700 text-white py-3">
              <CardTitle className="text-center text-lg font-semibold">Monthly Sales Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-48">
              <ChartContainer
                config={{
                  sales: {
                    label: "Sales",
                    color: "hsl(var(--chart-1))",
                  },
                }}
                className="h-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={11} />
                    <YAxis axisLine={false} tickLine={false} fontSize={11} domain={[15000, 30000]} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      dot={{ fill: "#7C3AED", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Revenue Comparison */}
          <Card className="h-64">
            <CardHeader className="bg-purple-700 text-white py-3">
              <CardTitle className="text-center text-lg font-semibold">
                Revenue Comparison: This Year vs Last Year
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 h-48">
              <ChartContainer
                config={{
                  currentYear: {
                    label: "Current Year",
                    color: "#7C3AED",
                  },
                  previousYear: {
                    label: "Previous Year",
                    color: "#C4B5FD",
                  },
                }}
                className="h-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueComparisonData} barCategoryGap="20%">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={11} />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      fontSize={11}
                      label={{ value: "Revenue (M)", angle: -90, position: "insideLeft" }}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="currentYear" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="previousYear" fill="#C4B5FD" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
              <div className="flex justify-center mt-2 space-x-6 text-xs">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-700 rounded-full mr-2"></div>
                  <span>Current Year</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-300 rounded-full mr-2"></div>
                  <span>Previous Year</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center Column - Sales by Region */}
        <Card className="col-span-12 lg:col-span-4 h-[544px]">
          <CardHeader className="bg-purple-700 text-white py-3">
            <CardTitle className="text-center text-lg font-semibold">Sales by Region</CardTitle>
          </CardHeader>
          <CardContent className="p-6 h-[496px] flex flex-col justify-center">
            <div className="flex items-center justify-center space-x-8">
              <div className="w-72 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={regionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={0}
                      outerRadius={120}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {regionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white p-2 border rounded shadow">
                              <p>{`${data.name}: ${data.value} (${data.percentage}%)`}</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                <div className="text-sm font-semibold mb-3 text-purple-700">State</div>
                {regionData.map((region, index) => (
                  <div key={index} className="flex items-center text-sm">
                    <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: region.color }}></div>
                    <span className="font-medium mr-1">{region.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Column - Controls and Metrics */}
        <div className="col-span-12 lg:col-span-3 space-y-4">
          {/* Currency Format */}
          <Card>
            <CardHeader className="bg-purple-700 text-white py-3">
              <CardTitle className="text-center text-sm font-semibold">Currency Format</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <Select defaultValue="thousands">
                <SelectTrigger className="w-full">
                  <SelectValue />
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

          {/* Month & Year Filter */}
          <Card>
            <CardHeader className="bg-purple-700 text-white py-3">
              <CardTitle className="text-center text-sm font-semibold">Month & Year</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <Select defaultValue="all">
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="2025">2025</SelectItem>
                  <SelectItem value="2024">2024</SelectItem>
                  <SelectItem value="apr-2025">Apr 2025</SelectItem>
                  <SelectItem value="mar-2025">Mar 2025</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* YTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-3">
              <CardTitle className="text-sm font-semibold">YTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-6">
              <div className="text-2xl font-bold text-gray-800">100,385.57</div>
            </CardContent>
          </Card>

          {/* MTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-3">
              <CardTitle className="text-sm font-semibold">MTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-6">
              <div className="text-lg text-gray-500">(Blank)</div>
            </CardContent>
          </Card>

          {/* Previous Day Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-3">
              <CardTitle className="text-sm font-semibold">Previous Day Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-6">
              <div className="text-2xl font-bold text-gray-800">17.70</div>
            </CardContent>
          </Card>
        </div>

        {/* Daily Sales Trend - Full Width Bottom */}
        <Card className="col-span-12">
          <CardHeader className="bg-purple-700 text-white py-3">
            <CardTitle className="text-center text-lg font-semibold">Daily Sales Trend</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ChartContainer
              config={{
                sales: {
                  label: "Sales",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-64"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    fontSize={10}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis axisLine={false} tickLine={false} fontSize={12} domain={[0, 20000]} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#7C3AED"
                    strokeWidth={2}
                    dot={{ fill: "#7C3AED", strokeWidth: 2, r: 3 }}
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
