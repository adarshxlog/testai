"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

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
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set([
      "indirect-expenses",
      "indirect-incomes",
      "investments",
      "loans",
      "suspense",
      "branch-divisions",
      "capital-account",
      "current-assets",
      "current-liabilities",
    ]),
  )

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const cashflowData: CashflowItem[] = [
    {
      id: "indirect-expenses",
      name: "Indirect Expenses",
      april2025: null,
      may2025: null,
      total: -0.77,
      isGroup: true,
      children: [
        { id: "prof-tax", name: "Professional Tax Renewal Fees", april2025: -0.1, may2025: null, total: -0.1 },
        { id: "rates-taxes", name: "Rates & Taxes", april2025: -0.06, may2025: null, total: -0.06 },
        { id: "round-off", name: "Round Off", april2025: 0.0, may2025: 0.0, total: 0.0 },
        { id: "staff-welfare", name: "Staff Welfare", april2025: -0.03, may2025: null, total: -0.03 },
        { id: "travel-exp", name: "Travel Expenses and Conveyance A/c", april2025: -0.01, may2025: null, total: -0.01 },
        { id: "indirect-exp-total", name: "Total", april2025: -0.76, may2025: -0.01, total: -0.77, isGroup: true },
      ],
    },
    {
      id: "indirect-incomes",
      name: "Indirect Incomes",
      april2025: null,
      may2025: null,
      total: 2.14,
      isGroup: true,
      children: [
        { id: "bank-interest", name: "Bank Interest", april2025: 1.09, may2025: 1.05, total: 2.14 },
        { id: "indirect-inc-total", name: "Total", april2025: 1.09, may2025: 1.05, total: 2.14, isGroup: true },
      ],
    },
    {
      id: "investments",
      name: "Investments",
      april2025: null,
      may2025: null,
      total: -0.72,
      isGroup: true,
      children: [
        {
          id: "investment-bahl",
          name: "Investment-Bahl K Venkat Marinelixirs",
          april2025: -0.47,
          may2025: null,
          total: -0.47,
        },
        {
          id: "mutual-fund",
          name: "Mutual Fund-Mirae Asset Large & Midcap Fund",
          april2025: -0.25,
          may2025: null,
          total: -0.25,
        },
        { id: "investments-total", name: "Total", april2025: -0.72, may2025: null, total: -0.72, isGroup: true },
      ],
    },
    {
      id: "loans",
      name: "Loans (Liability)",
      april2025: null,
      may2025: null,
      total: -0.52,
      isGroup: true,
      children: [
        { id: "hdfc-loan", name: "HDFC Loan_Vehicle Loan_Vinayaka", april2025: -0.26, may2025: -0.26, total: -0.52 },
        { id: "loans-total", name: "Total", april2025: -0.26, may2025: -0.26, total: -0.52, isGroup: true },
      ],
    },
    {
      id: "suspense",
      name: "Suspense A/c",
      april2025: null,
      may2025: null,
      total: 1.5,
      isGroup: true,
      children: [
        { id: "suspense-ac", name: "Suspense A/c", april2025: null, may2025: 1.5, total: 1.5 },
        { id: "suspense-total", name: "Total", april2025: null, may2025: 1.5, total: 1.5, isGroup: true },
      ],
    },
    {
      id: "branch-divisions",
      name: "Branch / Divisions",
      april2025: null,
      may2025: null,
      total: 2.53,
      isGroup: true,
      children: [
        { id: "chennai-branch", name: "Chennai Branch A/c", april2025: -1.32, may2025: 1.21, total: -0.11 },
        { id: "delhi-branch", name: "Delhi Branch A/c (Haryana)", april2025: 1.67, may2025: null, total: 1.67 },
        { id: "mumbai-branch", name: "Mumbai Branch Account", april2025: 0.98, may2025: null, total: 0.98 },
        { id: "branch-total", name: "Total", april2025: 1.32, may2025: 1.21, total: 2.53, isGroup: true },
      ],
    },
    {
      id: "capital-account",
      name: "Capital Account",
      april2025: null,
      may2025: null,
      total: -20.0,
      isGroup: true,
      children: [
        {
          id: "partner-sudhakar",
          name: "Partner -Sudhakar Current Account",
          april2025: -6.0,
          may2025: null,
          total: -6.0,
        },
        {
          id: "partner-vinayaka",
          name: "Partner- Vinayaka Current Account",
          april2025: -9.2,
          may2025: null,
          total: -9.2,
        },
        { id: "partner-bharath", name: "Partner-Bharath H P Current A/c", april2025: -4.8, may2025: null, total: -4.8 },
        { id: "capital-total", name: "Total", april2025: -20.0, may2025: null, total: -20.0, isGroup: true },
      ],
    },
    {
      id: "current-assets",
      name: "Current Assets",
      april2025: null,
      may2025: null,
      total: 8.73,
      isGroup: true,
      children: [
        { id: "digi-ventures", name: "1DIGI VENTURES LLP", april2025: 2.07, may2025: null, total: 2.07 },
        {
          id: "adaptive-it",
          name: "Adaptive IT Solutions India Private Limited",
          april2025: 0.05,
          may2025: null,
          total: 0.05,
        },
        { id: "ally-software", name: "Ally Software LLP", april2025: 0.16, may2025: null, total: 0.16 },
        {
          id: "apexsemi",
          name: "Apexsemiconductor India Private Limited",
          april2025: 2.22,
          may2025: null,
          total: 2.22,
        },
        { id: "avasarala", name: "AVASARALA TECHNOLOGIES LIMITED", april2025: 2.16, may2025: null, total: 2.16 },
        {
          id: "ayala-natural",
          name: "Ayala Natural Biological Systems Private Limited",
          april2025: 0.22,
          may2025: null,
          total: 0.22,
        },
        {
          id: "barsaati",
          name: "BARSAATI MEDIA TECH PRIVATE LIMITED(Coraza)",
          april2025: 0.85,
          may2025: null,
          total: 0.85,
        },
      ],
    },
    {
      id: "current-liabilities",
      name: "Current Liabilities",
      april2025: null,
      may2025: null,
      total: -139.12,
      isGroup: true,
      children: [
        { id: "tds-rent", name: "194i(B) TDS on Rent", april2025: -0.18, may2025: -0.12, total: -0.3 },
        { id: "tds-remuneration", name: "194T-TDS on remuneration", april2025: null, may2025: -0.48, total: -0.48 },
        { id: "advisory-services", name: "4i Advisory Services", april2025: -1.68, may2025: 1.45, total: -0.23 },
        {
          id: "management-consulting",
          name: "4I Management Consulting Private Limited-Sundry Crs",
          april2025: 4.27,
          may2025: -1.45,
          total: 2.82,
        },
        { id: "tds-salary", name: "92B TDS On Salary", april2025: -0.33, may2025: null, total: -0.33 },
        { id: "tds-contract", name: "94C TDS on Contract", april2025: -0.01, may2025: -0.02, total: -0.03 },
        { id: "tds-prof-fees-1", name: "94J TDS on Professional Fees", april2025: -3.9, may2025: -2.97, total: -6.86 },
        { id: "tds-prof-fees-2", name: "94J_TDS on Professional Fees", april2025: -0.3, may2025: -0.08, total: -0.38 },
        { id: "abilash", name: "Abilash J M", april2025: -0.68, may2025: -0.68, total: -1.35 },
        { id: "alisha", name: "Alisha Maini", april2025: null, may2025: -0.93, total: -0.93 },
        { id: "amazon", name: "Amazon Vendor", april2025: -0.19, may2025: null, total: -0.19 },
        { id: "anjesh", name: "Anjesh Jain & Company", april2025: -0.11, may2025: null, total: -0.11 },
        { id: "arumugam", name: "Arumugam K (CH Tea Vendor)", april2025: -0.02, may2025: null, total: -0.02 },
        { id: "asha", name: "Asha Hegde", april2025: -0.56, may2025: -0.56, total: -1.13 },
        { id: "atria", name: "Atria Convergence Technologies Pvt Ltd", april2025: -0.01, may2025: -0.01, total: -0.02 },
        { id: "thinakaran", name: "THINAKARAN SUMATHY", april2025: -2.16, may2025: -1.8, total: -3.96 },
        { id: "shreyas", name: "V SHREYAS", april2025: -0.74, may2025: -0.74, total: -1.49 },
        { id: "valtec", name: "Valtec Solutions", april2025: -0.19, may2025: -0.06, total: -0.25 },
        { id: "current-liab-total", name: "Total", april2025: -94.15, may2025: -44.97, total: -139.12, isGroup: true },
      ],
    },
  ]

  const renderRow = (item: CashflowItem, level = 0, groupName = "") => {
    const isExpanded = expandedGroups.has(item.id)
    const hasChildren = item.children && item.children.length > 0
    const isTotal = item.name === "Total"
    const isMainGroup = level === 0 && item.isGroup

    return (
      <div key={item.id}>
        <div
          className={`grid grid-cols-5 border-b border-gray-200 ${
            item.isGroup && !isTotal ? "bg-gray-50 font-medium" : "bg-white"
          } ${isTotal ? "font-bold bg-gray-100" : ""} hover:bg-gray-50`}
        >
          {/* Ledger Secondary Group Column */}
          <div className="p-3 flex items-center">
            {isMainGroup && (
              <>
                {hasChildren && (
                  <button onClick={() => toggleGroup(item.id)} className="mr-2 p-1 hover:bg-gray-200 rounded">
                    {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                )}
                <span className="font-medium">{item.name}</span>
              </>
            )}
          </div>

          {/* Ledger Name Column */}
          <div className="p-3" style={{ paddingLeft: `${level > 0 ? 12 + (level - 1) * 16 : 12}px` }}>
            {!isMainGroup && <span className={item.isGroup && isTotal ? "font-bold" : ""}>{item.name}</span>}
          </div>

          {/* April 2025 Column */}
          <div className="p-3 text-right">{item.april2025 !== null ? item.april2025.toFixed(2) : ""}</div>

          {/* May 2025 Column */}
          <div className="p-3 text-right">{item.may2025 !== null ? item.may2025.toFixed(2) : ""}</div>

          {/* Total Column */}
          <div className="p-3 text-right font-medium">{item.total.toFixed(2)}</div>
        </div>

        {hasChildren && isExpanded && item.children?.map((child) => renderRow(child, level + 1, item.name))}
      </div>
    )
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Cashflow Summary Cards */}
      <div className="mb-8">
        <div className="bg-white rounded-2xl border-2 border-blue-300 p-6">
          <h2 className="text-xl font-bold text-blue-700 text-center mb-6 italic">
            Cashflow Summary (Amount in Lakhs)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="border-2 border-blue-300">
              <CardContent className="p-4 text-center">
                <h3 className="text-sm font-medium text-blue-700 italic mb-2">Opening Balance</h3>
                <p className="text-2xl font-bold">355</p>
              </CardContent>
            </Card>
            <Card className="border-2 border-blue-300">
              <CardContent className="p-4 text-center">
                <h3 className="text-sm font-medium text-blue-700 italic mb-2">Receipt</h3>
                <p className="text-2xl font-bold">170</p>
              </CardContent>
            </Card>
            <Card className="border-2 border-blue-300">
              <CardContent className="p-4 text-center">
                <h3 className="text-sm font-medium text-blue-700 italic mb-2">Payment</h3>
                <p className="text-2xl font-bold">-203</p>
              </CardContent>
            </Card>
            <Card className="border-2 border-blue-300">
              <CardContent className="p-4 text-center">
                <h3 className="text-sm font-medium text-blue-700 italic mb-2">Closing Balance</h3>
                <p className="text-2xl font-bold">321</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Detailed Cashflow Statement */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-purple-700 text-white p-4">
          <h2 className="text-lg font-bold">Cashflow Statement Summary ( Amount in Lakhs)</h2>
        </div>

        {/* Table Header */}
        <div className="grid grid-cols-5 bg-purple-100 border-b-2 border-purple-200 font-bold text-sm">
          <div className="p-3">Ledger Secondary Group</div>
          <div className="p-3">Ledger Name</div>
          <div className="p-3 text-center">April 2025</div>
          <div className="p-3 text-center">May 2025</div>
          <div className="p-3 text-center">Total</div>
        </div>

        {/* Table Body */}
        <div className="max-h-96 overflow-y-auto">
          {cashflowData.map((item) => renderRow(item))}

          {/* Grand Total */}
          <div className="grid grid-cols-5 bg-gray-200 border-t-2 border-gray-300 font-bold">
            <div className="p-3 col-span-2">Total</div>
            <div className="p-3 text-right">-7.88</div>
            <div className="p-3 text-right">-25.83</div>
            <div className="p-3 text-right">-33.71</div>
          </div>
        </div>
      </div>
    </div>
  )
}
