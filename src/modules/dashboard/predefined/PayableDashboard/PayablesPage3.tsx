// "use client"
 
// import { useState, useEffect, useMemo } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { XAxis, YAxis, ResponsiveContainer, LineChart, Line, Tooltip } from "recharts"
// import FunnelChart from "@/components/dashboard/FunnelChart"
// import { dashboardAPI, SalesData } from "@/services/dashboard.api"

// import DashboardFilters, { CurrencyFormat, formatCurrency } from "../components/DashboardFilters"

 
// export default function SalesPage3() {
//   const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState<string | null>(null)
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
//   const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
//   const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("thousands")
//   const [topCustomerCount, setTopCustomerCount] = useState(5);
//   const [bottomCustomerCount, setBottomCustomerCount] = useState(5); 

 
//   useEffect(() => {
//     fetchDashboardData()
//   }, [selectedMonth,selectedYear])
 
//   const fetchDashboardData = async () => {
//     try {
//       setLoading(true)
//       setError(null)
//       const month = selectedMonth === 0 ? undefined : selectedMonth
//       const year = selectedYear === 0 ? undefined : selectedYear
//       const response = await dashboardAPI.getSalesDashboard(month,year)
//       setDashboardData(response.data)
//     } catch (err: any) {
//       setError(err.message || 'Failed to load dashboard data')
//       console.error('Error fetching sales dashboard:', err)
//     } finally {
//       setLoading(false)
//     }
//   }
 
//   const generateDropdownOptions = (totalItems: number) => {
//     if (totalItems <= 5) return [totalItems > 0 ? totalItems : 5];
//     const options = [5, 10, 15];
//     if (totalItems > 15 && options[options.length - 1] !== totalItems) {
//       options.push(totalItems);
//     }
//     return options.filter(opt => opt <= totalItems).sort((a,b) => a-b);
//   };
 
//   const topCustomersData = useMemo(() => {
//     const sourceData = (dashboardData?.topCustomers?.length || 0) > 0 ? dashboardData.topCustomers : [
//       { customerName: "Morphis Management Services", totalSales: 7981943.62 },
//       { customerName: "Procurity.AI", totalSales: 6868200.64 },
//       { customerName: "FynDNA Techcorp Private Ltd", totalSales: 6018000.0 },
//       { customerName: "Veeva Systems Inc.", totalSales: 4676828.57 },
//       { customerName: "MARSH INDIA INSURANCE", totalSales: 3782197.0 },
//       { customerName: "Quantum Solutions", totalSales: 3500000.0 },
//     ];
   
//     return sourceData
//       .slice(0, topCustomerCount)
//       .map(customer => ({
//         label: customer.customerName.length > 25 ? customer.customerName.substring(0, 25) + '...' : customer.customerName,
//         value: customer.totalSales,
//         fullLabel: customer.customerName,
//       }));
//   }, [dashboardData, topCustomerCount]);
 
//   const bottomCustomersData = useMemo(() => {
//     const sourceData = (dashboardData?.bottomCustomers?.length || 0) > 0 ? dashboardData.bottomCustomers : [
       
//     ];
 
//     return sourceData
//       .slice(0, bottomCustomerCount)
//       .map(customer => ({
//         label: customer.customerName.length > 25 ? customer.customerName.substring(0, 25) + '...' : customer.customerName,
//         value: Math.abs(customer.totalSales),
//         fullLabel: customer.customerName,
//       }));
//   }, [dashboardData, bottomCustomerCount]);
 
//   const salesTypeData = useMemo(() => {
//     const sourceData = (dashboardData?.topSalesTypes?.length || 0) > 0 ? dashboardData.topSalesTypes : [
//         { salesType: "TNGST B2B Sales", salesTypeCount: 5615666 },
//         { salesType: "Sales IGST", salesTypeCount: 5650558 },
//         { salesType: "SALES ACCO", salesTypeCount: 200080924 },
//         { salesType: "Sales Account", salesTypeCount: 112679414 },
//         { salesType: "Sales @ 18%", salesTypeCount: 3044928 },
//     ];
   
