// @ts-nocheck

import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronRight, ChevronDown, Loader2 } from "lucide-react"
import { dashboardAPI } from "@/services/dashboard.api"

// Types
interface FinancialData {
  [key: string]: number
}

interface BalanceSheetItem {
  id: string
  name: string
  values: FinancialData
  isGroup?: boolean
  isExpanded?: boolean
  children?: BalanceSheetItem[]
  level?: number
}

interface BalanceSheetData {
  assets: {
    assetLedgerSecondaryGroup: string
    ledgerGroup: string | null
    ledgerName: string
    [key: string]: number | string | null
  }[]
  liabilities: {
    ledgerSecondaryGroup: string
    ledgerGroup: string
    ledgerName: string
    [key: string]: number | string
  }[]
}

export default function BalanceSheetPage() {
  const [dashboardData, setDashboardData] = useState<BalanceSheetData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [selectedFormat, setSelectedFormat] = useState<string>("Thousands")

  // Date selection state
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear())

  const monthAbbrs = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

  const currentMonthAbbr = monthAbbrs[selectedMonth - 1];
  const currentShortYear = (selectedYear % 100).toString().padStart(2, "0");
  const currentKey = currentMonthAbbr + currentShortYear;

  const prevMonthNum = selectedMonth - 1 || 12;
  const prevMonthYear = selectedMonth === 1 ? selectedYear - 1 : selectedYear;
  const prevMonthAbbr = monthAbbrs[prevMonthNum - 1];
  const prevMonthShortYear = (prevMonthYear % 100).toString().padStart(2, "0");
  const prevMonthKey = prevMonthAbbr + prevMonthShortYear;

  const prevYearYear = selectedYear - 1;
  const prevYearShortYear = (prevYearYear % 100).toString().padStart(2, "0");
  const prevYearKey = currentMonthAbbr + prevYearShortYear;

  const columns = [currentKey, prevMonthKey, prevYearKey];

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getBalanceSheetDashboard(selectedMonth, selectedYear)
      setDashboardData(response.data)
      
      // Auto-expand all groups initially
      const allGroups = new Set([
        ...response.data.assets.map(item => item.assetLedgerSecondaryGroup),
        ...response.data.liabilities.map(item => item.ledgerSecondaryGroup)
      ])
      setExpandedGroups(allGroups)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching balance sheet dashboard:', err)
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
    const factors: { [key: string]: number } = {
      Thousands: 1000,
      Lakhs: 100000,
      Crore: 10000000,
    }
    const factor = factors[selectedFormat] || 1
    const adjusted = amount / factor
    return adjusted.toLocaleString("en-IN", { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })
  }

  const formatColumnLabel = (key: string): string => {
    const monthStr = key.slice(0, 3)
    const yearStr = key.slice(3)
    const monthMap: { [key: string]: string } = {
      jan: "Jan",
      feb: "Feb",
      mar: "Mar",
      apr: "Apr",
      may: "May",
      jun: "Jun",
      jul: "Jul",
      aug: "Aug",
      sep: "Sep",
      oct: "Oct",
      nov: "Nov",
      dec: "Dec",
    }
    const month = monthMap[monthStr.toLowerCase()] || monthStr.charAt(0).toUpperCase() + monthStr.slice(1)
    const year = parseInt(yearStr)
    const shortYear = year.toString().padStart(2, "0")
    return `${month}-${shortYear}`
  }

  const processAssetsData = (): BalanceSheetItem[] => {
    if (!dashboardData?.assets.length) return []

    const groupedAssets: { [key: string]: BalanceSheetItem[] } = {}
    
    // Group assets by secondary group
    dashboardData.assets.forEach(asset => {
      const groupKey = asset.assetLedgerSecondaryGroup
      if (!groupedAssets[groupKey]) {
        groupedAssets[groupKey] = []
      }

      // Further group by ledger group if it exists
      const subGroupKey = asset.ledgerGroup !== null && asset.ledgerGroup !== groupKey 
        ? asset.ledgerGroup 
        : null

      let existingSubGroup = subGroupKey ? groupedAssets[groupKey].find(item => 
        item.name === subGroupKey && item.isGroup
      ) : null

      if (subGroupKey && !existingSubGroup) {
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values: { [currentKey]: 0, [prevMonthKey]: 0, [prevYearKey]: 0 },
          isGroup: true,
          children: [],
          level: 2
        }
        groupedAssets[groupKey].push(existingSubGroup)
      }

      const assetItem: BalanceSheetItem = {
        id: `${groupKey}-${asset.ledgerName}`,
        name: asset.ledgerName,
        values: {
          [currentKey]: asset[currentKey] || 0,
          [prevMonthKey]: asset[prevMonthKey] || 0,
          [prevYearKey]: asset[prevYearKey] || 0
        },
        level: subGroupKey ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(assetItem)
        existingSubGroup.values[currentKey] += asset[currentKey] || 0
        existingSubGroup.values[prevMonthKey] += asset[prevMonthKey] || 0
        existingSubGroup.values[prevYearKey] += asset[prevYearKey] || 0
      } else {
        groupedAssets[groupKey].push(assetItem)
      }
    })

    // Create main groups
    return Object.entries(groupedAssets).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        [currentKey]: acc[currentKey] + (item.values[currentKey] || 0),
        [prevMonthKey]: acc[prevMonthKey] + (item.values[prevMonthKey] || 0),
        [prevYearKey]: acc[prevYearKey] + (item.values[prevYearKey] || 0)
      }), { [currentKey]: 0, [prevMonthKey]: 0, [prevYearKey]: 0 })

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

  const processLiabilitiesData = (): BalanceSheetItem[] => {
    if (!dashboardData?.liabilities.length) return []

    const groupedLiabilities: { [key: string]: BalanceSheetItem[] } = {}
    
    // Group liabilities by secondary group
    dashboardData.liabilities.forEach(liability => {
      const groupKey = liability.ledgerSecondaryGroup
      if (!groupedLiabilities[groupKey]) {
        groupedLiabilities[groupKey] = []
      }

      // Further group by ledger group
      const subGroupKey = liability.ledgerGroup !== groupKey 
        ? liability.ledgerGroup 
        : null

      let existingSubGroup = subGroupKey ? groupedLiabilities[groupKey].find(item => 
        item.name === subGroupKey && item.isGroup
      ) : null

      if (subGroupKey && !existingSubGroup) {
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values: { [currentKey]: 0, [prevMonthKey]: 0, [prevYearKey]: 0 },
          isGroup: true,
          children: [],
          level: 2
        }
        groupedLiabilities[groupKey].push(existingSubGroup)
      }

      const liabilityItem: BalanceSheetItem = {
        id: `${groupKey}-${liability.ledgerName}`,
        name: liability.ledgerName,
        values: {
          [currentKey]: liability[currentKey] || 0,
          [prevMonthKey]: liability[prevMonthKey] || 0,
          [prevYearKey]: liability[prevYearKey] || 0
        },
        level: subGroupKey ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(liabilityItem)
        existingSubGroup.values[currentKey] += liability[currentKey] || 0
        existingSubGroup.values[prevMonthKey] += liability[prevMonthKey] || 0
        existingSubGroup.values[prevYearKey] += liability[prevYearKey] || 0
      } else {
        groupedLiabilities[groupKey].push(liabilityItem)
      }
    })

    // Create main groups
    return Object.entries(groupedLiabilities).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        [currentKey]: acc[currentKey] + (item.values[currentKey] || 0),
        [prevMonthKey]: acc[prevMonthKey] + (item.values[prevMonthKey] || 0),
        [prevYearKey]: acc[prevYearKey] + (item.values[prevYearKey] || 0)
      }), { [currentKey]: 0, [prevMonthKey]: 0, [prevYearKey]: 0 })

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

  const renderBalanceSheetRow = (
    item: BalanceSheetItem,
    onClick?: () => void
  ) => {
    const hasChildren = item.children && item.children.length > 0
    const paddingLeft = (item.level || 0) * 20

    return (
      <div key={item.id}>
        <div
          className={`grid grid-cols-4 border-b border-gray-200 hover:bg-gray-50 cursor-pointer ${
            item.isGroup ? 'bg-gray-50 font-medium' : 'bg-white'
          }`}
          onClick={onClick}
        >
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
              <span>{item.name}</span>
            </div>
          </div>
          
          {columns.map((key, index) => (
            <div
              key={key}
              className={`p-3 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-200' : ''}`}
            >
              {formatAmount(item.values[key] || 0)}
            </div>
          ))}
        </div>

        {/* Render children if expanded */}
        {item.isExpanded && hasChildren && (
          <>
            {item.children!.map(child => 
              renderBalanceSheetRow(child, 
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
          <span>Loading balance sheet data...</span>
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

  const assetsData = processAssetsData()
  const liabilitiesData = processLiabilitiesData()
  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

  // Calculate totals
  const totalAssets = assetsData.reduce((sum, item) => sum + item.values[currentKey], 0)
  const totalLiabilities = liabilitiesData.reduce((sum, item) => sum + item.values[currentKey], 0)

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header with Month/Year Selection */}
        <div className="mb-6 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-purple-600 text-white p-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Balance Sheet</h1>
              <div className="flex items-center gap-4">
                <div className="flex flex-col">
                  <label className="text-xs text-purple-100 mb-1">Currency Format</label>
                  <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                    <SelectTrigger className="w-32 bg-white text-gray-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Thousands">Thousands</SelectItem>
                      <SelectItem value="Lakhs">Lakhs</SelectItem>
                      <SelectItem value="Crore">Crore</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col">
                  <label className="text-xs text-purple-100 mb-1">Month</label>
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
                  <label className="text-xs text-purple-100 mb-1">Year</label>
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
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assets Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-4 text-center">
              <h2 className="text-xl font-bold">Asset</h2>
            </div>
            {/* Assets Table Header */}
            <div className="grid grid-cols-4 bg-gray-100 border-b-2 border-gray-300 font-semibold">
              <div className="p-4 text-sm border-r border-gray-300">Ledger Secondary Group</div>
              {columns.map((key, index) => (
                <div
                  key={key}
                  className={`p-4 text-sm text-center ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}
                >
                  {formatColumnLabel(key)}
                </div>
              ))}
            </div>

            {/* Assets Table Body */}
            <div className="max-h-[600px] overflow-y-auto">
              {assetsData.length > 0 ? (
                assetsData.map(item => 
                  renderBalanceSheetRow(item, 
                    item.children ? () => toggleGroup(item.id) : undefined
                  )
                )
              ) : (
                <div className="p-8 text-center text-gray-500">
                  No assets data available
                </div>
              )}
            </div>

            {/* Assets Total */}
            <div className="grid grid-cols-4 bg-gray-50 border-t-2 border-gray-300 font-bold">
              <div className="p-4 text-sm border-r border-gray-300">Total</div>
              {columns.map((key, index) => (
                <div
                  key={key}
                  className={`p-4 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}
                >
                  {formatAmount(assetsData.reduce((sum, item) => sum + item.values[key], 0))}
                </div>
              ))}
            </div>
          </div>

          {/* Liabilities Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-red-600 text-white p-4 text-center">
              <h2 className="text-xl font-bold">Liability</h2>
            </div>
            {/* Liabilities Table Header */}
            <div className="grid grid-cols-4 bg-gray-100 border-b-2 border-gray-300 font-semibold">
              <div className="p-4 text-sm border-r border-gray-300">Ledger Secondary Group</div>
              {columns.map((key, index) => (
                <div
                  key={key}
                  className={`p-4 text-sm text-center ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}
                >
                  {formatColumnLabel(key)}
                </div>
              ))}
            </div>

            {/* Liabilities Table Body */}
            <div className="max-h-[600px] overflow-y-auto">
              {liabilitiesData.length > 0 ? (
                liabilitiesData.map(item => 
                  renderBalanceSheetRow(item, 
                    item.children ? () => toggleGroup(item.id) : undefined
                  )
                )
              ) : (
                <div className="p-8 text-center text-gray-500">
                  No liabilities data available
                </div>
              )}
            </div>

            {/* Liabilities Total */}
            <div className="grid grid-cols-4 bg-gray-50 border-t-2 border-gray-300 font-bold">
              <div className="p-4 text-sm border-r border-gray-300">Total</div>
              {columns.map((key, index) => (
                <div
                  key={key}
                  className={`p-4 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}
                >
                  {formatAmount(liabilitiesData.reduce((sum, item) => sum + item.values[key], 0))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}