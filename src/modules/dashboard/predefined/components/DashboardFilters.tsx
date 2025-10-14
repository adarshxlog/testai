import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Calendar, RefreshCw, Clock } from "lucide-react"
import { useState, useEffect } from "react"
import { dashboardAPI } from "@/services/dashboard.api"


type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

// Currency formatting functions
export const formatCurrency = (value: number, format: CurrencyFormat): string => {
  switch (format) {
    case "thousands":
      return (value / 1000).toFixed(2) + "K"
    case "lakhs":
      return (value / 100000).toFixed(2) + "L"
    case "crores":
      return (value / 10000000).toFixed(2) + "Cr"
    default:
      if (value >= 1_000_000_000) {
        return (value / 1_000_000_000).toFixed(2) + "B";
      } else if (value >= 1_000_000) {
        return (value / 1_000_000).toFixed(2) + "M";
      } else if (value >= 1_000) {
        return (value / 1_000).toFixed(1) + "K";
      } else {
        return value.toString();
      }
  }
}

export const formatDisplayValue = (value: number): string => {
  if (value >= 10000000) {
    return (value / 1000000).toFixed(2) + "M"
  } else if (value >= 100000) {
    return (value / 100000).toFixed(2) + "L"
  } else if (value >= 1000) {
    return (value / 1000).toFixed(2) + "K"
  }
  return value.toString()
}

export const formatLargeNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num)
}

// LastUpdatedDisplay component
const LastUpdatedDisplay = ({ dashboardType, className }: { dashboardType: string, className?: string }) => {
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  useEffect(() => {
    const fetchLastUpdated = async () => {
      try {
        const response = await dashboardAPI.getDashboardLastUpdated(dashboardType)
        setLastUpdated(response.data.lastUpdatedTime)
      } catch (error) {
        console.error('Error fetching last updated time:', error)
      }
    }

    if (dashboardType) {
      fetchLastUpdated()
    }
  }, [dashboardType])

  if (!lastUpdated) return null

  return (
    <div className={`flex items-center gap-1 text-xs ${className}`}>
      <Clock className="w-3 h-3" />
      <span>Last updated: {new Date(lastUpdated).toLocaleString()}</span>
    </div>
  )
}

interface DashboardFiltersProps {
  selectedYear: number
  selectedMonth: number
  currencyFormat: CurrencyFormat
  onYearChange: (year: number) => void
  onMonthChange: (month: number) => void
  onCurrencyFormatChange: (format: CurrencyFormat) => void
  onRefresh: () => void
  loading?: boolean
  dashboardType?: string
}

export default function DashboardFilters({
  selectedYear,
  selectedMonth,
  currencyFormat,
  onYearChange,
  onMonthChange,
  onCurrencyFormatChange,
  onRefresh,
  loading = false,
  dashboardType
}: DashboardFiltersProps) {
  const yearOptions = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)
  
  const monthOptions = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ]

  return (
    <div className="space-y-4">
      {dashboardType && (
        <div className="flex justify-end">
          <LastUpdatedDisplay 
            dashboardType={dashboardType}
            className="text-gray-600"
          />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Currency Format */}
      <Card className="bg-white border-2 border-purple-300 max-h-22">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-700">Currency Format</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={currencyFormat} onValueChange={onCurrencyFormatChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="None" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">None</SelectItem>
              <SelectItem value="thousands">Thousands</SelectItem>
              <SelectItem value="lakhs">Lakhs</SelectItem>
              <SelectItem value="crores">Crores</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Year Selector */}
      <Card className="bg-white border-2 border-purple-300 max-h-22">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-700">Year</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-slate-600" />
            <Select value={selectedYear.toString()} onValueChange={(value) => onYearChange(Number(value))}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Month Selector */}
      <Card className="bg-white border-2 border-purple-300 max-h-22">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-700">Month</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedMonth.toString()} onValueChange={(value) => onMonthChange(Number(value))}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map(month => (
                <SelectItem key={month.value} value={month.value.toString()}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Refresh Button */}
      <Card className="bg-white border-2 border-purple-300 max-h-22">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-700">Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={onRefresh} 
            disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </CardContent>
      </Card>
      </div>
    </div>
  )
}

export type { CurrencyFormat }