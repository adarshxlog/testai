// @ts-nocheck
"use client";

import { useState, useEffect } from "react"
import { ChartContainer} from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList, CartesianGrid } from "recharts"
import { dashboardAPI, CashflowData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"
import { Chart } from "react-chartjs-2"
import { ChartZoomWrapper } from "../components/ChartZoomWrapper"
import DashboardFilters, { type CurrencyFormat, formatCurrency } from "../components/DashboardFilters"

const CustomLabel = (props: any) => {
  const { x, y, width, height, value } = props;

  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null;
  }
  if (value > 0) {
    const labelY = y - 5;
    return (
      <text
        x={x + width / 2}
        y={labelY}
        fill="#374151"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
      >
        {Math.abs(value).toFixed(2)}
      </text>
    );
  } else {
    const labelY = y + 15;
    return (
      <text
        x={x + width / 2}
        y={labelY}
        fill="#374151"
        textAnchor="middle"
        fontSize="12"
        fontWeight="500"
      >
        {Math.abs(value).toFixed(2)}
      </text>
    );
  }
};

const StackedBarLabel = (props: any) => {
  const { x, y, width, height, value } = props;

  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null;
  }

  if (!value || Math.abs(value) < 5 || height < 25) return null;

  const labelY = y + height / 2;

  return (
    <text
      x={x + width / 2}
      y={labelY}
      fill="white"
      textAnchor="middle"
      fontSize="10"
      fontWeight="500"
    >
      {Math.abs(value).toFixed(2)}
    </text>
  );
};

// Enhanced label component specifically for payments (negative values)
const PaymentLabel = (props: any) => {
  const { x, y, width, height, value } = props;

  if (isNaN(x) || isNaN(y) || isNaN(width) || isNaN(height)) {
    return null;
  }

  // Show labels for values with absolute value >= 1 and height >= 20
  if (!value || Math.abs(value) < 1 || height < 20) return null;

  const labelY = y + height / 2;

  return (
    <text
      x={x + width / 2}
      y={labelY}
      fill="white"
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize="9"
      fontWeight="600"
    >
      {Math.abs(value).toFixed(1)}L
    </text>
  );
};

