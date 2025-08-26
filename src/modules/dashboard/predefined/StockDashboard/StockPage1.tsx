"use client"

import { Card } from "@/components/ui/card"

const summaryData = [
  { label: "Net Opening Qty", value: "-854K" },
  { label: "Net Opening Value", value: "305M" },
  { label: "Net Closing Qty", value: "-1M" },
  { label: "Net Closing Value", value: "2bn" },
]

const topItemsByQty = [
  { name: "Elegance Economy-....", value: 42 },
  { name: "Aluminium Extrusi...", value: 28 },
  { name: "Premium Fabric wi...", value: 25 },
  { name: "Aluminium Profile...", value: 22 },
  { name: "Alu Profile Letters ...", value: 21 },
  { name: "LUMINA-2835", value: 18 },
  { name: "SS Pipes (730640...", value: 14 },
  { name: "60 mm Aluminium...", value: 14 },
  { name: "AIR BUBBLE ROLL ...", value: 11 },
  { name: "ABR 200G-1500G-...", value: 10 },
  { name: "LUMINAMINI", value: 10 },
]

const topItemsByValue = [
  { name: '2.5" Aluminiu...', value: 1.52 },
  { name: "3PL Services", value: 0.13 },
  { name: "Fabric Print wit...", value: 0.05 },
  { name: "Utilities and Ot...", value: 0.03 },
  { name: '"Fabric Frame"', value: 0.03 },
  { name: "3PL Services C...", value: 0.02 },
  { name: '3"Rose Gold O...', value: 0.02 },
  { name: "WAREHOUSE R...", value: 0.02 },
  { name: "3PL Services at ...", value: 0.01 },
  { name: "Ancillary Charg...", value: 0.01 },
]

export default function StockPage1() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Summary Cards */}
        <Card className="p-6 rounded-3xl border-2 border-blue-300">
          <h2 className="text-xl font-semibold text-blue-600 text-center mb-6 italic">Stocks Summary</h2>
          <div className="grid grid-cols-4 gap-4">
            {summaryData.map((item, index) => (
              <div key={index} className="text-center">
                <div className="border-2 border-blue-600 rounded-lg p-2 mb-2">
                  <div className="text-sm font-medium text-blue-600 italic mb-1">{item.label}</div>
                </div>
                <div className="border-2 border-blue-600 rounded-lg p-3">
                  <div className="text-lg font-bold">{item.value}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-6">
          {/* Top 10 Items by Closing QTY */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="bg-purple-800 text-white p-4 text-center">
              <h3 className="font-bold text-lg underline">TOP 10 ITEMS - BY Closing QTY</h3>
            </div>
            <div className="p-6 bg-gray-100">
              <div className="space-y-3">
                {topItemsByQty.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-32 text-sm font-medium text-right">{item.name}</div>
                    <div className="flex-1 relative">
                      <div className="bg-gray-300 h-6 rounded">
                        <div className="bg-purple-600 h-6 rounded" style={{ width: `${(item.value / 42) * 100}%` }} />
                      </div>
                    </div>
                    <div className="w-12 text-sm font-bold text-right">{item.value}K</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-4 px-32">
                <span>0K</span>
                <span>10K</span>
                <span>20K</span>
                <span>30K</span>
                <span>40K</span>
              </div>
            </div>
          </Card>

          {/* Top 10 Items by Closing Value */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="bg-purple-800 text-white p-4 text-center">
              <h3 className="font-bold text-lg underline">TOP 10 ITEMS - BY Closing Value</h3>
            </div>
            <div className="p-6 bg-gray-100">
              <div className="space-y-3">
                {topItemsByValue.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-32 text-sm font-medium text-right">{item.name}</div>
                    <div className="flex-1 relative">
                      <div className="bg-gray-300 h-6 rounded">
                        <div className="bg-purple-600 h-6 rounded" style={{ width: `${(item.value / 1.52) * 100}%` }} />
                      </div>
                    </div>
                    <div className="w-16 text-sm font-bold text-right">{item.value.toFixed(2)}bn</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-4 px-32">
                <span>0.0bn</span>
                <span>0.5bn</span>
                <span>1.0bn</span>
                <span>1.5bn</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}