//     return sourceData.map(salesType => ({
//         name: salesType.salesType,
//         value: salesType.salesTypeCount,
//         fullName: salesType.salesType
//     }));
//   }, [dashboardData]);
 
//   const CustomXAxisTick = (props: any) => {
//     const { x, y, payload } = props
//     const words = payload.value.split(' ').slice(0, 3)
   
//     return (
//       <g transform={`translate(${x},${y})`}>
//         <text x={0} y={0} dy={16} textAnchor="middle" fill="#666" fontSize="12" fontFamily="Arial, sans-serif">
//           {words.map((word, index) => ( <tspan key={index} x={0} dy={index === 0 ? 0 : 14}>{word}</tspan> ))}
//         </text>
//       </g>
//     )
//   }
 
//   if (loading) { return ( <div className="min-h-screen p-6 flex items-center justify-center">Loading...</div> )}
//   if (error) { return ( <div className="min-h-screen p-6 flex items-center justify-center">Error: {error}</div> )}
//   if (!dashboardData) { return null }
 
//   return (
//     <div className="min-h-screen bg-gray-50 p-2">
//          <DashboardFilters
//           selectedYear={selectedYear}
//           selectedMonth={selectedMonth}
//           currencyFormat={currencyFormat}
//           onYearChange={setSelectedYear}
//           onMonthChange={setSelectedMonth}
//           onCurrencyFormatChange={setCurrencyFormat}
//           onRefresh={fetchDashboardData}
//           loading={loading}
//           dashboardType="payables"
//           />
//       <div className="max-w-8xl mx-auto space-y-6">
//         <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
       
       
//           <Card className="bg-white border border-gray-200 ">
//             <CardHeader className="bg-purple-700 text-white py-2 flex-row items-center justify-between">
//               <CardTitle className="text-lg font-medium">Top {topCustomerCount} Customers (Sales)</CardTitle>
//               <div className="flex items-center gap-2">
//                 <label className="text-xs">Show:</label>
//                 <Select value={topCustomerCount.toString()} onValueChange={(val) => setTopCustomerCount(parseInt(val))}>
//                     <SelectTrigger className="h-7 w-20 text-xs bg-purple-600 border-purple-500"/>
//                     <SelectContent>
//                         {generateDropdownOptions( (dashboardData?.topCustomers || []).length || 6 ).map(opt => (
//                             <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
//                         ))}
//                     </SelectContent>
//                 </Select>
//               </div>
//             </CardHeader>
//             <CardContent className="p-4 min-h-[550px]">
//               {topCustomersData.length > 0 ? (
//                  <FunnelChart data={topCustomersData} />
//               ) : ( <div className="flex items-center justify-center h-full text-gray-500">No Data Available</div> )}
//             </CardContent>
//           </Card>
 
//           <Card className="bg-white border border-gray-200  ">
//              <CardHeader className="bg-purple-700 text-white py-2 flex-row items-center justify-between">
//               <CardTitle className="text-lg font-medium">Bottom {bottomCustomerCount} Customers (Sales)</CardTitle>
//               <div className="flex items-center gap-2">
//                 <label className="text-xs">Show:</label>
//                 <Select value={bottomCustomerCount.toString()} onValueChange={(val) => setBottomCustomerCount(parseInt(val))}>
//                     <SelectTrigger className="h-7 w-20 text-xs bg-purple-600 border-purple-500"/>
//                     <SelectContent>
//                         {generateDropdownOptions( (dashboardData?.bottomCustomers || []).length || 6 ).map(opt => (
//                             <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
//                         ))}
//                     </SelectContent>
//                 </Select>
//               </div>
//             </CardHeader>
//             <CardContent className="p-4 h-[550px]">
//                {bottomCustomersData.length > 0 ? (
//                  <FunnelChart data={bottomCustomersData} />
//               ) : ( <div className="flex items-center justify-center h-full text-gray-500">No Data Available</div> )}
//             </CardContent>
//           </Card>
//         </div>
      
