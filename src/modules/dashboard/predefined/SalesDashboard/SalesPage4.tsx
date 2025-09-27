import { useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList } from 'recharts'
import { Calendar, Loader2, RefreshCw, ZoomIn, ZoomOut, RotateCcw, ArrowUp, ArrowDown, ChevronRight, ChevronDown } from "lucide-react"

// Chart Zoom Wrapper Component
const ChartZoomWrapper = ({ children }) => {
  const [zoom, setZoom] = useState(100)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [position, setPosition] = useState({ x: 0, y: 0 })

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200))
  }

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50))
  }

  const handleReset = () => {
    setZoom(100)
    setPosition({ x: 0, y: 0 })
  }

  const handleMouseDown = (e) => {
    if (zoom > 100) {
      setIsDragging(true)
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
    }
  }

  const handleMouseMove = (e) => {
    if (isDragging && zoom > 100) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Zoom Controls */}
      <div className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-white rounded-lg shadow-sm border p-1">
        <button
          onClick={handleZoomOut}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-medium text-gray-600 px-2">{zoom}%</span>
        <button
          onClick={handleZoomIn}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleReset}
          className="p-1 hover:bg-gray-100 rounded text-gray-600"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Chart Container */}
      <div
        className={`h-full w-full ${zoom > 100 ? 'cursor-move' : 'cursor-default'}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <div
          style={{
            transform: `scale(${zoom / 100}) translate(${position.x}px, ${position.y}px)`,
            transformOrigin: 'center center',
            height: '100%',
            width: '100%'
          }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

// Drill Down Table Component
const DrillDownTable = ({ data, columns, title, colorTheme, maxHeight, maxItems, emptyMessage, formatNumber }) => {
  const [expandedRows, setExpandedRows] = useState(new Set())

  const toggleRow = (rowId) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(rowId)) {
      newExpanded.delete(rowId)
    } else {
      newExpanded.add(rowId)
    }
    setExpandedRows(newExpanded)
  }

  const getRowColor = (index) => {
    return index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border mb-6">
      <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
        <h3 className="text-white text-center text-base font-medium">
          {title}
        </h3>
      </div>
      <div className="overflow-hidden">
        <div style={{ maxHeight }} className="overflow-y-auto">
          <table className="w-full text-sm border-collapse">
            <thead className="bg-gray-200 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left font-semibold border border-gray-300 w-8"></th>
                {columns.map((col, index) => (
                  <th key={index} className={`px-3 py-3 font-semibold border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.slice(0, maxItems).map((row, index) => (
                <React.Fragment key={row.id}>
                  <tr className={getRowColor(index)} onClick={() => toggleRow(row.id)} style={{ cursor: 'pointer' }}>
                    <td className="px-3 py-2 border border-gray-300 text-center">
                      {row.children && row.children.length > 0 && (
                        expandedRows.has(row.id) ? 
                        <ChevronDown className="w-4 h-4 text-gray-600" /> : 
                        <ChevronRight className="w-4 h-4 text-gray-600" />
                      )}
                    </td>
                    {columns.map((col, colIndex) => (
                      <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                        {col.render ? col.render(row[col.key], row) : row[col.key]}
                      </td>
                    ))}
                  </tr>
                  {expandedRows.has(row.id) && row.children && row.children.map((child, childIndex) => (
                    <tr key={child.id} className="bg-blue-50">
                      <td className="px-3 py-2 border border-gray-300"></td>
                      {columns.map((col, colIndex) => (
                        <td key={colIndex} className={`px-3 py-2 border border-gray-300 ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                          {col.render ? col.render(child[col.key], child) : child[col.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

interface CustomerRevenue {
  name: string;
  apr25: number;
  mar25: number;
  feb25: number;
  jan25: number;
  dec24: number;
  nov24: number;
  total: number;
  apr25Change?: number;
  mar25Change?: number;
  feb25Change?: number;
  jan25Change?: number;
  dec24Change?: number;
  nov24Change?: number;
}

interface CustomerGrowth {
  name: string;
  currentYear: number;
  previousYear: number;
  percentage: number;
}

interface AverageSales {
  name: string;
  value: number;
}

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

const CustomXAxisTick = ({ x, y, payload }) => {
  if (!payload || !payload.value) return null;
  const words = payload.value.split(' ');
  const line1 = words.slice(0, 2).join(' ');
  const line2 = words.slice(2).join(' ');
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={16} textAnchor="middle" fill="#666" fontSize={12}>
        <tspan x="0" dy="0">{line1}</tspan>
        {line2 && <tspan x="0" dy="15">{line2}</tspan>}
      </text>
    </g>
  );
};

const sampleData = {
  currentMonthSales: [
    { customer: "Covasant Technologies Private Limited", invoice: "9/Apr/2025-26", billDate: "21 April 2025", amount: 18585000 },
    { customer: "", invoice: "90/Apr/2025-26", billDate: "28 April 2025", amount: 2832000 },
    { customer: "Veeva Systems Inc.", invoice: "GOS-2526-007", billDate: "30 April 2025", amount: 16914000 },
    { customer: "Morphis Management Services LLP", invoice: "22/Apr/2025-26", billDate: "25 April 2025", amount: 12980000 },
    { customer: "", invoice: "100/Apr/2025-26", billDate: "29 April 2025", amount: 2163000 },
    { customer: "Procurity.AI", invoice: "GOS-2526-006", billDate: "30 April 2025", amount: 13492000 },
    { customer: "FynDNA Techcorp Private Limited", invoice: "16/Apr/2025-26", billDate: "24 April 2025", amount: 10030000 },
    { customer: "enParadigm Performance Solutions Pvt Ltd", invoice: "105/Apr/2025-26", billDate: "29 April 2025", amount: 3540000 },
    { customer: "", invoice: "106/Apr/2025-26", billDate: "29 April 2025", amount: 3540000 },
    { customer: "", invoice: "6/Apr/2025-26", billDate: "15 April 2025", amount: 3540000 },
    { customer: "", invoice: "", billDate: "29 April 2025", amount: -3540000 },
    { customer: "Quantum Consumer Solutions Private Limited", invoice: "38/Apr/2025-26", billDate: "25 April 2025", amount: 6844000 },
    { customer: "RAPG Developments Pvt. Ltd", invoice: "37/Apr/2025-26", billDate: "25 April 2025", amount: 5900000 },
    { customer: "Wholsum Foods Pvt Ltd", invoice: "40/Apr/2025-26", billDate: "25 April 2025", amount: 5900000 },
    { customer: "Nexgen Integrated Systems Private Limited", invoice: "3/Apr/2025-26", billDate: "14 April 2025", amount: 1850000 },
    { customer: "", invoice: "2/Apr/2025-26", billDate: "14 April 2025", amount: 1770000 }
  ],
  comparisonData: [
    { customer: "Covasant Technologies Private Limited", avgSales: 6990320, currentSales: 21417000, trend: "up" },
    { customer: "Morphis Management Services LLP", avgSales: 15265000, currentSales: 15143000, trend: "down" },
    { customer: "FynDNA Techcorp Private Limited", avgSales: 10030000, currentSales: 10030000, trend: "same" },
    { customer: "enParadigm Performance Solutions Pvt Ltd", avgSales: 3540000, currentSales: 7080000, trend: "up" },
    { customer: "Quantum Consumer Solutions Private Limited", avgSales: 4689000, currentSales: 6844000, trend: "up" },
    { customer: "RAPG Developments Pvt. Ltd", avgSales: 5900000, currentSales: 5900000, trend: "same" },
    { customer: "Wholsum Foods Pvt Ltd", avgSales: 5900000, currentSales: 5900000, trend: "same" },
    { customer: "Nexgen Integrated Systems Private Limited", avgSales: 1927000, currentSales: 5154000, trend: "up" },
    { customer: "Apurva Natvar Parikh & Co. Pvt. Ltd.", avgSales: 4798000, currentSales: 4720000, trend: "down" }
  ],
  customerGrowth: [
    {
      name: "Acrannolife Genomics Pvt Ltd",
      currentYear: 1062254,
      previousYear: 737000,
      percentage: 44
    },
    {
      name: "Mukul Deora",
      currentYear: 1038400,
      previousYear: 952000,
      percentage: 9
    },
    {
      name: "Acalpo Pte Ltd",
      currentYear: 861786,
      previousYear: 828000,
      percentage: 4
    },
    {
      name: "A-1 Fence Products Company Pvt...",
      currentYear: 702100,
      previousYear: 545000,
      percentage: 33
    },
    {
      name: "AGD Biomedicals Pvt. Ltd.",
      currentYear: 545160,
      previousYear: 520000,
      percentage: 5
    },
    {
      name: "Annova Solutions Private Limited",
      currentYear: 424800,
      previousYear: 440000,
      percentage: -4
    },
    {
      name: "ABILITIES INDIA PISTONS & RINGS LTD",
      currentYear: 283200,
      previousYear: 270000,
      percentage: 5
    },
    {
      name: "Ana International Pte Ltd",
      currentYear: 240000,
      previousYear: 240000,
      percentage: 0
    },
    {
      name: "Archimedis Digital Private Limited",
      currentYear: 177000,
      previousYear: 177000,
      percentage: 0
    },
    {
      name: "9IDE SOLUTIONS PRIVATE LIMI...",
      currentYear: 37674,
      previousYear: 0,
      percentage: 100
    },
    {
      name: "Ahlsburg Commercial Office Private...",
      currentYear: -12250,
      previousYear: 0,
      percentage: -100
    }
  ],
  salesPersonData: [
    { name: "Bharti", sales: 2800000 },
    { name: "Shivam Devi", sales: 2500000 },
    { name: "Chintan Shah", sales: 2100000 },
    { name: "Sachin Singh", sales: 1800000 },
    { name: "Hitesh Kothari", sales: 1800000 },
    { name: "Dinesh Jain", sales: 1600000 },
    { name: "Paresh Panchal", sales: 1400000 },
    { name: "Sachin Vyas", sales: 1100000 },
    { name: "Pranay Sheth", sales: 1100000 },
    { name: "Tanuj", sales: 1100000 },
    { name: "Gaurav Kumar", sales: 900000 },
    { name: "Rajesh Talwar", sales: 900000 },
    { name: "Mukesh Jain", sales: 800000 },
    { name: "Soumitry Rath", sales: 800000 },
    { name: "Suman Sen", sales: 800000 },
    { name: "Mani Agarwal", sales: 700000 },
    { name: "Ramesh Gupta", sales: 600000 },
    { name: "Abhijeya Kumar", sales: 600000 },
    { name: "K. Rangappa", sales: 600000 },
    { name: "Mahik", sales: 500000 },
    { name: "Dhruv", sales: 500000 },
    { name: "Shilpa Nair", sales: 500000 },
    { name: "Jay Desai", sales: 500000 },
    { name: "Mukesh", sales: 400000 },
    { name: "Smith", sales: 300000 },
    { name: "Rishi", sales: 300000 },
    { name: "Suma Chatter", sales: 300000 },
    { name: "Rajesh Malkar", sales: 200000 },
    { name: "Balakrishna Kau", sales: 200000 },
    { name: "Jagadish", sales: 200000 },
    { name: "Milan Patel", sales: 100000 },
    { name: "Prahlad Patel", sales: 100000 },
    { name: "Pradeep Sharma", sales: 100000 }
  ]
}

export default function SalesPage2() {
  const [dashboardData] = useState(sampleData)
  const currentDate = new Date("2025-09-23T12:46:00Z")
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")
  const [selectedMonth, setSelectedMonth] = useState<number>(9)
  const [selectedYear, setSelectedYear] = useState<number>(2025)
  const [lastUpdated] = useState<Date>(new Date("2025-09-23T12:51:36Z"))

  // Currency formatting functions
  const scaleValue = (value: number): number => {
    switch (currencyFormat) {
      case "thousands":
        return value / 1000
      case "lakhs":
        return value / 100000
      case "crores":
        return value / 10000000
      default:
        return value
    }
  }

  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (Math.abs(value) / 1000).toFixed(2) + "K"
      case "lakhs":
        return (Math.abs(value) / 100000).toFixed(2) + "L"
      case "crores":
        return (Math.abs(value) / 10000000).toFixed(2) + "Cr"
      default:
        return new Intl.NumberFormat('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        }).format(Math.abs(value))
    }
  }

  const getScaleSuffix = (format: CurrencyFormat): string => {
    switch (format) {
      case "thousands":
        return "K"
      case "lakhs":
        return "L"
      case "crores":
        return "Cr"
      default:
        return ""
    }
  }

  // Month and year options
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

  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

  // Format customer growth data with currency scaling based on current filters
  const formattedCustomerGrowth = dashboardData.customerGrowth.map(item => ({
    name: item.name,
    currentYear: scaleValue(item.currentYear),
    previousYear: scaleValue(item.previousYear),
    percentage: item.percentage
  }))

  // Format salesperson data with currency scaling
  const formattedSalesPersonData = dashboardData.salesPersonData.map(item => ({
    name: item.name,
    sales: scaleValue(item.sales)
  }))

  const handleRefresh = () => {
    console.log('Refreshing data for:', { selectedMonth, selectedYear, currencyFormat })
  }

  const TrendIcon = ({ trend }) => {
    if (trend === "up") return <ArrowUp className="w-4 h-4 text-green-600" />;
    if (trend === "down") return <ArrowDown className="w-4 h-4 text-red-600" />;
    return null;
  }

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      {/* Header with Filters */}
      <div className="bg-white rounded-lg shadow-sm border mb-4 p-4">
        <div className="flex items-center justify-between">
          {/* Left side - Last updated */}
          <div className="flex items-center text-sm text-gray-600">
            <span>Last updated: {lastUpdated.toLocaleDateString('en-US', { 
              month: 'numeric', 
              day: 'numeric', 
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
              second: '2-digit',
              hour12: true
            })}</span>
          </div>

          {/* Right side - Filters */}
          <div className="flex items-center gap-4">
            {/* Calendar icon */}
            <Calendar className="w-5 h-5 text-gray-500" />

            {/* Year Selector */}
            <select 
              value={selectedYear} 
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[80px]"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            {/* Month Selector */}
            <select 
              value={selectedMonth} 
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
            >
              {months.map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>

            {/* Currency Symbol */}
            <span className="text-lg font-semibold text-gray-600">$</span>

            {/* Currency Format Selector */}
            <select 
              value={currencyFormat} 
              onChange={(e) => setCurrencyFormat(e.target.value as CurrencyFormat)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
            >
              <option value="none">None</option>
              <option value="thousands">Thousands</option>
              <option value="lakhs">Lakhs</option>
              <option value="crores">Crores</option>
            </select>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Sales for Current Month - Drill Down Table */}
        <DrillDownTable
          data={dashboardData.currentMonthSales.map((row, index) => ({
            id: index,
            customerName: row.customer || "N/A",
            invoiceNumber: "",
            billDate: "",
            totalAmount: "",
            children: [{
              id: `${index}-0`,
              customerName: "",
              invoiceNumber: row.invoice || "N/A",
              billDate: row.billDate,
              totalAmount: row.amount
            }]
          }))}
          columns={[
            { 
              key: "customerName", 
              label: "Customer Name", 
              align: "left",
              render: (value) => value || ""
            },
            { 
              key: "invoiceNumber", 
              label: "Invoice Number", 
              align: "left",
              render: (value) => value || ""
            },
            { 
              key: "billDate", 
              label: "Bill Date", 
              align: "left",
              render: (value) => value || ""
            },
            { 
              key: "totalAmount", 
              label: `Sum of Total Amount (${getScaleSuffix(currencyFormat)})`, 
              align: "right",
              render: (value) => value ? `${value < 0 ? '-' : ''}${formatCurrency(Math.abs(value))}` : ""
            }
          ]}
          title="Sales for Current Month"
          colorTheme="purple"
          maxHeight="500px"
          maxItems={16}
          emptyMessage="No sales data available"
          formatNumber={(num) => formatCurrency(num)}
        />

        {/* Avg Sales vs Current Month Sales - Drill Down Table */}
        <DrillDownTable
          data={dashboardData.comparisonData.map((row, index) => ({
            id: index,
            customerName: row.customer,
            avgSales: "",
            currentSales: "",
            trend: "",
            children: [{
              id: `${index}-0`,
              customerName: "",
              avgSales: row.avgSales,
              currentSales: row.currentSales,
              trend: row.trend
            }]
          }))}
          columns={[
            { 
              key: "customerName", 
              label: "Customer Name", 
              align: "left",
              render: (value) => value || ""
            },
            { 
              key: "avgSales", 
              label: `Avg Sales - Last 3 Months (${getScaleSuffix(currencyFormat)})`, 
              align: "right",
              render: (value) => value ? formatCurrency(value) : ""
            },
            { 
              key: "currentSales", 
              label: `Current Month Sales (${getScaleSuffix(currencyFormat)})`, 
              align: "right",
              render: (value, row) => value ? (
                <div className="flex items-center justify-end">
                  <span className="font-mono mr-1">{formatCurrency(value)}</span>
                  <TrendIcon trend={row.trend} />
                </div>
              ) : ""
            }
          ]}
          title="Avg Sales vs Current Month Sales (Customer-wise)"
          colorTheme="purple"
          maxHeight="500px"
          maxItems={9}
          emptyMessage="No comparison data available"
          formatNumber={(num) => formatCurrency(num)}
        />

        {/* Customer Sales Growth Chart */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <h3 className="text-white text-center text-base font-medium underline">
              Customer Sales Growth: Current vs Previous Year
            </h3>
          </div>
          <div className="p-4 h-96">
            <ChartZoomWrapper>
              <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={formattedCustomerGrowth} 
                    margin={{ top: 40, right: 30, left: 40, bottom: 40 }} 
                    barCategoryGap="20%"
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                    
                    <XAxis 
                      dataKey="name" 
                      height={80}
                      interval={0}
                      tickLine={false}
                      axisLine={false}
                      tick={<CustomXAxisTick />}
                      label={{ value: 'customer_name', position: 'insideBottom', offset: -25, style: { fill: '#666', fontSize: 12 } }}
                    />
                    
                    <YAxis 
                      tickFormatter={(value) => `${Number(value).toFixed(0)}${getScaleSuffix(currencyFormat)}`}
                      width={80}
                      tick={{ fontSize: 12 }}
                      stroke="#666"
                      allowDecimals={false}
                      tickCount={5}
                      domain={['auto', 'auto']}
                      label={{ value: 'Amount', angle: -90, position: 'insideLeft', textAnchor: 'middle', style: { fill: '#666', fontSize: 12 } }}
                    />

                    <Tooltip 
                      formatter={(value) => `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                      cursor={{ fill: 'rgba(233, 213, 255, 0.4)' }}
                    />
                    
                    <Bar 
                      dataKey="previousYear" 
                      fill="#c4b5fd"
                      name="Previous Year"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={40}
                    >
                      <LabelList
                        dataKey="percentage"
                        content={(props) => {
                          const { x, y, width, height, value } = props;

                          if (value === null || isNaN(value) || height < 15) {
                            return null;
                          }

                          const isPositive = value >= 0;
                          const color = isPositive ? '#16a34a' : '#dc2626';

                          const labelX = x + width / 2;
                          const labelY = y - 12;

                          return (
                            <g transform={`translate(${labelX}, ${labelY})`}>
                              <rect x="-18" y="2" width="40" height="20" rx="4" fill="white" stroke={color} strokeWidth="1" />
                              <text x="0" y="12" textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="bold" fill={color}>
                                {`${Math.round(value)}%`}
                                <tspan dx="3">{isPositive ? '▲' : '▼'}</tspan>
                              </text>
                            </g>
                          );
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartZoomWrapper>
            
            <div className="flex justify-center mt-6 space-x-8 border-t pt-4">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-[#6d28d9] rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Current Year</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-[#c4b5fd] rounded mr-2"></div>
                <span className="text-sm font-medium text-gray-700">Previous Year</span>
              </div>
            </div>
          </div>
        </div>

        {/* Salesperson Sales for Current Month */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div style={{ backgroundColor: '#7E22CF' }} className="py-3 rounded-t-lg">
            <h3 className="text-white text-center text-base font-medium">
              Salesperson Sales for Current Month
            </h3>
          </div>
          <div className="p-4 h-96">
            <ChartZoomWrapper>
              <div className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={formattedSalesPersonData} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 100 }}
                    barGap={4}
                    barCategoryGap={8}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      angle={-45}
                      textAnchor="end"
                      height={120}
                      interval={0}
                      fontSize={10}
                      stroke="#666"
                      padding={{ left: 10, right: 10 }}
                      label={{ value: 'Salesperson Name', position: 'insideBottom', offset: -75, style: { fill: '#666', fontSize: 12 } }}
                    />
                    <YAxis 
                      tickFormatter={(value) => `${Number(value).toFixed(0)}${getScaleSuffix(currencyFormat)}`}
                      width={80}
                      fontSize={12}
                      stroke="#666"
                      allowDecimals={false}
                      label={{ value: 'Sales Amount', angle: -90, position: 'insideLeft', textAnchor: 'middle', style: { fill: '#666', fontSize: 12 }, dy: 55 }}
                    />
                    <Tooltip
                      formatter={(value) => `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #ccc',
                        borderRadius: '4px',
                        padding: '8px'
                      }}
                    />
                    <Bar 
                      dataKey="sales" 
                      fill="#7c3aed"
                      radius={[2, 2, 0, 0]}
                      maxBarSize={20}
                    >
                      <LabelList
                        dataKey="sales"
                        position="top"
                        formatter={(value) => `${Number(value).toFixed(1)}${getScaleSuffix(currencyFormat)}`}
                        content={({ x, y, width, height, value }) => {
                          if (
                            value === undefined ||
                            isNaN(Number(x)) ||
                            isNaN(Number(y)) ||
                            isNaN(Number(width)) ||
                            isNaN(Number(height)) ||
                            Number(height) < 10
                          ) return null;
                          return (
                            <g>
                              <text
                                x={Number(x) + Number(width) / 2}
                                y={Number(y) - 10}
                                fill="#666"
                                textAnchor="middle"
                                fontSize={10}
                                fontWeight="bold"
                                dominantBaseline="auto"
                              >
                                {`${Number(value).toFixed(1)}${getScaleSuffix(currencyFormat)}`}
                              </text>
                            </g>
                          );
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartZoomWrapper>
          </div>
        </div>

        {/* Data Summary */}
        <div className="bg-white border border-gray-300 p-3 rounded-lg">
          <div className="text-xs text-gray-600">
            Data Summary: 
            <span className="ml-2">Current Month Sales: {dashboardData.currentMonthSales.length} records</span>
            <span className="ml-4">Customer Comparisons: {dashboardData.comparisonData.length} customers</span>
            <span className="ml-4">Sales Team: {dashboardData.salesPersonData.length} members</span>
            <span className="ml-4">
              Total Current Month Revenue: {formatCurrency(dashboardData.currentMonthSales.reduce((sum, item) => sum + item.amount, 0))}
            </span>
            <span className="ml-4">
              Top Performer: {dashboardData.salesPersonData.length > 0 ? dashboardData.salesPersonData[0].name : 'N/A'} ({dashboardData.salesPersonData.length > 0 ? formatCurrency(dashboardData.salesPersonData[0].sales) : 'N/A'})
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}