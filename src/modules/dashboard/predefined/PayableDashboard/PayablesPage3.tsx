// @ts-nocheck

import React, { useState, useEffect, useMemo } from "react";
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api";
import {
  Loader2,
  FileText,
  Building2,
  Calendar,
  Clock,
  RefreshCcw,
} from "lucide-react";
import DrillDownTable from "@/components/common/DrillDownTable";

export default function PayablesPage3() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // filters
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [month, setMonth] = useState<string>("September");
  const [vendor, setVendor] = useState<string>("All");
  const [displayUnit, setDisplayUnit] = useState<
    "thousands" | "lakhs" | "crores"
  >("thousands");

  // Fetch data on filter changes
  useEffect(() => {
    fetchDashboardData();
  }, [year, month, vendor]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getPayablesDashboard({
        year,
        month,
        vendor,
      });
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err?.message || "Failed to load dashboard data");
      console.error("Error fetching payables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  // Currency formatting function
  const formatCurrency = (num: number | undefined | null): string => {
    if (!num && num !== 0) return "";
    if (num === 0) return "";
    const value = Number(num || 0);
    if (isNaN(value)) return "";

    let displayValue = value;
    let suffix = "";

    switch (displayUnit) {
      case "thousands":
        displayValue = value / 1000;
        suffix = "K";
        break;
      case "lakhs":
        displayValue = value / 100000;
        suffix = " Lakh";
        break;
      case "crores":
        displayValue = value / 10000000;
        suffix = " Cr";
        break;
      default:
        displayValue = value;
    }

    const formattedNumber = displayValue.toLocaleString("en-IN", {
      maximumFractionDigits: displayUnit === "thousands" ? 0 : 2,
      minimumFractionDigits: 0,
    });

    return `₹${formattedNumber}${suffix}`;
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

  // Filter change handlers
  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setYear(Number(e.target.value));
  };

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMonth(e.target.value);
  };

  const handleDisplayUnitChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDisplayUnit(e.target.value as "thousands" | "lakhs" | "crores");
  };

  const FilterBar = () => (
    <div className="flex items-center justify-between mb-6 bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center space-x-1 text-sm text-gray-600">
        <Calendar className="h-4 w-4" />
        <span>Last updated: 9/23/2025, 10:08:31 PM</span>
      </div>

      <div className="flex items-center space-x-4">
        <select
          value={year}
          onChange={handleYearChange}
          className="border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {[2022, 2023, 2024, 2025].map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={month}
          onChange={handleMonthChange}
          className="border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {[
            "January",
            "February",
            "March",
            "April",
            "May",
            "June",
            "July",
            "August",
            "September",
            "October",
            "November",
            "December",
          ].map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={displayUnit}
          onChange={handleDisplayUnitChange}
          className="border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="thousands">₹ Thousands</option>
          <option value="lakhs">₹ Lakhs</option>
          <option value="crores">₹ Crores</option>
        </select>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-all text-sm font-medium"
        >
          <RefreshCcw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>
    </div>
  );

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
      <FilterBar />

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
              render: (value: number) => formatCurrency(value),
            },
            {
              key: "moreThan90Days",
              label: ">90 Days",
              align: "right",
              className: "text-red-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value) : "",
            },
            {
              key: "zeroTo30Days",
              label: "0-30 Days",
              align: "right",
              className: "text-green-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value) : "",
            },
            {
              key: "thirtyTo60Days",
              label: "30-60 Days",
              align: "right",
              className: "text-yellow-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value) : "",
            },
            {
              key: "sixtyTo90Days",
              label: "60-90 Days",
              align: "right",
              className: "text-orange-600 font-medium",
              render: (value: number) =>
                value > 0 ? formatCurrency(value) : "",
            },
            {
              key: "total",
              label: "Total",
              align: "right",
              className: "font-bold text-gray-900",
              render: (value: number) => formatCurrency(value),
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
          formatNumber={(n: number) => formatCurrency(n)}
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
                    {formatCurrency(totalOutstanding)}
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