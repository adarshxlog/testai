"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface BalanceSheetItem {
  id: string
  name: string
  values: {
    current: number
    previous: number
    yearAgo: number
  }
  children?: BalanceSheetItem[]
}

const assetData: BalanceSheetItem[] = [
  {
    id: "current-assets",
    name: "Current Assets",
    values: { current: 183191855.23, previous: 177382914.59, yearAgo: 170911565.1 },
    children: [
      {
        id: "accounts-receivable-group",
        name: "", // Blank subgroup
        values: { current: 25641303.35, previous: 26686277.55, yearAgo: 24007727.1 },
        children: [
          {
            id: "accounts-receivable",
            name: "Accounts Receivable",
            values: { current: 25641303.35, previous: 26686277.55, yearAgo: 24007727.1 },
          },
        ],
      },
      {
        id: "bank",
        name: "Bank",
        values: { current: 5843483.32, previous: 3769162.33, yearAgo: 5537030.3 },
        children: [
          {
            id: "icici-0994",
            name: "ICICI - 0994",
            values: { current: 5843340.46, previous: 3769019.47, yearAgo: 5511887.4 },
          },
          {
            id: "icici-1078",
            name: "ICICI - 1078",
            values: { current: 142.86, previous: 142.86, yearAgo: 25142.8 },
          },
        ],
      },
      {
        id: "other-current-assets",
        name: "Other Current Assets",
        values: { current: 151707068.56, previous: 146927474.71, yearAgo: 141366807.7 },
        children: [
          {
            id: "acrannolife-loan",
            name: "Acrannolife Genomics Pvt Ltd - Loan",
            values: { current: 4949006.5, previous: 4949006.5, yearAgo: 5050453.5 },
          },
          {
            id: "advance-vendors",
            name: "Advance to Vendors",
            values: { current: 247297.07, previous: 35085.07, yearAgo: 35146.8 },
          },
          {
            id: "cash-cgst",
            name: "Cash Ledger : CGST Tax",
            values: { current: 5362569.0, previous: 5061419.0, yearAgo: 5061419.0 },
          },
          {
            id: "cash-igst",
            name: "Cash Ledger : IGST Tax",
            values: { current: 27746813.0, previous: 26557636.0, yearAgo: 26557636.0 },
          },
          {
            id: "cash-sgst",
            name: "Cash Ledger : SGST Tax",
            values: { current: 5072398.0, previous: 4861899.0, yearAgo: 4861899.0 },
          },
          {
            id: "cfo-bridge-investment",
            name: "CFO Bridge Visual Insights Pvt Ltd-Investment",
            values: { current: 250000.0, previous: 250000.0, yearAgo: 250000.0 },
          },
          {
            id: "cto-bridge-investment",
            name: "CTO Bridge Solutions Pvt Ltd - Investment",
            values: { current: 233330.0, previous: 233330.0, yearAgo: 233330.0 },
          },
          {
            id: "cto-bridge-loan",
            name: "CTO Bridge Solutions Pvt Ltd - Loan",
            values: { current: 1000000.0, previous: 1000000.0, yearAgo: 0 },
          },
          {
            id: "hyperstaq-investment",
            name: "HyperStaq - Investment",
            values: { current: 3499950.0, previous: 3499950.0, yearAgo: 3499950.0 },
          },
        ],
      },
    ],
  },
  {
    id: "fixed-assets",
    name: "Fixed Assets",
    values: { current: 6097527.89, previous: 6097527.89, yearAgo: 6040332.9 },
    children: [
      {
        id: "fixed-assets-subgroup",
        name: "", // Blank subgroup
        values: { current: 6097527.89, previous: 6097527.89, yearAgo: 6040332.9 },
        children: [
          {
            id: "car-mercedes",
            name: "Car - Mercedes Benz",
            values: { current: 4860599.0, previous: 4860599.0, yearAgo: 4860599.0 },
          },
          {
            id: "computers",
            name: "Computers",
            values: { current: 626339.09, previous: 626339.09, yearAgo: 569144.1 },
          },
          {
            id: "electrical-equipment",
            name: "Electrical and Equipments",
            values: { current: 195351.73, previous: 195351.73, yearAgo: 195351.7 },
          },
          {
            id: "furniture-equipment",
            name: "Furniture and Equipment",
            values: { current: 67908.48, previous: 67908.48, yearAgo: 67908.4 },
          },
          {
            id: "mobile",
            name: "Mobile",
            values: { current: 36185.59, previous: 36185.59, yearAgo: 36185.5 },
          },
          {
            id: "office-equipment",
            name: "Office equipment",
            values: { current: 311144.0, previous: 311144.0, yearAgo: 311144.0 },
          },
        ],
      },
    ],
  },
  {
    id: "other-assets",
    name: "Other Assets",
    values: { current: 762770.0, previous: 762770.0, yearAgo: 762770.0 },
    children: [
      {
        id: "other-assets-subgroup",
        name: "", // Blank subgroup
        values: { current: 762770.0, previous: 762770.0, yearAgo: 762770.0 },
        children: [
          {
            id: "deferred-tax",
            name: "Deferred Tax (Assets)",
            values: { current: 160770.0, previous: 160770.0, yearAgo: 160770.0 },
          },
          {
            id: "deposit-pune",
            name: "Deposit for Pune Office",
            values: { current: 54000.0, previous: 54000.0, yearAgo: 54000.0 },
          },
          {
            id: "deposit-bangalore",
            name: "Deposit for Bangalore Office",
            values: { current: 1000.0, previous: 1000.0, yearAgo: 1000.0 },
          },
          {
            id: "deposit-mumbai-awfis",
            name: "Deposit for Mumbai Office (Awfis)",
            values: { current: 540000.0, previous: 540000.0, yearAgo: 540000.0 },
          },
          {
            id: "deposit-mumbai-siva",
            name: "Deposit for Mumbai Office [ Siva PG]",
            values: { current: 7000.0, previous: 7000.0, yearAgo: 7000.0 },
          },
        ],
      },
    ],
  },
]

