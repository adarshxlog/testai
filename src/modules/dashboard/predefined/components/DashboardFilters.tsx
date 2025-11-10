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
const LastUpdatedDisplay = ({ className, refreshTrigger }: { className?: string, refreshTrigger?: number }) => {
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  useEffect(() => {
    setLastUpdated(new Date())
  }, [refreshTrigger])

  return (
    <div className={`flex items-center gap-1 text-xs ${className}`}>
      <Clock className="w-3 h-3" />
      <span>Last updated: {lastUpdated.toLocaleString()}</span>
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
  refreshTrigger?: number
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
  dashboardType,
  refreshTrigger
}: DashboardFiltersProps) {
  const yearOptions = [
    { value: 0, label: 'All' },
    ...Array.from({ length: 5 }, (_, i) => ({ value: new Date().getFullYear() - i, label: (new Date().getFullYear() - i).toString() }))
  ]
  
  const monthOptions = [
    { value: 0, label: 'All' },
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
    <div className="space-y-4 mb-2">
      {dashboardType && (
        <div className="flex justify-end">
          <LastUpdatedDisplay 
            className="text-gray-600"
            refreshTrigger={refreshTrigger}
          />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Currency Format */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className=" text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">Currency Format</CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <Select value={currencyFormat} onValueChange={onCurrencyFormatChange}>
              <SelectTrigger className="w-full h-9">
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
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">Year</CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <Select value={selectedYear.toString()} onValueChange={(value) => onYearChange(Number(value))}>
                <SelectTrigger className="w-full h-9">
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  {yearOptions.map(year => (
                    <SelectItem key={year.value} value={year.value.toString()}>{year.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Month Selector */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className=" text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">Month</CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <Select value={selectedMonth.toString()} onValueChange={(value) => onMonthChange(Number(value))}>
              <SelectTrigger className="w-full h-9">
                <SelectValue placeholder="All" />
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
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">Actions</CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <Button 
              onClick={onRefresh} 
              disabled={loading}
              className="w-full h-9  hover:bg-gray-200  bg-white text-black"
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