"use client";

import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Loader2, TrendingDown, Users, FileText } from "lucide-react";
import { dashboardAPI, type ReceivablesData } from "@/services/dashboard.api";

export default function ReceivablesPage3() {
  const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCustomer, setExpandedCustomer] = useState<Set<number>>(new Set())
  const [expandedSalesPerson, setExpandedSalesPerson] = useState<Set<number>>(new Set())
  const [expandedInvoiceNumber, setExpandedInvoiceNumber] = useState<Set<number>>(new Set())

  const toggleCustomer = (index: number) => {
    const newExpanded = new Set(expandedCustomer)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
      // Also collapse sales person and invoice number when customer is collapsed
      const newSalesExpanded = new Set(expandedSalesPerson)
      const newInvoiceExpanded = new Set(expandedInvoiceNumber)
      newSalesExpanded.delete(index)
      newInvoiceExpanded.delete(index)
      setExpandedSalesPerson(newSalesExpanded)
      setExpandedInvoiceNumber(newInvoiceExpanded)
    } else {
      newExpanded.add(index)
      // Auto-expand sales person and invoice number when customer is expanded
      const newSalesExpanded = new Set(expandedSalesPerson)
      const newInvoiceExpanded = new Set(expandedInvoiceNumber)
      newSalesExpanded.add(index)
      newInvoiceExpanded.add(index)
      setExpandedSalesPerson(newSalesExpanded)
      setExpandedInvoiceNumber(newInvoiceExpanded)
    }
    setExpandedCustomer(newExpanded)
  }

  const toggleSalesPerson = (index: number) => {
    const newExpanded = new Set(expandedSalesPerson)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
      // Also collapse invoice number when sales person is collapsed
      const newInvoiceExpanded = new Set(expandedInvoiceNumber)
      newInvoiceExpanded.delete(index)
      setExpandedInvoiceNumber(newInvoiceExpanded)
    } else {
      newExpanded.add(index)
    }
    setExpandedSalesPerson(newExpanded)
  }

  const toggleInvoiceNumber = (index: number) => {
    const newExpanded = new Set(expandedInvoiceNumber)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedInvoiceNumber(newExpanded)
  }

  const [cellDrilldowns, setCellDrilldowns] = useState<
    Record<
      number,
      {
        invoiceNumber: boolean;

        salesPerson: boolean;
      }
    >
  >({});

  const columnOrder: (keyof (typeof cellDrilldowns)[number])[] = [
    "salesPerson",
    "invoiceNumber",
  ];

  const toggleCell = (
    rowIndex: number,
    column: keyof (typeof cellDrilldowns)[number]
  ) => {
    setCellDrilldowns((prev) => {
      const currentRow = prev[rowIndex] || {
        invoiceNumber: true,
        billDate: true,
        age: true,
        salesPerson: true,
      };
      const newRow = { ...currentRow };
      const idx = columnOrder.indexOf(column);
      const newValue = !currentRow[column];
      newRow[column] = newValue;
      // cascade hide/show to the right for this row
      for (let i = idx + 1; i < columnOrder.length; i++) {
        newRow[columnOrder[i]] = newValue;
      }
      return { ...prev, [rowIndex]: newRow };
    });
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getReceivablesDashboard();
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching receivables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number): string => {
    if (Math.abs(value) >= 10000000) {
      return (Math.abs(value) / 10000000).toFixed(1) + "Cr";
    } else if (Math.abs(value) >= 100000) {
      return (Math.abs(value) / 100000).toFixed(1) + "L";
    } else if (Math.abs(value) >= 1000) {
      return (Math.abs(value) / 1000).toFixed(1) + "K";
    }
    return Math.abs(value).toString();
  };

  const formatDisplayValue = (value: number): string => {
    if (Math.abs(value) >= 1000000) {
      return (value / 1000000).toFixed(2);
    }
    return (value / 100000).toFixed(2);
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-6 flex items-center space-x-4">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-base font-medium text-gray-700">
            Loading receivables data...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[80vh] bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-6 text-center max-w-md">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <TrendingDown className="h-7 w-7 text-red-600" />
          </div>
          <p className="text-red-600 mb-5 font-medium">
            Error loading dashboard: {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="px-5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  // Prepare chart data (top 15 customers for better visibility)
  const chartData = dashboardData.customersWithOutstanding90
    .slice(0, 15)
    .map((customer) => ({
      name:
        customer.customerName.length > 25
          ? customer.customerName.substring(0, 25) + "..."
          : customer.customerName,
      fullName: customer.customerName,
      value: parseFloat(formatDisplayValue(customer.receivables)),
    }));

  // Prepare table data (showing customers with 100% outstanding for the table)
  const tableData = dashboardData.customersWithOutstanding90
    .slice(0, 10)
    .map((customer) => ({
      customerName: customer.customerName,
      salesPerson: "", // This data is not available in the current query
      invoiceNumber: "", // This would need a separate query to get specific invoice numbers
      totalAmount: customer.receivables.toFixed(2),
      totalOS: customer.receivables.toFixed(2),
      percentOS: "100.00%", // Since we're filtering for > 90 days, these are effectively 100% outstanding
    }));

  const maxValue = Math.max(...chartData.map((item) => item.value), 1);

  return (
    <div className="space-y-4 p-3 h-[80vh] overflow-auto">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <Card className="p-3 bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <div className="bg-red-600 text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-xs font-semibold text-center flex items-center justify-center gap-1">
              <TrendingDown className="h-3 w-3" />
              Long Due OS (&gt; 90 Days)
            </h3>
          </div>
          <div className="text-xl font-bold text-center text-red-700">
            {dashboardData.longDueMetrics.longDueOS < 0 ? "-" : ""}
            {formatCurrency(dashboardData.longDueMetrics.longDueOS)}
          </div>
          <p className="text-xs text-red-600 text-center mt-1">
            ₹{Math.abs(dashboardData.longDueMetrics.longDueOS).toLocaleString()}
          </p>
        </Card>

        <Card className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <div className="bg-blue-600 text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-xs font-semibold text-center flex items-center justify-center gap-1">
              <Users className="h-3 w-3" />
              No of Customers
            </h3>
          </div>
          <div className="text-xl font-bold text-center text-blue-700">
            {dashboardData.longDueMetrics.noOfCustomers.toLocaleString()}
          </div>
          <p className="text-xs text-blue-600 text-center mt-1">
            With outstanding &gt; 90 days
          </p>
        </Card>

        <Card className="p-3 bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <div className="bg-green-600 text-white p-2 rounded-t-lg -m-3 mb-3">
            <h3 className="text-xs font-semibold text-center flex items-center justify-center gap-1">
              <FileText className="h-3 w-3" />
              No of Invoices
            </h3>
          </div>
          <div className="text-xl font-bold text-center text-green-700">
            {dashboardData.longDueMetrics.noOfInvoices.toLocaleString()}
          </div>
          <p className="text-xs text-green-600 text-center mt-1">
            Outstanding invoices &gt; 90 days
          </p>
        </Card>
      </div>

      {/* Customers Receivables Chart */}
      <Card className="p-3">
        <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
          <h3 className="text-base font-semibold flex  justify-center">
            Customers Receivables with Outstanding &gt; 90 Days
            <p className="text-purple-100 text-xs text-center items-baseline my-auto px-1">
              (Top 15 customers)
            </p>
          </h3>
        </div>
        <div className="h-60">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 15, right: 25, left: 15, bottom: 50 }}
              >
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={70}
                  fontSize={9}
                  interval={0}
                />
                <YAxis
                  domain={[0, maxValue * 1.1]}
                  tickFormatter={(value) => `${value}M`}
                  fontSize={9}
                />
                <Bar dataKey="value" fill="#a855f7" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <TrendingDown className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">
                  No customers with outstanding receivables &gt; 90 days found
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Overdue Table */}
      <Card className="p-3">
        <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
          <h3 className="text-base font-semibold text-center">
            Top Customers with Outstanding &gt; 90 Days
          </h3>
          {/* <p className="text-purple-100 text-xs text-center">Detailed breakdown of overdue receivables</p> */}
        </div>
        <div className="overflow-x-auto" style={{ maxHeight: "180px" }}>
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="font-semibold text-xs py-2">
                  Customer Name
                </TableHead>
                <TableHead className="font-semibold text-xs py-2">
                  Sales Person - Name
                </TableHead>
                <TableHead className="font-semibold text-xs py-2">
                  Invoice Number
                </TableHead>
                <TableHead className="font-semibold text-xs py-2 text-right">
                  Total Amount
                </TableHead>
                <TableHead className="font-semibold text-xs py-2 text-right">
                  Total OS
                </TableHead>
                <TableHead className="font-semibold text-xs py-2 text-right">
                  %_OS ▲
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tableData.length > 0 ? (
                tableData.map((row, index) => (
                  <TableRow key={index} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-xs py-1.5" title={row.customerName}>
                      <div className="flex items-center">
                        <button 
                          className="mr-2 font-bold text-sm hover:bg-gray-200 px-1 rounded"
                          onClick={() => toggleCustomer(index)}
                        >
                          {expandedCustomer.has(index) ? '−' : '+'}
                        </button>
                        {row.customerName.length > 25
                          ? row.customerName.substring(0, 25) + "..."
                          : row.customerName}
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-500 text-xs py-1.5">
                      {expandedCustomer.has(index) ? (
                        <div className="flex items-center">
                          <button 
                            className="mr-2 font-bold text-sm hover:bg-gray-200 px-1 rounded"
                            onClick={() => toggleSalesPerson(index)}
                          >
                            {expandedSalesPerson.has(index) ? '−' : '+'}
                          </button>
                          {row.salesPerson || 'Not Available'}
                        </div>
                      ) : ''}
                    </TableCell>
                    <TableCell className="text-gray-500 text-xs py-1.5">
                      {expandedCustomer.has(index) && expandedSalesPerson.has(index) ? (row.invoiceNumber || 'Multiple') : ''}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs py-1.5">
                      ₹{parseFloat(row.totalAmount).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs py-1.5">
                      ₹{parseFloat(row.totalOS).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right text-red-600 font-semibold text-xs py-1.5">
                      {row.percentOS}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-6 text-gray-500"
                  >
                    <FileText className="h-10 w-10 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">
                      No overdue receivables data available
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Data Summary */}
      <div className="bg-white border border-gray-300 p-2 rounded">
        <div className="text-xs text-gray-600">
          <span className="font-medium text-gray-800">Data Summary:</span>
          <span className="ml-2">
            Long Due Amount: ₹
            {Math.abs(dashboardData.longDueMetrics.longDueOS).toLocaleString()}
          </span>
          <span className="ml-4">
            Customers:{" "}
            {dashboardData.longDueMetrics.noOfCustomers.toLocaleString()}
          </span>
          <span className="ml-4">
            Invoices:{" "}
            {dashboardData.longDueMetrics.noOfInvoices.toLocaleString()}
          </span>
          <span className="ml-4">
            Customer Records: {dashboardData.customersWithOutstanding90.length}
          </span>
        </div>
      </div>
    </div>
  );
}