const liabilityData: BalanceSheetItem[] = [
  {
    id: "equities",
    name: "Equities",
    values: { current: 46978915.73, previous: 30591348.23, yearAgo: 29334368.38 },
    children: [
      {
        id: "equities-subgroup",
        name: "", // Blank subgroup
        values: { current: 46978915.73, previous: 30591348.23, yearAgo: 29334368.38 },
        children: [
          {
            id: "current-year-earnings",
            name: "Current Year Earnings",
            values: { current: 17644547.35, previous: 1256979.85, yearAgo: 10810868.09 },
          },
          {
            id: "retained-earnings",
            name: "Retained Earnings",
            values: { current: 25574507.38, previous: 25574507.38, yearAgo: 14763639.29 },
          },
          {
            id: "securities-premium",
            name: "Securities Premium",
            values: { current: 3624201.0, previous: 3624201.0, yearAgo: 3624201.0 },
          },
          {
            id: "shares-anitha",
            name: "Shares Class A - Anitha Srinivasan",
            values: { current: 70000.0, previous: 70000.0, yearAgo: 70000.0 },
          },
          {
            id: "shares-v-srinivasan",
            name: "Shares Class A - V Srinivasan",
            values: { current: 15000.0, previous: 15000.0, yearAgo: 15000.0 },
          },
          {
            id: "shares-hitesh",
            name: "Shares Class B - Hitesh Kothari",
            values: { current: 10350.0, previous: 10350.0, yearAgo: 10350.0 },
          },
          {
            id: "shares-prabhu",
            name: "Shares Class B - Prabhu R",
            values: { current: 1480.0, previous: 1480.0, yearAgo: 1480.0 },
          },
          {
            id: "shares-sachin",
            name: "Shares Class B - Sachin Gokhale",
            values: { current: 10290.0, previous: 10290.0, yearAgo: 10290.0 },
          },
          {
            id: "shares-shilpa",
            name: "Shares Class B - Shilpa Desai",
            values: { current: 6460.0, previous: 6460.0, yearAgo: 6460.0 },
          },
          {
            id: "shares-sundararajan",
            name: "Shares Class B - Sundararajan Sampath",
            values: { current: 3380.0, previous: 3380.0, yearAgo: 3380.0 },
          },
          {
            id: "shares-v-srinivasan-b",
            name: "Shares Class B - V Srinivasan",
            values: { current: 18700.0, previous: 18700.0, yearAgo: 18700.0 },
          },
        ],
      },
    ],
  },
  {
    id: "liabilities",
    name: "Liabilities",
    values: { current: 143113158.99, previous: 153691785.85, yearAgo: 148427221.36 },
    children: [
      {
        id: "current-liabilities",
        name: "Current Liabilities",
        values: { current: 137271079.88, previous: 147306678.74, yearAgo: 142349087.15 },
        children: [
          {
            id: "accounts-payable",
            name: "Accounts Payable",
            values: { current: 7689544.97, previous: 11395828.53, yearAgo: 22602626.27 },
          },
          {
            id: "gst-payable",
            name: "GST Payable",
            values: { current: -74235.0, previous: -74235.0, yearAgo: -20551.0 },
          },
          {
            id: "icici-credit",
            name: "ICICI Credit Card",
            values: { current: 0, previous: 99702.64, yearAgo: 85772.74 },
          },
          {
            id: "incentive-ankit",
            name: "Incentive Provision - Ankit Gupta",
            values: { current: 28165.0, previous: 28165.0, yearAgo: 62302.0 },
          },
          {
            id: "incentive-darsheel",
            name: "Incentive Provision - Darsheel",
            values: { current: 336.0, previous: 336.0, yearAgo: 0 },
          },
          {
            id: "incentive-disha",
            name: "Incentive Provision - Disha Shah",
            values: { current: 20163.0, previous: 20163.0, yearAgo: 120996.0 },
          },
          {
            id: "incentive-kuldeep",
            name: "Incentive Provision - Kuldeep",
            values: { current: 296.0, previous: 296.0, yearAgo: 0 },
          },
          {
            id: "incentive-manpreet",
            name: "Incentive Provision - Manpreet M",
            values: { current: 31337.0, previous: 31337.0, yearAgo: 78837.0 },
          },
          {
            id: "incentive-pooja",
            name: "Incentive Provision - Pooja H",
            values: { current: 6701.0, previous: 6701.0, yearAgo: 38502.0 },
          },
        ],
      },
      {
        id: "long-term-liabilities",
        name: "Long Term Liabilities",
        values: { current: 3532058.11, previous: 3598586.11, yearAgo: 3638946.21 },
        children: [
          {
            id: "long-term-item1",
            name: "Long Term Liability Item 1",
            values: { current: 1766029.05, previous: 1799293.05, yearAgo: 1819473.1 },
          },
          {
            id: "long-term-item2",
            name: "Long Term Liability Item 2",
            values: { current: 1766029.06, previous: 1799293.06, yearAgo: 1819473.11 },
          },
        ],
      },
      {
        id: "other-liabilities",
        name: "Other Liabilities",
        values: { current: 2310021.0, previous: 2786521.0, yearAgo: 2439188.0 },
        children: [
          {
            id: "other-liability-item1",
            name: "Other Liability Item 1",
            values: { current: 1155010.5, previous: 1393260.5, yearAgo: 1219594.0 },
          },
          {
            id: "other-liability-item2",
            name: "Other Liability Item 2",
            values: { current: 1155010.5, previous: 1393260.5, yearAgo: 1219594.0 },
          },
        ],
      },
    ],
  },
]

