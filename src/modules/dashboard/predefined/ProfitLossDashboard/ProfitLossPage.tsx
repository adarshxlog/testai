"use client"

import { useState } from "react"
import { Plus, Minus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { JSX } from "react/jsx-runtime"

// Types
interface FinancialData {
  [key: string]: number
}

interface LedgerItem {
  id: string
  primaryGroup: string
  ledgerGroup: string
  ledgerName: string
  level: number
  isGroup: boolean
  isExpanded?: boolean
  data: FinancialData
  children?: LedgerItem[]
}

// Dummy financial data with proper monthly data
const generateFinancialData = (): LedgerItem[] => [
  {
    id: "cost-of-goods-sold",
    primaryGroup: "Cost of Goods Sold",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: true,
    data: { "Apr-25": -17108811, "May-24": -11396655, "May-25": -414000, Total: -29119466 },
    children: [
      {
        id: "cogs-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": -17108811, "May-24": -11396655, "May-25": -414000, Total: -29119466 },
      },
      {
        id: "conveyance-expense",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Conveyance Expense - Client Work",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -63203, "May-24": -29347, "May-25": 0, Total: -92550 },
      },
      {
        id: "direct-interne-stipend",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Direct - Interne Stipend",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -64194, "May-24": -45000, "May-25": 0, Total: -109194 },
      },
      {
        id: "food-expense",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Food Expense - Client Work",
        level: 2,
        isGroup: false,
        data: { "Apr-25": 0, "May-24": -670, "May-25": 0, Total: -670 },
      },
      {
        id: "incentive-to-staff",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Incentive to Staff",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -97808, "May-24": -396729, "May-25": -298921, Total: -793458 },
      },
      {
        id: "laptop-reimbursement",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Laptop Reimbursement",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -3900, "May-24": -24223, "May-25": -11323, Total: -39446 },
      },
      {
        id: "professional-charges-consultants",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Professional Charges - Consultants (Client Work)",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -2484250, "May-24": -1356474, "May-25": -414000, Total: -4254724 },
      },
    ],
  },
  {
    id: "net-profit-loss",
    primaryGroup: "Net Profit/Loss",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: true,
    data: { "Apr-25": -1256979, "May-24": 1648619, "May-25": -15997115, Total: -15605475 },
    children: [
      {
        id: "net-profit-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": -1256979, "May-24": 1648619, "May-25": -15997115, Total: -15605475 },
      },
      {
        id: "net-profit-detail",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Net Profit/Loss",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -1256979, "May-24": 1648619, "May-25": -15997115, Total: -15605475 },
      },
    ],
  },
  {
    id: "non-operating-expense",
    primaryGroup: "Non Operating Expense",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: false,
    data: { "Apr-25": -11730, "May-24": -11543, "May-25": -1079, Total: -24352 },
    children: [
      {
        id: "non-op-exp-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": -11730, "May-24": -11543, "May-25": -1079, Total: -24352 },
      },
      {
        id: "exchange-gain-loss",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Exchange Gain or Loss",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -11730, "May-24": -3593, "May-25": -1079, Total: -16402 },
      },
      {
        id: "loan-processing-fees",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Loan Processing Fees",
        level: 2,
        isGroup: false,
        data: { "Apr-25": 0, "May-24": -2950, "May-25": 0, Total: -2950 },
      },
    ],
  },
  {
    id: "non-operating-income",
    primaryGroup: "Non Operating Income",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: true,
    data: { "Apr-25": 0, "May-24": -42272, "May-25": -42272, Total: -84544 },
    children: [
      {
        id: "non-op-income-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": 0, "May-24": -42272, "May-25": -42272, Total: -84544 },
      },
      {
        id: "other-income",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Other Income",
        level: 2,
        isGroup: false,
        data: { "Apr-25": 0, "May-24": -42272, "May-25": -42272, Total: -84544 },
      },
    ],
  },
  {
    id: "operating-expense",
    primaryGroup: "Operating Expense",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: true,
    data: { "Apr-25": -1583587, "May-24": -780634, "May-25": -657706, Total: -3021927 },
    children: [
      {
        id: "op-exp-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": -1583587, "May-24": -780634, "May-25": -657706, Total: -3021927 },
      },
      {
        id: "airfare-firm",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Airfare - Firm",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -186780, "May-24": 0, "May-25": -17497, Total: -204277 },
      },
      {
        id: "annual-offsite",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Annual Offsite Expenses",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -150000, "May-24": 0, "May-25": 0, Total: -150000 },
      },
      {
        id: "audit-fees",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Audit Fees",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -8333, "May-24": -8333, "May-25": 0, Total: -16666 },
      },
      {
        id: "bank-charges",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Bank Charges",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -82, "May-24": 0, "May-25": 0, Total: -82 },
      },
      {
        id: "bank-fees-charges",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Bank Fees and Charges",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -5233, "May-24": -3627, "May-25": -5409, Total: -14269 },
      },
      {
        id: "conveyance-travelling",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Conveyance & Travelling Expenses - Firm",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -40864, "May-24": -21562, "May-25": -12240, Total: -74666 },
      },
    ],
  },
  {
    id: "operating-income",
    primaryGroup: "Operating Income",
    ledgerGroup: "",
    ledgerName: "",
    level: 0,
    isGroup: true,
    isExpanded: true,
    data: { "Apr-25": -19918836, "May-24": 14037452, "May-25": -17069901, Total: -22951285 },
    children: [
      {
        id: "op-income-total",
        primaryGroup: "",
        ledgerGroup: "Total",
        ledgerName: "",
        level: 1,
        isGroup: false,
        data: { "Apr-25": -19918836, "May-24": 14037452, "May-25": -17069901, Total: -22951285 },
      },
      {
        id: "interest-income",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Interest Income",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -60321, "May-24": -200000, "May-25": 0, Total: -260321 },
      },
      {
        id: "out-of-pocket",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Out of Pocket Reimbursement",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -36979, "May-24": -10554, "May-25": -51569, Total: -99102 },
      },
      {
        id: "professional-fees-domestic",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Professional Fees-Domestic",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -18667739, "May-24": -12675618, "May-25": -15855409, Total: -47198766 },
      },
      {
        id: "professional-fees-exports",
        primaryGroup: "",
        ledgerGroup: "",
        ledgerName: "Professional Fees-Exports",
        level: 2,
        isGroup: false,
        data: { "Apr-25": -1133697, "May-24": -1141717, "May-25": -1132923, Total: -3408337 },
      },
    ],
  },
]

