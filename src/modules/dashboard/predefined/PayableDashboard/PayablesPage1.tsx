import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

const pieData = [
  { name: "> 90 Days", value: 100543446, percentage: 93.8, color: "#1e40af" },
  { name: "0-30 Days", value: 5437730, percentage: 5.1, color: "#ef4444" },
  { name: "30-60 Days", value: 0, percentage: 0, color: "#3b82f6" },
  { name: "60-90 Days", value: 0, percentage: 0, color: "#8b5cf6" },
]

const vendorsData = [
  { name: "FOSHAN VIGOR A...", amount: 2525458 },
  { name: "SYENRGY ECO", amount: 700559 },
  { name: "AHILYA ENGINEE...", amount: 600000 },
  { name: "Kartik Transport P...", amount: 364935 },
  { name: "Sneha Tech Soluti...", amount: 262000 },
  { name: "S.M.Metals", amount: 182182 },
  { name: "SALEM STEEL IND...", amount: 178264 },
  { name: "Shandong Jianme...", amount: 159534 },
  { name: "THE NEW INDIA ...", amount: 159025 },
  { name: "My Travel Hub", amount: 101800 },
]

const invoicesData = [
  { name: "XK20230817", amount: 2525458 },
  { name: "1", amount: 1551521 },
  { name: "4", amount: 1029630 },
  { name: "2", amount: 656645 },
  { name: "Advance Rent", amount: 540000 },
  { name: "44", amount: 539417 },
  { name: "Adhoc Payment", amount: 500000 },
  { name: "MLI/23-24/0821", amount: 473710 },
  { name: "333", amount: 455630 },
  { name: "388", amount: 449300 },
]

export default function PayablesPage1() {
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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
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
                <div className="text-red-500 font-semibold">5437730 (5.1%)</div>
              </div>
              <div className="absolute bottom-4 left-8 text-xs font-semibold">100543446 (93.8%)</div>
            </div>
            <div className="ml-4">
              <div className="text-lg font-bold mb-2">Bucket</div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-600 rounded-full mr-2"></div>
                  <span>{"> 90 Days"}</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                  <span>30-60 Days</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                  <span>0-30 Days</span>
                </div>
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-purple-500 rounded-full mr-2"></div>
                  <span>60-90 Days</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Section */}
        <div className="space-y-4">
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">Net Payables</div>
            <div className="text-2xl font-bold">108M</div>
          </div>
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">
              No of Vendors
              <br />
              with {"> 50% OS"}
            </div>
            <div className="text-2xl font-bold">18</div>
          </div>
          <div className="bg-white border-2 border-blue-600 rounded-lg p-4 text-center">
            <div className="text-blue-600 font-bold text-sm italic mb-2">
              No of Invoices
              <br />
              with {"> 50% OS"}
            </div>
            <div className="text-2xl font-bold">78</div>
          </div>
        </div>

        {/* Aging Breakdown */}
        <div className="bg-white border-2 border-blue-600 rounded-lg p-6">
          <h2 className="text-blue-600 font-bold text-lg italic text-center mb-4">Payables - Aging</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">0 - 30</div>
              <div className="text-lg font-bold">945K</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">30 - 60</div>
              <div className="text-lg font-bold">5M</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">60 - 90</div>
              <div className="text-lg font-bold">316K</div>
            </div>
            <div className="border-2 border-blue-600 rounded-lg p-3 text-center">
              <div className="text-blue-600 font-bold text-sm mb-1">{"> 90"}</div>
              <div className="text-lg font-bold">101M</div>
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
            {vendorsData.map((vendor, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium w-40 truncate">{vendor.name}</div>
                <div className="flex-1 mx-4">
                  <div
                    className="bg-purple-600 h-6 rounded"
                    style={{ width: `${(vendor.amount / 2525458) * 100}%` }}
                  ></div>
                </div>
                <div className="text-sm font-medium w-20 text-right">{formatLargeNumber(vendor.amount)}</div>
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
            {invoicesData.map((invoice, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="text-sm font-medium w-32 truncate">{invoice.name}</div>
                <div className="flex-1 mx-4">
                  <div
                    className="bg-purple-600 h-6 rounded"
                    style={{ width: `${(invoice.amount / 2525458) * 100}%` }}
                  ></div>
                </div>
                <div className="text-sm font-medium w-20 text-right">{formatLargeNumber(invoice.amount)}</div>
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