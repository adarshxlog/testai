"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card } from "@/components/ui/card"
import { Loader2, TrendingDown, Calendar, Users } from "lucide-react"
import { dashboardAPI, ReceivablesData } from "@/services/dashboard.api"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, LineChart, Line } from "recharts"
import DashboardFilters, { type CurrencyFormat } from "../components/DashboardFilters"

export default function ReceivablesPage5() {
  const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth,selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getReceivablesDashboard(month,year)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching receivables dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number): string => {
    if (Math.abs(value) >= 10000000) {
      return (Math.abs(value) / 10000000).toFixed(1) + 'Cr'
    } else if (Math.abs(value) >= 100000) {
      return (Math.abs(value) / 100000).toFixed(1) + 'L'
    } else if (Math.abs(value) >= 1000) {
      return (Math.abs(value) / 1000).toFixed(1) + 'K'
    }
    return Math.abs(value).toString()
  }

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    } catch {
      return dateString
    }
  }

  // Process data for upcoming months chart
  const processUpcomingMonthsData = () => {
    if (!dashboardData?.receivablesDueUpcomingMonths) return []
    
    const monthlyData: { [key: string]: number } = {}
    
    dashboardData.receivablesDueUpcomingMonths.forEach(item => {
      const month = new Date(item.netDueDate).toISOString().substring(0, 7) // YYYY-MM format
      monthlyData[month] = (monthlyData[month] || 0) + item.balanceAmount
    })

    return Object.entries(monthlyData)
      .map(([month, amount]) => ({
        month: month,
        amount: amount / 100000, // Convert to Lakhs
        displayMonth: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(0, 12) // Limit to next 12 months
  }

  // Process data for upcoming months by customer chart
  const processUpcomingMonthsByCustomerData = () => {
    if (!dashboardData?.receivablesUpcomingMonthsByCustomer) return []
    
    // Group by month and get top customers per month
    const monthlyCustomerData: { [key: string]: { [key: string]: number } } = {}
    
    dashboardData.receivablesUpcomingMonthsByCustomer.forEach(item => {
      if (!monthlyCustomerData[item.dueMonth]) {
        monthlyCustomerData[item.dueMonth] = {}
      }
      monthlyCustomerData[item.dueMonth][item.customerName] = item.totalDue
    })

    // Convert to chart format - showing top 5 customers across all months
    const allCustomers = new Set<string>()
    Object.values(monthlyCustomerData).forEach(monthData => {
      Object.keys(monthData).forEach(customer => allCustomers.add(customer))
    })

    const topCustomers = Array.from(allCustomers)
      .map(customer => {
        const total = Object.values(monthlyCustomerData).reduce((sum, monthData) => {
          return sum + (monthData[customer] || 0)
        }, 0)
        return { customer, total }
      })
      .sort((a, b) => b.total - a.total)
      .slice(0, 5)
      .map(item => item.customer)

    return Object.entries(monthlyCustomerData)
      .map(([month, customerData]) => {
        const monthObj: any = {
          month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
        }
        
        topCustomers.forEach(customer => {
          monthObj[customer] = (customerData[customer] || 0) / 100000 // Convert to Lakhs
        })
        
        return monthObj
      })
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(0, 6) // Limit to next 6 months
  }

  const upcomingMonthsChartData = processUpcomingMonthsData()
  const upcomingMonthsByCustomerData = processUpcomingMonthsByCustomerData()
  
  // Get top customers for the legend
  const topCustomers = dashboardData?.receivablesUpcomingMonthsByCustomer
    ? Array.from(new Set(dashboardData.receivablesUpcomingMonthsByCustomer.map(item => item.customerName)))
        .map(customer => {
          const total = dashboardData.receivablesUpcomingMonthsByCustomer
            .filter(item => item.customerName === customer)
            .reduce((sum, item) => sum + item.totalDue, 0)
          return { customer, total }
        })
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
        .map(item => item.customer)
    : []

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1']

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

  return (
    <div className="space-y-6 p-4 min-h-full">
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
      {/* Receivables Due in Next 30 Days */}
      <Card className="p-4">
        <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
          <div className="flex items-center justify-center gap-2">
            <Calendar className="h-5 w-5" />
            <h3 className="text-lg font-semibold text-center">Receivables Due in Next 30 Days</h3>
          </div>
        </div>
        
        {dashboardData.receivablesDueNext30Days.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead className="font-semibold">Customer Name</TableHead>
                  <TableHead className="font-semibold">Invoice Number</TableHead>
                  <TableHead className="font-semibold">Sales Person - Name</TableHead>
                  <TableHead className="font-semibold">Due Date ▲</TableHead>
                  <TableHead className="font-semibold text-right">Total Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboardData.receivablesDueNext30Days.map((row, index) => (
                  <TableRow key={index} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{row.customerName}</TableCell>
                    <TableCell>{row.invoiceNumber}</TableCell>
                    <TableCell>{row.salesPersonName}</TableCell>
                    <TableCell>{formatDate(row.dueDate)}</TableCell>
                    <TableCell className="text-right font-medium">
                      ₹{row.totalAmount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* Summary for next 30 days */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-blue-800">
                  Total Due in Next 30 Days: 
                </span>
                <span className="font-bold text-blue-900">
                  ₹{dashboardData.receivablesDueNext30Days
                    .reduce((sum, item) => sum + item.totalAmount, 0)
                    .toLocaleString()}
                </span>
              </div>
              <div className="text-xs text-blue-600 mt-1">
                {dashboardData.receivablesDueNext30Days.length} invoice(s) from {new Set(dashboardData.receivablesDueNext30Days.map(item => item.customerName)).size} customer(s)
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No receivables due in the next 30 days</p>
            <p className="text-sm text-gray-400 mt-1">All invoices are either overdue or due later</p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Receivables Due in Upcoming Months */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <div className="flex items-center justify-center gap-2">
              <TrendingDown className="h-5 w-5" />
              <h3 className="text-lg font-semibold text-center">Receivables Due in Upcoming Months</h3>
            </div>
          </div>
          
          {upcomingMonthsChartData.length > 0 ? (
            <div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={upcomingMonthsChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="displayMonth" fontSize={12} />
                    <YAxis tickFormatter={(value) => `₹${value}L`} fontSize={12} />
                    <Tooltip 
                      formatter={(value: any) => [`₹${value.toFixed(2)}L`, 'Amount Due']}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    <Bar dataKey="amount" fill="#7c3aed" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 text-xs text-gray-600 text-center">
                Total: ₹{upcomingMonthsChartData.reduce((sum, item) => sum + item.amount, 0).toFixed(2)}L across {upcomingMonthsChartData.length} months
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <TrendingDown className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p>No upcoming receivables data</p>
                <p className="text-sm text-gray-400 mt-1">All receivables may be current or overdue</p>
              </div>
            </div>
          )}
        </Card>

        {/* Receivables Due in Upcoming Months by Customers */}
        <Card className="p-4">
          <div className="bg-purple-700 text-white p-3 rounded-t-lg -m-4 mb-4">
            <div className="flex items-center justify-center gap-2">
              <Users className="h-5 w-5" />
              <h3 className="text-lg font-semibold text-center">Receivables Due in Upcoming Months by Customers</h3>
            </div>
          </div>
          
          {upcomingMonthsByCustomerData.length > 0 && topCustomers.length > 0 ? (
            <div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={upcomingMonthsByCustomerData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis tickFormatter={(value) => `₹${value}L`} fontSize={12} />
                    <Tooltip 
                      formatter={(value: any, name: string) => [`₹${value.toFixed(2)}L`, name]}
                      labelFormatter={(label) => `Month: ${label}`}
                    />
                    {topCustomers.map((customer, index) => (
                      <Line 
                        key={customer}
                        type="monotone" 
                        dataKey={customer} 
                        stroke={colors[index % colors.length]}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
              
              {/* Legend */}
              <div className="mt-3 grid grid-cols-1 gap-1">
                {topCustomers.map((customer, index) => (
                  <div key={customer} className="flex items-center gap-2 text-xs">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: colors[index % colors.length] }}
                    ></div>
                    <span className="text-gray-700 truncate" title={customer}>
                      {customer.length > 25 ? customer.substring(0, 25) + '...' : customer}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p>No customer data available</p>
                <p className="text-sm text-gray-400 mt-1">No receivables data by customer found</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Data Summary */}
      <div className="bg-white border border-gray-300 p-3 rounded">
        <div className="text-xs text-gray-600">
          <span className="font-medium text-gray-800">Data Summary:</span>
          <span className="ml-2">
            Next 30 Days: {dashboardData.receivablesDueNext30Days.length} invoices
          </span>
          <span className="ml-4">
            Upcoming Months: {dashboardData.receivablesDueUpcomingMonths.length} total receivables
          </span>
          <span className="ml-4">
            Customers Tracked: {new Set(dashboardData.receivablesUpcomingMonthsByCustomer.map(item => item.customerName)).size}
          </span>
          <span className="ml-4">
            Total Upcoming: ₹{dashboardData.receivablesDueUpcomingMonths.reduce((sum, item) => sum + item.balanceAmount, 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  )
}
