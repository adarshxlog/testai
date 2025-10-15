
"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { dashboardAPI, type StocksData } from "@/services/dashboard.api";
import DashboardFilters, { type CurrencyFormat } from "../components/DashboardFilters";

export default function StockPage1() {
  const [dashboardData, setDashboardData] = useState<StocksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]); // Trigger fetch on month/year change

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getStocksDashboard(selectedMonth,selectedYear);
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching stocks dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  // Currency formatting functions
  const formatCurrency = (value: number): string => {
    const absValue = Math.abs(value);
    switch (currencyFormat) {
      case "thousands":
        return (absValue / 1000).toFixed(1) + "K";
      case "lakhs":
        return (absValue / 100000).toFixed(1) + "L";
      case "crores":
        return (absValue / 10000000).toFixed(1) + "Cr";
      default:
        if (absValue >= 1000000000) {
          return (absValue / 1000000000).toFixed(1) + "B";
        } else if (absValue >= 1000000) {
          return (absValue / 1000000).toFixed(0) + "M";
        } else if (absValue >= 1000) {
          return (absValue / 1000).toFixed(0) + "K";
        }
        return Math.round(absValue).toString();
    }
  };

  const formatValue = (value: number, type: "qty" | "value"): string => {
    if (type === "qty") {
      const absValue = Math.abs(value);
      if (absValue >= 1000000) {
        return (absValue / 1000000).toFixed(1) + "M";
      } else if (absValue >= 1000) {
        return (absValue / 1000).toFixed(0) + "K";
      }
      return Math.round(absValue).toString();
    } else {
      return formatCurrency(value);
    }
  };

  const formatDisplayValue = (value: number): string => {
    return formatCurrency(value);
  };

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
  ];



  if (loading) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>Loading stocks data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const { stocksSummary, topItemsByClosingQty, topItemsByClosingValue } =
    dashboardData;

  const summaryData = [
    {
      label: "Net Opening Qty",
      value: formatValue(stocksSummary.netOpeningQty, "qty"),
      rawValue: stocksSummary.netOpeningQty,
    },
    {
      label: "Net Opening Value",
      value: formatValue(stocksSummary.netOpeningValue, "value"),
      rawValue: stocksSummary.netOpeningValue,
    },
    {
      label: "Net Closing Qty",
      value: formatValue(stocksSummary.netClosingQty, "qty"),
      rawValue: stocksSummary.netClosingQty,
    },
    {
      label: "Net Closing Value",
      value: formatValue(stocksSummary.netClosingValue, "value"),
      rawValue: stocksSummary.netClosingValue,
    },
  ];

  const filteredTopItemsByClosingQty = topItemsByClosingQty.slice(0, 10);
  const filteredTopItemsByClosingValue = topItemsByClosingValue.slice(0, 10);

  // Calculate max values for chart scaling based on filtered data
  const maxQtyValue = Math.max(
    ...filteredTopItemsByClosingQty.map((item) => Math.abs(item.closingQty)),
    1
  );
  const maxValueValue = Math.max(
    ...filteredTopItemsByClosingValue.map((item) => Math.abs(item.closingValue)),
    1
  );

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      {/* Dashboard Filters */}
      <DashboardFilters
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        currencyFormat={currencyFormat}
        onYearChange={setSelectedYear}
        onMonthChange={setSelectedMonth}
        onCurrencyFormatChange={setCurrencyFormat}
        onRefresh={fetchDashboardData}
        loading={loading}
        dashboardType="stock"
      />

      <div className="max-w-7xl mx-auto space-y-4">
        {/* Summary Cards */}
        <Card className="p-4 rounded-2xl border-2 border-blue-300">
          <h2 className="text-lg font-semibold text-blue-600 text-center mb-4 italic">
            Stocks Summary
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {summaryData.map((item, index) => (
              <div key={index} className="text-center">
                <div className="border-2 border-blue-600 rounded-lg p-1.5 mb-1.5">
                  <div className="text-xs font-medium text-blue-600 italic">
                    {item.label}
                  </div>
                </div>
                <div
                  className={`text-base font-bold ${
                    item.rawValue < 0 ? "text-red-600" : "text-gray-900"
                  }`}
                  title={`Raw value: ${item.rawValue.toLocaleString()}`}
                >
                  {item.rawValue < 0 ? "-" : ""}{item.value}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-4">
          {/* Top 10 Items by Closing QTY */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="bg-purple-800 text-white p-3 text-center">
              <h3 className="font-bold text-base underline">
                TOP 10 ITEMS - BY Closing QTY
              </h3>
            </div>
            <div className="p-4 bg-gray-100">
              <div className="space-y-2">
                {filteredTopItemsByClosingQty.length > 0 ? (
                  filteredTopItemsByClosingQty.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-28 text-xs font-medium text-right"
                        title={item.itemName}
                      >
                        {item.itemName.length > 18
                          ? item.itemName.substring(0, 18) + "..."
                          : item.itemName}
                      </div>
                      <div className="flex-1 relative">
                        <div className="bg-gray-300 h-5 rounded">
                          <div
                            className="bg-purple-600 h-5 rounded"
                            style={{
                              width: `${
                                (Math.abs(item.closingQty) / maxQtyValue) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                      <div
                        className="w-14 text-xs font-bold text-right"
                        title={`${item.closingQty.toLocaleString()} units`}
                      >
                        {formatValue(item.closingQty, "qty")}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No closing quantity data available
                  </div>
                )}
              </div>
              {filteredTopItemsByClosingQty.length > 0 && (
                <div className="flex justify-between text-xs text-gray-600 mt-3 px-28">
                  <span>0</span>
                  <span>{formatValue(maxQtyValue * 0.25, "qty")}</span>
                  <span>{formatValue(maxQtyValue * 0.5, "qty")}</span>
                  <span>{formatValue(maxQtyValue * 0.75, "qty")}</span>
                  <span>{formatValue(maxQtyValue, "qty")}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Top 10 Items by Closing Value */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="bg-purple-800 text-white p-3 text-center">
              <h3 className="font-bold text-base underline">
                TOP 10 ITEMS - BY Closing Value
              </h3>
            </div>
            <div className="p-4 bg-gray-100">
              <div className="space-y-2">
                {filteredTopItemsByClosingValue.length > 0 ? (
                  filteredTopItemsByClosingValue.map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div
                        className="w-28 text-xs font-medium text-right"
                        title={item.itemName}
                      >
                        {item.itemName.length > 18
                          ? item.itemName.substring(0, 18) + "..."
                          : item.itemName}
                      </div>
                      <div className="flex-1 relative">
                        <div className="bg-gray-300 h-5 rounded">
                          <div
                            className="bg-purple-600 h-5 rounded"
                            style={{
                              width: `${
                                (Math.abs(item.closingValue) / maxValueValue) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                      <div
                        className="w-16 text-xs font-bold text-right"
                        title={`₹${item.closingValue.toLocaleString()}`}
                      >
                        {formatDisplayValue(item.closingValue)}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500 text-sm">
                    No closing value data available
                  </div>
                )}
              </div>
              {filteredTopItemsByClosingValue.length > 0 && (
                <div className="flex justify-between text-xs text-gray-600 mt-3 px-28">
                  <span>0</span>
                  <span>{formatDisplayValue(maxValueValue * 0.25)}</span>
                  <span>{formatDisplayValue(maxValueValue * 0.5)}</span>
                  <span>{formatDisplayValue(maxValueValue * 0.75)}</span>
                  <span>{formatDisplayValue(maxValueValue)}</span>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Data Summary */}
        <div className="mt-3 bg-white border border-gray-300 p-3 rounded">
          <div className="text-xs text-gray-600">
            <strong>Data Summary:</strong>
            <span className="ml-2">
              Net Opening: {formatValue(stocksSummary.netOpeningQty, "qty")} units (
              {formatValue(stocksSummary.netOpeningValue, "value")})
            </span>
            <span className="ml-3">
              Net Closing: {formatValue(stocksSummary.netClosingQty, "qty")} units (
              {formatValue(stocksSummary.netClosingValue, "value")})
            </span>
            <span className="ml-3">
              Top Items by Qty: {filteredTopItemsByClosingQty.length} records
            </span>
            <span className="ml-3">
              Top Items by Value: {filteredTopItemsByClosingValue.length} records
            </span>
            {currencyFormat !== "none" && (
              <span className="ml-3 text-blue-600 font-medium">
                Currency Format: {currencyFormat}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
