"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'

interface CustomerRevenue {
  name: string;
  apr25: number;
  mar25: number;
  feb25: number;
  jan25: number;
  dec24: number;
  nov24: number;
  total: number;
  apr25Change?: number;
  mar25Change?: number;
  feb25Change?: number;
  jan25Change?: number;
  dec24Change?: number;
  nov24Change?: number;
}

interface CustomerGrowth {
  name: string;
  currentYear: number;
  previousYear: number;
  percentage: number;
}

interface AverageSales {
  name: string;
  value: number;
}

const sampleData = {
  customerRevenue: [
    {
      name: "9IDE SOLUTIONS PRIVATE LIMITED",
      apr25: 3434478.96,
      mar25: 37673.86,
      feb25: 0,
      jan25: 0,
      dec24: 0,
      nov24: 0,
      total: 3434478.96,
      apr25Change: 100,
      mar25Change: 100
    },
    {
      name: "A-1 Fence Products Company Pvt Ltd",
      apr25: 2065000.00,
      mar25: 1652000.00,
      feb25: 1652000.00,
      jan25: 1652000.00,
      dec24: 1652000.00,
      nov24: 1652000.00,
      total: 10325000.00,
      apr25Change: 25,
      mar25Change: -15
    },
    {
      name: "ABILITIES INDIA PISTONS & RINGS LTD",
      apr25: 708000.00,
      mar25: 708000.00,
      feb25: 708000.00,
      jan25: 708000.00,
      dec24: 708000.00,
      nov24: 708000.00,
      total: 4248000.00
    },
    {
      name: "Acalpo Pte Ltd",
      apr25: 2134927.74,
      mar25: 2143714.6,
      feb25: 2178459.4,
      jan25: 2160760.6,
      dec24: 2131650.8,
      nov24: 2106504.9,
      total: 12856017.7,
      apr25Change: -12,
      mar25Change: -8,
      feb25Change: 12,
      jan25Change: 15,
      dec24Change: 18,
      nov24Change: 20
    },
    {
      name: "Acrannolife Genomics Pvt Ltd",
      apr25: 0,
      mar25: 1475000.00,
      feb25: 4722537.0,
      jan25: 4425000.0,
      dec24: 2950000.0,
      nov24: 2950000.0,
      total: 16522537.0,
      mar25Change: -8,
      feb25Change: 12,
      jan25Change: 15,
      dec24Change: 18,
      nov24Change: 20
    },
    {
      name: "AGD Biomedicals Pvt. Ltd.",
      apr25: 1362900.00,
      mar25: 1362900.00,
      feb25: 1362900.00,
      jan25: 1362900.00,
      dec24: 1362900.00,
      nov24: 1362900.00,
      total: 8177400.00
    },
    {
      name: "Agnikul Cosmos Private Limited",
      apr25: 0,
      mar25: 0,
      feb25: 0,
      jan25: 0,
      dec24: 1180000.00,
      nov24: 1180000.00,
      total: 2360000.00
    },
    {
      name: "Ahlsburg Commercial Office Private Limited",
      apr25: 0,
      mar25: 0,
      feb25: -122500.00,
      jan25: 0,
      dec24: 0,
      nov24: 0,
      total: -122500.00,
      feb25Change: -100
    },
    {
      name: "Ana International Pte Ltd",
      apr25: 300000.00,
      mar25: 300000.00,
      feb25: 1800000.00,
      jan25: 0,
      dec24: 0,
      nov24: 0,
      total: 2400000.00,
      mar25Change: -8,
      feb25Change: 12
    },
    {
      name: "Annova Solutions Private Limited",
      apr25: 1062000.00,
      mar25: 1062000.00,
      feb25: 1062000.00,
      jan25: 1062000.00,
      dec24: 1062000.00,
      nov24: 1062000.00,
      total: 6372000.00
    },
    {
      name: "AON INDIA INSURANCE BROKERS PRIVATE LIMITED",
      apr25: 434079.6,
      mar25: 1022642.35,
      feb25: 0,
      jan25: 375180.0,
      dec24: 395759.4,
      nov24: 399440.0,
      total: 1183088.25,
      apr25Change: -8,
      mar25Change: 12,
      dec24Change: -8,
      nov24Change: 20
    },
    {
      name: "APAR INDUSTRIES LIMITED",
      apr25: 0,
      mar25: 1080000.00,
      feb25: 0,
      jan25: 0,
      dec24: 0,
      nov24: 0,
      total: 1080000.00,
      mar25Change: 12
    },
    {
      name: "Apurva Natvar Parikh & Co. Pvt. Ltd.",
      apr25: 4720000.00,
      mar25: 7552000.00,
      feb25: 2832000.00,
      jan25: 4012000.00,
      dec24: 472000.00,
      nov24: 2240000.00,
      total: 21830000.00,
      apr25Change: -8,
      mar25Change: 12,
      feb25Change: -8,
      jan25Change: 15,
      dec24Change: -8,
      nov24Change: -8
    },
    {
      name: "Archimedis Digital Private Limited",
      apr25: 0,
      mar25: 0,
      feb25: 1770000.00,
      jan25: 1770000.00,
      dec24: 1770000.00,
      nov24: 1770000.00,
      total: 5310000.00
    },
    {
      name: "ARS Steels & Alloy International Pvt Ltd",
      apr25: 1770000.00,
      mar25: 1770000.00,
      feb25: 1770000.00,
      jan25: 1770000.00,
      dec24: 1770000.00,
      nov24: 1770000.00,
      total: 10620000.00
    }
  ],
  customerGrowth: [
    {
      name: "Acrannolife Genomics Pvt Ltd",
      currentYear: 1062254,
      previousYear: 737000,
      percentage: 44
    },
    {
      name: "Mukul Deora",
      currentYear: 1038400,
      previousYear: 952000,
      percentage: 9
    },
    {
      name: "Acalpo Pte Ltd",
      currentYear: 861786,
      previousYear: 828000,
      percentage: 4
    },
    {
      name: "A-1 Fence Products Company Pvt...",
      currentYear: 702100,
      previousYear: 545000,
      percentage: 33
    },
    {
      name: "AGD Biomedicals Pvt. Ltd.",
      currentYear: 545160,
      previousYear: 520000,
      percentage: 5
    },
    {
      name: "Annova Solutions Private Limited",
      currentYear: 424800,
      previousYear: 440000,
      percentage: -4
    },
    {
      name: "ABILITIES INDIA PISTONS & RINGS LTD",
      currentYear: 283200,
      previousYear: 270000,
      percentage: 5
    },
    {
      name: "Ana International Pte Ltd",
      currentYear: 240000,
      previousYear: 240000,
      percentage: 0
    },
    {
      name: "Archimedis Digital Private Limited",
      currentYear: 177000,
      previousYear: 177000,
      percentage: 0
    },
    {
      name: "9IDE SOLUTIONS PRIVATE LIMI...",
      currentYear: 37674,
      previousYear: 0,
      percentage: 100
    },
    {
      name: "Ahlsburg Commercial Office Private...",
      currentYear: -12250,
      previousYear: 0,
      percentage: -100
    }
  ],
  averageSales: [
    { name: "Veeva Systems Inc.", value: 1700365 },
    { name: "ProcurityAI", value: 1351172 },
    { name: "AON INDIA INSURANCE BROKERS PRI...", value: 375278 },
    { name: "Picnic IP Pty Ltd", value: 268108 },
    { name: "MARSH INDIA INSURANCE BROKERS PRI...", value: 236000 },
    { name: "Zoom Insurance Brokers Priva...", value: 197150 },
    { name: "Coromandel International Limited", value: 118000 },
    { name: "APAR INDUSTRIES LIMITED", value: 108000 },
    { name: "J.C. GUPTA & COMPANY INSURANCE S...", value: 92925 },
    { name: "PIONEER INSURANCE AND REINSU...", value: 25050 },
    { name: "B I L Surveyors & Loss Adjusters LLC", value: 12302 }
  ]
}

