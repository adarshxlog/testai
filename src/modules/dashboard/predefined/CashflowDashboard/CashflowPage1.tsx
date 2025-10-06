"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, RefreshCw, Calendar } from "lucide-react"
import { Loader2 } from "lucide-react"

// Mock API interface for demonstration
const dashboardAPI = {
  getCashflowDashboard: async () => ({
    data: {
      totalOpeningBalance: 150000,
      totalReceipt: 75000,
      totalPayment: -45000,
      totalClosingBalance: 180000,
      cashflowStatement: [
        {
          ledgerName: "Sales Revenue",
          ledgerSecondaryGroup: "Revenue",
          april2025Lakhs: 25.5,
          may2025Lakhs: 30.2,
          totalLakhs: 55.7
        },
        {
          ledgerName: "Service Revenue",
          ledgerSecondaryGroup: "Revenue",
          april2025Lakhs: 15.3,
          may2025Lakhs: 18.7,
          totalLakhs: 34.0
        },
        {
          ledgerName: "Office Rent",
          ledgerSecondaryGroup: "Expenses",
          april2025Lakhs: -8.5,
          may2025Lakhs: -8.5,
          totalLakhs: -17.0
        },
        {
          ledgerName: "Salaries",
          ledgerSecondaryGroup: "Expenses",
          april2025Lakhs: -22.0,
          may2025Lakhs: -23.5,
          totalLakhs: -45.5
        }
      ]
    }
  })
}

interface CashflowData {
  totalOpeningBalance: number
  totalReceipt: number
  totalPayment: number
  totalClosingBalance: number
  cashflowStatement: Array<{
    ledgerName: string
    ledgerSecondaryGroup: string
    april2025Lakhs: number
    may2025Lakhs: number
    totalLakhs: number
  }>
}

