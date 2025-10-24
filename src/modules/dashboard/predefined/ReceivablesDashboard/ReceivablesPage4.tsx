//@ts-nocheck
"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { dashboardAPI, ReceivablesData } from "@/services/dashboard.api";
import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileText,
  User,
  Receipt,
  Calendar,
  Clock,
  UserCheck,
  DollarSign,
  Plus,
  Minus,
} from "lucide-react";
import DrillDownTable from "@/components/common/DrillDownTable";
import DashboardFilters, {
  type CurrencyFormat,
} from "../components/DashboardFilters";

export default function ReceivablesPage4() {
  const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(12); // Fixed page size
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs");
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState<number>("2025");

  useEffect(() => {
    fetchDashboardData();
  }, [currentPage, selectedMonth, selectedYear]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const month = selectedMonth === 0 ? undefined : selectedMonth;
      const year = selectedYear === 0 ? undefined : selectedYear;
      const response = await dashboardAPI.getReceivablesDashboard(
        currentPage,
        pageSize,
        month,
        year
      );
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching receivables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number): string => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return "0.00";
    }
    return amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const formatDate = (dateString: string): string => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-IN");
    } catch {
      return dateString;
    }
  };

  const handlePageChange = (newPage: number) => {
    if (
      newPage >= 1 &&
      newPage <= (dashboardData?.detailedReceivablesPagination.totalPages || 1)
    ) {
      setCurrentPage(newPage);
    }
  };

  const goToFirstPage = () => handlePageChange(1);
  const goToLastPage = () =>
    handlePageChange(
      dashboardData?.detailedReceivablesPagination.totalPages || 1
    );
  const goToPrevPage = () => handlePageChange(currentPage - 1);
  const goToNextPage = () => handlePageChange(currentPage + 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading receivables data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">
            Error loading dashboard: {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData || !dashboardData.detailedReceivables) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">
            No detailed receivables data available
          </p>
        </div>
      </div>
    );
  }

  const pagination = dashboardData.detailedReceivablesPagination;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-full mx-auto">
        {/* Dashboard Filters */}
        <div className="mb-4">
          <DashboardFilters
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            currencyFormat={currencyFormat}
            onYearChange={setSelectedYear}
            onMonthChange={setSelectedMonth}
            onCurrencyFormatChange={setCurrencyFormat}
            onRefresh={fetchDashboardData}
            loading={loading}
            dashboardType="receivables"
          />
        </div>
        <DrillDownTable
          data={dashboardData.detailedReceivables.reduce((acc, row, index) => {
            const existingCustomer = acc.find(
              (customer) => customer.customerName === row.customerName
            );

            if (existingCustomer) {
              // Add current row to children
              existingCustomer.children.push({
                id: `${existingCustomer.id}-${existingCustomer.children.length}`,
                customerName: "",
                invoiceNumber: row.invoiceNumber,
                billDate: row.billDate,
                age: row.age,
                salesPersonName: row.salesPersonName,
                invoiceAmount: row.invoiceAmount,
                over90Days: row.over90Days,
                under90Days: row.under90Days,
                days0To30: row.days0To30,
                days30To60: row.days30To60,
                days60Plus: row.days60Plus,
              });

              // Update totals
              existingCustomer.invoiceAmount += row.invoiceAmount;
              existingCustomer.over90Days += row.over90Days;
              existingCustomer.under90Days += row.under90Days;
              existingCustomer.days0To30 += row.days0To30;
              existingCustomer.days30To60 += row.days30To60;
              existingCustomer.days60Plus += row.days60Plus;

              // Update invoice count display
              const count = existingCustomer.children.length;
              existingCustomer.invoiceNumber = `${count} ${
                count === 1 ? "invoice" : "invoices"
              }`;
            } else {
              // Create new customer group
              acc.push({
                id: acc.length,
                customerName: row.customerName,
                invoiceNumber: "1 invoice",
                billDate: "",
                age: "",
                salesPersonName: "",
                invoiceAmount: row.invoiceAmount,
                over90Days: row.over90Days,
                under90Days: row.under90Days,
                days0To30: row.days0To30,
                days30To60: row.days30To60,
                days60Plus: row.days60Plus,
                children: [
                  {
                    id: `${acc.length}-0`,
                    customerName: "",
                    invoiceNumber: row.invoiceNumber,
                    billDate: row.billDate,
                    age: row.age,
                    salesPersonName: row.salesPersonName,
                    invoiceAmount: row.invoiceAmount,
                    over90Days: row.over90Days,
                    under90Days: row.under90Days,
                    days0To30: row.days0To30,
                    days30To60: row.days30To60,
                    days60Plus: row.days60Plus,
                  },
                ],
              });
            }

            return acc;
          }, [])}
          columns={[
            {
              key: "customerName",
              label: "Customer Name",
              align: "left",
              render: (value) => {
                return (
                  <span
                    className="font-medium text-gray-900 truncate"
                    title={value}
                  >
                    {value.length > 25 ? value.substring(0, 25) + "..." : value}
                  </span>
                );
              },
            },
            {
              key: "invoiceNumber",
              label: "Invoice Number",
              align: "center",

              // render: (value) => <span>{value}</span>,
            },
            {
              key: "billDate",
              label: "Bill Date",
              align: "center",

              // render: (value) => <span>{formatDate(value)}</span>,
            },
            {
              key: "age",
              label: "Age",
              align: "center",

              // render: (value) => <span>{value}</span>,
              render: (value) => {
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
              key: "salesPersonName",
              label: "Sales Person",
              align: "center",

              // render: (value) => <span>{value}</span>,
            },
            {
              key: "invoiceAmount",
              label: "Invoice Amount",
              align: "right",

              render: (value) => (
                <span className="font-mono">
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
            {
              key: "over90Days",
              label: "> 90 Days",
              align: "right",

              render: (value) => (
                <span
                  className={`font-mono ${
                    value > 0
                      ? "text-red-600"
                      : value < 0
                      ? "text-blue-600"
                      : ""
                  }`}
                >
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
            {
              key: "under90Days",
              label: "< 90 Days",
              align: "right",

              render: (value) => (
                <span
                  className={`font-mono ${
                    value > 0
                      ? "text-red-600"
                      : value < 0
                      ? "text-blue-600"
                      : ""
                  }`}
                >
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
            {
              key: "days0To30",
              label: "0-30 Days",
              align: "right",

              render: (value) => (
                <span
                  className={`font-mono ${
                    value > 0
                      ? "text-red-600"
                      : value < 0
                      ? "text-blue-600"
                      : ""
                  }`}
                >
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
            {
              key: "days30To60",
              label: "30-60 Days",
              align: "right",

              render: (value) => (
                <span
                  className={`font-mono ${
                    value > 0
                      ? "text-red-600"
                      : value < 0
                      ? "text-blue-600"
                      : ""
                  }`}
                >
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
            {
              key: "days60Plus",
              label: "60+ Days",
              align: "right",

              render: (value) => (
                <span
                  className={`font-mono ${
                    value > 0
                      ? "text-red-600"
                      : value < 0
                      ? "text-blue-600"
                      : ""
                  }`}
                >
                  {value !== 0 ? formatCurrency(value) : ""}
                </span>
              ),
            },
          ]}
          title="DETAILED RECEIVABLES TABLE"
          icon={FileText}
          colorTheme="purple"
          maxChildItems={10}
          maxHeight="calc(80vh - 12rem)"
          maxItems={50}
          emptyMessage="No receivables records found"
          emptyIcon={Receipt}
        />

        {/* Pagination Footer */}
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-3 rounded-b-2xl border-t border-gray-200">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-700 font-semibold">
              Showing {(pagination.currentPage - 1) * pagination.pageSize + 1} -{" "}
              {Math.min(
                pagination.currentPage * pagination.pageSize,
                pagination.totalRecords
              )}{" "}
              of {pagination.totalRecords} records
            </span>

            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={goToFirstPage}
                disabled={!pagination.hasPreviousPage || loading}
                className="p-2"
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={goToPrevPage}
                disabled={!pagination.hasPreviousPage || loading}
                className="p-2"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center space-x-1">
                {Array.from(
                  { length: Math.min(5, pagination.totalPages) },
                  (_, i) => {
                    let pageNumber;
                    if (pagination.totalPages <= 5) {
                      pageNumber = i + 1;
                    } else if (pagination.currentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (
                      pagination.currentPage >=
                      pagination.totalPages - 2
                    ) {
                      pageNumber = pagination.totalPages - 4 + i;
                    } else {
                      pageNumber = pagination.currentPage - 2 + i;
                    }

                    return (
                      <Button
                        key={pageNumber}
                        variant={
                          pageNumber === pagination.currentPage
                            ? "default"
                            : "outline"
                        }
                        size="sm"
                        onClick={() => handlePageChange(pageNumber)}
                        disabled={loading}
                        className="w-8 h-8 p-0"
                      >
                        {pageNumber}
                      </Button>
                    );
                  }
                )}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={goToNextPage}
                disabled={!pagination.hasNextPage || loading}
                className="p-2"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={goToLastPage}
                disabled={!pagination.hasNextPage || loading}
                className="p-2"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
