"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, TrendingUp, TrendingDown, ChevronRight, ChevronDown } from "lucide-react"
import { dashboardAPI } from "@/services/dashboard.api"

// Types
interface FinancialData {
  [key: string]: number
}

interface LedgerItem {
  id: string
  name: string
  values: FinancialData
  isGroup?: boolean
  isExpanded?: boolean
  children?: LedgerItem[]
  level?: number
}

interface ProfitLossData {
  ledgerPrimaryGroup: string
  ledgerGroup: string
  ledgerName: string
  may24: number
  apr25: number
  may25: number
  total: number
}

export default function ProfitLossPage() {
  const [dashboardData, setDashboardData] = useState<ProfitLossData[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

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
      const response = await dashboardAPI.getProfitLossDashboard(selectedMonth, selectedYear)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching profit loss dashboard:', err)
    } finally {
      setLoading(false)
    }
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

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const formatAmount = (amount: number): string => {
    if (amount === 0) return ""
    return amount.toLocaleString(undefined, { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })
  }

  const processFinancialData = (): LedgerItem[] => {
    if (!dashboardData?.length) return []

    const groupedData: { [key: string]: LedgerItem[] } = {}
    
    // Group data by ledger primary group
    dashboardData.forEach(item => {
      const primaryGroupKey = item.ledgerPrimaryGroup
      if (!groupedData[primaryGroupKey]) {
        groupedData[primaryGroupKey] = []
      }

      // Further group by ledger group if it exists and is different from primary group
      const subGroupKey = item.ledgerGroup !== 'Unknown' && item.ledgerGroup !== primaryGroupKey 
        ? item.ledgerGroup 
        : null
      
      let existingSubGroup = subGroupKey ? groupedData[primaryGroupKey].find(item => 
        item.name === subGroupKey && item.isGroup && item.level === 2
      ) : null

      if (subGroupKey && !existingSubGroup) {
        existingSubGroup = {
          id: `${primaryGroupKey}-${subGroupKey}`,
          name: subGroupKey,
          values: { may24: 0, apr25: 0, may25: 0, total: 0 },
          isGroup: true,
          children: [],
          level: 2,
          isExpanded: expandedGroups.has(`${primaryGroupKey}-${subGroupKey}`)
        }
        groupedData[primaryGroupKey].push(existingSubGroup)
      }

      const ledgerItem: LedgerItem = {
        id: `${primaryGroupKey}-${item.ledgerGroup}-${item.ledgerName}`,
        name: item.ledgerName,
        values: {
          may24: item.may24,
          apr25: item.apr25,
          may25: item.may25,
          total: item.total
        },
        level: existingSubGroup ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(ledgerItem)
        existingSubGroup.values.may24 += item.may24
        existingSubGroup.values.apr25 += item.apr25
        existingSubGroup.values.may25 += item.may25
        existingSubGroup.values.total += item.total
      } else {
        groupedData[primaryGroupKey].push(ledgerItem)
      }
    })

    // Create main groups (ledgerPrimaryGroup level)
    return Object.entries(groupedData).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        may24: acc.may24 + (item.values.may24 || 0),
        apr25: acc.apr25 + (item.values.apr25 || 0),
        may25: acc.may25 + (item.values.may25 || 0),
        total: acc.total + (item.values.total || 0)
      }), { may24: 0, apr25: 0, may25: 0, total: 0 })

      return {
        id: groupName,
        name: groupName,
        values: totalValues,
        isGroup: true,
        isExpanded: expandedGroups.has(groupName),
        children: items,
        level: 1
      }
    })
  }

  const renderFinancialRow = (
    item: LedgerItem,
    onClick?: () => void
  ) => {
    const hasChildren = item.children && item.children.length > 0
    const paddingLeft = (item.level || 0) * 20

    return (
      <div key={item.id}>
        <div
          className={`grid grid-cols-7 border-b border-gray-200 hover:bg-gray-50 cursor-pointer ${
            item.isGroup ? 'bg-gray-50 font-medium' : 'bg-white'
          }`}
          onClick={onClick}
        >
          {/* Ledger Primary Group Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: `${paddingLeft}px` }}>
            <div className="flex items-center">
              {hasChildren && (
                <div className="mr-2">
                  {item.isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                </div>
              )}
              <span title={item.name}>
                {item.level === 1 ? item.name : ''}
              </span>
            </div>
          </div>
          
          {/* Ledger Group Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: item.level === 2 ? '20px' : '0px' }}>
            <span title={item.name}>
              {item.level === 2 ? item.name : ''}
            </span>
          </div>
          
          {/* Ledger Name Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: item.level === 3 ? '20px' : '0px' }}>
            <span title={item.name}>
              {item.level === 3 ? item.name : ''}
            </span>
          </div>
          
          {/* Amount Columns */}
          <div className="p-3 text-sm text-right border-r border-gray-200">
            {formatAmount(item.values.may24)}
          </div>
          <div className="p-3 text-sm text-right border-r border-gray-200">
            {formatAmount(item.values.apr25)}
          </div>
          <div className="p-3 text-sm text-right border-r border-gray-200">
            {formatAmount(item.values.may25)}
          </div>
          <div className="p-3 text-sm text-right">
            {formatAmount(item.values.total)}
          </div>
        </div>

        {/* Render children if expanded */}
        {item.isExpanded && hasChildren && (
          <>
            {item.children!.map(child => 
              renderFinancialRow(child, 
                child.children && child.children.length > 0 ? () => toggleGroup(child.id) : undefined
              )
            )}
          </>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading profit & loss data...</span>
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

  const financialData = processFinancialData()
  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

  // Calculate totals
  const totalValues = financialData.reduce((acc, item) => ({
    may24: acc.may24 + item.values.may24,
    apr25: acc.apr25 + item.values.apr25,
    may25: acc.may25 + item.values.may25,
    total: acc.total + item.values.total
  }), { may24: 0, apr25: 0, may25: 0, total: 0 })

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header with Month/Year Selection */}
        <div className="mb-6 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-blue-600 text-white p-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Profit & Loss Statement</h1>
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <label className="text-xs text-blue-100 mb-1">Month</label>
                  <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                    <SelectTrigger className="w-32 bg-white text-gray-900">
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

                <div className="flex flex-col">
                  <label className="text-xs text-blue-100 mb-1">Year</label>
                  <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                    <SelectTrigger className="w-24 bg-white text-gray-900">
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
              </div>
            </div>
            <p className="text-blue-100 text-sm mt-2">
              Financial data for {selectedMonthName} {selectedYear}
            </p>
          </div>
        </div>

        {/* Financial Statement Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-7 bg-gray-100 border-b-2 border-gray-300 font-semibold">
            <div className="p-4 text-sm border-r border-gray-300">Ledger Primary Group</div>
            <div className="p-4 text-sm border-r border-gray-300">Ledger Group</div>
            <div className="p-4 text-sm border-r border-gray-300">Ledger Name</div>
            <div className="p-4 text-sm text-center border-r border-gray-300">May 2024</div>
            <div className="p-4 text-sm text-center border-r border-gray-300">Apr 2025</div>
            <div className="p-4 text-sm text-center border-r border-gray-300">May 2025</div>
            <div className="p-4 text-sm text-center">Total</div>
          </div>

          {/* Table Body */}
          <div className="max-h-[32rem] overflow-y-auto">
            {financialData.length > 0 ? (
              financialData.map((group) => 
                renderFinancialRow(group, () => toggleGroup(group.id))
              )
            ) : (
              <div className="p-8 text-center text-gray-500">
                No financial data available for {selectedMonthName} {selectedYear}
              </div>
            )}
          </div>

          {/* Grand Total */}
          {financialData.length > 0 && (
            <div className="border-t-2 border-gray-300 bg-blue-50">
              <div className="grid grid-cols-7 font-bold">
                <div className="p-4 text-sm border-r border-gray-300">GRAND TOTAL</div>
                <div className="p-4 text-sm border-r border-gray-300"></div>
                <div className="p-4 text-sm border-r border-gray-300"></div>
                <div className="p-4 text-sm text-right border-r border-gray-300">
                  {formatAmount(totalValues.may24)}
                </div>
                <div className="p-4 text-sm text-right border-r border-gray-300">
                  {formatAmount(totalValues.apr25)}
                </div>
                <div className="p-4 text-sm text-right border-r border-gray-300">
                  {formatAmount(totalValues.may25)}
                </div>
                <div className="p-4 text-sm text-right">
                  {formatAmount(totalValues.total)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Data Summary */}
        <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
          <div className="text-sm text-gray-600">
            Data Summary for {selectedMonthName} {selectedYear}: 
            <span className="ml-2">Groups: {financialData.length}</span>
            <span className="ml-4">Total Records: {dashboardData.length}</span>
            <span className="ml-4">Grand Total: ₹{formatAmount(totalValues.total)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
