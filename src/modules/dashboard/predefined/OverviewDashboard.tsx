"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Loader2,
} from "lucide-react"
import { dashboardAPI, OverviewDashboardData } from "@/services/dashboard.api"

export default function OverviewDashboard() {
  const [dashboardData, setDashboardData] = useState<OverviewDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Date selection state
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear())

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getOverviewDashboard(selectedMonth, selectedYear)
      setDashboardData(response.data)
      setLastUpdated(response.data.last_updated_time); 
      
      
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching overview dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number): string => {
    return (amount / 100000).toFixed(2)
  }
  const formatTimestamp = (timestamp: string | null): string => {
    if (!timestamp) return "Not available"; // Fallback text
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  // Generate month options
  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ]

  // Generate year options (current year ± 5 years)
  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

  const handleRefresh = () => {
    fetchDashboardData()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="flex items-center space-x-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="text-lg font-medium">Loading dashboard data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="mb-4">
              <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingDown className="h-6 w-6 text-destructive" />
              </div>
              <p className="text-destructive font-medium mb-2">Error loading dashboard</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchDashboardData} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground tracking-tight">Dashboard Overview</h1>
              <p className="text-muted-foreground mt-1">
                Monitor your business performance for {selectedMonthName} {selectedYear}
              </p>
            </div>

            <div className="flex flex-col items-end">
              {lastUpdated && (
                <div className="flex items-center text-sm text-muted-foreground mb-1">
                  <Clock className="h-4 w-4 mr-1.5" />
                  Last Refreshed: {formatTimestamp(lastUpdated)}
                </div>
              )}

              {/* This is the original row of controls */}
              <div className="flex items-center gap-4">
                {/* Month Selector */}
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Month</label>
                  <Select
                    value={selectedMonth.toString()}
                    onValueChange={(value) => setSelectedMonth(parseInt(value))}
                  >
                    <SelectTrigger className="w-32 bg-background border-border shadow-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {months.map((month) => (
                        <SelectItem key={month.value} value={month.value.toString()}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Year Selector */}
                <div className="flex flex-col">
                  <label className="text-xs text-muted-foreground mb-1">Year</label>
                  <Select
                    value={selectedYear.toString()}
                    onValueChange={(value) => setSelectedYear(parseInt(value))}
                  >
                    <SelectTrigger className="w-24 bg-background border-border shadow-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Refresh Button */}
                <div className="flex flex-col">
                  <label className="text-xs text-transparent mb-1">.</label>
                  <Button
                    onClick={handleRefresh}
                    variant="outline"
                    size="sm"
                    disabled={loading}
                    className="bg-background border-border shadow-sm"
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
                  </Button>
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Revenue Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Revenue</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-1">
                ₹{formatCurrency(dashboardData.revenue.current)}L
              </div>
              <p className="text-xs text-muted-foreground">Total Revenue from Sales</p>
            </CardContent>
          </Card>

          {/* Profit/Loss Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Profit / Loss</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-1">
                ₹{formatCurrency(dashboardData.profitLoss.current)}L
              </div>
              <p className="text-xs text-muted-foreground">Net Profit from P&L</p>
            </CardContent>
          </Card>

          {/* Net Receivables Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Receivables</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-4">
                ₹{formatCurrency(dashboardData.netReceivables.current)}L
              </div>
              <div className="border-t pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Net Payables</div>
                    <div className="text-lg font-bold text-orange-600">
                      ₹{formatCurrency(dashboardData.netReceivables.netPayables)}L
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Collections Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Collections</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground mb-1">
                ₹{formatCurrency(dashboardData.collections.current)}L
              </div>
              <p className="text-xs text-muted-foreground">Total Collections Received</p>
            </CardContent>
          </Card>

          {/* Cash Flow Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Cash Flow</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-xl font-bold text-primary flex items-center gap-1 mb-1">
                    <ArrowUpRight className="h-4 w-4" />
                    ₹{formatCurrency(Math.abs(dashboardData.cashFlow.inflow))}L
                  </div>
                  <p className="text-xs text-muted-foreground">Cash Inflow</p>
                </div>
                <div className="border-t pt-4">
                  <div className="text-lg font-bold text-red-600 flex items-center gap-1 mb-1">
                    <ArrowDownRight className="h-4 w-4" />
                    ₹{formatCurrency(Math.abs(dashboardData.cashFlow.outflow))}L
                  </div>
                  <p className="text-xs text-muted-foreground">Cash Outflow</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cash Balance Card */}
          <Card className="border-border shadow-sm hover:shadow-md transition-shadow duration-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Cash Balance</CardTitle>
              <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                <Wallet className="h-4 w-4 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-lg font-bold text-blue-600 mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.openingBalance)}L
                  </div>
                  <p className="text-xs text-muted-foreground">Opening Balance</p>
                </div>
                <div className="border-t pt-4">
                  <div className="text-lg font-bold text-green-600 mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.closingBalance)}L
                  </div>
                  <p className="text-xs text-muted-foreground">Closing Balance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Summary */}
        <div className="mt-8 bg-white border border-gray-300 p-4 rounded-lg">
          <div className="text-sm text-gray-600">
            <span className="font-medium text-gray-800">
              Data Summary for {selectedMonthName} {selectedYear}:
            </span>
            <span className="ml-2">Revenue: ₹{formatCurrency(dashboardData.revenue.current)}L</span>
            <span className="ml-4">Profit/Loss: ₹{formatCurrency(dashboardData.profitLoss.current)}L</span>
            <span className="ml-4">Net Receivables: ₹{formatCurrency(dashboardData.netReceivables.current)}L</span>
            <span className="ml-4">Collections: ₹{formatCurrency(dashboardData.collections.current)}L</span>
          </div>
        </div>
      </div>
    </div>
  )
}