export default function ProfitLossStatement() {
  const [selectedMonth, setSelectedMonth] = useState("May-25")
  const [currencyFormat, setCurrencyFormat] = useState("INR")
  const [ledgerData, setLedgerData] = useState<LedgerItem[]>(generateFinancialData())

  // Generate month options
  const monthOptions = [
    "Jan-25",
    "Feb-25",
    "Mar-25",
    "Apr-25",
    "May-25",
    "Jun-25",
    "Jul-25",
    "Aug-25",
    "Sep-25",
    "Oct-25",
    "Nov-25",
    "Dec-25",
  ]

  const currencyOptions = [
    { value: "INR", label: "INR (₹)" },
    { value: "USD", label: "USD ($)" },
    { value: "EUR", label: "EUR (€)" },
    { value: "GBP", label: "GBP (£)" },
  ]

  // Get columns based on selected month
  const getDisplayColumns = (selectedMonth: string) => {
    const [month, year] = selectedMonth.split("-")
    const monthIndex = monthOptions.findIndex((m) => m.startsWith(month))
    const prevMonth = monthIndex > 0 ? monthOptions[monthIndex - 1] : `Dec-${Number.parseInt(year) - 1}`
    const prevYear = `${month}-${Number.parseInt(year) - 1}`

    // Order: [year-wise column, previous month same year, selected month, Total]
    return [prevYear, prevMonth, selectedMonth, "Total"]
  }

  const displayColumns = getDisplayColumns(selectedMonth)

  // Format currency
  const formatCurrency = (value: number, format: string = currencyFormat) => {
    const symbols = { INR: "₹", USD: "$", EUR: "€", GBP: "£" }
    const symbol = symbols[format as keyof typeof symbols] || "₹"

    if (value === 0) return "-"

    const absValue = Math.abs(value)
    const formattedValue = absValue.toLocaleString("en-IN")

    if (value < 0) {
      return `-${symbol}${formattedValue}`
    }
    return `${symbol}${formattedValue}`
  }

  // Toggle group expansion
  const toggleGroup = (id: string) => {
    setLedgerData((prev) => prev.map((item) => (item.id === id ? { ...item, isExpanded: !item.isExpanded } : item)))
  }

  // Render table rows
  const renderRows = (items: LedgerItem[], parentExpanded = true): JSX.Element[] => {
    const rows: JSX.Element[] = []

    items.forEach((item) => {
      if (!parentExpanded && item.level > 0) return

      rows.push(
        <TableRow key={item.id} className={`${item.level === 0 ? "bg-purple-50 font-semibold" : ""}`}>
          <TableCell className={`${item.level === 0 ? "font-semibold" : ""} py-2`}>
            <div className="flex items-center gap-2" style={{ paddingLeft: `${item.level * 16}px` }}>
              {item.isGroup && (
                <Button variant="ghost" size="sm" className="h-4 w-4 p-0" onClick={() => toggleGroup(item.id)}>
                  {item.isExpanded ? <Minus className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                </Button>
              )}
              <span className="text-sm">{item.primaryGroup}</span>
            </div>
          </TableCell>
          <TableCell className="text-left py-2 text-sm">{item.ledgerGroup}</TableCell>
          <TableCell className="text-left py-2 text-sm">{item.ledgerName}</TableCell>
          {displayColumns.map((column) => (
            <TableCell key={column} className="text-right font-mono py-2 text-sm">
              {formatCurrency(item.data[column] || 0)}
            </TableCell>
          ))}
        </TableRow>,
      )

      if (item.children && item.isExpanded) {
        rows.push(...renderRows(item.children, item.isExpanded))
      }
    })

    return rows
  }

  return (
    <div className="w-full h-[81vh] flex flex-col p-4">
      <Card className="flex-1 flex flex-col overflow-hidden">
        <CardHeader className="bg-purple-600 text-white py-3 flex-shrink-0">
          <CardTitle className="text-center text-lg font-bold">PROFIT & LOSS STATEMENT</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col p-4 overflow-hidden">
          {/* Controls */}
          <div className="flex gap-4 mb-4 flex-shrink-0">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium">Currency Format</label>
              <Select value={currencyFormat} onValueChange={setCurrencyFormat}>
                <SelectTrigger className="w-36 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencyOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium">Month & Year</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-36 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {monthOptions.map((month) => (
                    <SelectItem key={month} value={month}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Table Container */}
          <div className="flex-1 border rounded-lg overflow-hidden flex flex-col">
            <div className="flex-1 overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 z-10">
                  <TableRow className="bg-purple-600 text-white">
                    <TableHead className="text-white font-semibold text-sm py-2">Ledger Primary Group</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-2">Ledger Group</TableHead>
                    <TableHead className="text-white font-semibold text-sm py-2">Ledger Name</TableHead>
                    {displayColumns.map((column) => (
                      <TableHead key={column} className="text-white font-semibold text-right text-sm py-2">
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>{renderRows(ledgerData)}</TableBody>
              </Table>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-3 p-3 bg-gray-50 rounded-lg flex-shrink-0">
            <div className="text-xs text-gray-600">
              <p>
                <strong>Note:</strong> This table displays values in the following order: same month previous year,
                previous month current year, selected month ({selectedMonth}), and total.
              </p>
              <p>Negative values indicate expenses/losses, positive values indicate income/profits.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