export default function SalesPage2() {
  const [dashboardData, setDashboardData] = useState(sampleData)

  const formatValue = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Math.abs(value))
  }

  const formatValueNoDecimals = (value: number) => {
    if (value >= 10000000) return `${(value / 10000000).toFixed(2)}Cr`;
    if (value >= 100000) return `${(value / 100000).toFixed(2)}L`;
    if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
    return value.toString();
  }

  const getChangeIndicator = (change?: number) => {
    if (!change) return null
    
    if (change > 0) {
      return <span className="text-green-600 text-xs ml-1">▲</span>
    } else if (change < 0) {
      return <span className="text-red-600 text-xs ml-1">▼</span>
    }
    return null
  }

  const getRowColor = (index: number) => {
    return index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
  }

  return (
    <div className="p-4 bg-gray-100 min-h-screen">

      <div className="space-y-3">
        {/* Customer Revenue Comparison */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-purple-800 py-3 rounded-t-lg">
            <CardTitle className="text-white text-center text-base font-medium">
              Customer Revenue Comparison : Current Month vs Previous Month
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[300px] overflow-y-auto overflow-x-auto custom-scrollbar">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="px-3 py-3 text-left font-semibold border border-gray-300">Customer Name</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Apr-25</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Mar-25</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Feb-25</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Jan-25</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Dec-24</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Nov-24</th>
                    <th className="px-3 py-3 text-center font-semibold border border-gray-300">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.customerRevenue.map((customer, index) => (
                    <tr key={index} className={getRowColor(index)}>
                      <td className="px-3 py-2 border border-gray-300 font-medium">{customer.name}</td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.apr25 < 0 ? 'text-red-600' : ''}>
                            {customer.apr25 === 0 ? '' : formatValue(customer.apr25)}
                          </span>
                          {getChangeIndicator(customer.apr25Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.mar25 < 0 ? 'text-red-600' : ''}>
                            {customer.mar25 === 0 ? '' : formatValue(customer.mar25)}
                          </span>
                          {getChangeIndicator(customer.mar25Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.feb25 < 0 ? 'text-red-600' : ''}>
                            {customer.feb25 === 0 ? '' : formatValue(customer.feb25)}
                          </span>
                          {getChangeIndicator(customer.feb25Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.jan25 < 0 ? 'text-red-600' : ''}>
                            {customer.jan25 === 0 ? '' : formatValue(customer.jan25)}
                          </span>
                          {getChangeIndicator(customer.jan25Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.dec24 < 0 ? 'text-red-600' : ''}>
                            {customer.dec24 === 0 ? '' : formatValue(customer.dec24)}
                          </span>
                          {getChangeIndicator(customer.dec24Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300">
                        <div className="flex items-center justify-end">
                          <span className={customer.nov24 < 0 ? 'text-red-600' : ''}>
                            {customer.nov24 === 0 ? '' : formatValue(customer.nov24)}
                          </span>
                          {getChangeIndicator(customer.nov24Change)}
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right border border-gray-300 font-semibold">
                        <span className={customer.total < 0 ? 'text-red-600' : ''}>
                          {formatValue(customer.total)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Customer Sales Growth Chart */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-purple-800 py-3 rounded-t-lg">
            <CardTitle className="text-white text-center text-base font-medium">
              Customer Sales Growth: Current vs Previous Year
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="overflow-x-auto custom-scrollbar" style={{ margin: '0 -1rem' }}>
              <div style={{ minWidth: '1200px' }}>
                <div className="h-[350px] px-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={dashboardData.customerGrowth} 
                      margin={{ top: 40, right: 30, left: 40, bottom: 60 }}
                      barGap={10}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        height={80}
                        interval={0}
                        tick={{ fontSize: 12 }}
                        stroke="#666"
                        padding={{ left: 20, right: 20 }}
                      />
                      <YAxis 
                        tickFormatter={(value) => formatValueNoDecimals(value)}
                        width={80}
                        tick={{ fontSize: 12 }}
                        stroke="#666"
                        allowDecimals={false}
                      />
                      <Tooltip 
                        formatter={(value, name) => [
                          formatValueNoDecimals(Number(value)), 
                          name === 'currentYear' ? 'Current Year' : 'Previous Year'
                        ]}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          fontSize: '12px',
                          padding: '8px'
                        }}
                      />
                      <Bar 
                        dataKey="currentYear" 
                        fill="#7c3aed"
                        name="Current Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      >
                        <LabelList
                          dataKey="percentage"
                          position="top"
                          content={({ x, y, width, height, value }) => {
                            if (
                              value === undefined ||
                              isNaN(Number(x)) ||
                              isNaN(Number(y)) ||
                              isNaN(Number(width)) ||
                              isNaN(Number(height)) ||
                              Number(height) < 10
                            ) return null;
                            return (
                              <g>
                                <text
                                  x={Number(x) + Number(width) / 2}
                                  y={Number(y) - 10}
                                  fill={Number(value) >= 0 ? "#16a34a" : "#dc2626"}
                                  textAnchor="middle"
                                  fontSize={11}
                                  fontWeight="bold"
                                  dominantBaseline="auto"
                                >
                                  {value}% {Number(value) >= 0 ? "▲" : "▼"}
                                </text>
                              </g>
                            )
                          }}
                        />
                      </Bar>
                      <Bar 
                        dataKey="previousYear" 
                        fill="#e9d5ff"
                        name="Previous Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
            
            {/* Legend with improved styling */}
            <div className="flex justify-center mt-6 space-x-8 border-t pt-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-purple-600 rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Current Year</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-purple-200 rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Previous Year</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average Sales by Customer */}
        <Card className="shadow-lg border-0">
          <CardHeader className="bg-purple-800 py-3 rounded-t-lg">
            <CardTitle className="text-white text-center text-base font-medium">
              Average Sales by Customer
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <div className="overflow-x-auto custom-scrollbar" style={{ margin: '0 -1rem' }}>
              <div style={{ minWidth: '1200px' }}>
                <div className="h-[350px] px-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      data={dashboardData.averageSales} 
                      margin={{ top: 20, right: 30, left: 40, bottom: 100 }}
                      barGap={0}
                      barCategoryGap={20}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        angle={-45} 
                        textAnchor="end" 
                        height={100}
                        interval={0}
                        tick={{ fontSize: 12 }}
                        padding={{ left: 10, right: 10 }}
                      />
                      <YAxis 
                        tickFormatter={(value) => formatValueNoDecimals(value)}
                        width={80}
                        tick={{ fontSize: 12 }}
                        allowDecimals={false}
                      />
                      <Tooltip
                        formatter={(value) => formatValueNoDecimals(Number(value))}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #ccc',
                          borderRadius: '4px',
                          padding: '8px'
                        }}
                      />
                      <Bar 
                        dataKey="value" 
                        fill="#7c3aed"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      >
                        <LabelList
                          dataKey="value"
                          position="top"
                          formatter={(value) => formatValueNoDecimals(value)}
                          style={{ fontSize: '11px', fill: '#666' }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}