"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { dashboardAPI, CashflowData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

interface CashflowItem {
  id: string
  name: string
  april2025: number | null
  may2025: number | null
  total: number
  isGroup?: boolean
  isExpanded?: boolean
  children?: CashflowItem[]
  level?: number
}

export default function CashflowPage1() {
  const [dashboardData, setDashboardData] = useState<CashflowData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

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
    if (amount >= 1000) {
      return (amount / 1000).toFixed(1) + "K"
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
        className={`grid grid-cols-5 border-b border-gray-200 ${bgClass} ${fontClass} hover:bg-gray-50 cursor-pointer`}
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
        <div className="p-3 text-sm text-right border-r border-gray-200">
          {formatAmount(total)}
        </div>
        <div className="p-3 text-sm text-center">
          {/* Action column - can be used for additional features */}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Cashflow Summary Cards */}
      <div className="mb-4">
        <div className="bg-white rounded-2xl border-2 border-blue-300 p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-sm text-blue-600 font-medium mb-2">Total Opening Balance</div>
              <div className="text-2xl font-bold text-blue-800">
                {formatLargeAmount(dashboardData.totalOpeningBalance)}L
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-green-600 font-medium mb-2">Total Receipt</div>
              <div className="text-2xl font-bold text-green-700">
                {formatLargeAmount(dashboardData.totalReceipt)}L
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-red-600 font-medium mb-2">Total Payment</div>
              <div className="text-2xl font-bold text-red-700">
                {formatLargeAmount(Math.abs(dashboardData.totalPayment))}L
              </div>
            </div>
            <div className="text-center">
              <div className="text-sm text-purple-600 font-medium mb-2">Total Closing Balance</div>
              <div className="text-2xl font-bold text-purple-700">
                {formatLargeAmount(dashboardData.totalClosingBalance)}L
              </div>
            </div>
          </div>
          <div className="mt-4 text-center">
            <div className="text-lg font-semibold text-gray-700">
              Net Cashflow: {formatLargeAmount(dashboardData.totalReceipt + dashboardData.totalPayment)}L
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Cashflow Statement */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-blue-600 text-white p-4">
          <h2 className="text-xl font-bold text-center">CASHFLOW STATEMENT (All amounts in Lakhs)</h2>
          {/* <p className="text-center text-blue-100 text-sm">
            April 2025 - May 2025 (All amounts in Lakhs)
          </p> */}
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-5 bg-gray-100 border-b-2 border-gray-300 font-semibold">
          <div className="p-4 text-sm border-r border-gray-300">Ledger Name</div>
          <div className="p-4 text-sm text-center border-r border-gray-300">April 2025</div>
          <div className="p-4 text-sm text-center border-r border-gray-300">May 2025</div>
          <div className="p-4 text-sm text-center border-r border-gray-300">Total</div>
          <div className="p-4 text-sm text-center">Actions</div>
        </div>

        {/* Table Body */}
        <div className="max-h-[24rem] overflow-y-auto">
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

      {/* Data Summary */}
      {/* <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
        <div className="text-sm text-gray-600">
          Data Summary: 
          <span className="ml-2">Groups: {Object.keys(groupedCashflowData).length}</span>
          <span className="ml-4">Total Ledgers: {dashboardData.cashflowStatement.length}</span>
          <span className="ml-4">Period: April 2025 - May 2025</span>
          <span className="ml-4">Currency: INR (Lakhs)</span>
        </div>
      </div> */}
    </div>
  )
}
