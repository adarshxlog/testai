"use client"
 
import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip } from "recharts"
import FunnelChart from "@/components/dashboards/FunnelChart"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"
import DashboardFilters, { CurrencyFormat, formatCurrency } from "../components/DashboardFilters"

 
export default function SalesPage3() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")
  const [topCustomerCount, setTopCustomerCount] = useState(5);
  const [bottomCustomerCount, setBottomCustomerCount] = useState(5); 

 
  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth,selectedYear])
 
  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getSalesDashboard(month,year)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }
 
  const generateDropdownOptions = (totalItems: number) => {
    if (totalItems <= 5) return [totalItems > 0 ? totalItems : 5];
    const options = [5, 10, 15];
    if (totalItems > 15 && options[options.length - 1] !== totalItems) {
      options.push(totalItems);
    }
    return options.filter(opt => opt <= totalItems).sort((a,b) => a-b);
  };
 
  const topCustomersData = useMemo(() => {
    const sourceData = (dashboardData?.topCustomers?.length || 0) > 0 ? dashboardData.topCustomers : [
      { customerName: "Morphis Management Services", totalSales: 7981943.62 },
      { customerName: "Procurity.AI", totalSales: 6868200.64 },
      { customerName: "FynDNA Techcorp Private Ltd", totalSales: 6018000.0 },
      { customerName: "Veeva Systems Inc.", totalSales: 4676828.57 },
      { customerName: "MARSH INDIA INSURANCE", totalSales: 3782197.0 },
      { customerName: "Quantum Solutions", totalSales: 3500000.0 },
    ];
   
    return sourceData
      .slice(0, topCustomerCount)
      .map(customer => ({
        label: customer.customerName.length > 25 ? customer.customerName.substring(0, 25) + '...' : customer.customerName,
        value: customer.totalSales,
        formattedValue: formatCurrency(customer.totalSales, currencyFormat),
        fullLabel: customer.customerName,
      }));
  }, [dashboardData, topCustomerCount, currencyFormat]);
 
  const bottomCustomersData = useMemo(() => {
    const sourceData = (dashboardData?.bottomCustomers?.length || 0) > 0 ? dashboardData.bottomCustomers : [
       
    ];
 
    return sourceData
      .slice(0, bottomCustomerCount)
      .map(customer => ({
        label: customer.customerName.length > 25 ? customer.customerName.substring(0, 25) + '...' : customer.customerName,
        value: Math.abs(customer.totalSales),
        formattedValue: formatCurrency(Math.abs(customer.totalSales), currencyFormat),
        fullLabel: customer.customerName,
      }));
  }, [dashboardData, bottomCustomerCount, currencyFormat]);
 
  const salesTypeData = useMemo(() => {
    const sourceData = (dashboardData?.topSalesTypes?.length || 0) > 0 ? dashboardData.topSalesTypes : [
        { salesType: "TNGST B2B Sales", salesTypeCount: 5615666 },
        { salesType: "Sales IGST", salesTypeCount: 5650558 },
        { salesType: "SALES ACCO", salesTypeCount: 200080924 },
        { salesType: "Sales Account", salesTypeCount: 112679414 },
        { salesType: "Sales @ 18%", salesTypeCount: 3044928 },
    ];
   
    return sourceData.map(salesType => ({
        name: salesType.salesType,
        value: salesType.salesTypeCount,
        fullName: salesType.salesType
    }));
  }, [dashboardData]);
 
  const CustomXAxisTick = (props: any) => {
    const { x, y, payload } = props
    const words = payload.value.split(' ').slice(0, 3)
   
    return (
      <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={16} textAnchor="middle" fill="#666" fontSize="12" fontFamily="Arial, sans-serif">
          {words.map((word, index) => ( <tspan key={index} x={0} dy={index === 0 ? 0 : 14}>{word}</tspan> ))}
        </text>
      </g>
    )
  }
 
  if (loading) { return ( <div className="min-h-screen p-6 flex items-center justify-center">Loading...</div> )}
  if (error) { return ( <div className="min-h-screen p-6 flex items-center justify-center">Error: {error}</div> )}
  if (!dashboardData) { return null }
 
  return (
    <div className="min-h-screen bg-gray-50 p-2">
         <DashboardFilters
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          currencyFormat={currencyFormat}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={fetchDashboardData}
          loading={loading}
          dashboardType="payables"
          />
      <div className="max-w-8xl mx-auto space-y-2">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
       
       
          <Card className="bg-white border border-gray-200  ">
            <CardHeader className="bg-purple-700 text-white py-2 flex-row items-center justify-between">
              <CardTitle className="text-lg font-medium">Top {topCustomerCount} Customers (Sales)</CardTitle>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select value={topCustomerCount.toString()} onValueChange={(val) => setTopCustomerCount(parseInt(val))}>
                    <SelectTrigger className="h-7 w-20 text-xs bg-purple-600 border-purple-500"/>
                    <SelectContent>
                        {generateDropdownOptions( (dashboardData?.topCustomers || []).length || 6 ).map(opt => (
                            <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-4 h-[350px]">
              {topCustomersData.length > 0 ? (
                 <FunnelChart data={topCustomersData} />
              ) : ( <div className="flex items-center justify-center h-full text-gray-500">No Data Available</div> )}
            </CardContent>
          </Card>
 
          <Card className="bg-white border border-gray-200  ">
             <CardHeader className="bg-purple-700 text-white py-2 flex-row items-center justify-between">
              <CardTitle className="text-lg font-medium">Bottom {bottomCustomerCount} Customers (Sales)</CardTitle>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select value={bottomCustomerCount.toString()} onValueChange={(val) => setBottomCustomerCount(parseInt(val))}>
                    <SelectTrigger className="h-7 w-20 text-xs bg-purple-600 border-purple-500"/>
                    <SelectContent>
                        {generateDropdownOptions( (dashboardData?.bottomCustomers || []).length || 6 ).map(opt => (
                            <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent className="p-4 h-[350px]">
               {bottomCustomersData.length > 0 ? (
                 <FunnelChart data={bottomCustomersData} />
              ) : ( <div className="flex items-center justify-center h-full text-gray-500">No Data Available</div> )}
            </CardContent>
          </Card>
        </div>
      
        <Card className="bg-white border border-gray-200">
          <CardHeader className="bg-purple-700 text-white py-3">
            <CardTitle className="text-center text-lg font-medium">Top Sales Types</CardTitle>
          </CardHeader>
          <CardContent className="pt-4 h-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                <XAxis dataKey="name" tick={<CustomXAxisTick />} height={80} interval={0} tickMargin={20} />
                <YAxis
                  domain={[0, 'dataMax']}
                  tickFormatter={(value) => {
                    if (value >= 1000) return (value / 1000).toFixed(0) + "K";
                    return value.toString();
                  }}
                  fontSize={10}
                />
                <Tooltip
                  formatter={(value) => [value.toLocaleString(), "Sales Count"]}
                  labelFormatter={(label) => {
                    const item = salesTypeData.find(d => d.name === label)
                    return `Sales Type: ${item ? item.fullName : label}`
                  }}
                  contentStyle={{ backgroundColor: "#fff", borderRadius: "8px" }}
                />
                <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
 