export default function CashflowPage2() {
  const [dashboardData, setDashboardData] = useState<CashflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedReceiptsYear, setSelectedReceiptsYear] = useState<number>(
    new Date().getFullYear()
  );
  const [selectedPaymentsYear, setSelectedPaymentsYear] = useState<number>(
    new Date().getFullYear()
  );

  const [receiptsZoom, setReceiptsZoom] = useState(1);
  const [paymentsZoom, setPaymentsZoom] = useState(1);
  const [waterfallZoom, setWaterfallZoom] = useState(1);

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth,selectedYear])

  useEffect(() => {
    // Trigger re-render when currency format changes
  }, [currencyFormat])

  useEffect(() => {
    if (dashboardData) {
      const receiptYears = new Set(
        dashboardData.monthlyReceiptsByGroup.map((item) =>
          Number(item.month.split("-")[0])
        )
      );
      const paymentYears = new Set(
        dashboardData.monthlyPaymentsByGroup.map((item) =>
          Number(item.month.split("-")[0])
        )
      );

      setSelectedReceiptsYear(Math.max(...Array.from(receiptYears)));
      setSelectedPaymentsYear(Math.max(...Array.from(paymentYears)));
    }
  }, [dashboardData]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const month = selectedMonth === 0 ? undefined : selectedMonth
      const year = selectedYear === 0 ? undefined : selectedYear
      const response = await dashboardAPI.getCashflowDashboard(month,year)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching cashflow dashboard:", err);
    } finally {
      setLoading(false);
    }
  };
  const zoomInReceipts = () => setReceiptsZoom((prev) => prev + 0.2);
  const zoomOutReceipts = () =>
    setReceiptsZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetReceiptsZoom = () => setReceiptsZoom(1);

  // Functions for Chart 2: Payments
  const zoomInPayments = () => setPaymentsZoom((prev) => prev + 0.2);
  const zoomOutPayments = () =>
    setPaymentsZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetPaymentsZoom = () => setPaymentsZoom(1);

  // Functions for Chart 3: Waterfall
  const zoomInWaterfall = () => setWaterfallZoom((prev) => prev + 0.2);
  const zoomOutWaterfall = () =>
    setWaterfallZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetWaterfallZoom = () => setWaterfallZoom(1);

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span>Loading cashflow data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Error loading dashboard: {error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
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

  // Process receipts data for MoM chart
  const processReceiptsData = () => {
    const monthlyData: { [month: string]: any } = {}
    
    dashboardData.monthlyReceiptsByGroup
      .filter(item => Number(item.month.split('-')[0]) === selectedReceiptsYear)
      .forEach(item => {
        const monthKey = item.month
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey }
        }
        const scaledValue = currencyFormat === 'thousands' ? item.totalReceipts / 1000 : 
                           currencyFormat === 'crores' ? item.totalReceipts / 10000000 : 
                           item.totalReceipts / 100000
        monthlyData[monthKey][item.ledgerSecondaryGroup] = scaledValue
      })
    
    return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))
  }

  // Process payments data for MoM chart
  const processPaymentsData = () => {
    const monthlyData: { [month: string]: any } = {}
    
    dashboardData.monthlyPaymentsByGroup
      .filter(item => Number(item.month.split('-')[0]) === selectedPaymentsYear)
      .forEach(item => {
        const monthKey = item.month
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey }
        }
        const scaledValue = currencyFormat === 'thousands' ? -Math.abs(item.totalPayments) / 1000 : 
                           currencyFormat === 'crores' ? -Math.abs(item.totalPayments) / 10000000 : 
                           -Math.abs(item.totalPayments) / 100000
        monthlyData[monthKey][item.ledgerSecondaryGroup] = scaledValue
      })
    
    return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month))
  }

  // Process waterfall chart data
  const processWaterfallData = () => {
    return dashboardData.waterfallChartData
      .filter(item => item.ledgerSecondaryGroup !== 'Total' && item.ledgerSecondaryGroup !== 'Unknown')
      .map(item => ({
        name: item.ledgerSecondaryGroup.length > 15 
          ? item.ledgerSecondaryGroup.substring(0, 15) + '...' 
          : item.ledgerSecondaryGroup,
        value: currencyFormat === 'thousands' ? item.totalValue / 1000 : 
               currencyFormat === 'crores' ? item.totalValue / 10000000 : 
               item.totalValue / 100000,
        type: item.totalValue >= 0 ? 'increase' : 'decrease',
        color: item.totalValue >= 0 ? '#22c55e' : '#ef4444'
      }))
      .concat([{
        name: 'Total',
        value: (() => {
          const totalValue = dashboardData.waterfallChartData.find(item => item.ledgerSecondaryGroup === 'Total')?.totalValue || 0
          return currencyFormat === 'thousands' ? totalValue / 1000 : 
                 currencyFormat === 'crores' ? totalValue / 10000000 : 
                 totalValue / 100000
        })(),
        type: 'total',
        color: '#3b82f6'
      }])
  }

  const receiptsData = processReceiptsData()
  const paymentsData = processPaymentsData()
  const waterfallData = processWaterfallData()

  const receiptsConfig = {
    "Current Assets": { label: "Current Assets", color: "#f97316" },
    "Current Liabilities": { label: "Current Liabilities", color: "#7c3aed" },
    "Branch / Divisions": { label: "Branch / Divisions", color: "#3b82f6" },
    "Indirect Expenses": { label: "Indirect Expenses", color: "#ec4899" },
    "Indirect Incomes": { label: "Indirect Incomes", color: "#ef4444" },
    "Suspense A/c": { label: "Suspense A/c", color: "#06b6d4" },
  };

  const paymentsConfig = {
    "Current Liabilities": { label: "Current Liabilities", color: "#7c3aed" },
    "Capital Account": { label: "Capital Account", color: "#1e40af" },
    "Branch / Divisions": { label: "Branch / Divisions", color: "#3b82f6" },
    "Current Assets": { label: "Current Assets", color: "#f97316" },
    "Indirect Expenses": { label: "Indirect Expenses", color: "#ec4899" },
    Investments: { label: "Investments", color: "#8b5cf6" },
    "Loans (Liability)": { label: "Loans (Liability)", color: "#eab308" },
    "Suspense A/c": { label: "Suspense A/c", color: "#06b6d4" },
    "Indirect Incomes": { label: "Indirect Incomes", color: "#ef4444" },
  };

  // Process receipts data for MoM chart
  const processReceiptsData = () => {
    const monthlyData: { [month: string]: any } = {};

    dashboardData.monthlyReceiptsByGroup
      .filter(
        (item) => Number(item.month.split("-")[0]) === selectedReceiptsYear
      )
      .forEach((item) => {
        const monthKey = item.month;
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey };
        }
        monthlyData[monthKey][item.ledgerSecondaryGroup] =
          item.totalReceipts / 100000;
      });

    const sortedData = Object.values(monthlyData).sort((a: any, b: any) =>
      a.month.localeCompare(b.month)
    );

    
    return sortedData.map((monthData) => {
      const total = Object.keys(receiptsConfig).reduce((sum, key) => {
        return sum + (monthData[key] || 0);
      }, 0);
      return { ...monthData, total };
    });
  };

  // Process payments data for MoM chart
  const processPaymentsData = () => {
    const monthlyData: { [month: string]: any } = {};

    dashboardData.monthlyPaymentsByGroup
      .filter(
        (item) => Number(item.month.split("-")[0]) === selectedPaymentsYear
      )
      .forEach((item) => {
        const monthKey = item.month;
        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { month: monthKey };
        }
        monthlyData[monthKey][item.ledgerSecondaryGroup] =
          -Math.abs(item.totalPayments) / 100000;
      });

    const sortedData = Object.values(monthlyData).sort((a: any, b: any) =>
      a.month.localeCompare(b.month)
    );

    return sortedData.map((monthData) => {
      const total = Object.keys(paymentsConfig).reduce((sum, key) => {
        return sum + (monthData[key] || 0);
      }, 0);
      return { ...monthData, total };
    });
  };

  // Process waterfall chart data
  const processWaterfallData = () => {
    return dashboardData.waterfallChartData
      .filter(
        (item) =>
          item.ledgerSecondaryGroup !== "Total" &&
          item.ledgerSecondaryGroup !== "Unknown"
      )
      .map((item) => ({
        name:
          item.ledgerSecondaryGroup.length > 15
            ? item.ledgerSecondaryGroup.substring(0, 15) + "..."
            : item.ledgerSecondaryGroup,
        value: item.totalValue / 100000,
        type: item.totalValue >= 0 ? "increase" : "decrease",
        color: item.totalValue >= 0 ? "#22c55e" : "#ef4444",
      }))
      .concat([
        {
          name: "Total",
          value:
            dashboardData.waterfallChartData.find(
              (item) => item.ledgerSecondaryGroup === "Total"
            )?.totalValue / 100000 || 0,
          type: "total",
          color: "#3b82f6",
        },
      ]);
  };

  const receiptsData = processReceiptsData();
  const paymentsData = processPaymentsData();
  const waterfallData = processWaterfallData();

 

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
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
        dashboardType="cashflow"
      />
      {/* Top Row - Receipts and Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* MoM Receipts Chart */}
        <div className="bg-white rounded-lg border shadow">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              MoM Receipts by Ledger Group
            </h2>
            <select
              value={selectedReceiptsYear}
              onChange={(e) => setSelectedReceiptsYear(Number(e.target.value))}
              className="text-gray-900 text-sm border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {Array.from(
                new Set(
                  dashboardData.monthlyReceiptsByGroup.map((item) =>
                    Number(item.month.split("-")[0])
                  )
                )
              )
                .sort((a, b) => b - a)
                .map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
            </select>
            <ZoomControls
              onZoomIn={zoomInReceipts}
              onZoomOut={zoomOutReceipts}
              onReset={resetReceiptsZoom}
            />
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={receiptsConfig} className="h-[300px]">
                {receiptsData.length === 0 ? (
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
                  <ChartZoomWrapper zoom={receiptsZoom}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={receiptsData}
                        margin={{ top: 20, right: 30, left: 40, bottom: 40 }}
                        barSize={28}
                        barCategoryGap="20%"
                        barGap={2}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, dy: 15 }} 
                          tickFormatter={(value) => {
                            const [_, month] = value.split("-");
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
                            return monthNames[parseInt(month, 10) - 1];
                          }}
                          interval={0}
                          height={60}
                          label={{
                            value: `Monthly Data (${selectedReceiptsYear})`,
                            position: "insideBottom",
                            offset: -15,
                            fontSize: 12,
                          }}
                        />
                        <YAxis
                          domain={[0, "dataMax"]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11 }}
                          tickFormatter={(value) =>
                            `${Number(value).toFixed(1)}L`
                          }
                          width={60}
                          label={{
                            value: "Amount (Lakhs)",
                            angle: -90,
                            position: "insideLeft",
                            offset: -35,
                            fontSize: 12,
                          }}
                        />
                        <ChartTooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white p-3 border rounded shadow">
                                  <p className="font-medium">{label}</p>
                                  {payload.map((entry, index) => (
                                    <p
                                      key={index}
                                      style={{ color: entry.color }}
                                    >
                                      {entry.dataKey}:{" "}
                                      {Number(entry.value || 0).toFixed(2)}L
                                    </p>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {Object.keys(receiptsConfig).map((key, index) => {
                          const isLastBarInStack =
                            index === Object.keys(receiptsConfig).length - 1;
                          return (
                            <Bar
                              key={key}
                              dataKey={key}
                              stackId="receipts"
                              fill={
                                receiptsConfig[
                                  key as keyof typeof receiptsConfig
                                ].color
                              }
                            >
                              {isLastBarInStack && (
                                <LabelList
                                  dataKey="total"
                                  position="top"
                                  offset={8}
                                  formatter={(value) =>
                                    `${Number(value).toFixed(1)}L`
                                  }
                                  style={{
                                    fontSize: 11,
                                    fill: "#374151",
                                    fontWeight: "600",
                                  }}
                                />
                              )}
                            </Bar>
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartZoomWrapper>
                )}
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">
                Ledger Secondary Group
              </div>
              <div className="space-y-2 text-xs">
                {Object.entries(receiptsConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: config.color }}
                    ></div>
                    <span>{config.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MoM Payments Chart - SHOWING CURRENT ASSETS VALUES INSIDE BARS */}
        <div className="bg-white rounded-lg border shadow">
          <div className="bg-purple-700 text-white p-2 rounded-t-lg flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              MoM Payments by Ledger Group
            </h2>
            <select
              value={selectedPaymentsYear}
              onChange={(e) => setSelectedPaymentsYear(Number(e.target.value))}
              className="text-gray-900 text-sm border border-gray-300 rounded px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              {Array.from(
                new Set(
                  dashboardData.monthlyPaymentsByGroup.map((item) =>
                    Number(item.month.split("-")[0])
                  )
                )
              )
                .sort((a, b) => b - a)
                .map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
            </select>
            <ZoomControls
              onZoomIn={zoomInPayments}
              onZoomOut={zoomOutPayments}
              onReset={resetPaymentsZoom}
            />
          </div>
          <div className="p-4 flex">
            <div className="flex-1">
              <ChartContainer config={paymentsConfig} className="h-[300px]">
                {paymentsData.length === 0 ? (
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
                  <ChartZoomWrapper zoom={paymentsZoom}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={paymentsData}
                        margin={{ top: 20, right: 30, left: 40, bottom: 40 }}
                        barSize={28}
                        barCategoryGap="20%"
                        barGap={2}
                      >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11, dy: 15 }} 
                          tickFormatter={(value) => {
                            const [_, month] = value.split("-");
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
                            return monthNames[parseInt(month, 10) - 1];
                          }}
                          interval={0}
                          height={60}
                          label={{
                            value: `Monthly Data (${selectedPaymentsYear})`,
                            position: "insideBottom",
                            offset: -15,
                            fontSize: 12,
                          }}
                        />
                        <YAxis
                          domain={["dataMin", 0]}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fontSize: 11 }}
                          tickFormatter={(value) =>
                            `${Math.abs(value).toFixed(2)}L`
                          }
                          width={60}
                          label={{
                            value: "Amount (Lakhs)",
                            angle: -90,
                            position: "insideLeft",
                            offset: -30,
                            fontSize: 12,
                          }}
                        />
                        <ChartTooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white p-3 border rounded shadow">
                                  <p className="font-medium">{label}</p>
                                  {payload.map((entry, index) => (
                                    <p
                                      key={index}
                                      style={{ color: entry.color }}
                                    >
                                      {entry.dataKey}:{" "}
                                      {Math.abs(entry.value || 0).toFixed(2)}L
                                    </p>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {Object.keys(paymentsConfig).map((key, index) => {
                          const isLastBarInStack =
                            index === Object.keys(paymentsConfig).length - 1;
                          return (
                            <Bar
                              key={key}
                              dataKey={key}
                              stackId="payments"
                              fill={
                                paymentsConfig[
                                  key as keyof typeof paymentsConfig
                                ].color
                              }
                            >
                              {isLastBarInStack && (
                                <LabelList
                                  dataKey="total"
                                  position="bottom"
                                  offset={8}
                                  formatter={(value) =>
                                    `${Math.abs(Number(value)).toFixed(1)}L`
                                  }
                                  style={{
                                    fontSize: 11,
                                    fill: "#374151",
                                    fontWeight: "600",
                                  }}
                                />
                              )}
                            </Bar>
                          );
                        })}
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartZoomWrapper>
                )}
              </ChartContainer>
            </div>
            {/* Legend on the right */}
            <div className="ml-4 text-sm flex flex-col justify-center">
              <div className="font-medium text-gray-600 mb-3">
                Ledger Secondary Group
              </div>
              <div className="space-y-2 text-xs">
                {Object.entries(paymentsConfig).map(([key, config]) => (
                  <div key={key} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: config.color }}
                    ></div>
                    <span>{config.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row - Waterfall Chart */}
      <div className="bg-white rounded-lg border shadow">
        <div className="bg-purple-700 text-white p-2 rounded-t-lg flex justify-between items-center px-4">
          <h2 className="text-lg font-semibold text-center">
            Cashflow Summary (Lakhs)
          </h2>
          <ZoomControls
            onZoomIn={zoomInWaterfall}
            onZoomOut={zoomOutWaterfall}
            onReset={resetWaterfallZoom}
          />
        </div>
        <div className="p-6 flex flex-col lg:flex-row">
          <div className="flex-1">
            <div className="h-[320px] flex items-center justify-center">
              {waterfallData.length === 0 || waterfallData.every(item => item.value === 0) ? (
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
                <ChartZoomWrapper zoom={waterfallZoom}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={waterfallData}
                      margin={{ top: 30, right: 30, left: 20, bottom: 40 }}
                      barSize={28}
                      barCategoryGap="20%"
                      barGap={2}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 13, textAnchor: "middle" }}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        minTickGap={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) => `${value}L`}
                        allowDecimals={false}
                      />
                      <ChartTooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-white p-3 border rounded shadow">
                                <p className="font-medium">{data.name}</p>
                                <p>Value: {data.value.toFixed(3)} Lakhs</p>
                                <p>Type: {data.type}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Bar dataKey="value">
                        <LabelList content={<CustomLabel />} />
                        {waterfallData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartZoomWrapper>
              )}
            </div>
          </div>
          {/* Waterfall Chart Legend below on mobile, right on desktop */}
          <div className="flex flex-row lg:flex-col justify-center items-center lg:ml-6 mt-4 lg:mt-0 space-x-4 lg:space-x-0 lg:space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>Increase</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>Decrease</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>Total</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
