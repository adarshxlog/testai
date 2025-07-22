import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function OverviewDashboard() {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800">OVERVIEW</h1>
          <div className="w-64">
            <Select defaultValue="feb-25">
              <SelectTrigger className="bg-white border-2 border-purple-300 rounded-lg px-4 py-3">
                <div className="text-left">
                  <div className="text-sm text-purple-600 font-medium">Month & Year</div>
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="feb-25">Feb-25</SelectItem>
                <SelectItem value="jan-25">Jan-25</SelectItem>
                <SelectItem value="dec-24">Dec-24</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Revenue Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Revenue</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">26,90,659.5</div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <span className="text-green-600 font-medium">+11.2% | +2,71,900.7</span>
              </div>
              <div className="text-xs text-gray-600">vs Previous Month</div>
              <div className="flex items-center text-sm mt-3">
                <span className="text-green-600 font-medium">+20.7% | +4,61,439.5</span>
              </div>
              <div className="text-xs text-gray-600">vs Same Period Last Year</div>
            </div>
          </div>

          {/* Profit/Loss Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Profit / Loss</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">5,21,79,742.7</div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <span className="text-green-600 font-medium">215.9% | 3,56,61,278.3</span>
              </div>
              <div className="text-xs text-gray-600">vs Previous Month</div>
              <div className="flex items-center text-sm mt-3">
                <span className="text-red-600 font-medium">-100.0% | 5,21,79,742.7</span>
              </div>
              <div className="text-xs text-gray-600">vs Same Period Last Year</div>
            </div>
          </div>

          {/* Net Receivables Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Net Receivables</h3>
            <div className="text-2xl font-bold text-gray-900 mb-8">2,40,16,772.2</div>
            <div className="mt-8">
              <div className="text-2xl font-bold text-red-600 mb-2">10,79,55,920.1</div>
              <div className="text-lg font-semibold text-gray-800">Net Payables</div>
            </div>
          </div>

          {/* Collections Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Collections</h3>
            <div className="text-2xl font-bold text-gray-900 mb-4">2,40,72,008.4</div>
            <div className="space-y-2">
              <div className="flex items-center text-sm">
                <span className="text-green-600 font-medium">+18.6% | +37,73,976.5</span>
              </div>
              <div className="text-xs text-gray-600">vs Previous Month</div>
              <div className="flex items-center text-sm mt-3">
                <span className="text-green-600 font-medium">+43.8% | +73,36,067.2</span>
              </div>
              <div className="text-xs text-gray-600">vs Same Period Last year</div>
            </div>
          </div>

          {/* Cash Flow Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Cash Inflow</h3>
            <div className="text-2xl font-bold text-green-600 mb-6">169.7</div>
            <div className="mt-6">
              <div className="text-2xl font-bold text-red-600 mb-2">203.4</div>
              <div className="text-lg font-semibold text-gray-800">Cash Outflow</div>
            </div>
          </div>

          {/* Cash Balance Card */}
          <div className="bg-gray-200 rounded-lg border-2 border-gray-400 p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Opening Cash Balance</h3>
            <div className="text-2xl font-bold text-green-600 mb-6">355.</div>
            <div className="mt-6">
              <div className="text-2xl font-bold text-red-600 mb-2">321.3</div>
              <div className="text-lg font-semibold text-gray-800">Closing Cash Balance</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}