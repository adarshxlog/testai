//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  ComposedChart,
  Line,
  LineChart,
  LabelList,
} from "recharts"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Loader2, TrendingDown, Users, FileText } from "lucide-react"
import { dashboardAPI, type ReceivablesData } from "@/services/dashboard.api"
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper"
import { ZoomControls } from "../../../../components/dashboard/ZoomControls"

import DashboardFilters, { type CurrencyFormat, formatCurrency } from "../components/DashboardFilters"

export default function ReceivablesPage2() {
  const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [salespersonZoom, setSalespersonZoom] = useState(1);
  
  const zoomInSalesperson = () => setSalespersonZoom(prev => prev + 0.2);
  const zoomOutSalesperson = () => setSalespersonZoom(prev => Math.max(prev - 0.2, 0.5));
  const resetZoomSalesperson = () => setSalespersonZoom(1);
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")
  const [selectedMonth, setSelectedMonth] = useState<number>(0); // Current month
  const [selectedYear, setSelectedYear] = useState<number>(0);

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  useEffect(() => {
    // Trigger re-render when currency format changes
  }, [currencyFormat])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getReceivablesDashboard(month, year)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching receivables dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatAmount = (amount: number): string => {
    if (Math.abs(amount) >= 1000000) {
      return (amount / 1000000).toFixed(2) + 'M'
    } else if (Math.abs(amount) >= 1000) {
      return (amount / 1000).toFixed(2) + 'K'
    }
    return amount.toFixed(2)
  }

  const formatDisplayValue = (value: number): string => {
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(2)
    }
    return (value / 100000).toFixed(2)
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-6 flex items-center space-x-4">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-base font-medium text-gray-700">Loading receivables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-[80vh] bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-6 text-center max-w-md">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <TrendingDown className="h-7 w-7 text-red-600" />
          </div>
          <p className="text-red-600 mb-5 font-medium">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Retry Loading
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  // Process receivables by salesperson data for chart
  const salespersonData = dashboardData.receivablesBySalesperson?.slice(0, 20).map(item => ({
    name: item.customerName.length > 15 ? item.customerName.substring(0, 15) + "..." : item.customerName,
    value: item.percentOutstanding / 100 || 0, // Convert percentage to decimal for display
    fullName: item.customerName,
    percentage: item.percentOutstanding
  })) || []

  return (
    <div className="space-y-5 p-3">
      {/* Dashboard Filters */}
      <DashboardFilters
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        currencyFormat={currencyFormat}
        onYearChange={setSelectedYear}
        onMonthChange={setSelectedMonth}
        onCurrencyFormatChange={setCurrencyFormat}
        onRefresh={fetchDashboardData}
        loading={loading}
        dashboardType="receivables"
      />
      {/* Receivables by Salesperson Chart */}
      <Card className="p-3">
        <div className="gradient-primary text-white p-2 rounded-t-lg -m-3 mb-3 flex items-center justify-between px-3">
          <h3 className="text-base font-semibold text-center">Receivables by Salesperson</h3>
          <ZoomControls
            onZoomIn={zoomInSalesperson}
            onZoomOut={zoomOutSalesperson}
            onReset={resetZoomSalesperson}
          />
        </div>
        <div className="h-64">
          {salespersonData.length > 0 ? (
            <ChartZoomWrapper zoom={salespersonZoom}>
            <ResponsiveContainer width="100%" height="100%">
              
              <BarChart data={salespersonData} margin={{ top: 15, right: 25, left: 15, bottom: 50 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={60} 
                  fontSize={9} 
                  interval={0}
                />
                <YAxis 
                  domain={[0, 'dataMax']} 
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} 
                  fontSize={9} 
                />
                 <Bar dataKey="value" fill="#20a7db" >
                  {/* --- ADDITION --- This will add the label above each bar */}
                  <LabelList
                    dataKey="percentage"
                    position="top"
                    formatter={(value: number) => `${value.toFixed(0)}%`}
                    fontSize={9}
                  />
                </Bar>
              </BarChart>
              
            </ResponsiveContainer>
            </ChartZoomWrapper>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <TrendingDown className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No receivables by salesperson data available</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Customer Wise Outstanding List */}
        <Card className="p-3">
          <div className="gradient-primary text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-base font-semibold text-center">CUSTOMER WISE - %OUTSTANDING</h3>
          </div>
          <div className="h-64 overflow-y-auto">
            {dashboardData.customerWiseOutstanding && dashboardData.customerWiseOutstanding.length > 0 ? (
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-white">
                  <TableRow>
                    <TableHead className="font-semibold py-2 text-xs">Customer Name</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">Inv Amount</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">Balance Amount</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">%_OS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.customerWiseOutstanding.map((item, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                      <TableCell className="py-1 text-xs" title={item.customerName}>
                        {item.customerName.length > 25 ? item.customerName.substring(0, 25) + '...' : item.customerName}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-mono">
                        {item.invAmount < 0 ? '-' : ''}₹{formatCurrency(Math.abs(item.invAmount), currencyFormat)}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-mono">
                        {item.balanceAmount < 0 ? '-' : ''}₹{formatCurrency(Math.abs(item.balanceAmount), currencyFormat)}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-semibold text-purple-600">
                        {item.percentOS.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Users className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No customer wise outstanding data available</p>
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Salesperson Wise Outstanding List */}
        <Card className="p-3">
          <div className="gradient-primary text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-base font-semibold text-center">SALESPERSON WISE - % OUTSTANDING</h3>
          </div>
          <div className="h-64 overflow-y-auto">
            {dashboardData.salespersonWiseOutstanding && dashboardData.salespersonWiseOutstanding.length > 0 ? (
              <Table className="text-xs">
                <TableHeader className="sticky top-0 bg-white">
                  <TableRow>
                    <TableHead className="font-semibold py-2 text-xs">Salesperson Name</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">Inv Amount</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">Balance Amount</TableHead>
                    <TableHead className="font-semibold py-2 text-xs text-right">%_OS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.salespersonWiseOutstanding.map((item, index) => (
                    <TableRow key={index} className="hover:bg-gray-50">
                      <TableCell className="py-1 text-xs" title={item.salesPersonName}>
                        {item.salesPersonName.length > 20 ? item.salesPersonName.substring(0, 20) + '...' : item.salesPersonName}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-mono">
                        {item.invAmount < 0 ? '-' : ''}₹{formatCurrency(Math.abs(item.invAmount), currencyFormat)}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-mono">
                        {item.balanceAmount < 0 ? '-' : ''}₹{formatCurrency(Math.abs(item.balanceAmount), currencyFormat)}
                      </TableCell>
                      <TableCell className="py-1 text-xs text-right font-semibold text-purple-600">
                        {item.percentOS.toFixed(1)}%
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <FileText className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm">No salesperson wise outstanding data available</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Data Summary */}
      <div className="bg-white border border-gray-300 p-3 rounded">
        <div className="text-xs text-gray-600">
          <span className="font-medium text-gray-800">Receivables Page 2 Data Summary:</span>
          <span className="ml-2">
            Receivables by Salesperson: {dashboardData.receivablesBySalesperson?.length || 0} records
          </span>
          <span className="ml-4">
            Customer Records: {dashboardData.customerWiseOutstanding?.length || 0}
          </span>
          <span className="ml-4">
            Salesperson Records: {dashboardData.salespersonWiseOutstanding?.length || 0}
          </span>
        </div>
      </div>
    </div>
  )
}
