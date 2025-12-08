// @ts-nocheck

import { useState, useEffect } from "react"
import { ChevronRight, ChevronDown, Loader2, Calendar, AlertCircle } from "lucide-react"
import { dashboardAPI } from "@/services/dashboard.api"
import DashboardFilters, { type CurrencyFormat } from "../components/DashboardFilters"
import { useLastUpdated } from "@/hooks/useLastUpdated"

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
  periodLabels: string[]
}

export default function BalanceSheetPage() {
  const [dashboardData, setDashboardData] = useState<BalanceSheetData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")
  const { lastUpdatedKey, updateLastUpdated } = useLastUpdated()

  // Date selection state - initialize with current month and year for limitSelection mode
  const currentDate = new Date()
  const [selectedMonths, setSelectedMonths] = useState<number[]>([currentDate.getMonth() + 1]);
  const [selectedYears, setSelectedYears] = useState<number[]>([currentDate.getFullYear()]);

  const [columns, setColumns] = useState<string[]>([]);

  const monthAbbrs = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

  // Generate columns following the rule: show up to 6 entries total.
  // If 1 year selected -> up to 6 months
  // If 2 years selected -> up to 3 months each (months chosen by the user, same months applied per year)
  // If user selects more years/months the UI limits selection via DashboardFilters (limitSelection)
  const generateColumns = (): string[] => {
    const TOTAL = 6
    const years = (selectedYears || []).filter(y => y !== 0)
    const months = (selectedMonths || []).filter(m => m !== 0)

    if (years.length === 0 && months.length === 0) return []

    // If user has not selected years but selected months, assume current year
    const effectiveYears = years.length === 0 ? [currentDate.getFullYear()] : years
    // If user hasn't selected months but selected years, assume last TOTAL months? keep empty
    if (months.length === 0) return []

    const perYear = Math.max(1, Math.floor(TOTAL / effectiveYears.length))

    const cols: string[] = []
    effectiveYears.forEach((y) => {
      const allowedMonths = months.slice(0, perYear)
      allowedMonths.forEach((m) => {
        const abbr = monthAbbrs[m - 1]
        const shortYear = (y % 100).toString().padStart(2, "0")
        cols.push(abbr + shortYear)
      })
    })

    return cols
  }

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonths, selectedYears])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await dashboardAPI.getBalanceSheetDashboard(selectedMonths, selectedYears)
      setDashboardData(response.data)
      setColumns(response.data.periodLabels || [])
      updateLastUpdated()

      // Auto-expand all groups initially
      const allGroups = new Set<string>([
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

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) newExpanded.delete(groupId)
    else newExpanded.add(groupId)
    setExpandedGroups(newExpanded)
  }

  const formatAmount = (amount: number): string => {
    const factors: { [key: string]: number } = {
      thousands: 1000,
      lakhs: 100000,
      crores: 10000000,
      none: 1
    }
    const factor = factors[currencyFormat] || 1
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
    const shortYear = yearStr
    return `${month}-${shortYear}`
  }

  const processAssetsData = (): BalanceSheetItem[] => {
    if (!dashboardData?.assets?.length) return []

    const groupedAssets: { [key: string]: BalanceSheetItem[] } = {}

    dashboardData.assets.forEach(asset => {
      const groupKey = asset.assetLedgerSecondaryGroup || 'Others'
      if (!groupedAssets[groupKey]) groupedAssets[groupKey] = []

      const subGroupKey = asset.ledgerGroup !== null && asset.ledgerGroup !== groupKey ? asset.ledgerGroup : null

      let existingSubGroup = subGroupKey ? groupedAssets[groupKey].find(i => i.name === subGroupKey && i.isGroup) : null

      if (subGroupKey && !existingSubGroup) {
        const values: FinancialData = {}
        columns.forEach(c => (values[c] = 0))
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values,
          isGroup: true,
          children: [],
          level: 2
        }
        groupedAssets[groupKey].push(existingSubGroup)
      }

      const itemValues: FinancialData = {}
      columns.forEach(c => (itemValues[c] = Number(asset.periods?.[c] || 0)))

      const assetItem: BalanceSheetItem = {
        id: `${groupKey}-${asset.ledgerName}`,
        name: asset.ledgerName,
        values: itemValues,
        level: subGroupKey ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(assetItem)
        columns.forEach(c => (existingSubGroup!.values[c] += itemValues[c]))
      } else {
        groupedAssets[groupKey].push(assetItem)
      }
    })

    return Object.entries(groupedAssets).map(([groupName, items]) => {
      const totalValues: FinancialData = {}
      columns.forEach(c => (totalValues[c] = items.reduce((s, it) => s + (it.values[c] || 0), 0)))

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
    if (!dashboardData?.liabilities?.length) return []

    const groupedLiabilities: { [key: string]: BalanceSheetItem[] } = {}

    dashboardData.liabilities.forEach(liability => {
      const groupKey = liability.ledgerSecondaryGroup || 'Others'
      if (!groupedLiabilities[groupKey]) groupedLiabilities[groupKey] = []

      const subGroupKey = liability.ledgerGroup !== groupKey ? liability.ledgerGroup : null

      let existingSubGroup = subGroupKey ? groupedLiabilities[groupKey].find(i => i.name === subGroupKey && i.isGroup) : null

      if (subGroupKey && !existingSubGroup) {
        const values: FinancialData = {}
        columns.forEach(c => (values[c] = 0))
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values,
          isGroup: true,
          children: [],
          level: 2
        }
        groupedLiabilities[groupKey].push(existingSubGroup)
      }

      const itemValues: FinancialData = {}
      columns.forEach(c => (itemValues[c] = Number(liability.periods?.[c] || 0)))

      const liabilityItem: BalanceSheetItem = {
        id: `${groupKey}-${liability.ledgerName}`,
        name: liability.ledgerName,
        values: itemValues,
        level: subGroupKey ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(liabilityItem)
        columns.forEach(c => (existingSubGroup!.values[c] += itemValues[c]))
      } else {
        groupedLiabilities[groupKey].push(liabilityItem)
      }
    })

    return Object.entries(groupedLiabilities).map(([groupName, items]) => {
      const totalValues: FinancialData = {}
      columns.forEach(c => (totalValues[c] = items.reduce((s, it) => s + (it.values[c] || 0), 0)))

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

  const assetsData = processAssetsData()
  const liabilitiesData = processLiabilitiesData()

  const renderBalanceSheetRow = (item: BalanceSheetItem, onClick?: () => void) => {
    const hasChildren = item.children && item.children.length > 0
    const paddingLeft = (item.level || 0) * 20

    return (
      <div key={item.id}>
        <div
          onClick={onClick}
          style={{
            display: 'grid',
            gridTemplateColumns: `minmax(220px, 1fr) repeat(${columns.length}, minmax(120px, 1fr))`
          }}
          className={`border-b border-gray-200 hover:bg-gray-50 cursor-pointer ${item.isGroup ? 'bg-gray-50 font-medium' : 'bg-white'}`}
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
            <div key={key} className={`p-3 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-200' : ''}`}>
              {formatAmount(item.values[key] || 0)}
            </div>
          ))}
        </div>

        {item.isExpanded && hasChildren && (
          <div>
            {item.children!.map(child => renderBalanceSheetRow(child, child.children && child.children.length > 0 ? () => toggleGroup(child.id) : undefined))}
          </div>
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
          <button onClick={fetchDashboardData} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Retry</button>
        </div>
      </div>
    )
  }

  if (!dashboardData) return null

  // Totals per column
  const assetsTotals: FinancialData = {}
  const liabilitiesTotals: FinancialData = {}
  columns.forEach(c => {
    assetsTotals[c] = assetsData.reduce((s, it) => s + (it.values[c] || 0), 0)
    liabilitiesTotals[c] = liabilitiesData.reduce((s, it) => s + (it.values[c] || 0), 0)
  })

  // Compute valid selection for display
  const hasValidSelection = (selectedMonths || []).filter(m => m !== 0).length > 0 &&
                            (selectedYears || []).filter(y => y !== 0).length > 0

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Balance Sheet</h1>
          <DashboardFilters
            selectedYears={selectedYears}
            selectedMonths={selectedMonths}
            currencyFormat={currencyFormat}
            onYearsChange={setSelectedYears}
            onMonthsChange={setSelectedMonths}
            onCurrencyFormatChange={setCurrencyFormat}
            onRefresh={fetchDashboardData}
            loading={loading}
            dashboardType="balance-sheet"
            lastUpdatedKey={lastUpdatedKey}
            limitSelection={true}
          />
        </div>

        {!hasValidSelection ? (
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Calendar className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Period Selected
              </h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                Please select at least one month and one year from the filters above to view the Balance Sheet.
              </p>
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>You can select up to 6 month-year combinations</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {/* Assets Table */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
              <div className="bg-gradient-to-br from-green-300 to-sky-500 text-white p-4 text-center">
                <h2 className="text-xl font-bold">Asset</h2>
              </div>

              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: `minmax(220px, 1fr) repeat(${columns.length}, minmax(120px, 1fr))` }} className="bg-gray-100 border-b-2 border-gray-300 font-semibold">
                <div className="p-4 text-sm border-r border-gray-300">Ledger Secondary Group</div>
                {columns.map((key, index) => (
                  <div key={key} className={`p-4 text-sm text-center ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}>
                    {formatColumnLabel(key)}
                  </div>
                ))}
              </div>

              {/* Body */}
              <div className="max-h-[600px] overflow-y-auto">
                {assetsData.length > 0 ? (
                  assetsData.map(item => renderBalanceSheetRow(item, item.children ? () => toggleGroup(item.id) : undefined))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <AlertCircle className="h-8 w-8 mb-3 text-gray-400" />
                    <p>No assets data available for the selected period</p>
                  </div>
                )}
              </div>

              {/* Totals */}
              {assetsData.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: `minmax(220px, 1fr) repeat(${columns.length}, minmax(120px, 1fr))` }} className="bg-gray-50 border-t-2 border-gray-300 font-bold">
                  <div className="p-4 text-sm border-r border-gray-300">Total</div>
                  {columns.map((key, index) => (
                    <div key={key} className={`p-4 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}>
                      {formatAmount(assetsTotals[key] || 0)}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Liabilities Table */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="bg-gradient-to-br from-blue-300 to-blue-500 text-white p-4 text-center">
                <h2 className="text-xl font-bold">Liability</h2>
              </div>

              {/* Header */}
              <div style={{ display: 'grid', gridTemplateColumns: `minmax(220px, 1fr) repeat(${columns.length}, minmax(120px, 1fr))` }} className="bg-gray-100 border-b-2 border-gray-300 font-semibold">
                <div className="p-4 text-sm border-r border-gray-300">Ledger Secondary Group</div>
                {columns.map((key, index) => (
                  <div key={key} className={`p-4 text-sm text-center ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}>
                    {formatColumnLabel(key)}
                  </div>
                ))}
              </div>

              {/* Body */}
              <div className="max-h-[600px] overflow-y-auto">
                {liabilitiesData.length > 0 ? (
                  liabilitiesData.map(item => renderBalanceSheetRow(item, item.children ? () => toggleGroup(item.id) : undefined))
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <AlertCircle className="h-8 w-8 mb-3 text-gray-400" />
                    <p>No liabilities data available for the selected period</p>
                  </div>
                )}
              </div>

              {/* Totals */}
              {liabilitiesData.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: `minmax(220px, 1fr) repeat(${columns.length}, minmax(120px, 1fr))` }} className="bg-gray-50 border-t-2 border-gray-300 font-bold">
                  <div className="p-4 text-sm border-r border-gray-300">Total</div>
                  {columns.map((key, index) => (
                    <div key={key} className={`p-4 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}>
                      {formatAmount(liabilitiesTotals[key] || 0)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
