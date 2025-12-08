"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, Calendar, AlertCircle } from "lucide-react";
import { Loader2 } from "lucide-react";
import DashboardFilters, {
  type CurrencyFormat,
  formatCurrency,
} from "../components/DashboardFilters";
import { dashboardAPI, type CashflowData } from "@/services/dashboard.api";

export default function CashflowPage() {
  const [dashboardData, setDashboardData] = useState<CashflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs");

  const today = new Date();
  const [selectedMonths, setSelectedMonths] = useState<number[]>([
    today.getMonth() + 1,
  ]);
  const [selectedYears, setSelectedYears] = useState<number[]>([
    today.getFullYear(),
  ]);

  const monthAbbrs = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ];

  const buildKey = (month: number, year: number): string => {
    const m = month === 0 ? today.getMonth() + 1 : month;
    const y = year === 0 ? today.getFullYear() : year;
    return m.toString().padStart(2, "0") + "-" + y.toString();
  };

  const generateMonthYearKeys = (): string[] => {
    const yrs = selectedYears.filter((y) => y !== 0);
    const mons = selectedMonths.filter((m) => m !== 0);

    if (yrs.length === 0 || mons.length === 0) {
      return [];
    }

    const keys: string[] = [];
    const seen = new Set<string>();

    yrs.forEach((yr) => {
      mons.forEach((m) => {
        const key = buildKey(m, yr);
        if (!seen.has(key)) {
          seen.add(key);
          keys.push(key);
        }
      });
    });

    return keys.slice(0, 6);
  };

  const hasValidSelection =
    selectedMonths.filter((m) => m !== 0).length > 0 &&
    selectedYears.filter((y) => y !== 0).length > 0;

  const monthYearKeys = generateMonthYearKeys();

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await dashboardAPI.getCashflowDashboard(
        selectedMonths,
        selectedYears
      );
      setDashboardData(response.data);

      // Auto-expand all groups initially
      if (response.data.cashflowStatement.length > 0) {
        const groups = new Set(
          response.data.cashflowStatement.map(
            (item) => item.ledgerSecondaryGroup
          )
        );
        setExpandedGroups(groups);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching cashflow dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (groupId: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    setExpandedGroups(newExpanded);
  };

  const formatAmount = (amount: number | null): string => {
    if (amount === null || amount === 0) return "";
    return formatCurrency(amount, currencyFormat);
  };

  const formatLargeAmount = (amount: number): string => {
    return formatCurrency(amount, currencyFormat);
  };

  const formatColumnLabel = (key: string): string => {
    if (key === "total") return "Total";
    const [month, year] = key.split("-");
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
    const monthName = monthNames[parseInt(month) - 1];
    return `${monthName}-${year}`;
  };

  const processCashflowData = () => {
    if (!dashboardData?.cashflowStatement?.length) return [];

    const zeroTemplate = monthYearKeys.reduce((a, k) => ({ ...a, [k]: 0 }), {
      total: 0,
    });

    const grouped: any = {};

    dashboardData.cashflowStatement.forEach((item) => {
      const groupName = item.ledgerSecondaryGroup;
      if (!grouped[groupName]) {
        grouped[groupName] = {
          groupName,
          items: [],
          monthTotals: { ...zeroTemplate },
          totalOverall: 0,
        };
      }

      const values = { ...zeroTemplate };
      monthYearKeys.forEach((k) => {
        values[k] = item.monthly?.[k] || 0;
        values.total += values[k];
      });

      grouped[groupName].items.push({
        ledgerName: item.ledgerName,
        values,
        totalLakhs: item.totalLakhs,
      });

      monthYearKeys.forEach((k) => {
        grouped[groupName].monthTotals[k] += values[k];
      });
      grouped[groupName].monthTotals.total += values.total;
      grouped[groupName].totalOverall += item.totalLakhs;
    });

    return Object.values(grouped);
  };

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

  const cashflowData = processCashflowData();

  const renderRow = (
    name: string,
    monthData: { [key: string]: number | null },
    total: number,
    level = 0,
    isGroup = false,
    isTotal = false,
    hasChildren = false,
    isExpanded = false,
    onClick?: () => void
  ) => {
    const bgClass = isTotal
      ? "bg-gray-100"
      : isGroup && !isTotal
      ? "bg-gray-50"
      : "bg-white";
    const fontClass = isGroup ? "font-medium" : "";
    const paddingLeft = level * 20 + (hasChildren ? 0 : 20);

    const gridStyle = {
      gridTemplateColumns: `250px repeat(${monthYearKeys.length}, 90px) 120px`,
    };

    return (
      <div
        className={`grid border-b border-gray-200 ${bgClass} ${fontClass} hover:bg-gray-50 cursor-pointer`}
        onClick={onClick}
        style={gridStyle}
      >
        <div
          className={`p-3 text-sm border-r border-gray-200`}
          style={{ paddingLeft: `${paddingLeft}px` }}
        >
          <div className="flex items-center">
            {hasChildren && (
              <div className="mr-2">
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-500" />
                )}
              </div>
            )}
            <span title={name}>{name}</span>
          </div>
        </div>
        {monthYearKeys.map((key) => (
          <div
            key={key}
            className="p-3 text-sm text-right border-r border-gray-200"
          >
            {formatAmount(monthData[key])}
          </div>
        ))}
        <div className="p-3 text-sm text-right">{formatAmount(total)}</div>
      </div>
    );
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Dashboard Filters */}
      <div className="p-4">
        <DashboardFilters
          selectedYears={selectedYears}
          selectedMonths={selectedMonths}
          currencyFormat={currencyFormat}
          onYearsChange={setSelectedYears}
          onMonthsChange={setSelectedMonths}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={fetchDashboardData}
          loading={loading}
          dashboardType="cashflow"
          limitSelection={true}
        />
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Cashflow Summary Cards */}
        <div className="mb-2">
          <h2 className="text-2xl font-bold text-center text-teal-500 mb-4">
            Cashflow Summary
          </h2>
        </div>
        <div className="mb-4">
          <div className="bg-white rounded-2xl border-2 border-blue-300 p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-sm text-blue-700 font-medium mb-2">
                  Total Opening Balance
                </div>
                <div className="text-2xl font-bold text-blue-500">
                  {formatLargeAmount(dashboardData.totalOpeningBalance)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-green-700 font-medium mb-2">
                  Total Receipt
                </div>
                <div className="text-2xl font-bold text-green-500">
                  {formatLargeAmount(dashboardData.totalReceipt)}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-sky-700 font-medium mb-2">
                  Total Payment
                </div>
                <div className="text-2xl font-bold text-sky-500">
                  {formatLargeAmount(Math.abs(dashboardData.totalPayment))}
                </div>
              </div>
              <div className="text-center">
                <div className="text-sm text-indigo-700 font-medium mb-2">
                  Total Closing Balance
                </div>
                <div className="text-2xl font-bold text-indigo-500">
                  {formatLargeAmount(dashboardData.totalClosingBalance)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Cashflow Statement */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="gradient-primary text-white p-4 text-center">
            <h2 className="text-xl font-bold text-center">
              CASHFLOW STATEMENT (All amounts in Lakhs)
            </h2>
          </div>

          {!hasValidSelection ? (
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Calendar className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Period Selected
              </h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                Please select at least one month and one year from the filters
                above to view the Cashflow statement.
              </p>
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>You can select up to 6 month-year combinations</span>
              </div>
            </div>
          ) : (
            <>
              {/* Table Header */}
              <div
                className="grid bg-gray-100 border-b-2 border-gray-300 font-semibold"
                style={{
                  gridTemplateColumns: `250px repeat(${monthYearKeys.length}, 90px) 120px`,
                }}
              >
                <div className="p-4 text-sm border-r border-gray-300">
                  Ledger Name
                </div>
                {monthYearKeys.map((key) => (
                  <div
                    key={key}
                    className="p-4 text-sm text-center border-r border-gray-300"
                  >
                    {formatColumnLabel(key)}
                  </div>
                ))}
                <div className="p-4 text-sm text-center">Total</div>
              </div>

              {/* Table Body */}
              <div className="max-h-96 overflow-y-auto">
                {cashflowData.length > 0 ? (
                  cashflowData.map((group: any) => {
                    const isExpanded = expandedGroups.has(group.groupName);

                    return (
                      <div key={group.groupName}>
                        {/* Group Header */}
                        {renderRow(
                          group.groupName,
                          group.monthTotals,
                          group.totalOverall,
                          0,
                          true,
                          false,
                          true,
                          isExpanded,
                          () => toggleGroup(group.groupName)
                        )}

                        {/* Group Items */}
                        {isExpanded &&
                          group.items.map((item: any, index: number) => (
                            <div key={index}>
                              {renderRow(
                                item.ledgerName,
                                item.values,
                                item.totalLakhs,
                                1,
                                false,
                                false,
                                false,
                                false
                              )}
                            </div>
                          ))}

                        {/* Group Total */}
                        {isExpanded &&
                          renderRow(
                            "Total",
                            group.monthTotals,
                            group.totalOverall,
                            1,
                            true,
                            true,
                            false,
                            false
                          )}
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <AlertCircle className="h-8 w-8 mb-3 text-gray-400" />
                    <p>No data available for the selected period</p>
                  </div>
                )}
              </div>

   \
       
            {/* Grand Total */}
           {/* Grand Total */}
           {cashflowData.length > 0 && (
                <div className="border-t-2 border-gray-300 bg-gray-100">
                  {(() => {
                    const grandTotalData: { [key: string]: number } =
                      monthYearKeys.reduce<{ [key: string]: number }>((totals, key) => {
                        const sumForKey: number = cashflowData.reduce<number>(
                          (sum: number, group: any) => {
                            const raw = group?.monthTotals?.[key];
                            const value = typeof raw === "number" ? raw : 0;
                            return sum + value;
                          },
                          0
                        );

                        totals[key] = sumForKey;
                        return totals;
                      }, {});

                    const grandTotal: number = cashflowData.reduce<number>(
                      (sum: number, group: any) => {
                        const raw = group?.totalOverall;
                        const value = typeof raw === "number" ? raw : 0;
                        return sum + value;
                      },
                      0
                    );

                    return renderRow(
                      "GRAND TOTAL",
                      grandTotalData as { [key: string]: number | null },
                      grandTotal,
                      0,
                      true,
                      true,
                      false,
                      false
                    );
                  })()}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
