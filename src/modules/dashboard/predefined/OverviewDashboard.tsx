"use client"

import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { dashboardAPI, type OverviewDashboardData } from "@/services/dashboard.api"
import {
  Loader2,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react"

export default function OverviewDashboard() {
  const [dashboardData, setDashboardData] = useState<OverviewDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getOverviewDashboard()
      setDashboardData(response.data)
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

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-foreground tracking-tight">Dashboard Overview</h1>
              <p className="text-muted-foreground mt-1">Monitor your business performance at a glance</p>
            </div>
            <div className="w-64">
              <Select defaultValue="current-data">
                <SelectTrigger className="bg-background border-border shadow-sm">
                  <div className="text-left">
                    <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Data View</div>
                    <SelectValue className="text-sm font-medium" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-data">Current Data</SelectItem>
                  <SelectItem value="real-time">Real Time</SelectItem>
                </SelectContent>
              </Select>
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
                    <div className="text-lg font-semibold text-destructive flex items-center gap-1">
                      <ArrowDownRight className="h-4 w-4" />₹{formatCurrency(dashboardData.netReceivables.netPayables)}L
                    </div>
                    <p className="text-xs text-muted-foreground">Net Payables</p>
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
                    <ArrowUpRight className="h-4 w-4" />₹{formatCurrency(dashboardData.cashFlow.inflow)}L
                  </div>
                  <p className="text-xs text-muted-foreground">Cash Inflow</p>
                </div>
                <div className="border-t pt-4">
                  <div className="text-xl font-bold text-destructive flex items-center gap-1 mb-1">
                    <ArrowDownRight className="h-4 w-4" />₹{formatCurrency(dashboardData.cashFlow.outflow)}L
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
                  <div className="text-xl font-bold text-primary mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.openingBalance)}L
                  </div>
                  <p className="text-xs text-muted-foreground">Opening Balance</p>
                </div>
                <div className="border-t pt-4">
                  <div className="text-xl font-bold text-destructive mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.closingBalance)}L
                  </div>
                  <p className="text-xs text-muted-foreground">Closing Balance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
