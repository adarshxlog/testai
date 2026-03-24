// @ts-nocheck

import { useState, useEffect } from "react";
import { Loader2, ChevronRight, ChevronDown, Calendar, AlertCircle } from "lucide-react";
import { dashboardAPI } from "@/services/dashboard.api";
import DashboardFilters, {
  type CurrencyFormat,
  formatCurrency,
} from "../components/DashboardFilters";
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

// Types
interface FinancialData {
  [key: string]: number;
}

interface LedgerItem {
  id: string;
  name: string;
  values: FinancialData;
  isGroup?: boolean;
  isExpanded?: boolean;
  children?: LedgerItem[];
  level?: number;
}

interface ProfitLossData {
  ledgerPrimaryGroup: string;
  ledgerGroup: string;
  ledgerName: string;
  total: number;
  [key: string]: number | string;
}

export default function ProfitLossPage() {
  const [dashboardData, setDashboardData] = useState<ProfitLossData[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  // Filter states from context
  const { selectedYears, selectedMonths, currencyFormat, setSelectedYears, setSelectedMonths, setCurrencyFormat } = useDashboardFilters('profitloss-page-1');

  const today = new Date();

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
    const m = month === 0 ? today.getMonth() : month - 1;
    const y = year === 0 ? today.getFullYear() : year;
    return monthAbbrs[m] + (y % 100).toString().padStart(2, "0");
  };
  const resolveSelection = (values: number[] | undefined, fallback: number) => {
    if (!values || values.length === 0) return fallback
    const concreteValues = values.filter(value => value !== 0)
    if (concreteValues.length === 0) return fallback
    return Math.max(...concreteValues)
  }

  const resolvedMonth = resolveSelection(selectedMonths, today.getMonth() + 1)
  const resolvedYear = resolveSelection(selectedYears, today.getFullYear())

  const currentMonthAbbr = monthAbbrs[resolvedMonth - 1] || monthAbbrs[today.getMonth()]
  const currentShortYear = (resolvedYear % 100).toString().padStart(2, "0")
  const currentKey = currentMonthAbbr + currentShortYear

  const generateMonthYearKeys = (): string[] => {
    const yrs = selectedYears.filter((y) => y !== 0);
    const mons = selectedMonths.filter((m) => m !== 0);

    // If no valid selections, return empty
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

  // Check if selection is empty
  const hasValidSelection = selectedMonths.filter(m => m !== 0).length > 0 &&
                            selectedYears.filter(y => y !== 0).length > 0;

  const monthYearKeys = generateMonthYearKeys();

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getProfitLossDashboard(
        selectedMonths,
        selectedYears
      );
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const toggleGroup = (id: string) => {
    const newSet = new Set(expandedGroups);
    newSet.has(id) ? newSet.delete(id) : newSet.add(id);
    setExpandedGroups(newSet);
  };

  const formatAmount = (num: number) => formatCurrency(num, currencyFormat);

  const formatColumnLabel = (key: string): string => {
    if (key === "total") return "Total";
    const m = key.slice(0, 3);
    const y = key.slice(3);
    const map: any = {
      jan: "Jan",
      feb: "Feb",
      mar: "Mar",
      apr: "Apr",
      may: "May",
      jun: "Jun",
      jul: "Jul",
      aug: "Aug",
      sep: "Sep",
      oct: "Oct",
      nov: "Nov",
      dec: "Dec",
    };
    return `${map[m] || m}-${y}`;
  };

  const processFinancialData = (): LedgerItem[] => {
    if (!dashboardData?.length) return [];

    const grouped: any = {};
    const zeroTemplate: FinancialData = monthYearKeys.reduce(
      (a, k) => ({ ...a, [k]: 0 }),
      { total: 0 }
    );

    dashboardData.forEach((item) => {
      const pg = item.ledgerPrimaryGroup || "Unknown";
      if (!grouped[pg]) grouped[pg] = [];

      const sub =
        item.ledgerGroup !== "Unknown" && item.ledgerGroup !== pg
          ? item.ledgerGroup
          : null;

      let subGroup = sub
        ? grouped[pg].find(
            (x: any) => x.name === sub && x.isGroup && x.level === 2
          )
        : null;

      if (sub && !subGroup) {
        subGroup = {
          id: `${pg}-${sub}`,
          name: sub,
          values: { ...zeroTemplate },
          isGroup: true,
          children: [],
          level: 2,
          isExpanded: expandedGroups.has(`${pg}-${sub}`),
        };
        grouped[pg].push(subGroup);
      }

      const values = { ...zeroTemplate };
      monthYearKeys.forEach((k) => {
        values[k] = item[k] || 0;
        values.total += values[k];
      });

      const ledgerItem: LedgerItem = {
        id: `${pg}-${item.ledgerGroup}-${item.ledgerName}`,
        name: item.ledgerName,
        values,
        level: subGroup ? 3 : 2,
      };

      if (subGroup) {
        subGroup.children.push(ledgerItem);
        monthYearKeys.forEach((k) => (subGroup.values[k] += values[k]));
        subGroup.values.total += values.total;
      } else {
        grouped[pg].push(ledgerItem);
      }
    });

    return Object.entries(grouped).map(([groupName, items]: any) => {
      const totals = {
        total: 0,
        ...monthYearKeys.reduce((a, k) => ({ ...a, [k]: 0 }), {}),
      };
      items.forEach((i: any) => {
        monthYearKeys.forEach((k) => (totals[k] += i.values[k]));
        totals.total += i.values.total;
      });

      return {
        id: groupName,
        name: groupName,
        values: totals,
        isGroup: true,
        isExpanded: expandedGroups.has(groupName),
        children: items,
        level: 1,
      };
    });
  };

  const renderFinancialRow = (item: LedgerItem, onClick?: () => void) => {
    const hasChildren = !!item.children?.length;
    const isGroup = !!item.isGroup;
    const lvl = item.level || 1;

    // Calculate total columns: months + variance columns (n-1) + total
    const totalColumns = monthYearKeys.length + (monthYearKeys.length - 1);
    const gridStyle = {
      gridTemplateColumns: `200px 200px 250px repeat(${totalColumns}, 90px) 120px`,
    };

    return (
      <div key={item.id}>
        <div
          className={`grid border-b border-gray-200 cursor-pointer ${
            isGroup ? "bg-gray-50 font-medium" : "bg-white"
          } hover:bg-gray-50`}
          style={gridStyle}
          onClick={onClick}
        >
          {/* Ledger Primary Group */}
          <div className="p-3 text-sm flex items-center border-r">
            {lvl === 1 && hasChildren && (
              <span className="mr-2">
                {item.isExpanded ? <ChevronDown /> : <ChevronRight />}
              </span>
            )}
            {lvl === 1 ? item.name : ""}
          </div>

          {/* Ledger Group */}
          <div className="p-3 text-sm flex items-center border-r">
            {lvl === 2 && hasChildren && (
              <span className="mr-2">
                {item.isExpanded ? <ChevronDown /> : <ChevronRight />}
              </span>
            )}
            {lvl === 2 ? item.name : ""}
          </div>

          {/* Ledger Name */}
          <div className="p-3 text-sm flex items-center border-r">
            {lvl === 3 ? item.name : ""}
          </div>

          {/* Month Columns with Variance */}
          {monthYearKeys.map((k, index) => {
            const variance = index < monthYearKeys.length - 1
              ? item.values[k] - item.values[monthYearKeys[index + 1]]
              : null;

            return (
              <div key={k} className="contents">
                {/* Month Amount Column */}
                <div className="p-3 text-sm text-right border-r">
                  {formatAmount(item.values[k])}
                </div>

                {/* Variance Column (if not the last month) */}
                {variance !== null && (
                  <div className={`p-3 text-xs text-right border-r bg-gray-50 ${
                    variance > 0
                      ? 'text-green-600'
                      : variance < 0
                      ? 'text-red-600'
                      : 'text-gray-600'
                  }`}>
                    {formatAmount(variance)}
                  </div>
                )}
              </div>
            );
          })}

          {/* Total */}
          <div className="p-3 text-sm text-right">
            {formatAmount(item.values.total)}
          </div>
        </div>

        {item.isExpanded &&
          hasChildren &&
          item.children.map((child) =>
            renderFinancialRow(
              child,
              child.children ? () => toggleGroup(child.id) : undefined
            )
          )}
      </div>
    );
  };

  if (loading)
    return (
      <div className="p-6 flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin h-6 w-6 mr-2" />
        Loading profit & loss...
      </div>
    );

  if (error) return <div className="p-6 text-center text-red-600">{error}</div>;

  const financialData = processFinancialData();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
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
          dashboardType="profit-loss"
          limitSelection={true} // ADD THIS
        />

        <div className="mb-4 mt-4 bg-white shadow-lg rounded-lg">
          <div className="gradient-primary p-4 text-white text-center text-xl font-bold">
            Profit & Loss Statement
          </div>
        </div>

        {!hasValidSelection ? (
          <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <div className="flex flex-col items-center justify-center py-16 px-6">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <Calendar className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No Period Selected
              </h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                Please select at least one month and one year from the filters above to view the Profit & Loss statement.
              </p>
              <div className="flex items-center gap-2 text-sm text-blue-600 bg-blue-50 px-4 py-2 rounded-lg">
                <AlertCircle className="h-4 w-4" />
                <span>You can select up to 6 month-year combinations</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white shadow-lg rounded-lg overflow-auto">
            <div className="min-w-max">
              <div
                className="grid bg-gray-100 border-b font-semibold"
                style={{
                  gridTemplateColumns: `200px 200px 250px repeat(${monthYearKeys.length + (monthYearKeys.length - 1)}, 90px) 120px`,
                }}
              >
                <div className="p-4 border-r">Ledger Primary Group</div>
                <div className="p-4 border-r">Ledger Group</div>
                <div className="p-4 border-r">Ledger Name</div>

                {monthYearKeys.map((key, index) => (
                  <div key={key} className="contents">
                    {/* Month Column Header */}
                    <div className="p-4 text-center border-r">
                      {formatColumnLabel(key)}
                    </div>

                    {/* Variance Column Header (if not the last month) */}
                    {index < monthYearKeys.length - 1 && (
                      <div className="p-4 text-center border-r bg-gray-200 text-xs">
                        Variance
                      </div>
                    )}
                  </div>
                ))}

                <div className="p-4 text-center">Total</div>
              </div>

              <div className="max-h-[32rem] overflow-y-auto">
                {financialData.length > 0 ? (
                  financialData.map((group) =>
                    renderFinancialRow(group, () => toggleGroup(group.id))
                  )
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <AlertCircle className="h-8 w-8 mb-3 text-gray-400" />
                    <p>No data available for the selected period</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