export default function BalanceSheet() {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [currencyFormat, setCurrencyFormat] = useState("none")
  const [selectedMonth, setSelectedMonth] = useState("May-25")

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups)
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId)
    } else {
      newExpanded.add(groupId)
    }
    setExpandedGroups(newExpanded)
  }

  const formatCurrency = (value: number) => {
    if (currencyFormat === "none") {
      return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  const getMonthColumns = (selectedMonth: string) => {
    const [month, year] = selectedMonth.split("-")
    const currentYear = Number.parseInt("20" + year)
    const monthIndex = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(
      month,
    )

    const currentMonth = `${month}-${year}`
    const previousMonth =
      monthIndex === 0
        ? `Dec-${(currentYear - 1).toString().slice(-2)}`
        : `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][monthIndex - 1]}-${year}`
    const yearAgoMonth = `${month}-${(currentYear - 1).toString().slice(-2)}`

    return { currentMonth, previousMonth, yearAgoMonth }
  }

  const { currentMonth, previousMonth, yearAgoMonth } = getMonthColumns(selectedMonth)

  const renderBalanceSheetSection = (data: BalanceSheetItem[], title: string, bgColor: string) => {
    const renderItem = (item: BalanceSheetItem, level = 0) => {
      const isExpanded = expandedGroups.has(item.id)
      const hasChildren = item.children && item.children.length > 0
      const paddingLeft = level * 20
      const isBlankSubgroup = level === 1 && item.name === ""

      return (
        <div key={item.id}>
          <div
            className={`grid grid-cols-4 border-b border-gray-300 ${level === 0 ? "bg-gray-50" : level === 1 ? "bg-gray-25" : "bg-white"}`}
          >
            <div
              className={`p-2 border-r border-gray-300 flex items-center cursor-pointer`}
              style={{ paddingLeft: `${paddingLeft + 8}px` }}
              onClick={() => hasChildren && toggleGroup(item.id)}
            >
              {hasChildren && !isBlankSubgroup && (
                <span className="mr-2">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </span>
              )}
              {isBlankSubgroup && <span className="mr-6">&nbsp;</span>}
              <span className={level === 0 ? "font-semibold" : level === 1 ? "font-medium" : ""}>
                {item.name || "\u00A0"}
              </span>
            </div>
            <div className="p-2 border-r border-gray-300 text-right">{formatCurrency(item.values.current)}</div>
            <div className="p-2 border-r border-gray-300 text-right">{formatCurrency(item.values.previous)}</div>
            <div className="p-2 text-right">{formatCurrency(item.values.yearAgo)}</div>
          </div>
          {hasChildren && (isExpanded || isBlankSubgroup) && (
            <div>{item.children!.map((child) => renderItem(child, level + 1))}</div>
          )}
        </div>
      )
    }

    const totalCurrent = data.reduce((sum, item) => sum + item.values.current, 0)
    const totalPrevious = data.reduce((sum, item) => sum + item.values.previous, 0)
    const totalYearAgo = data.reduce((sum, item) => sum + item.values.yearAgo, 0)

    return (
      <div className="flex-1">
        <div className={`${bgColor} text-white p-3 text-center font-bold text-lg`}>{title}</div>
        <div className="border border-gray-300">
          <div className="grid grid-cols-4 bg-gray-100 border-b border-gray-300">
            <div className="p-2 border-r border-gray-300 font-semibold">Ledger Secondary Group</div>
            <div className="p-2 border-r border-gray-300 text-center font-semibold">{currentMonth}</div>
            <div className="p-2 border-r border-gray-300 text-center font-semibold">{previousMonth}</div>
            <div className="p-2 text-center font-semibold">{yearAgoMonth}</div>
          </div>
          {data.map((item) => renderItem(item))}
          <div className="grid grid-cols-4 bg-gray-100 border-t-2 border-gray-400 font-bold">
            <div className="p-2 border-r border-gray-300">Total</div>
            <div className="p-2 border-r border-gray-300 text-right">{formatCurrency(totalCurrent)}</div>
            <div className="p-2 border-r border-gray-300 text-right">{formatCurrency(totalPrevious)}</div>
            <div className="p-2 text-right">{formatCurrency(totalYearAgo)}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-full mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-center text-2xl font-bold">Balance Sheet</CardTitle>
          <div className="flex gap-4 justify-center">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Currency Format</label>
              <Select value={currencyFormat} onValueChange={setCurrencyFormat}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="inr">INR (₹)</SelectItem>
                  <SelectItem value="usd">USD ($)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">Month & Year</label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Jan-25">Jan-25</SelectItem>
                  <SelectItem value="Feb-25">Feb-25</SelectItem>
                  <SelectItem value="Mar-25">Mar-25</SelectItem>
                  <SelectItem value="Apr-25">Apr-25</SelectItem>
                  <SelectItem value="May-25">May-25</SelectItem>
                  <SelectItem value="Jun-25">Jun-25</SelectItem>
                  <SelectItem value="Jul-25">Jul-25</SelectItem>
                  <SelectItem value="Aug-25">Aug-25</SelectItem>
                  <SelectItem value="Sep-25">Sep-25</SelectItem>
                  <SelectItem value="Oct-25">Oct-25</SelectItem>
                  <SelectItem value="Nov-25">Nov-25</SelectItem>
                  <SelectItem value="Dec-25">Dec-25</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            {renderBalanceSheetSection(assetData, "Asset", "bg-purple-700")}
            {renderBalanceSheetSection(liabilityData, "Liability", "bg-purple-700")}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
