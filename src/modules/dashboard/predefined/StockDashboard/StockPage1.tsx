"use client";
import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dashboardAPI, type StocksData } from "@/services/dashboard.api";
import DashboardFilters, {
  formatCurrency,
  type CurrencyFormat,
} from "../components/DashboardFilters";
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

export default function StockPage1() {
  const [dashboardData, setDashboardData] = useState<StocksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [topQtyCount, setTopQtyCount] = useState(10);
  const [topValueCount, setTopValueCount] = useState(10);

  // Filter states from context
  const { selectedYears, selectedMonths, currencyFormat, setSelectedYears, setSelectedMonths, setCurrencyFormat } = useDashboardFilters('stock-page-1');


  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  const filteredTopItemsByClosingQty = useMemo(() => {
    if (!dashboardData?.topItemsByClosingQty) return [];
    return dashboardData.topItemsByClosingQty.slice(0, topQtyCount);
  }, [dashboardData, topQtyCount]);

  const filteredTopItemsByClosingValue = useMemo(() => {
    if (!dashboardData?.topItemsByClosingValue) return [];
    return dashboardData.topItemsByClosingValue.slice(0, topValueCount);
  }, [dashboardData, topValueCount]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getStocksDashboard(
        selectedMonths,
        selectedYears
      );
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching stocks dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateDropdownOptions = (totalItems: number) => {
    if (totalItems <= 5) return [totalItems > 0 ? totalItems : 5];
    const options = [5, 10];
    for (let i = 15; i < totalItems; i += 5) options.push(i);
    if (totalItems > 10 && options[options.length - 1] !== totalItems)
      options.push(totalItems);
    return Array.from(new Set(options))
      .filter((opt) => opt <= totalItems)
      .sort((a, b) => a - b);
  };

  const formatValue = (value: number, type: "qty" | "value"): string => {
    if (type === "qty") {
      // For quantities, also use currency format to maintain consistency
      return formatCurrency(value, currencyFormat);
    } else {
      return formatCurrency(value, currencyFormat);
    }
  };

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

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <DashboardFilters
        selectedYears={selectedYears}
        selectedMonths={selectedMonths}
        currencyFormat={currencyFormat}
        onYearsChange={setSelectedYears}
        onMonthsChange={setSelectedMonths}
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
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-2 gap-4">
          {/* Top Items by Closing QTY */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="gradient-primary text-white p-3 text-center flex justify-between items-center">
              <h3 className="font-bold text-base flex-1">
                TOP {topQtyCount} ITEMS - BY Closing QTY
              </h3>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select
                  value={topQtyCount.toString()}
                  onValueChange={(val) => setTopQtyCount(parseInt(val))}
                >
                  <SelectTrigger className="h-7 w-20 text-xs bg-white text-black" />
                  <SelectContent>
                    {generateDropdownOptions(topItemsByClosingQty.length).map(
                      (opt) => (
                        <SelectItem key={opt} value={opt.toString()}>
                          {opt}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-4 bg-gray-100 flex-1 h-80 overflow-y-auto">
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
                            className="gradient-primary h-5 rounded"
                            style={{
                              width: `${Math.min(
                                (Math.abs(item.closingQty) /
                                  Math.max(
                                    ...filteredTopItemsByClosingQty.map((i) =>
                                      Math.abs(i.closingQty)
                                    ),
                                    1
                                  )) *
                                  100,
                                100
                              )}%`,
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
                  <div className="text-center text-gray-500">
                    No data available
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Top Items by Closing Value */}
          <Card className="p-0 overflow-hidden rounded-lg">
            <div className="gradient-primary text-white p-3 text-center flex justify-between items-center">
              <h3 className="font-bold text-base flex-1">
                TOP {topValueCount} ITEMS - BY Closing Value
              </h3>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select
                  value={topValueCount.toString()}
                  onValueChange={(val) => setTopValueCount(parseInt(val))}
                >
                  <SelectTrigger className="h-7 w-20 text-xs bg-white text-black" />
                  <SelectContent>
                    {generateDropdownOptions(topItemsByClosingValue.length).map(
                      (opt) => (
                        <SelectItem key={opt} value={opt.toString()}>
                          {opt}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-4 bg-gray-100 flex-1 h-80 overflow-y-auto">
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
                            className="gradient-primary h-5 rounded"
                            style={{
                              width: `${Math.min(
                                (Math.abs(item.closingValue) /
                                  Math.max(
                                    ...filteredTopItemsByClosingValue.map((i) =>
                                      Math.abs(i.closingValue)
                                    ),
                                    1
                                  )) *
                                  100,
                                100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                      <div
                        className="w-16 text-xs font-bold text-right"
                        title={`₹${item.closingValue.toLocaleString()}`}
                      >
                        {formatValue(item.closingValue, "value")}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500">
                    No data available
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
