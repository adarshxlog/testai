"use client"

import { useState, useEffect } from "react"
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react"
import { dashboardAPI, BalanceSheetData } from "@/services/dashboard.api"

interface BalanceSheetItem {
  id: string
  name: string
  values: { 
    current: number
    previous: number
    yearAgo: number
    apr24?: number
  }
  isGroup?: boolean
  isExpanded?: boolean
  children?: BalanceSheetItem[]
  level?: number
}

export default function BalanceSheetPage1() {
  const [dashboardData, setDashboardData] = useState<BalanceSheetData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [selectedColumns, setSelectedColumns] = useState({
    current: true,
    previous: true,
    yearAgo: true,
    apr24: false
  })

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getBalanceSheetDashboard()
      setDashboardData(response.data)
      
      // Auto-expand all groups initially
      if (response.data.assets.length > 0) {
        const assetGroups = new Set(response.data.assets.map(item => item.assetLedgerSecondaryGroup))
        setExpandedGroups(assetGroups)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching balance sheet dashboard:', err)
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

  const formatAmount = (amount: number): string => {
    if (amount === 0) return "-"
    return amount.toLocaleString(undefined, { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })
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
      const subGroupKey = asset.ledgerGroup || 'Other'
      let existingSubGroup = groupedAssets[groupKey].find(item => 
        item.name === subGroupKey && item.isGroup
      )

      if (!existingSubGroup && asset.ledgerGroup) {
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values: { current: 0, previous: 0, yearAgo: 0, apr24: 0 },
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
          current: asset.may25,
          previous: asset.apr25,
          yearAgo: asset.may24,
          apr24: asset.apr24
        },
        level: asset.ledgerGroup ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(assetItem)
        existingSubGroup.values.current += asset.may25
        existingSubGroup.values.previous += asset.apr25
        existingSubGroup.values.yearAgo += asset.may24
        existingSubGroup.values.apr24! += asset.apr24
      } else {
        groupedAssets[groupKey].push(assetItem)
      }
    })

    // Create main groups
    return Object.entries(groupedAssets).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        current: acc.current + (item.values.current || 0),
        previous: acc.previous + (item.values.previous || 0),
        yearAgo: acc.yearAgo + (item.values.yearAgo || 0),
        apr24: acc.apr24! + (item.values.apr24 || 0)
      }), { current: 0, previous: 0, yearAgo: 0, apr24: 0 })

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
      const subGroupKey = liability.ledgerGroup
      let existingSubGroup = groupedLiabilities[groupKey].find(item => 
        item.name === subGroupKey && item.isGroup
      )

      if (!existingSubGroup && liability.ledgerGroup !== liability.ledgerSecondaryGroup) {
        existingSubGroup = {
          id: `${groupKey}-${subGroupKey}`,
          name: subGroupKey,
          values: { current: 0, previous: 0, yearAgo: 0 },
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
          current: liability.may25,
          previous: liability.apr25,
          yearAgo: liability.may24
        },
        level: existingSubGroup ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(liabilityItem)
        existingSubGroup.values.current += liability.may25
        existingSubGroup.values.previous += liability.apr25
        existingSubGroup.values.yearAgo += liability.may24
      } else {
        groupedLiabilities[groupKey].push(liabilityItem)
      }
    })

    // Create main groups
    return Object.entries(groupedLiabilities).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        current: acc.current + (item.values.current || 0),
        previous: acc.previous + (item.values.previous || 0),
        yearAgo: acc.yearAgo + (item.values.yearAgo || 0)
      }), { current: 0, previous: 0, yearAgo: 0 })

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
          className={`grid ${selectedColumns.apr24 ? 'grid-cols-6' : 'grid-cols-5'} border-b border-gray-200 hover:bg-gray-50 cursor-pointer ${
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
          
          {selectedColumns.current && (
            <div className="p-3 text-sm text-right border-r border-gray-200">
              {formatAmount(item.values.current)}
            </div>
          )}
          
          {selectedColumns.previous && (
            <div className="p-3 text-sm text-right border-r border-gray-200">
              {formatAmount(item.values.previous)}
            </div>
          )}
          
          {selectedColumns.yearAgo && (
            <div className="p-3 text-sm text-right border-r border-gray-200">
              {formatAmount(item.values.yearAgo)}
            </div>
          )}
          
          {selectedColumns.apr24 && (
            <div className="p-3 text-sm text-right border-r border-gray-200">
              {formatAmount(item.values.apr24 || 0)}
            </div>
          )}
          
          <div className="p-3 text-sm text-center">
            {/* Actions column */}
          </div>
        </div>

        {/* Render children if expanded */}
        {item.isExpanded && hasChildren && (
          <>
            {item.children!.map(child => 
              renderBalanceSheetRow(child, 
                child.children ? () => toggleGroup(child.id) : undefined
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

  // Calculate totals
  const totalAssets = assetsData.reduce((sum, item) => sum + item.values.current, 0)
  const totalLiabilities = liabilitiesData.reduce((sum, item) => sum + item.values.current, 0)

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          {/* <h1 className="text-2xl font-bold text-gray-800 mb-4">Balance Sheet</h1> */}
          
          {/* Column Selection */}
          <div className="bg-white p-4 rounded-lg border mb-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">Select Columns to Display:</h3>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedColumns.current}
                  onChange={(e) => setSelectedColumns(prev => ({ ...prev, current: e.target.checked }))}
                  className="mr-2"
                />
                May-25 (Current)
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedColumns.previous}
                  onChange={(e) => setSelectedColumns(prev => ({ ...prev, previous: e.target.checked }))}
                  className="mr-2"
                />
                Apr-25 (Previous)
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedColumns.yearAgo}
                  onChange={(e) => setSelectedColumns(prev => ({ ...prev, yearAgo: e.target.checked }))}
                  className="mr-2"
                />
                May-24 (Year Ago)
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedColumns.apr24}
                  onChange={(e) => setSelectedColumns(prev => ({ ...prev, apr24: e.target.checked }))}
                  className="mr-2"
                />
                Apr-24
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assets Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-blue-600 text-white p-4">
              <h2 className="text-xl font-bold text-center">ASSETS</h2>
              <p className="text-center text-blue-100 text-sm">Total: {formatAmount(totalAssets)}</p>
            </div>

            {/* Assets Table Header */}
            <div className={`grid ${selectedColumns.apr24 ? 'grid-cols-6' : 'grid-cols-5'} bg-gray-100 border-b-2 border-gray-300 font-semibold`}>
              <div className="p-4 text-sm border-r border-gray-300">Asset Name</div>
              {selectedColumns.current && <div className="p-4 text-sm text-center border-r border-gray-300">May-25</div>}
              {selectedColumns.previous && <div className="p-4 text-sm text-center border-r border-gray-300">Apr-25</div>}
              {selectedColumns.yearAgo && <div className="p-4 text-sm text-center border-r border-gray-300">May-24</div>}
              {selectedColumns.apr24 && <div className="p-4 text-sm text-center border-r border-gray-300">Apr-24</div>}
              <div className="p-4 text-sm text-center">Actions</div>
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
          </div>

          {/* Liabilities Table */}
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-red-600 text-white p-4">
              <h2 className="text-xl font-bold text-center">LIABILITIES</h2>
              <p className="text-center text-red-100 text-sm">Total: {formatAmount(totalLiabilities)}</p>
            </div>

            {/* Liabilities Table Header */}
            <div className={`grid ${selectedColumns.apr24 ? 'grid-cols-6' : 'grid-cols-5'} bg-gray-100 border-b-2 border-gray-300 font-semibold`}>
              <div className="p-4 text-sm border-r border-gray-300">Liability Name</div>
              {selectedColumns.current && <div className="p-4 text-sm text-center border-r border-gray-300">May-25</div>}
              {selectedColumns.previous && <div className="p-4 text-sm text-center border-r border-gray-300">Apr-25</div>}
              {selectedColumns.yearAgo && <div className="p-4 text-sm text-center border-r border-gray-300">May-24</div>}
              {selectedColumns.apr24 && <div className="p-4 text-sm text-center border-r border-gray-300">Apr-24</div>}
              <div className="p-4 text-sm text-center">Actions</div>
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
          </div>
        </div>

        {/* Summary */}
        <div className="mt-6 bg-white border border-gray-300 p-4 rounded">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-sm text-gray-600">Total Assets</div>
              <div className="text-xl font-bold text-blue-600">{formatAmount(totalAssets)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Total Liabilities</div>
              <div className="text-xl font-bold text-red-600">{formatAmount(totalLiabilities)}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Net Worth (Assets - Liabilities)</div>
              <div className={`text-xl font-bold ${totalAssets - totalLiabilities >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatAmount(totalAssets - totalLiabilities)}
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-sm text-gray-600 text-center">
            Data Summary: Assets: {dashboardData.assets.length} records | Liabilities: {dashboardData.liabilities.length} records
          </div>
        </div>
      </div>
    </div>
  )
}
