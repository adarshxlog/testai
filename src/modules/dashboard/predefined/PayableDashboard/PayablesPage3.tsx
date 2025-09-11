"use client";

import React, { useState, useEffect } from "react";
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api";
import {
  Loader2,
  FileText,
  Calendar,
  DollarSign,
  Building2,
} from "lucide-react";

export default function PayablesPage3() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());
  const [cellDrilldowns, setCellDrilldowns] = useState<
    Record<
      number,
      {
        invoiceNumber: boolean;
        billDate: boolean;
        age: boolean;
      }
    >
  >({});

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const toggleRow = (index: number): void => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  const columnOrder: (keyof (typeof cellDrilldowns)[number])[] = [
    "invoiceNumber",
    "billDate",
    "age",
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

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getPayablesDashboard();
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching payables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatNumber = (num: number): string => {
    if (num === 0) return "";
    return num.toLocaleString();
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateString;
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
            <p className="text-sm text-gray-500">
              Fetching detailed records...
            </p>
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
          <h3 className="font-semibold text-gray-900 mb-2">
            No Data Available
          </h3>
          <p className="text-gray-500 text-sm">
            No detailed payables records found
          </p>
        </div>
      </div>
    );
  }

  const payablesData = dashboardData.detailedPayables;

  return (
    <div className="h-[78vh] bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="h-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">Detailed Payables</h2>
              <p className="text-blue-100 text-sm">
                {payablesData.length} records
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              {/* <DollarSign className="h-4 w-4" /> */}
              <span>
                Total:{" "}
                {formatNumber(
                  payablesData.reduce((sum, row) => sum + row.total, 0)
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="min-w-[1200px]">
            <table className="w-full">
              <thead className="sticky top-0 bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="w-8 px-4 py-3"></th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-4 w-4" />
                      <span>Vendor</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4" />
                      <span>Invoice</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Bill Date</span>
                    </div>
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Age
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Invoice Amount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-red-600 uppercase tracking-wider">
                    &gt;90 Days
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-green-600 uppercase tracking-wider">
                    0-30 Days
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-yellow-600 uppercase tracking-wider">
                    30-60 Days
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-orange-600 uppercase tracking-wider">
                    60-90 Days
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payablesData.map((row, index) => {
                  const drill = cellDrilldowns[index] || {
                    invoiceNumber: true,
                    billDate: true,
                    age: true,
                  };

                  return (
                    <React.Fragment key={index}>
                      <tr
                        className="hover:bg-blue-50/50 transition-colors duration-150 cursor-pointer"
                        onClick={() => toggleRow(index)}
                      >
                        <td className="px-4 py-3 text-center">
                          {expandedRows.has(index) ? (
                            <span className="inline-block h-4 w-4 font-bold text-lg">
                              −
                            </span>
                          ) : (
                            <span className="inline-block h-4 w-4 font-bold text-lg">
                              +
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="min-w-0 flex-1">
                            <p
                              className="text-sm font-medium text-gray-900 truncate"
                              title={row.vendorName}
                            >
                              {row.vendorName.length > 25
                                ? row.vendorName.substring(0, 25) + "..."
                                : row.vendorName}
                            </p>
                          </div>
                        </td>

                        {/* Invoice Number cell */}
                        {/* <td className="px-4 py-3">
                          {expandedRows.has(index) ? (
                            <div className="flex items-center">
                              <button 
                                className="mr-2 text-sm font-medium text-gray-900 hover:bg-gray-200 px-1 rounded"
                                onClick={(e) => { e.stopPropagation(); toggleCell(index, 'invoiceNumber') }}
                              >
                                {drill.invoiceNumber ? '−' : '+'}
                              </button>
                              {drill.invoiceNumber ? row.invoiceNumber : row.invoiceNumber}
                            </div>
                          ) : ''}
                        </td> */}
                        <td className="px-4 py-3">
                          {expandedRows.has(index) ? (
                            <div className="flex items-center">
                              <button
                                className="mr-2 text-sm font-medium text-gray-900 hover:bg-gray-200 px-1 rounded"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCell(index, "invoiceNumber");
                                }}
                              >
                                {drill.invoiceNumber ? "−" : "+"}
                              </button>
                              <p
                                className="text-sm font-medium text-gray-900 truncate"
                                title={row.invoiceNumber}
                              >
                                {row.invoiceNumber}
                              </p>
                            </div>
                          ) : null}
                        </td>

                        {/* Bill Date cell */}
                        <td className="px-4 py-3">
                          {expandedRows.has(index) && drill.invoiceNumber ? (
                            <div className="flex items-center">
                              <button
                                className="mr-2 font-medium text-sm hover:bg-gray-200 px-1 rounded"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCell(index, "billDate");
                                }}
                              >
                                {drill.billDate ? "−" : "+"}
                              </button>
                              <p
                                className="text-sm font-medium text-gray-900 truncate"
                                title={formatDate(row.billDate)}
                              >
                                {formatDate(row.billDate)}
                              </p>
                            </div>
                          ) : null}
                        </td>

                        {/* Age cell */}
                        <td className="px-4 py-3 text-center">
                          {expandedRows.has(index) &&
                          drill.invoiceNumber &&
                          drill.billDate ? (
                            <div className="flex items-center justify-center">
                              <button
                                className="mr-2 font-medium text-sm hover:bg-gray-200 px-1 rounded"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCell(index, "age");
                                }}
                              >
                                {drill.age ? "−" : "+"}
                              </button>
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                                  row.age > 90
                                    ? "bg-red-100 text-red-800"
                                    : row.age > 60
                                    ? "bg-orange-100 text-orange-800"
                                    : row.age > 30
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-green-100 text-green-800"
                                }`}
                              >
                                {row.age} days
                              </span>
                            </div>
                          ) : null}
                        </td>

                        {/* Invoice Amount cell */}
                        <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                          {expandedRows.has(index) &&
                          drill.invoiceNumber &&
                          drill.billDate &&
                          drill.age
                            ? `₹${formatNumber(row.invoiceAmount)}`
                            : ""}
                        </td>

                        <td className="px-4 py-3 text-right text-sm text-red-600 font-medium">
                          {row.moreThan90Days > 0
                            ? `₹${formatNumber(row.moreThan90Days)}`
                            : ""}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-green-600 font-medium">
                          {row.zeroTo30Days > 0
                            ? `₹${formatNumber(row.zeroTo30Days)}`
                            : ""}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-yellow-600 font-medium">
                          {row.thirtyTo60Days > 0
                            ? `₹${formatNumber(row.thirtyTo60Days)}`
                            : ""}
                        </td>
                        <td className="px-4 py-3 text-right text-sm text-orange-600 font-medium">
                          {row.sixtyTo90Days > 0
                            ? `₹${formatNumber(row.sixtyTo90Days)}`
                            : ""}
                        </td>
                        <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">
                          ₹{formatNumber(row.total)}
                        </td>
                      </tr>
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-gray-600">
              <span className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>{payablesData.length} Records</span>
              </span>
              <span className="flex items-center space-x-1">
                {/* <DollarSign className="h-4 w-4" /> */}
                <span>
                  Total Outstanding: ₹
                  {formatNumber(
                    payablesData.reduce((sum, row) => sum + row.total, 0)
                  )}
                </span>
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-xs text-gray-500">&gt;90 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-xs text-gray-500">60-90 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="text-xs text-gray-500">30-60 Days</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-500">0-30 Days</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
