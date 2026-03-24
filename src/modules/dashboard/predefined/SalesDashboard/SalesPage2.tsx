//@ts-nocheck
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { Loader2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { dashboardAPI, SalesData } from "@/services/dashboard.api";
import { ChartZoomWrapper } from "../../../../components/dashboard/ChartZoomWrapper";
import { ZoomControls } from "../../../../components/dashboard/ZoomControls";
import DashboardFilters, {
  CurrencyFormat,
  formatCurrency,
} from "../components/DashboardFilters";
import {
  getChartColor,
  getChartFill,
  getChartGradient,
  CHART_TEXT_MUTED,
  CHART_TEXT_SUBTLE,
  CHART_GRID_STROKE,
} from "../../theme/colors";
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

interface CustomerGrowth {
  name: string;
  currentYear: number;
  previousYear: number;
  percentage: number;
}

interface AverageSales {
  name: string;
  fullName: string;
  value: number;
}


const CustomXAxisTick = ({ x, y, payload }) => {
  const text = payload.value;
  const words = text.split(" ");
  const maxWordsPerLine = 2; // split into two lines
  const maxLines = 2;

  // Group words into lines
  const lines = [];
  for (let i = 0; i < words.length; i += maxWordsPerLine) {
    const line = words.slice(i, i + maxWordsPerLine).join(" ");
    lines.push(line);
    if (lines.length === maxLines) break; // limit lines
  }

  // If truncated
  if (words.length > maxWordsPerLine * maxLines) {
    lines[maxLines - 1] += "...";
  }

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        textAnchor="middle"
        fill={CHART_TEXT_SUBTLE}
        fontSize={10}
        style={{ whiteSpace: "pre-line" }}
      >
        {lines.map((line, index) => (
          <tspan
            key={index}
            x={0}
            dy={index === 0 ? 14 : 12} // adjust line spacing
          >
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
};





export default function SalesPage2() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Use persisted filters from context with unique page ID
  const {
    selectedYears,
    selectedMonths,
    currencyFormat,
    setSelectedYears,
    setSelectedMonths,
    setCurrencyFormat,
  } = useDashboardFilters('sales-page-2');

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [customerGrowthZoom, setCustomerGrowthZoom] = useState(1);
  const [averageSalesZoom, setAverageSalesZoom] = useState(1);

  const currentDate = new Date();

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  // Functions for Chart 1: Customer Growth
  const zoomInCustomerGrowth = () =>
    setCustomerGrowthZoom((prev) => prev + 0.2);
  const zoomOutCustomerGrowth = () =>
    setCustomerGrowthZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetZoomCustomerGrowth = () => setCustomerGrowthZoom(1);

  // Functions for Chart 2: Average Sales
  const zoomInAverageSales = () => setAverageSalesZoom((prev) => prev + 0.2);
  const zoomOutAverageSales = () =>
    setAverageSalesZoom((prev) => Math.max(prev - 0.2, 0.5));
  const resetZoomAverageSales = () => setAverageSalesZoom(1);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

   

      // console.log('SalesPage2 - Fetching data with:', { month, year, selectedMonth, selectedYear })
      const response = await dashboardAPI.getSalesDashboard(selectedMonths, selectedYears);
      console.log("SalesPage2 - Received data:", response.data);
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching sales dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-100 min-h-screen flex items-center justify-center">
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

  // Format customer growth data from backend
  const formattedCustomerGrowth: CustomerGrowth[] = (
    dashboardData.customerSalesGrowth || []
  ).map((item) => ({
    name: item.customerName,
    currentYear: item.currentYearSales,
    previousYear: item.previousYearSales,
    percentage: item.percentageGrowth || 0,
  }));

  // Format average sales data from backend
  const formattedAverageSales: AverageSales[] = (
    dashboardData.averageSalesByCustomer || []
  ).map((item) => ({
    name: item.customerName,
    fullName: item.customerName,
    value: item.avgSales,
  }));
  const top10CustomerData = formattedCustomerGrowth
    .sort((a, b) => b.currentYear - a.currentYear);
    
  const top10CustomeravgData = formattedAverageSales
    .sort((a, b) => b.value - a.value);
    

  const headerGradient = getChartGradient(0, 2);
  const secondaryHeaderGradient = getChartGradient(2, 4);
  const currentYearColor = getChartColor(0);
  const currentYearLabelColor = getChartColor(1);
  const previousYearColor = getChartColor(6);
  const previousYearLabelColor = getChartColor(7);
  const percentagePositiveColor = getChartColor(4);
  const percentageNegativeColor = getChartColor(8);
  const percentagePositiveBg = getChartFill(4, 0.2);
  const percentageNegativeBg = getChartFill(8, 0.2);
  const averageSalesBar = getChartColor(3);

  return (
    <div className="p-2 sm:p-4 bg-gray-100 min-h-screen">
      {/* Dashboard Filters */}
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
        hideAllYearOption={true}
      />

      <div className="space-y-4">
        {/* Customer Sales Growth Chart */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div
            className="py-3 rounded-t-lg"
            style={{ background: headerGradient }}
          >
            <h3 className="text-white text-center text-sm sm:text-base font-medium">
              Customer Sales Growth: Current vs Previous Year
            </h3>
          </div>
          <div className="p-4 h-80 sm:h-96">
            <ChartZoomWrapper>
              <div className="h-full">
                {formattedCustomerGrowth.length > 0 ? (
                  <div
                  style={{
                    width: "100%",
                    overflowX: formattedCustomerGrowth.length> 10 ? "auto" : "hidden",
                    overflowY: "hidden",
                    height: "90%", // Match parent h-96
                  }}
                >
                  <div
                    style={{
                      width:
                        formattedCustomerGrowth.length > 10
                          ? `${formattedCustomerGrowth.length * 140}px` // Dynamic width
                          : "100%",
                      height: "100%",
                       
                    }}
                  >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={top10CustomerData}
                      margin={{ top: 40, right: 40, left: 30, bottom: 10 }}
                      barCategoryGap="20%"
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={CHART_GRID_STROKE}
                      />

                      <XAxis
                        dataKey="name"
                        height={80}
                        interval={0}
                        tickLine={false}
                        axisLine={false}
                        tick={<CustomXAxisTick />}
                        label={{
                          value: "Customer Name",
                          position: "insideBottom",
                          offset: 10,
                          style: { fill: CHART_TEXT_MUTED, fontSize: 14 },
                        }}
                      />

                      <YAxis
                        tickFormatter={(value) =>
                          formatCurrency(value, currencyFormat)
                        }
                        width={80}
                        tick={{ fontSize: 12 }}
                        stroke={CHART_TEXT_MUTED}
                        allowDecimals={false}
                        tickCount={5}
                        domain={["auto", "auto"]}
                        label={{
                          value: "Amount",
                          angle: -90,
                          position: "insideLeft",
                          textAnchor: "middle",
                          style: { fill: CHART_TEXT_SUBTLE, fontSize: 12 },
                        }}
                      />

                      <Bar
                        dataKey="currentYear"
                        fill={currentYearColor}
                        name="Current Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      >
                        <LabelList
                          dataKey="currentYear"
                          position="top"
                          offset={25}
                          formatter={(value: number) => {
                            if (Number(value) === 0) return "";
                            return `CY: ${formatCurrency(
                              value,
                              currencyFormat
                            )}`;
                          }}
                          style={{
                            fontSize: "10px",
                            fill: currentYearLabelColor,
                            fontWeight: "bold",
                          }}
                        />
                      </Bar>

                      <Bar
                        dataKey="previousYear"
                        fill={previousYearColor}
                        name="Previous Year"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      >
                        <LabelList
                          dataKey="previousYear"
                          position="top"
                          offset={30}
                          formatter={(value: number) => {
                            if (Number(value) === 0) return "";
                            return `PY: ${formatCurrency(
                              value,
                              currencyFormat
                            )}`;
                          }}
                          style={{
                            fontSize: "10px",
                            fill: previousYearLabelColor,
                            fontWeight: "bold",
                          }}
                        />
                        <LabelList
                          dataKey="percentage"
                          content={(props: any) => {
                            const { x, y, width, height, value, payload } =
                              props;

                            if (value === null || isNaN(value)) {
                              return null;
                            }

                            const isPositive = value >= 0;
                            const color = isPositive
                              ? percentagePositiveColor
                              : percentageNegativeColor;
                            const bgColor = isPositive
                              ? percentagePositiveBg
                              : percentageNegativeBg;

                            const labelX = x + width / 2;
                            const labelY = y - 8;

                            return (
                              <g transform={`translate(${labelX}, ${labelY})`}>
                                <rect
                                  x="-28"
                                  y="-8"
                                  width="56"
                                  height="16"
                                  rx="8"
                                  fill={bgColor}
                                  stroke={color}
                                  strokeWidth="1"
                                />
                                <text
                                  x="0"
                                  y="0"
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fontSize="10"
                                  fontWeight="bold"
                                  fill={color}
                                >
                                  {`${Math.round(value)}%`}
                                  <tspan dx="2">{isPositive ? "▲" : "▼"}</tspan>
                                </text>
                              </g>
                            );
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  </div>
                </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <p className="text-sm">
                        No customer sales growth data available
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </ChartZoomWrapper>

            <div className="flex justify-center -mt-12 space-x-8 border-t pt-4">
              <div className="flex items-center">
                <div
                  className="w-4 h-4 rounded mr-2"
                  style={{ background: currentYearColor }}
                ></div>
                <span className="text-sm font-medium text-gray-700 ">
                  Current Year
                </span>
              </div>
              <div className="flex items-center">
                <div
                  className="w-4 h-4 rounded mr-2"
                  style={{ background: previousYearColor }}
                ></div>
                <span className="text-sm font-medium text-gray-700">
                  Previous Year
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Average Sales by Customer */}
        <div className="bg-white rounded-lg shadow-sm border max-h-[29rem]">
          <div
            style={{ background: secondaryHeaderGradient }}
            className="py-2 px-4 rounded-t-lg flex justify-between items-center"
          >
            <h3 className="text-white text-center text-sm sm:text-base font-medium">
              Average Sales by Customer
            </h3>
            <ZoomControls
              onZoomIn={zoomInAverageSales}
              onZoomOut={zoomOutAverageSales}
              onReset={resetZoomAverageSales}
            />
          </div>
          <div className="p-4 h-[380px] sm:h-[480px]">
            <ChartZoomWrapper zoom={averageSalesZoom}>
              <div className="h-full">
                {formattedAverageSales.length > 0 ? (
                  <div
                  style={{
                    width: "100%",
                    overflowX: formattedAverageSales.length > 8 ? "auto" : "hidden",
                    overflowY: "hidden",
                    height: "80%", 
                  }}
                >
                  <div
                    style={{
                      width:
                        formattedAverageSales.length > 8
                          ? `${formattedAverageSales.length * 140}px` // Dynamic width
                          : "100%",
                      height: "100%",
                      minHeight: "450px",
                    }}
                  >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={top10CustomeravgData}
                      margin={{ top: 20, right: 30, left: 40, bottom: 80 }}
                      barGap={0}
                      barCategoryGap={30}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={CHART_GRID_STROKE}
                      />

                      <XAxis
                        dataKey="name"
                        height={120}
                        interval={0}
                        padding={{ left: 10, right: 10 }}
                        tick={<CustomXAxisTick />}
                        tickMargin={10}
                      />

                      <YAxis
                        tickFormatter={(value) =>
                          formatCurrency(value, currencyFormat)
                        }
                        width={80}
                        tick={{ fontSize: 12 }}
                        allowDecimals={false}
                        label={{
                          value: "Average Sales Amount",
                          angle: -90,
                          position: "insideLeft",
                          textAnchor: "middle",
                          style: { fill: "#666", fontSize: 10 },
                          dy: 55,
                        }}
                      />

                      <Bar
                        dataKey="value"
                        fill={averageSalesBar}
                        radius={[4, 4, 0, 0]}
                        maxBarSize={50}
                      >
                        <LabelList
                          dataKey="value"
                          position="top"
                          formatter={(value: number) =>
                            formatCurrency(value, currencyFormat)
                          }
                          style={{ fontSize: "11px", fill: CHART_TEXT_MUTED }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  </div>
                </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    <div className="text-center">
                      <p className="text-sm">No average sales data available</p>
                    </div>
                  </div>
                )}
              </div>
            </ChartZoomWrapper>
          </div>
        </div>
      </div>
    </div>
  );
}
