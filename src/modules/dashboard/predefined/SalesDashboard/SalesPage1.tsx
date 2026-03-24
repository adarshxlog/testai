// @ts-nocheck

"use client";

import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  LineChart,
  Line,
  Area,
  ComposedChart,
  LabelList,
  PieChart,
  Pie,
  Cell,
  Legend,
  Tooltip,
} from "recharts";
import { Loader2 } from "lucide-react";
import { dashboardAPI, SalesData } from "@/services/dashboard.api";
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper";
import { ZoomControls } from "../../../../components/dashboard/ZoomControls";
import DashboardFilters, {
  CurrencyFormat,
  formatCurrency,
  formatDisplayValue,
} from "../components/DashboardFilters";
import { useLastUpdated } from "@/hooks/useLastUpdated";
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

export default function SalesPage1() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { lastUpdatedKey, updateLastUpdated } = useLastUpdated();

  // Use persisted filters from context with unique page ID
  const {
    selectedYears,
    selectedMonths,
    currencyFormat,
    setSelectedYears,
    setSelectedMonths,
    setCurrencyFormat,
  } = useDashboardFilters('sales-page-1');

  const [monthlySalesZoom, setMonthlySalesZoom] = useState(1);
  const [revenueComparisonZoom, setRevenueComparisonZoom] = useState(1);
  const [dailySalesZoom, setDailySalesZoom] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  const zoomInMonthlySales = () =>
    setMonthlySalesZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutMonthlySales = () =>
    setMonthlySalesZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomMonthlySales = () => setMonthlySalesZoom(1);

  const zoomInRevenueComparison = () =>
    setRevenueComparisonZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutRevenueComparison = () =>
    setRevenueComparisonZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomRevenueComparison = () => setRevenueComparisonZoom(1);

  const zoomInDailySales = () => setDailySalesZoom((z) => Math.min(z + 0.2, 3));
  const zoomOutDailySales = () =>
    setDailySalesZoom((z) => Math.max(z - 0.2, 0.5));
  const resetZoomDailySales = () => setDailySalesZoom(1);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Prepare payload - if "All" (0) is selected, send all available values
      let monthsPayload = selectedMonths;
      let yearsPayload = selectedYears;
      
      if (selectedMonths.includes(0)) {
        // Send all months (1-12) when "All" is selected
        monthsPayload = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      }
      
      if (selectedYears.includes(0)) {
        // Send all available years when "All" is selected (2021-2025)
        const currentYear = new Date().getFullYear();
        yearsPayload = [2021, 2022, 2023, 2024, 2025];
      }

      const response = await dashboardAPI.getSalesDashboard(
        monthsPayload,
        yearsPayload
      );
      setDashboardData(response.data);
      updateLastUpdated();
      setRefreshTrigger((prev) => prev + 1);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching sales dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format numbers to 2 decimal places
  const formatNumber = (value: number): number => {
    return Math.round(value * 100) / 100;
  };

  const formatCurrencyValue = (value: number): string => {
    return formatCurrency(formatNumber(value), currencyFormat);
  };

  if (loading) {
    return (
      <div className="min-h-screen w-full p-4 bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen w-full p-4 bg-gray-50 flex items-center justify-center">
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

  if (!dashboardData) {
    return null;
  }

  // Process monthly sales data
  const processMonthlyData = () => {
    if (
      !dashboardData.monthlySalesTrend ||
      dashboardData.monthlySalesTrend.length === 0
    ) {
      return [];
    }

    // Filter data based on selected months and years if not "All" (0)
    let filteredData = [...dashboardData.monthlySalesTrend];

    // Backend already filters data based on selections, so use all received data
    // Sort by month in ascending order (oldest to newest)
    const sortedData = filteredData.sort((a, b) => {
      return a.month.localeCompare(b.month);
    });

    return sortedData.map((item) => {
      const [year, month] = item.month.split("-");
      const monthNames = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const shortYear = year.substring(2);
      return {
        month: `${monthNames[parseInt(month) - 1]}-${shortYear}`,
        value: item.totalSales,
        displayValue: formatCurrency(item.totalSales, currencyFormat),
      };
    });
  };

  // Process revenue comparison data
  const processRevenueComparison = () => {
    if (
      !dashboardData.revenueComparison ||
      dashboardData.revenueComparison.length === 0
    ) {
      return [];
    }

    const monthNames = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    // Filter data based on selected months and years if not "All" (0)
    let filteredData = [...dashboardData.revenueComparison];

    // Backend already filters data based on selections, so use all received data

    // Determine current year from user selection, not from data
    // This prevents previous year data from being displayed as current year
    // when the selected year has no data
    const dataYears = [...new Set(filteredData.map((r) => r.year))].sort();

    if (dataYears.length === 0) return [];

    let currentYear: number;
    if (!selectedYears.includes(0) && selectedYears.length > 0) {
      // Use the max of user-selected years as the "current year"
      currentYear = Math.max(...selectedYears);
    } else {
      // "All" years selected — use max year from data
      currentYear = Math.max(...dataYears);
    }
    const previousYear = currentYear - 1;

    // Check if current year actually has data
    const currentYearHasData = filteredData.some((item) => item.year === currentYear);
    const previousYearHasData = filteredData.some((item) => item.year === previousYear);

    // If neither year has data, return empty
    if (!currentYearHasData && !previousYearHasData) return [];

    // Get all months that have data in either year from filtered data
    // Include months from both current and previous year
    const relevantData = filteredData.filter(
      (r) => r.year === currentYear || r.year === previousYear
    );
    const allMonths = [...new Set(relevantData.map((r) => r.month))].sort(
      (a, b) => a - b
    );

    // Create data structure with filtered months
    const result = allMonths.map((month) => {
      const currentYearData = filteredData.find(
        (item) => item.year === currentYear && item.month === month
      );
      const previousYearData = filteredData.find(
        (item) => item.year === previousYear && item.month === month
      );

      return {
        month: monthNames[month - 1],
        current: currentYearData ? currentYearData.revenue : null,
        previous: previousYearData ? previousYearData.revenue : null,
        currentDisplay: currentYearData
          ? formatCurrency(currentYearData.revenue, currencyFormat)
          : null,
        previousDisplay: previousYearData
          ? formatCurrency(previousYearData.revenue, currencyFormat)
          : null,
      };
    });

    return result;
  };

  // Process region data for pie chart
  const processRegionData = () => {
    return dashboardData.salesByRegion
      .filter((region) => region.state && region.totalSales > 0)
      .slice(0, 6) // Top 6 regions
      .map((region) => ({
        name: region.state,
        value: region.totalSales,
        displayValue: formatCurrency(region.totalSales, currencyFormat),
      }));
  };

  // Process daily sales data
  const processDailyData = () => {
    return dashboardData.dailySalesTrend
      .filter((item) => item.billDate && item.totalAmount !== 0)
      .sort(
        (a, b) =>
          new Date(a.billDate).getTime() - new Date(b.billDate).getTime()
      )
      .slice(-30) // Last 30 days
      .map((item) => ({
        date: new Date(item.billDate).toLocaleDateString("en-US", {
          month: "numeric",
          day: "numeric",
          year: "2-digit",
        }),
        value: item.totalAmount,
        displayValue: formatCurrency(item.totalAmount, currencyFormat),
      }));
  };

  // Get current day sales (latest entry)
  const getCurrentDaySales = () => {
    if (dashboardData.dailySalesTrend.length > 0) {
      const latestDay = dashboardData.dailySalesTrend[0];
      return latestDay.totalAmount;
    }
    return 0;
  };

  const monthlyData = processMonthlyData();
  const revenueComparisonData = processRevenueComparison();
  const regionData = processRegionData();
  const dailyData = processDailyData();
  const currentDaySales = getCurrentDaySales();

  // Check if current year has any data in the revenue comparison
  const currentYearHasRevenueData = revenueComparisonData.length > 0 &&
    revenueComparisonData.some((d) => d.current !== null);

  // Log monthly sales data whenever filters change
  console.log("Monthly Sales Trend Data:", {
    selectedMonths,
    selectedYears,
    rawData: dashboardData?.monthlySalesTrend,
    processedData: monthlyData,
  });

  // Define colors for pie chart
  const COLORS = ["#02f771", "#f05011", "#3f2cf2", "#FACF0F", "#0716ed"];

  // Custom label for pie chart with outer positioning
  const renderCustomLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
    index,
    payload,
  }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = outerRadius + 30; // Position label outside the pie
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    const displayLabel = payload.displayValue;

    if (percent < 0.005) return null; // Don't show label if slice is too small

    return (
      <text
        x={x}
        y={y}
        fill="#374151"
        textAnchor={x > cx ? "start" : "end"}
        dominantBaseline="central"
        fontSize="12px"
        fontWeight="600"
      >
        {displayLabel}
      </text>
    );
  };

  // Custom label renderer for smart positioning
  const CustomLabel = (props: any) => {
    const { x, y, value, index, dataKey } = props;

    if (!value) return null;

    // Get the data point
    const dataPoint = revenueComparisonData[index];
    const currentValue = dataPoint.current || 0;
    const previousValue = dataPoint.previous || 0;

    // Determine position based on which line is higher
    let yOffset = -10;

    if (dataKey === "current") {
      // If current is less than previous, show label at bottom
      if (currentValue < previousValue) {
        yOffset = 15;
      }
    } else if (dataKey === "previous") {
      // If previous is less than current, show label at bottom
      if (previousValue < currentValue) {
        yOffset = 15;
      }
    }

    return (
      <text
        x={x}
        y={y + yOffset}
        fill={dataKey === "current" ? "#000000" : "#7C3AED"}
        fontSize="10px"
        fontWeight={dataKey === "current" ? "700" : "500"}
        textAnchor="middle"
      >
        {formatCurrency(value, currencyFormat)}
      </text>
    );
  };
  const minBarWidth = 40; // minimum pixels per bar
  const chartWidth = Math.max(monthlyData.length * minBarWidth, 100); // percentage or fixed

  return (
    <div className="min-h-screen w-full p-2 sm:p-4 bg-gray-50">
      <div className="w-full max-w-none space-y-2">
        {/* Top Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="w-full lg:col-span-6 flex flex-col gap-4">
            {/* Monthly Sales Trend */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-gray-200 p-4">
              <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
                <h2 className="font-semibold text-xs sm:text-sm">Monthly Sales Trend</h2>
                <ZoomControls
                  onZoomIn={zoomInMonthlySales}
                  onZoomOut={zoomOutMonthlySales}
                  onReset={resetZoomMonthlySales}
                />
              </div>
              <div className="h-48">
                {monthlyData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg
                      width="48"
                      height="48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="mb-2"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r="22"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                      />
                      <path
                        d="M24 16v8l5 5"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1" />
                    </svg>
                    No data available
                  </div>
                ) : (
                  // <ChartZoomWrapper zoom={monthlySalesZoom}>
                  //   <ResponsiveContainer width="100%" height="100%">
                  //     <BarChart
                  //       data={monthlyData}
                  //       margin={{ top: 20, right: 10, left: 10, bottom: 60 }}
                  //     >
                  //       <XAxis
                  //         dataKey="month"
                  //         axisLine={false}
                  //         tickLine={false}
                  //         tick={{ fontSize: 8 }}
                  //         angle={-45}
                  //         textAnchor="end"
                  //         height={60}
                  //         interval={monthlyData.length > 12 ? 'preserveStartEnd' : 0}
                  //       />
                  //       <YAxis
                  //         axisLine={false}
                  //         tickLine={false}
                  //         tick={{ fontSize: 10 }}
                  //         domain={[0, "dataMax"]}
                  //         tickFormatter={(value) =>
                  //           formatCurrency(value, currencyFormat)
                  //         }
                  //       />

                  //       <Bar
                  //         dataKey="value"
                  //         fill="#07ed7a"
                  //         radius={[2, 2, 0, 0]}
                  //       >
                  //         {monthlyData.length <= 12 && (
                  //           <LabelList
                  //             dataKey="value"
                  //             position="top"
                  //             style={{
                  //               fontSize: "10px",
                  //               fill: "#374151",
                  //               fontWeight: "500",
                  //             }}
                  //             formatter={(value: number) =>
                  //               formatCurrency(value, currencyFormat)
                  //             }
                  //           />
                  //         )}
                  //       </Bar>
                  //     </BarChart>
                  //   </ResponsiveContainer>
                  // </ChartZoomWrapper>
                  // Calculate dynamic width based on data length

                  <ChartZoomWrapper zoom={monthlySalesZoom}>
                    <div
                      style={{
                        width: "100%",
                        overflowX: monthlyData.length > 12 ? "auto" : "hidden",
                        overflowY: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width:
                            monthlyData.length > 12
                              ? `${monthlyData.length * 50}px`
                              : "100%",
                          height: "100%",
                          minHeight: "300px",
                        }}
                      >
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart
                            data={monthlyData}
                            margin={{
                              top: 20,
                              right: 10,
                              left: 10,
                              bottom: 60,
                            }}
                          >
                            <XAxis
                              dataKey="month"
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10 }}
                              angle={-45}
                              textAnchor="end"
                              height={60}
                              interval={0} // Show all labels since we have scroll now
                            />
                            <YAxis
                              axisLine={false}
                              tickLine={false}
                              tick={{ fontSize: 10 }}
                              domain={[0, "dataMax"]}
                              tickFormatter={(value) =>
                                formatCurrency(value, currencyFormat)
                              }
                            />
                            
                            <Bar
                              dataKey="value"
                              fill="#07ed7a"
                              radius={[2, 2, 0, 0]}
                              maxBarSize={35}
                            >
                              <LabelList
                                dataKey="value"
                                position="top"
                                style={{
                                  fontSize: "9px",
                                  fill: "#374151",
                                  fontWeight: "500",
                                }}
                                formatter={(value: number) =>
                                  formatCurrency(value, currencyFormat)
                                }
                              />
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </ChartZoomWrapper>
                )}
              </div>
            </div>

            {/* Revenue Comparison */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-gray-200 p-4">
              <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
                <h2 className="font-semibold text-xs sm:text-sm">
                  Revenue Comparison: This Year vs Last Year
                </h2>
                <ZoomControls
                  onZoomIn={zoomInRevenueComparison}
                  onZoomOut={zoomOutRevenueComparison}
                  onReset={resetZoomRevenueComparison}
                />
              </div>
              <div className="h-48">
                {revenueComparisonData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg
                      width="48"
                      height="48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      className="mb-2"
                    >
                      <circle
                        cx="24"
                        cy="24"
                        r="22"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                      />
                      <path
                        d="M24 16v8l5 5"
                        stroke="#cbd5e1"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="24" cy="32" r="1.5" fill="#cbd5e1" />
                    </svg>
                    No data available
                  </div>
                ) : (
                  <div className="relative w-full h-full">
                    {/* {!currentYearHasRevenueData && (
                      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                        <span className="bg-white/80 text-gray-500 text-xs font-medium px-3 py-1 rounded-full border border-gray-200 shadow-sm">
                          No data for current year
                        </span>
                      </div>
                    )} */}
                    <ChartZoomWrapper zoom={revenueComparisonZoom}>
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={revenueComparisonData}
                          margin={{ top: 20, right: 23, left: 10, bottom: 5 }}
                        >
                          <XAxis
                            dataKey="month"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10 }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 10,dx:-15 }}
                            domain={[0, "dataMax + 10"]}
                            tickFormatter={(value) =>
                              formatCurrency(value, currencyFormat)
                            }
                          />

                          {/* Previous Year - Area Chart */}
                          <Area
                            type="monotone"
                            dataKey="previous"
                            stroke="#D1C4E9"
                            fill="#f7e4fcff"
                            fillOpacity={0.6}
                            strokeWidth={1}
                            dot={{ fill: "#D1C4E9", strokeWidth: 1, r: 3 }}
                            connectNulls={false}
                          >
                            <LabelList
                              content={<CustomLabel dataKey="previous" />}
                            />
                          </Area>

                          {/* Current Year - Line Chart (only render if current year has data) */}
                          {currentYearHasRevenueData && (
                            <Line
                              type="monotone"
                              dataKey="current"
                              stroke="#1F2937"
                              strokeWidth={2}
                              dot={{ fill: "#1F2937", strokeWidth: 2, r: 3 }}
                              connectNulls={false}
                            >
                              <LabelList
                                content={<CustomLabel dataKey="current" />}
                              />
                            </Line>
                          )}
                        </ComposedChart>
                      </ResponsiveContainer>
                    </ChartZoomWrapper>
                  </div>
                )}
              </div>
              <div className="flex justify-center gap-4 mt-2">
                {/* {currentYearHasRevenueData && ( */}
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-gray-800"></div>
                    <span className="text-xs text-gray-600">
                      {/* Current Year (Line) */}
                      {!currentYearHasRevenueData ? "No Data for current year" : "Current Year (Line)"}
                    </span>
                  </div>
                {/* )} */}
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-purple-300"></div>
                  <span className="text-xs text-gray-600">
                    Previous Year (Area)
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6 gap-4">
            <DashboardFilters
              selectedYears={selectedYears}
              selectedMonths={selectedMonths}
              currencyFormat={currencyFormat}
              onYearsChange={setSelectedYears}
              onMonthsChange={setSelectedMonths}
              onCurrencyFormatChange={setCurrencyFormat}
              onRefresh={fetchDashboardData}
              loading={loading}
              dashboardType="sales"
              refreshTrigger={refreshTrigger}
              hideAllYearOption={true}
            />
            <div className="flex flex-col sm:grid sm:grid-cols-6 gap-2">
              {/* Sales by Region - PIE CHART */}
              <div className="sm:col-span-4 bg-white rounded-lg border border-gray-200 p-4">
                <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4">
                  <h2 className="font-semibold text-sm">Sales by Region</h2>
                </div>
                <div className="h-72 ">
                  {regionData.length === 0 ? (
                    <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-sm font-medium py-8">
                      <svg
                        width="32"
                        height="32"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="mb-2"
                      >
                        <circle
                          cx="16"
                          cy="16"
                          r="14"
                          stroke="#cbd5e1"
                          strokeWidth="2"
                        />
                        <path
                          d="M16 8v8l4 4"
                          stroke="#cbd5e1"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      No data available
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="130%">
                      <PieChart>
                        <Pie
                          data={regionData}
                          cx="50%"
                          cy="50%"
                          labelLine={{
                            stroke: "#94a3b8",
                            strokeWidth: 1,
                          }}
                          label={renderCustomLabel}
                          outerRadius={130}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {regionData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[index % COLORS.length]}
                            />
                          ))}
                        </Pie>

                        <Legend
                          verticalAlign="bottom"
                          height={66}
                          iconType="square"
                          iconSize={10}
                          wrapperStyle={{ fontSize: "12px" }}
                          formatter={(value, entry: any) => {
                             const total = regionData.reduce((sum, item) => sum + item.value, 0);
                             const percentage = ((entry.payload.value / total) * 100).toFixed(1);
                             return `${value} (${percentage}%)`; 
                          
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* All Sales Metrics Stacked */}
              <div className="sm:col-span-2 grid grid-cols-2 sm:grid-cols-1 gap-2">
                {/* YTD Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">YTD Sales</h3>
                  </div>
                  <div className="p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {formatCurrencyValue(dashboardData.ytdSales)}
                    </div>
                  </div>
                </div>

                {/* MTD Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">MTD Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-lg font-bold text-gray-900">
                      {dashboardData.mtdSales
                        ? formatCurrencyValue(dashboardData.mtdSales)
                        : formatCurrencyValue(0.0)}
                    </div>
                  </div>
                </div>

                {/* Previous Day Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">
                      Previous Day Sales
                    </h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {dashboardData.previousDaySales
                        ? formatCurrencyValue(
                            dashboardData.previousDaySales.totalSales
                          )
                        : "N/A"}
                    </div>
                  </div>
                </div>

                {/* Current Day Sales */}
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg">
                    <h3 className="font-semibold text-sm">Current Day Sales</h3>
                  </div>
                  <div className="p-5 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {dashboardData.currentDaySales
                        ? formatCurrencyValue(
                            dashboardData.currentDaySales.totalSales
                          )
                        : "N/A"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Row - Daily Sales Trend */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="gradient-primary text-white text-center py-2 px-4 rounded-t-lg -mx-4 -mt-4 mb-4 flex justify-between items-center">
            <h2 className="font-semibold text-xs sm:text-sm">Daily Sales Trend</h2>
            <ZoomControls
              onZoomIn={zoomInDailySales}
              onZoomOut={zoomOutDailySales}
              onReset={resetZoomDailySales}
            />
          </div>
          <div className="h-56 sm:h-64">
            {dailyData.length === 0 ? (
              <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                <svg
                  width="48"
                  height="48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="mb-2"
                >
                  <circle
                    cx="24"
                    cy="24"
                    r="22"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                  />
                  <path
                    d="M24 16v8l5 5"
                    stroke="#cbd5e1"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="24" cy="32" r="1.5" fill="#cbd5e1" />
                </svg>
                No data available
              </div>
            ) : (
              <ChartZoomWrapper zoom={dailySalesZoom}>
                <div
                  style={{
                    width: "100%",
                    overflowX: dailyData.length > 15 ? "auto" : "hidden",
                    overflowY: "hidden",
                    height: "100%",
                  }}
                >
                  <div
                    style={{
                      width:
                        dailyData.length > 15
                          ? `${dailyData.length * 60}px` 
                          : "100%",
                      
                      height: "100%",
                       minHeight: "100%",
                     
                    }}
                  >
                    {/* FIX: Set a fixed height that matches the parent */}
                    <ResponsiveContainer width="100%" height="100%"> 
                      <LineChart
                        data={dailyData} 
                        margin={{ top: 40, right: 30, left: 40, bottom: 25 }}
                      >
                        
                        <XAxis
                          dataKey="date"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 10 }}
                          angle={-45}
                          textAnchor="end"
                          height={40}
                          interval={0}
                        />
                        <YAxis
                          axisLine={true}
                          tickLine={true}
                          tick={{ fontSize: 10,dx: -20}}
                          domain={["dataMin - 5", "dataMax + 5"]}
                          width={60}
                          tickFormatter={(value) =>
                            formatCurrency(value, currencyFormat)
                          }
                        />
                        <Line
                          type="linear"
                          dataKey="value"
                          stroke="#000000"
                          strokeWidth={2}
                          dot={{ fill: "#000000", strokeWidth: 2, r: 3 }}
                          connectNulls={false}
                        >
                          <LabelList
                            dataKey="value"
                            position="top"
                            offset={10}
                            
                            style={{
                              fontSize: "0.7rem",
                              fill: "#1E40AF",
                              fontWeight: "700",
                            }}
                            formatter={(value: number) =>
                              formatCurrency(value, currencyFormat)
                            }
                          />
                        </Line>
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </ChartZoomWrapper>
            )}
          </div>
          {dailyData.length > 0 && (
            <div className="mt-2 text-xs text-gray-500 text-center">
              Showing last 30 days • Values in{" "}
              {currencyFormat === "thousands"
                ? "Thousands"
                : currencyFormat === "lakhs"
                ? "Lakhs"
                : currencyFormat === "crores"
                ? "Crores"
                : "Original"}{" "}
              • Date range: {dailyData[0]?.date} to{" "}
              {dailyData[dailyData.length - 1]?.date}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
