"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Loader2 } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { ChartZoomWrapper } from "../components/ChartZoomWrapper"

// Interfaces for SalesPage2 specific data
interface CustomerSalesGrowth {
  customerName: string;
  currentYear: number;
  previousYear: number;
  growthPercentage: number;
}

interface AverageSalesByCustomer {
  customerName: string;
  averageSales: number;
}

export default function SalesPage2() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard()
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const salesGrowthData: CustomerSalesGrowth[] = [
    { customerName: "Acranolife Genomics Pvt Ltd", currentYear: 1062254, previousYear: 590000, growthPercentage: 80 },
    { customerName: "Mukul Deora", currentYear: 1038400, previousYear: 550000, growthPercentage: 89 },
    { customerName: "Acalpo Pte Ltd", currentYear: 861786, previousYear: 590000, growthPercentage: 46 },
    { customerName: "A-1 Fence Products Company Pvt...", currentYear: 702100, previousYear: 545160, growthPercentage: 29 },
    { customerName: "AGD Biomedicals Pvt. Ltd.", currentYear: 424800, previousYear: 424800, growthPercentage: 0 },
    { customerName: "Annova Solutions Private Limited", currentYear: 283200, previousYear: 240000, growthPercentage: 18 },
    { customerName: "ABILITIES INDIA PISTONS & RINGS LTD", currentYear: 240000, previousYear: 177000, growthPercentage: 36 },
    { customerName: "Ana International Pte Ltd", currentYear: 177000, previousYear: 37674, growthPercentage: 370 },
    { customerName: "Archimedis Digital Private Limited", currentYear: 37674, previousYear: 12250, growthPercentage: 207 },
    { customerName: "91DE SOLUTIONS PRIVATE LIMI...", currentYear: 12250, previousYear: 8500, growthPercentage: 44 },
    { customerName: "Ahlsburg Commercial Office Private...", currentYear: 8500, previousYear: 6000, growthPercentage: 42 },
  ]

  const averageSalesData: AverageSalesByCustomer[] = [
    { customerName: "Wholsum Foods Pvt Ltd", averageSales: 590000 },
    { customerName: "Unilog Corp", averageSales: 354000 },
    { customerName: "SUNACT CANCER INSTITUTE PRIVATE ...", averageSales: 354000 },
    { customerName: "RAPG Develop... Pvt. Ltd", averageSales: 590000 },
    { customerName: "Quantum Consumer Solutions Private Li...", averageSales: 590000 },
    { customerName: "PREMIER EVOLUTION PRIVATE LIMITED", averageSales: 354000 },
    { customerName: "Movate Technolo... Private Limited", averageSales: 413600 },
    { customerName: "Morphis Manager Services LLP", averageSales: 1554769 },
    { customerName: "KIDO ENTERPRISE PVT LTD", averageSales: 177600 },
    { customerName: "FynDNA Techcorp Private Limited", averageSales: 1003000 },
    { customerName: "enParadi... Performan... Pvt Ltd", averageSales: 531000 },
    { customerName: "Elysium Ventures LLC", averageSales: 933452 },
    { customerName: "Covasant Technolo... Private Limited", averageSales: 1628282 },
    { customerName: "BUZZWO... BUSINESS SERVICES PRIVATE ...", averageSales: 472000 },
    { customerName: "Apurva Natvar Parikh & Co. Pvt. L...", averageSales: 613600 },
  ]

  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto space-y-4 h-full">
        {/* Customer Sales Growth Chart */}
        <Card className="w-full overflow-hidden" style={{ height: "calc(50% - 8px)" }}>
          <div className="bg-purple-700 text-white p-3">
            <h2 className="text-lg font-semibold text-center">Customer Sales Growth: Current vs Previous Year</h2>
          </div>
          <div className="p-4 h-full">
            <ChartZoomWrapper>
              <div className="flex h-full">
                {/* Y-axis */}
                <div className="flex flex-col justify-between text-xs text-gray-600 pr-3 py-4" style={{ height: "calc(100% - 80px)" }}>
                  <span>1,200,000</span>
                  <span>1,000,000</span>
                  <span>800,000</span>
                  <span>600,000</span>
                  <span>400,000</span>
                  <span>200,000</span>
                  <span>0</span>
                </div>

                {/* Chart area */}
                <div className="flex-1">
                  <div className="relative border-l border-b border-gray-300" style={{ height: "calc(100% - 100px)" }}>
                    <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-1 h-full px-1">
                      {salesGrowthData.map((item, index) => {
                        // Use 1,200,000 as max value to match Y-axis
                        const maxValue = 1200000
                        const chartHeight = window.innerHeight * 0.85 * 0.5 - 200 // Responsive height calculation
                        const currentHeight = (item.currentYear / maxValue) * chartHeight
                        const previousHeight = (item.previousYear / maxValue) * chartHeight

                        return (
                          <div key={index} className="flex flex-col items-center flex-1 min-w-0 relative h-full">
                            <div className="absolute left-1/2 transform -translate-x-1/2 text-center w-full">
                              {/* Current year value positioned at current bar height */}
                              <div
                                className="absolute text-xs font-semibold text-purple-700 whitespace-nowrap"
                                style={{ bottom: `${currentHeight + 5}px`, left: "-20px", width: "40px" }}
                              >
                                {item.currentYear.toLocaleString()}
                              </div>

                              {/* Previous year percentage positioned at previous bar height */}
                              {item.growthPercentage !== 0 && (
                                <div
                                  className={`absolute text-xs font-semibold flex items-center justify-center gap-1 whitespace-nowrap ${
                                    item.growthPercentage > 0 ? "text-green-600" : "text-red-600"
                                  }`}
                                  style={{ bottom: `${previousHeight + 5}px`, right: "-20px", width: "40px" }}
                                >
                                  {item.growthPercentage > 0 ? "+" : ""}
                                  {item.growthPercentage}%
                                  {item.growthPercentage > 0 ? (
                                    <TrendingUp className="w-2 h-2" />
                                  ) : (
                                    <TrendingDown className="w-2 h-2" />
                                  )}
                                </div>
                              )}
                            </div>

                            {/* Bars aligned to bottom baseline with correct heights */}
                            <div className="absolute bottom-0 flex items-end gap-1 w-full justify-center">
                              <div className="bg-purple-600" style={{ height: `${currentHeight}px`, width: `${Math.max(100 / salesGrowthData.length - 4, 8)}%` }}></div>
                              <div className="bg-purple-300" style={{ height: `${previousHeight}px`, width: `${Math.max(100 / salesGrowthData.length - 4, 8)}%` }}></div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    <div className="absolute left-0 right-0 flex justify-between gap-1 mt-4" style={{ bottom: "-60px" }}>
                      {salesGrowthData.map((item, index) => (
                        <div key={index} className="flex-1 text-xs text-center font-medium leading-tight px-1">
                          <div className="break-words">{item.customerName}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </ChartZoomWrapper>

            <div className="flex items-center justify-center gap-6 mt-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-600 rounded"></div>
                <span>Current Year</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-300 rounded"></div>
                <span>Previous Year</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Average Sales by Customer Chart */}
        <Card className="w-full overflow-hidden" style={{ height: "calc(50% - 8px)" }}>
          <div className="bg-purple-700 text-white p-3">
            <h2 className="text-lg font-semibold text-center">Average Sales by Customer</h2>
          </div>
          <div className="p-4 h-full">
            <ChartZoomWrapper>
              <div className="relative w-full overflow-hidden" style={{ height: "calc(100% - 80px)" }}>
                <svg className="w-full h-full" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#9333ea" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#9333ea" stopOpacity="0.2" />
                    </linearGradient>
                  </defs>

                  {/* Create path for area chart */}
                  <path
                    d={`M 0,${300 - (averageSalesData[0].averageSales / 2000000) * 200} 
                       ${averageSalesData
                         .map(
                           (item, index) =>
                             `L ${(index / (averageSalesData.length - 1)) * 1000},${300 - (item.averageSales / 2000000) * 200}`,
                         )
                         .join(" ")} 
                       L 1000,300 L 0,300 Z`}
                    fill="url(#areaGradient)"
                  />

                  {/* Line */}
                  <path
                    d={`M 0,${300 - (averageSalesData[0].averageSales / 2000000) * 200} 
                       ${averageSalesData
                         .map(
                           (item, index) =>
                             `L ${(index / (averageSalesData.length - 1)) * 1000},${300 - (item.averageSales / 2000000) * 200}`,
                         )
                         .join(" ")}`}
                    fill="none"
                    stroke="#7c3aed"
                    strokeWidth="2"
                  />

                  {averageSalesData.map((item, index) => {
                    const x = (index / (averageSalesData.length - 1)) * 1000
                    const y = 300 - (item.averageSales / 2000000) * 200
                    return (
                      <g key={index}>
                        <circle cx={x} cy={y} r="3" fill="#7c3aed" stroke="#ffffff" strokeWidth="2" />
                        <text x={x} y={y - 10} textAnchor="middle" fontSize="10" fill="#7c3aed" fontWeight="bold">
                          {item.averageSales.toLocaleString()}
                        </text>
                      </g>
                    )
                  })}
                </svg>

                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-600 -ml-12">
                  <span>2,000,000</span>
                  <span>1,500,000</span>
                  <span>1,000,000</span>
                  <span>500,000</span>
                  <span>0</span>
                </div>
              </div>
            </ChartZoomWrapper>

            <div className="grid gap-1 mt-2 text-xs text-gray-600 overflow-hidden" style={{ gridTemplateColumns: `repeat(${averageSalesData.length}, 1fr)` }}>
              {averageSalesData.map((item, index) => (
                <div key={index} className="text-center leading-tight truncate" title={item.customerName}>
                  {item.customerName.length > 12 ? item.customerName.substring(0, 12) + '...' : item.customerName}
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Data Summary */}
        <div className="bg-white border border-gray-300 p-3 rounded">
          <div className="text-xs text-gray-600">
            Data Summary: 
            <span className="ml-2">Sales Growth: {salesGrowthData.length} customers</span>
            <span className="ml-4">Average Sales: {averageSalesData.length} customers</span>
            <span className="ml-4">
              Top Growth: {salesGrowthData.length > 0 ? `${salesGrowthData[0].growthPercentage}%` : 'N/A'}
            </span>
            <span className="ml-4">
              Highest Avg Sales: {averageSalesData.length > 0 ? averageSalesData.reduce((max, item) => item.averageSales > max.averageSales ? item : max, averageSalesData[0]).averageSales.toLocaleString() : 'N/A'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}