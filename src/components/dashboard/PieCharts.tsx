import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

export default function CustomerPieChart({ data: propData }) {
  // Default data
  const defaultData = [
    {
      name: "Valued Epidemics Pvt Ltd",
      value: 24583,
      percentage: 56.3,
      color: "#E91E63",
    },
    {
      name: "Control Beverages Pvt Ltd",
      value: 2778,
      percentage: 6.64,
      color: "#1565C0",
    },
    {
      name: "ASA Corporate Catalyst",
      value: 5900,
      percentage: 13.52,
      color: "#FF7043",
    },
    {
      name: "PRIVATE FARMS PRIVATE",
      value: 845,
      percentage: 1.93,
      color: "#7B1FA2",
    },
    {
      name: "NUGAS",
      value: 9500,
      percentage: 21.68,
      color: "#8E24AA",
    },
  ]

  const data = propData || defaultData

  const RADIAN = Math.PI / 180

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name, payload }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 1.2
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    // Only show labels for larger segments to avoid overcrowding
    if (percent < 0.05) return null

    const displayValue = payload?.formattedValue || value

    return (
      <text
        x={x}
        y={y}
        fill="#333"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize="12"
        fontWeight="500"
      >
        -{displayValue} ({(percent * 100).toFixed(percent < 0.1 ? 2 : 1)}%)
      </text>
    )
  }

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-col space-y-2 mt-6">
        <div className="text-md font-semibold text-gray-700 mb-2 ml-2">Customer Name</div>
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }}></div>
            <span className="text-sm text-gray-700">{entry.value}</span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="w-full mx-auto p-4 bg-white">
      <div className="flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8">
        {/* Pie Chart Section */}
        <div className="flex-shrink-0 w-full max-w-xs lg:max-w-sm">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={renderCustomizedLabel}
                outerRadius={80}
                innerRadius={0}
                fill="#8884d8"
                dataKey="value"
                startAngle={90}
                endAngle={450}
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={1} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Customer Legend Section */}
        <div className="flex-shrink-0 w-full lg:w-64">
          <CustomLegend payload={data.map((item) => ({ value: item.name, color: item.color }))} />
        </div>
      </div>
    </div>
  )
}