//         <Card className="bg-white border border-gray-200">
//           <CardHeader className="bg-purple-700 text-white py-3">
//             <CardTitle className="text-center text-lg font-medium">Top Sales Types</CardTitle>
//           </CardHeader>
//           <CardContent className="pt-4 h-[330px]">
//             <ResponsiveContainer width="100%" height="100%">
//               <LineChart data={salesTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
//                 <XAxis dataKey="name" tick={<CustomXAxisTick />} height={80} interval={0} tickMargin={20} />
//                 <YAxis
//                   domain={[0, 'dataMax']}
//                   tickFormatter={(value) => {
//                     if (value >= 1000) return (value / 1000).toFixed(0) + "K";
//                     return value.toString();
//                   }}
//                   fontSize={10}
//                 />
              
//                 <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} />
//               </LineChart>
//             </ResponsiveContainer>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   )
// }
 "use client";

import React, { useState, useEffect, useMemo } from "react";
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api";
import {
  Loader2,
  FileText,
  Building2,
  Calendar,
  Clock,
} from "lucide-react";
import DrillDownTable from "@/components/common/DrillDownTable";
import DashboardFilters, { formatCurrency, type CurrencyFormat } from '../components/DashboardFilters';

export default function PayablesPage3() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // filters
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [month, setMonth] = useState<number>(9); // September
  const [vendor, setVendor] = useState<string>("All");
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>('thousands');
  // Fetch data on filter changes
  useEffect(() => {
    fetchDashboardData();
  }, [year, month, vendor]);

  // Helper function to format date
  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB');
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getPayablesDashboard(
        month === 0 ? undefined : month,
        year
      );
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err?.message || "Failed to load dashboard data");
      console.error("Error fetching payables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };



  if (loading) {
    return (
      <div className="h-[78vh] flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="flex flex-col items-center space-y-4 p-8 bg-white rounded-2xl shadow-lg">
          <div className="relative">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <div className="absolute inset-0 h-8 w-8 animate-ping rounded-full bg-blue-200 opacity-20"></div>
          </div>
          <div className="text-center">
            <h3 className="font-semibold text-gray-900 mb-1">
              Loading Payables Data
            </h3>
            <p className="text-sm text-gray-500">Fetching detailed records...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[78vh] flex items-center justify-center bg-gradient-to-br from-slate-50 to-red-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">
            Unable to Load Data
          </h3>
          <p className="text-red-600 mb-6 text-sm">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData || !dashboardData.detailedPayables) {
    return (
      <div className="h-[78vh] flex items-center justify-center bg-gradient-to-br from-slate-50 to-gray-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">No Data Available</h3>
          <p className="text-gray-500 text-sm">
            No detailed payables records found
          </p>
        </div>
      </div>
    );
  }

  // Process payables data
  const payablesData = dashboardData.detailedPayables.reduce((acc, row, index) => {
    const existingVendor = acc.find((v) => v.vendorName === row.vendorName);
    if (existingVendor) {
      existingVendor.children!.push({
        id: `${existingVendor.id}-${existingVendor.children!.length}`,
        vendorName: "",
        invoiceNumber: row.invoiceNumber,
        billDate: formatDate(row.billDate),
        age: row.age,
        invoiceAmount: row.invoiceAmount,
        moreThan90Days: row.moreThan90Days,
        zeroTo30Days: row.zeroTo30Days,
        thirtyTo60Days: row.thirtyTo60Days,
        sixtyTo90Days: row.sixtyTo90Days,
        total: row.total,
      });
      const count = existingVendor.children!.length;
      existingVendor.invoiceNumber = `${count} ${
        count === 1 ? "invoice" : "invoices"
      }`;
      existingVendor.invoiceAmount += row.invoiceAmount;
      existingVendor.moreThan90Days += row.moreThan90Days;
      existingVendor.zeroTo30Days += row.zeroTo30Days;
      existingVendor.thirtyTo60Days += row.thirtyTo60Days;
      existingVendor.sixtyTo90Days += row.sixtyTo90Days;
      existingVendor.total += row.total;
    } else {
      const newVendor = {
        id: index,
        vendorName: row.vendorName,
        invoiceNumber: "1 invoice",
        billDate: "",
        age: 0,
        invoiceAmount: row.invoiceAmount,
        moreThan90Days: row.moreThan90Days,
        zeroTo30Days: row.zeroTo30Days,
        thirtyTo60Days: row.thirtyTo60Days,
        sixtyTo90Days: row.sixtyTo90Days,
        total: row.total,
        children: [
          {
            id: `${index}-0`,
            vendorName: "",
            invoiceNumber: row.invoiceNumber,
            billDate: formatDate(row.billDate),
            age: row.age,
            invoiceAmount: row.invoiceAmount,
            moreThan90Days: row.moreThan90Days,
            zeroTo30Days: row.zeroTo30Days,
            thirtyTo60Days: row.thirtyTo60Days,
            sixtyTo90Days: row.sixtyTo90Days,
            total: row.total,
          },
        ],
      };
      acc.push(newVendor);
    }
    return acc;
  }, [] as any[]);

  const totalOutstanding = payablesData.reduce(
    (sum, row) => sum + (row.total || 0),
    0
  );

  return (
    <div className="h-[78vh] bg-gray-50 p-6">
      <DashboardFilters
        selectedYear={year}
        selectedMonth={month}
        currencyFormat={currencyFormat}
        onYearChange={setYear}
        onMonthChange={setMonth}
        onCurrencyFormatChange={setCurrencyFormat}
        onRefresh={fetchDashboardData}
        loading={loading}
        dashboardType="payables"
      />

      <div className="h-full">
        <DrillDownTable
          data={payablesData}
          columns={[
            {
              key: "vendorName",
              label: "Vendor Name",
              align: "left",
              icon: Building2,
              render: (value: string) => (
                <span
                  className="font-medium text-gray-900 truncate"
                  title={value}
                >
                  {value?.length > 25 ? value.substring(0, 25) + "..." : value}
                </span>
              ),
            },
            {
              key: "invoiceNumber",
              label: "Invoice Number",
              align: "left",
              icon: FileText,
            },
            {
              key: "billDate",
              label: "Bill Date",
              align: "left",
              icon: Calendar,
            },
            {
              key: "age",
              label: "Age",
              align: "center",
              icon: Clock,
              render: (value: number) => {
                if (!value || value === 0) return "";
                return (
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                      value > 90
                        ? "bg-red-100 text-red-800"
                        : value > 60
                        ? "bg-orange-100 text-orange-800"
                        : value > 30
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {value} days
                  </span>
                );
              },
            },
            {
              key: "invoiceAmount",
              label: "Invoice Amount",
              align: "right",
              render: (value: number) => formatCurrency(value, currencyFormat),
            },
            {
              key: "moreThan90Days",
              label: ">90 Days",
              align: "right",
              className: "text-red-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value, currencyFormat) : "",
            },
            {
              key: "zeroTo30Days",
              label: "0-30 Days",
              align: "right",
              className: "text-green-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value, currencyFormat) : "",
            },
            {
              key: "thirtyTo60Days",
              label: "30-60 Days",
              align: "right",
              className: "text-yellow-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value, currencyFormat) : "",
            },
            {
              key: "sixtyTo90Days",
              label: "60-90 Days",
              align: "right",
              className: "text-orange-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value, currencyFormat) : "",
            },
            {
              key: "total",
              label: "Total",
              align: "right",
              className: "font-bold text-gray-900",
              render: (value: number) => formatCurrency(value, currencyFormat),
            },
          ]}
          title="Detailed Payables - Vendor Wise Breakdown"
          icon={FileText}
          colorTheme="blue"
          maxChildItems={10}
          maxHeight="calc(78vh - 8rem)"
          maxItems={50}
          emptyMessage="No detailed payables records found"
          emptyIcon={Building2}
          formatNumber={(n: number) => formatCurrency(n, currencyFormat)}
        />

        <div className="mt-4 bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-gray-600">
              <span className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>{payablesData.length} Records</span>
              </span>
              <span className="flex items-center space-x-1">
                <span>
                  Total Outstanding:{" "}
                  <span className="font-medium text-gray-900">
                    {formatCurrency(totalOutstanding, currencyFormat)}
                  </span>
                </span>
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-xs text-gray-500">&gt;90 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full" />
                <span className="text-xs text-gray-500">60-90 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="text-xs text-gray-500">30-60 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-xs text-gray-500">0-30 Days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}