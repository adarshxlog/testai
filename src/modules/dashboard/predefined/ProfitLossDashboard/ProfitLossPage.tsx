// @ts-nocheck


import { useState, useEffect } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, ChevronRight, ChevronDown } from "lucide-react"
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
  total: number
  [key: string]: number | string
}

export default function ProfitLossPage() {
  const [dashboardData, setDashboardData] = useState<ProfitLossData[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [selectedFormat, setSelectedFormat] = useState<string>("Lakhs")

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

  const columns = [prevYearKey, prevMonthKey, currentKey, "total"];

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
    if (key === "total") return "Total"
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
          values: { [prevYearKey]: 0, [prevMonthKey]: 0, [currentKey]: 0, total: 0 },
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
          [prevYearKey]: item[prevYearKey] || 0,
          [prevMonthKey]: item[prevMonthKey] || 0,
          [currentKey]: item[currentKey] || 0,
          total: item.total || 0
        },
        level: existingSubGroup ? 3 : 2
      }

      if (existingSubGroup) {
        existingSubGroup.children!.push(ledgerItem)
        existingSubGroup.values[prevYearKey] += item[prevYearKey] || 0
        existingSubGroup.values[prevMonthKey] += item[prevMonthKey] || 0
        existingSubGroup.values[currentKey] += item[currentKey] || 0
        existingSubGroup.values.total += item.total || 0
      } else {
        groupedData[primaryGroupKey].push(ledgerItem)
      }
    })

    // Create main groups (ledgerPrimaryGroup level)
    return Object.entries(groupedData).map(([groupName, items]) => {
      const totalValues = items.reduce((acc, item) => ({
        [prevYearKey]: acc[prevYearKey] + (item.values[prevYearKey] || 0),
        [prevMonthKey]: acc[prevMonthKey] + (item.values[prevMonthKey] || 0),
        [currentKey]: acc[currentKey] + (item.values[currentKey] || 0),
        total: acc.total + (item.values.total || 0)
      }), { [prevYearKey]: 0, [prevMonthKey]: 0, [currentKey]: 0, total: 0 })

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
    const isGroup = !!item.isGroup
    const level = item.level || 1

    // Determine content and padding for each name column
    let col1Content = ""
    let col2Content = ""
    let col3Content = ""
    let col1Padding = 0
    let col2Padding = 0
    let col3Padding = 0
    let chevronColumn = 0 // 1,2,3 indicating which column has the chevron

    if (level === 1) {
      col1Content = item.name
      col2Content = ""
      col3Content = ""
      col1Padding = 0
      col2Padding = 0
      col3Padding = 0
      chevronColumn = 1
    } else if (level === 2) {
      col1Content = ""
      col2Content = item.name
      col3Content = ""
      col1Padding = 0
      col2Padding = 20
      col3Padding = 0
      chevronColumn = 2
    } else if (level === 3) {
      col1Content = ""
      col2Content = ""
      col3Content = item.name
      col1Padding = 0
      col2Padding = 0
      col3Padding = 20
      chevronColumn = 0 // No chevron
    }

    return (
      <div key={item.id}>
        <div
          className={`grid grid-cols-7 border-b border-gray-200 hover:bg-gray-50 cursor-pointer ${
            isGroup ? 'bg-gray-50 font-medium' : 'bg-white'
          }`}
          onClick={onClick}
        >
          {/* Ledger Primary Group Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: `${col1Padding}px` }}>
            <div className="flex items-center">
              {chevronColumn === 1 && hasChildren && (
                <div className="mr-2">
                  {item.isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                </div>
              )}
              <span title={col1Content}>{col1Content}</span>
            </div>
          </div>
          
          {/* Ledger Group Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: `${col2Padding}px` }}>
            <div className="flex items-center">
              {chevronColumn === 2 && hasChildren && (
                <div className="mr-2">
                  {item.isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                </div>
              )}
              <span title={col2Content}>{col2Content}</span>
            </div>
          </div>
          
          {/* Ledger Name Column */}
          <div className="p-3 text-sm border-r border-gray-200" style={{ paddingLeft: `${col3Padding}px` }}>
            <div className="flex items-center">
              {chevronColumn === 3 && hasChildren && (
                <div className="mr-2">
                  {item.isExpanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                </div>
              )}
              <span title={col3Content}>{col3Content}</span>
            </div>
          </div>
          
          {/* Amount Columns */}
          {columns.map((key, index) => {
            const amount = item.values[key] || 0
            return (
              <div
                key={key}
                className={`p-3 text-sm text-right ${index < columns.length - 1 ? 'border-r border-gray-200' : ''}`}
              >
                <div className="flex justify-end items-center gap-1">
                  {formatAmount(amount)}
                  {amount > 0 && <span className="inline-block h-2 w-2 rounded-full bg-green-500" />}
                  {amount < 0 && <span className="inline-block h-2 w-2 rounded-full bg-red-500" />}
                </div>
              </div>
            )
          })}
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

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header with Month/Year Selection */}
        <div className="mb-6 bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="bg-purple-600 text-white p-4">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold">Profit & Loss Statement</h1>
              <div className="flex items-center gap-4">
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
              </div>
            </div>
          </div>
        </div>

        {/* Financial Statement Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-7 bg-gray-100 border-b-2 border-gray-300 font-semibold">
            <div className="p-4 text-sm border-r border-gray-300">Ledger Primary Group</div>
            <div className="p-4 text-sm border-r border-gray-300">Ledger Group</div>
            <div className="p-4 text-sm border-r border-gray-300">Ledger Name</div>
            {columns.map((key, index) => (
              <div
                key={key}
                className={`p-4 text-sm text-center ${index < columns.length - 1 ? 'border-r border-gray-300' : ''}`}
              >
                {formatColumnLabel(key)}
              </div>
            ))}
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
        </div>
      </div>
    </div>
  )
}