export default function CashflowPage() {
  const [dashboardData, setDashboardData] = useState<CashflowData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [selectedYear, setSelectedYear] = useState("2025")
  const [selectedMonth, setSelectedMonth] = useState("September")
  const [selectedCurrency, setSelectedCurrency] = useState("Thousands")
  const [refreshing, setRefreshing] = useState(false)

  const currentDateTime = new Date().toLocaleString('en-US', {
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getCashflowDashboard()
      setDashboardData(response.data)
      
      // Auto-expand all groups initially
      if (response.data.cashflowStatement.length > 0) {
        const groups = new Set(response.data.cashflowStatement.map(item => item.ledgerSecondaryGroup))
        setExpandedGroups(groups)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching cashflow dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchDashboardData()
    setRefreshing(false)
  }

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const formatAmount = (amount: number | null): string => {
    if (amount === null || amount === 0) return ""
    return amount.toFixed(2)
  }

  const formatLargeAmount = (amount: number): string => {
    if (amount >= 100000) {
      return (amount / 100000).toFixed(2) + " L"
    } else if (amount >= 1000) {
      return (amount / 1000).toFixed(2) + " K"
    }
    return amount.toFixed(2)
  }

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading cashflow data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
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

  // Group the cashflow statement data by ledger secondary group
  const groupedCashflowData = dashboardData.cashflowStatement.reduce((acc, item) => {
    const groupName = item.ledgerSecondaryGroup
    if (!acc[groupName]) {
      acc[groupName] = []
    }
    acc[groupName].push(item)
    return acc
  }, {} as { [key: string]: typeof dashboardData.cashflowStatement })

  // Calculate group totals
  const groupTotals = Object.entries(groupedCashflowData).map(([groupName, items]) => {
    const totalApril = items.reduce((sum, item) => sum + item.april2025Lakhs, 0)
    const totalMay = items.reduce((sum, item) => sum + item.may2025Lakhs, 0)
    const totalOverall = items.reduce((sum, item) => sum + item.totalLakhs, 0)
    
    return {
      groupName,
      items,
      totalApril,
      totalMay,
      totalOverall
    }
  })

  const renderRow = (
    name: string, 
    april: number | null, 
    may: number | null, 
    total: number, 
    level = 0, 
    isGroup = false, 
    isTotal = false,
    hasChildren = false,
    isExpanded = false,
    onClick?: () => void
  ) => {
    const isMainGroup = level === 0 && isGroup
    const bgClass = isTotal ? "bg-gray-100" : isGroup && !isTotal ? "bg-gray-50" : "bg-white"
    const fontClass = isGroup ? "font-medium" : ""
    const paddingLeft = level * 20 + (hasChildren ? 0 : 20)

    return (
      <div
        className={`grid grid-cols-4 border-b border-gray-200 ${bgClass} ${fontClass} hover:bg-gray-50 cursor-pointer`}
        onClick={onClick}
      >
        <div className={`p-3 text-sm border-r border-gray-200`} style={{ paddingLeft: `${paddingLeft}px` }}>
          <div className="flex items-center">
            {hasChildren && (
              <div className="mr-2">
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
              </div>
            )}
            <span title={name}>{name}</span>
          </div>
        </div>
        <div className="p-3 text-sm text-right border-r border-gray-200">
          {formatAmount(april)}
        </div>
        <div className="p-3 text-sm text-right border-r border-gray-200">
          {formatAmount(may)}
        </div>
        <div className="p-3 text-sm text-right">
          {formatAmount(total)}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-gray-600">
            <Calendar className="h-4 w-4" />
            <span className="text-sm">Last updated: {currentDateTime}</span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Year Selector */}
            <div className="relative">
              <select 
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Month Selector */}
            <div className="relative">
              <select 
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="appearance-none bg-white border border-gray-300 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="January">January</option>
                <option value="February">February</option>
                <option value="March">March</option>
                <option value="April">April</option>
                <option value="May">May</option>
                <option value="June">June</option>
                <option value="July">July</option>
                <option value="August">August</option>
                <option value="September">September</option>
                <option value="October">October</option>
                <option value="November">November</option>
                <option value="December">December</option>
              </select>
              <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* Currency Selector */}
            <div className="flex items-center">
              <span className="text-sm text-gray-600 mr-2">$</span>
              <div className="relative">
                <select 
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                  className="appearance-none bg-white border border-gray-300 rounded px-3 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  
                  <option value="Thousands">Thousands</option>
                  <option value="Lakhs">Lakhs</option>
                  <option value="Millions">Crores</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded text-sm transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Cashflow Summary Cards */}
        <div className="mb-2">
          <h2 className="text-2xl font-bold text-center text-blue-900 mb-4">
            Cashflow Summary (Amount in Lakhs)
          </h2>
        </div>
        <div className="mb-4">
          <div className="bg-white rounded-2xl border-2 border-blue-300 p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-sm text-blue-600 font-medium mb-2">Total Opening Balance</div>
                <div className="text-2xl font-bold text-blue-800">
                  {formatLargeAmount(dashboardData.totalOpeningBalance)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-green-600 font-medium mb-2">Total Receipt</div>
                <div className="text-2xl font-bold text-green-700">
                  {formatLargeAmount(dashboardData.totalReceipt)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-red-600 font-medium mb-2">Total Payment</div>
                <div className="text-2xl font-bold text-red-700">
                  {formatLargeAmount(Math.abs(dashboardData.totalPayment))}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-purple-600 font-medium mb-2">Total Closing Balance</div>
                <div className="text-2xl font-bold text-purple-700">
                  {formatLargeAmount(dashboardData.totalClosingBalance)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Cashflow Statement */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-blue-600 text-white p-4">
            <h2 className="text-xl font-bold text-center">CASHFLOW STATEMENT (All amounts in Lakhs)</h2>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-4 bg-gray-100 border-b-2 border-gray-300 font-semibold">
            <div className="p-4 text-sm border-r border-gray-300">Ledger Name</div>
            <div className="p-4 text-sm text-center border-r border-gray-300">April 2025</div>
            <div className="p-4 text-sm text-center border-r border-gray-300">May 2025</div>
            <div className="p-4 text-sm text-center">Total</div>
          </div>

          {/* Table Body */}
          <div className="max-h-96 overflow-y-auto">
            {groupTotals.length > 0 ? (
              groupTotals.map((group) => {
                const isExpanded = expandedGroups.has(group.groupName)
                
                return (
                  <div key={group.groupName}>
                    {/* Group Header */}
                    {renderRow(
                      group.groupName,
                      group.totalApril,
                      group.totalMay,
                      group.totalOverall,
                      0,
                      true,
                      false,
                      true,
                      isExpanded,
                      () => toggleGroup(group.groupName)
                    )}

                    {/* Group Items */}
                    {isExpanded && group.items.map((item, index) => (
                      renderRow(
                        item.ledgerName,
                        item.april2025Lakhs,
                        item.may2025Lakhs,
                        item.totalLakhs,
                        1,
                        false,
                        false,
                        false,
                        false
                      )
                    ))}

                    {/* Group Total */}
                    {isExpanded && (
                      renderRow(
                        "Total",
                        group.totalApril,
                        group.totalMay,
                        group.totalOverall,
                        1,
                        true,
                        true,
                        false,
                        false
                      )
                    )}
                  </div>
                )
              })
            ) : (
              <div className="p-8 text-center text-gray-500">
                No cashflow data available for the selected period
              </div>
            )}
          </div>

          {/* Grand Total */}
          {groupTotals.length > 0 && (
            <div className="border-t-2 border-gray-300 bg-blue-50">
              {renderRow(
                "GRAND TOTAL",
                groupTotals.reduce((sum, group) => sum + group.totalApril, 0),
                groupTotals.reduce((sum, group) => sum + group.totalMay, 0),
                groupTotals.reduce((sum, group) => sum + group.totalOverall, 0),
                0,
                true,
                true,
                false,
                false
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}