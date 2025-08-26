"use client"

import { Card } from "@/components/ui/card"

const stocksData = [
  {
    itemName: '"Fabric Frame"',
    unitOfMeasure: "set",
    openingQty: "85.00",
    openingBalance: "-375,799.85",
    closingQtys: "-7,818.00",
    closingBalance: "25,860,614.94",
  },
  {
    itemName: "(2X3) Light Box",
    unitOfMeasure: "NOS",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: "0.1mm (Width 120mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.1mm (Width 90mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.25mm (Width 120mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.25mm (Width 90mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.3mm (Width 120mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.3mm (Width 90mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.5mm (Width 120mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.5mm (Width 90mm) Shim Sheets (7219)",
    unitOfMeasure: "Mtrs",
    openingQty: "",
    openingBalance: "0.00",
    closingQtys: "",
    closingBalance: "",
  },
  {
    itemName: "0.6mm SS # 8",
    unitOfMeasure: "sqft",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: "0.8mm Rose Gold",
    unitOfMeasure: "Not Applicable",
    openingQty: "",
    openingBalance: "-5,000.00",
    closingQtys: "",
    closingBalance: "-5,000.00",
  },
  {
    itemName: "0.8mm SS High Glossy Sheet",
    unitOfMeasure: "NOS",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: "0.8mm Titanium # 8 Cutting",
    unitOfMeasure: "sqft",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: "0.8mm Titanium Glossy Cutting",
    unitOfMeasure: "Inch",
    openingQty: "29.00",
    openingBalance: "-5,890.63",
    closingQtys: "29.00",
    closingBalance: "-5,890.63",
  },
  {
    itemName: "0.8mm Titanium Sheet",
    unitOfMeasure: "sqft",
    openingQty: "4.00",
    openingBalance: "-22,500.00",
    closingQtys: "5.00",
    closingBalance: "-23,200.00",
  },
  {
    itemName: "0.8mm Titanium Sheets",
    unitOfMeasure: "NOS",
    openingQty: "3.00",
    openingBalance: "-22,200.00",
    closingQtys: "3.00",
    closingBalance: "-22,200.00",
  },
  {
    itemName: '1" GI Roll',
    unitOfMeasure: "kgs",
    openingQty: "131.00",
    openingBalance: "-16,000.16",
    closingQtys: "321.00",
    closingBalance: "-62,915.18",
  },
  {
    itemName: "1 MS Roll",
    unitOfMeasure: "kgs",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "72.60",
    closingBalance: "-7,897.00",
  },
  {
    itemName: '1" Acrylic Cup Letters',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "-593.00",
    closingBalance: "0.00",
  },
  {
    itemName: '1" Aluminium Opaque',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "-80.00",
    closingBalance: "0.00",
  },
  {
    itemName: '1" Black Matte Opaque with Acrylic Neg',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: '1" Black Opaque',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "-755.00",
    closingBalance: "0.00",
  },
  {
    itemName: '1" GI Opaque with Acry Neg',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: '1" GI Opaque Letters',
    unitOfMeasure: "Inch",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "725.00",
    closingBalance: "-30,379.10",
  },
  {
    itemName: '1" GI Reverse Rising',
    unitOfMeasure: "Inch",
    openingQty: "1,077.00",
    openingBalance: "-35,993.71",
    closingQtys: "327.00",
    closingBalance: "-14,393.58",
  },
  {
    itemName: '1" GI Roll',
    unitOfMeasure: "kgs",
    openingQty: "0.00",
    openingBalance: "0.00",
    closingQtys: "0.00",
    closingBalance: "",
  },
  {
    itemName: '1" MS Opaque',
    unitOfMeasure: "Inch",
    openingQty: "-2,497.00",
    openingBalance: "99,773.85",
    closingQtys: "-3,905.00",
    closingBalance: "165,292.25",
  },
  {
    itemName: '1" MS Roll (KGS)',
    unitOfMeasure: "kgs",
    openingQty: "133.00",
    openingBalance: "-10,457.00",
    closingQtys: "161.00",
    closingBalance: "-13,201.00",
  },
  {
    itemName: '1" Rose Gold Opaque',
    unitOfMeasure: "Inch",
    openingQty: "-2,288.00",
    openingBalance: "120,917.46",
    closingQtys: "-6,233.00",
    closingBalance: "86,785.42",
  },
]

export default function StockPage2() {
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <Card className="p-0 overflow-hidden rounded-lg">
          <div className="bg-purple-800 text-white p-4 text-center">
            <h3 className="font-bold text-lg underline">DETAILED STOCKS TABLE</h3>
          </div>
          <div className="overflow-x-auto max-h-[75vh]">
            <table className="w-full">
              <thead className="bg-gray-200 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold border-r border-gray-300">Item Name</th>
                  <th className="px-4 py-3 text-left font-semibold border-r border-gray-300">Unit of Measure</th>
                  <th className="px-4 py-3 text-left font-semibold border-r border-gray-300">Opening_QTY</th>
                  <th className="px-4 py-3 text-left font-semibold border-r border-gray-300">Opening_Balance</th>
                  <th className="px-4 py-3 text-left font-semibold border-r border-gray-300">Closing_Qtys</th>
                  <th className="px-4 py-3 text-left font-semibold">Closing_Balance</th>
                </tr>
              </thead>
              <tbody>
                {stocksData.map((row, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-2 border-r border-gray-200 text-sm">{row.itemName}</td>
                    <td className="px-4 py-2 border-r border-gray-200 text-sm">{row.unitOfMeasure}</td>
                    <td className="px-4 py-2 border-r border-gray-200 text-sm text-right">{row.openingQty}</td>
                    <td className="px-4 py-2 border-r border-gray-200 text-sm text-right">{row.openingBalance}</td>
                    <td className="px-4 py-2 border-r border-gray-200 text-sm text-right">{row.closingQtys}</td>
                    <td className="px-4 py-2 text-sm text-right">{row.closingBalance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Data Summary */}
        <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
          <div className="text-sm text-gray-600">
            Data Summary: 
            <span className="ml-2">Total Items: {stocksData.length}</span>
            <span className="ml-4">Units Covered: {new Set(stocksData.map(item => item.unitOfMeasure)).size} different units</span>
            <span className="ml-4">Active Items: {stocksData.filter(item => item.openingQty !== "" || item.closingQtys !== "").length}</span>
          </div>
        </div>
      </div>
    </div>
  )
}