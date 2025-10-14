// @ts-nocheck

import { useState, useEffect } from "react";
import { dashboardAPI, type CollectionsData } from "@/services/dashboard.api";
import { Loader2, TrendingUp, ChevronDown } from "lucide-react";
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper";
import { ZoomControls } from "../../../../components/dashboard/ZoomControls";

export default function CollectionsPage() {
  const [dashboardData, setDashboardData] = useState<CollectionsData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState("September");
  const [selectedYear, setSelectedYear] = useState(2025);
  const [currencyFormat, setCurrencyFormat] = useState("Thousands"); // Options: Thousands, Lakhs, Crores
  const [trendZoom, setTrendZoom] = useState(1);
  const [customerZoom, setCustomerZoom] = useState(1);

  const months = [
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
  ];

  const years = Array.from({ length: 11 }, (_, i) => 2020 + i);
  const zoomInTrend = () => setTrendZoom((prev) => prev + 0.2);
  const zoomOutTrend = () => setTrendZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetTrendZoom = () => setTrendZoom(1);

  const zoomInCustomer = () => setCustomerZoom((prev) => prev + 0.2);
  const zoomOutCustomer = () =>
    setCustomerZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetCustomerZoom = () => setCustomerZoom(1);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getCollectionsDashboard({
        month: selectedMonth,
        year: selectedYear,
      });
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching collections dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const getScaleFactor = () => {
    switch (currencyFormat) {
      case "Thousands":
        return 1000;
      case "Lakhs":
        return 100000;
      case "Crores":
        return 10000000;
      default:
        return 1000;
    }
  };

  const getUnitSuffix = () => {
    switch (currencyFormat) {
      case "Thousands":
        return "K";
      case "Lakhs":
        return "L";
      case "Crores":
        return "Cr";
      default:
        return "K";
    }
  };

  const formatNumber = (num: number, isPercent: boolean = false) => {
    const scaleFactor = getScaleFactor();
    const unit = getUnitSuffix();
    const scaled = num / scaleFactor;
    const formatted = scaled.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });
    return isPercent
      ? `${formatted}%`
      : `${formatted}${unit ? ` ${unit}` : ""}`;
  };

  if (loading) {
    return (
      <div className="min-h-[87.5vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-lg shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-slate-700 font-medium">
            Loading collections data...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[87.5vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-red-600 mb-6 font-medium">
            Error loading dashboard: {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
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

  // Assume dashboardData has trend, customerCollections, detailedSummary
  const trendData =
    dashboardData.trend?.length > 0
      ? dashboardData.trend.map((item) => ({
          name: item.month,
          value: item.rate,
        }))
      : [];

  const customerData =
    dashboardData.customerCollections?.length > 0
      ? dashboardData.customerCollections.map((item) => ({
          name:
            item.customer.length > 10
              ? item.customer.substring(0, 10) + "..."
              : item.customer,
          value: item.amount,
        }))
      : [];

  const detailedSummary = dashboardData.detailedSummary || [];

  const scaleFactor = getScaleFactor();
  const maxScaleTrend = Math.max(...trendData.map((item) => item.value), 100); // Percentages not scaled
  const maxScaleCustomer = Math.max(
    ...customerData.map((item) => item.value / scaleFactor),
    100
  );

  const ChartComponent = ({
    data,
    title,
    color,
    isPercent,
    maxScale,
  }: {
    data: any[];
    title: string;
    color: string;
    isPercent: boolean;
    maxScale: number;
  }) => (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      <div className={`${color} text-white px-3 py-2`}>
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <TrendingUp className="h-3 w-3" />
          {title}
        </h2>
      </div>
      <div className="p-3">
        {data.length > 0 ? (
          <div className="relative">
            <div className="absolute left-0 top-0 w-10 h-40 flex flex-col justify-between text-xs text-slate-600 font-medium">
              <span className="leading-none text-right pr-1">{formatNumber(maxScale, isPercent)}</span>
              <span className="leading-none text-right pr-1">{formatNumber(maxScale * 0.75, isPercent)}</span>
              <span className="leading-none text-right pr-1">{formatNumber(maxScale * 0.5, isPercent)}</span>
              <span className="leading-none text-right pr-1">{formatNumber(maxScale * 0.25, isPercent)}</span>
              <span className="leading-none text-right pr-1">0{isPercent ? "%" : ""}</span>
              <span className="leading-none text-right pr-1">
                {formatNumber(maxScale, isPercent)}
              </span>
              <span className="leading-none text-right pr-1">
                {formatNumber(maxScale * 0.75, isPercent)}
              </span>
              <span className="leading-none text-right pr-1">
                {formatNumber(maxScale * 0.5, isPercent)}
              </span>
              <span className="leading-none text-right pr-1">
                {formatNumber(maxScale * 0.25, isPercent)}
              </span>
              <span className="leading-none text-right pr-1">
                0{isPercent ? "%" : getUnitSuffix()}
              </span>
            </div>

            <div className="absolute -left-8 top-20 -rotate-90 text-xs font-medium text-slate-700 whitespace-nowrap origin-center">
              {isPercent ? "Collection Rate (%)" : "Collections Amount"}
            </div>

            <div className="ml-12 mr-1">
              <div className="relative h-40 border-l-2 border-b-2 border-slate-200">
                <div className="absolute bottom-0 left-1 right-0 h-full flex items-end justify-between gap-1">
                  {data.map((item, index) => {
                    const scaledValue = isPercent
                      ? item.value
                      : item.value / scaleFactor;
                    return (
                      <div
                        key={index}
                        className="flex flex-col items-center flex-1 group h-full relative"
                      >
                        <div className="relative w-full flex flex-col items-center h-full justify-end">
                          <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm z-20 pointer-events-none whitespace-nowrap">
                            {formatNumber(item.value, isPercent)}
                          </div>
                          <div
                            className="absolute -top-4 text-xs text-slate-800 font-medium"
                            style={{
                              left: "50%",
                              transform: "translateX(-50%)",
                            }}
                          >
                            {formatNumber(scaledValue, isPercent)}
                          </div>
                          <div
                            className={`${color
                              .replace("bg-", "bg-")
                              .replace(
                                "text-white",
                                ""
                              )} w-full rounded-t transition-all duration-200 hover:opacity-90`}
                            style={{
                              height: `${Math.max(
                                (scaledValue / maxScale) * 160,
                                2
                              )}px`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="absolute -bottom-8 left-1 right-0 flex justify-between gap-1">
                  {data.map((item, index) => (
                    <div
                      key={index}
                      className="text-xs text-center text-slate-600 leading-tight max-w-16 font-medium flex-1"
                      title={item.name}
                    >
                      {item.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center mt-10 text-xs font-medium text-slate-700">
                {title.includes("Trend") ? "Months" : "Customers"}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500">
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <TrendingUp className="h-5 w-5 text-slate-400" />
            </div>
            <p className="text-xs">No {title.toLowerCase()} data available</p>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-[76vh] bg-gradient-to-br from-slate-50 to-blue-50 p-2">
      <div className="max-w-7xl mx-auto space-y-3">
        <div className="bg-purple-600 text-white p-4 rounded-lg flex justify-between items-center">
          <h1 className="text-3xl font-bold">Collections</h1>
          <div className="flex items-end gap-4 text-right">
            <div>
              <label className="text-sm block">Currency Format</label>
              <div className="relative">
                <select
                  value={currencyFormat}
                  onChange={(e) => setCurrencyFormat(e.target.value)}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  <option value="Thousands">Thousands</option>
                  <option value="Lakhs">Lakhs</option>
                  <option value="Crores">Crores</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-sm block">Month</label>
              <div className="relative">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  {months.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="text-sm block">Year</label>
              <div className="relative">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className="bg-white text-black rounded-md px-3 py-1 text-sm appearance-none pr-8"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {/* --- Collection Rate (%) - Trend Chart --- */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-3 py-2 flex justify-between items-center">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-3 w-3" />
                Collection Rate (%) - Trend
              </h2>
              <ZoomControls
                onZoomIn={zoomInTrend}
                onZoomOut={zoomOutTrend}
                onReset={resetTrendZoom}
              />
            </div>
            <div className="p-3">
              <ChartZoomWrapper zoom={trendZoom}>
                {trendData.length > 0 ? (
                  <div className="relative h-48">
                    {/* Y-Axis Labels */}
                    <div className="absolute left-0 top-0 w-10 h-40 flex flex-col justify-between text-xs text-slate-600 font-medium">
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleTrend, true)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleTrend * 0.75, true)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleTrend * 0.5, true)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleTrend * 0.25, true)}
                      </span>
                      <span className="leading-none text-right pr-1">0%</span>
                    </div>
                    {/* Y-Axis Title */}
                    <div className="absolute -left-8 top-20 -rotate-90 text-xs font-medium text-slate-700 whitespace-nowrap origin-center">
                      Collection Rate (%)
                    </div>
                    {/* Chart Body */}
                    <div className="ml-12 mr-1">
                      <div className="relative h-40 border-l-2 border-b-2 border-slate-200">
                        <div className="absolute bottom-0 left-1 right-0 h-full flex items-end justify-between gap-1">
                          {trendData.map((item, index) => (
                            <div
                              key={index}
                              className="flex flex-col items-center flex-1 group h-full relative"
                            >
                              <div className="relative w-full flex flex-col items-center h-full justify-end">
                                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm z-20 pointer-events-none whitespace-nowrap">
                                  {formatNumber(item.value, true)}
                                </div>
                                <div
                                  className="absolute -top-4 text-xs text-slate-800 font-medium"
                                  style={{
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                  }}
                                >
                                  {formatNumber(item.value, true)}
                                </div>
                                <div
                                  className="bg-purple-600 w-full rounded-t transition-all duration-200 hover:opacity-90"
                                  style={{
                                    height: `${Math.max(
                                      (item.value / maxScaleTrend) * 160,
                                      2
                                    )}px`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                        {/* X-Axis Labels */}
                        <div className="absolute -bottom-8 left-1 right-0 flex justify-between gap-1">
                          {trendData.map((item, index) => (
                            <div
                              key={index}
                              className="text-xs text-center text-slate-600 leading-tight max-w-16 font-medium flex-1"
                              title={item.name}
                            >
                              {item.name}
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* X-Axis Title */}
                      <div className="text-center mt-10 text-xs font-medium text-slate-700">
                        Months
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-500 h-48 flex flex-col justify-center items-center">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <TrendingUp className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="text-xs">
                      No collection rate (%) - trend data available
                    </p>
                  </div>
                )}
              </ChartZoomWrapper>
            </div>
          </div>

          {/* --- Collections for Current Month by Customers Chart --- */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-3 py-2 flex justify-between items-center">
              <h2 className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-3 w-3" />
                Collections for Current Month by Customers
              </h2>
              <ZoomControls
                onZoomIn={zoomInCustomer}
                onZoomOut={zoomOutCustomer}
                onReset={resetCustomerZoom}
              />
            </div>
            <div className="p-3">
              <ChartZoomWrapper zoom={customerZoom}>
                {customerData.length > 0 ? (
                  <div className="relative h-48">
                    {/* Y-Axis Labels */}
                    <div className="absolute left-0 top-0 w-10 h-40 flex flex-col justify-between text-xs text-slate-600 font-medium">
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleCustomer, false)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleCustomer * 0.75, false)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleCustomer * 0.5, false)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        {formatNumber(maxScaleCustomer * 0.25, false)}
                      </span>
                      <span className="leading-none text-right pr-1">
                        0{getUnitSuffix()}
                      </span>
                    </div>
                    {/* Y-Axis Title */}
                    <div className="absolute -left-8 top-20 -rotate-90 text-xs font-medium text-slate-700 whitespace-nowrap origin-center">
                      Collections Amount
                    </div>
                    {/* Chart Body */}
                    <div className="ml-12 mr-1">
                      <div className="relative h-40 border-l-2 border-b-2 border-slate-200">
                        <div className="absolute bottom-0 left-1 right-0 h-full flex items-end justify-between gap-1">
                          {customerData.map((item, index) => {
                            const scaledValue = item.value / scaleFactor;
                            return (
                              <div
                                key={index}
                                className="flex flex-col items-center flex-1 group h-full relative"
                              >
                                <div className="relative w-full flex flex-col items-center h-full justify-end">
                                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm z-20 pointer-events-none whitespace-nowrap">
                                    {formatNumber(item.value, false)}
                                  </div>
                                  <div
                                    className="absolute -top-4 text-xs text-slate-800 font-medium"
                                    style={{
                                      left: "50%",
                                      transform: "translateX(-50%)",
                                    }}
                                  >
                                    {formatNumber(scaledValue, false)}
                                  </div>
                                  <div
                                    className="bg-purple-600 w-full rounded-t transition-all duration-200 hover:opacity-90"
                                    style={{
                                      height: `${Math.max(
                                        (scaledValue / maxScaleCustomer) * 160,
                                        2
                                      )}px`,
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                        {/* X-Axis Labels */}
                        <div className="absolute -bottom-8 left-1 right-0 flex justify-between gap-1">
                          {customerData.map((item, index) => (
                            <div
                              key={index}
                              className="text-xs text-center text-slate-600 leading-tight max-w-16 font-medium flex-1"
                              title={item.name}
                            >
                              {item.name}
                            </div>
                          ))}
                        </div>
                      </div>
                      {/* X-Axis Title */}
                      <div className="text-center mt-10 text-xs font-medium text-slate-700">
                        Customers
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6 text-slate-500 h-48 flex flex-col justify-center items-center">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
                      <TrendingUp className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="text-xs">
                      No collections for current month by customers data
                      available
                    </p>
                  </div>
                )}
              </ChartZoomWrapper>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-purple-600 text-white px-3 py-2">
            <h2 className="text-sm font-semibold">
              Detailed Collections Summary for Current Month
            </h2>
          </div>
          {detailedSummary.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-700">
                  <th className="p-2 text-left">Transaction detail</th>
                  <th className="p-2 text-left">date</th>
                  <th className="p-2 text-left">Invoice Number</th>
                  <th className="p-2 text-right">Sum of ledger_amount</th>
                </tr>
              </thead>
              <tbody>
                {detailedSummary.map((item, index) => (
                  <tr key={index} className="border-t">
                    <td className="p-2">{item.transaction}</td>
                    <td className="p-2">{item.date}</td>
                    <td className="p-2">{item.invoice}</td>
                    <td className="p-2 text-right">
                      {formatNumber(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-6 text-slate-500">
              <p className="text-xs">No detailed summary data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
