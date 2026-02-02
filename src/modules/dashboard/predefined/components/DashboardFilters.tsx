import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, RefreshCw, Clock, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { dashboardAPI } from "@/services/dashboard.api";

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores";

// Currency formatting functions
export const formatCurrency = (
  value: number,
  format: CurrencyFormat
): string => {
  switch (format) {
    case "thousands":
      return (value / 1000).toFixed(2) + "K";
    case "lakhs":
      return (value / 100000).toFixed(2) + "L";
    case "crores":
      return (value / 10000000).toFixed(2) + "Cr";
    default:
      if (value >= 1_000_000_000) {
        return (value / 1_000_000_000).toFixed(2) + "B";
      } else if (value >= 1_000_000) {
        return (value / 1_000_000).toFixed(2) + "M";
      } else if (value >= 1_000) {
        return (value / 1_000).toFixed(1) + "K";
      } else {
        return value.toString();
      }
  }
};

export const formatDisplayValue = (value: number): string => {
  if (value >= 10000000) {
    return (value / 1000000).toFixed(2) + "M";
  } else if (value >= 100000) {
    return (value / 100000).toFixed(2) + "L";
  } else if (value >= 1000) {
    return (value / 1000).toFixed(2) + "K";
  }
  return value.toString();
};

export const formatLargeNumber = (num: number): string => {
  return new Intl.NumberFormat("en-IN").format(num);
};

// LastUpdatedDisplay component
const LastUpdatedDisplay = ({
  className,
  refreshTrigger,
}: {
  className?: string;
  refreshTrigger?: number;
}) => {
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    setLastUpdated(new Date());
  }, [refreshTrigger]);

  return (
    <div className={`flex items-center gap-1 text-xs ${className}`}>
      <Clock className="w-3 h-3" />
      <span>Last updated: {lastUpdated.toLocaleString()}</span>
    </div>
  );
};

export type { CurrencyFormat };

interface DashboardFiltersProps {
  selectedYears: number[];
  selectedMonths: number[];
  currencyFormat: CurrencyFormat;
  onYearsChange: (years: number[]) => void;
  onMonthsChange: (months: number[]) => void;
  onCurrencyFormatChange: (format: CurrencyFormat) => void;
  onRefresh: () => void;
  loading?: boolean;
  dashboardType?: string;
  refreshTrigger?: number;
  limitSelection?: boolean;
  /** Hide the "All" option from year dropdown (for year comparison dashboards) */
  hideAllYearOption?: boolean;
}

export default function DashboardFilters({
  selectedYears,
  selectedMonths,
  currencyFormat,
  onYearsChange,
  onMonthsChange,
  onCurrencyFormatChange,
  onRefresh,
  loading = false,
  dashboardType,
  limitSelection = false,
  refreshTrigger,
  hideAllYearOption = false,
}: DashboardFiltersProps) {
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const yearDropdownRef = useRef<HTMLDivElement>(null);
  const monthDropdownRef = useRef<HTMLDivElement>(null);

  const baseYear = 2021;
  const currentYear = new Date().getFullYear();
  const yearOptions = [
    // Only include "All" option if not hidden
    ...(hideAllYearOption ? [] : [{ value: 0, label: "All" }]),
    ...Array.from({ length: currentYear - baseYear + 1 }, (_, i) => ({
      value: currentYear - i,
      label: (currentYear - i).toString(),
    })),
  ];

  const monthOptions = [
    { value: 0, label: "All" },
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

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        yearDropdownRef.current &&
        !yearDropdownRef.current.contains(event.target as Node)
      ) {
        setIsYearDropdownOpen(false);
      }
      if (
        monthDropdownRef.current &&
        !monthDropdownRef.current.contains(event.target as Node)
      ) {
        setIsMonthDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const MAX_TOTAL_ENTRIES = 6;

  // Get actual selected counts (excluding "All" option which is 0)
  const getActiveYears = () => (selectedYears || []).filter((y) => y !== 0);
  const getActiveMonths = () => (selectedMonths || []).filter((m) => m !== 0);

  // Calculate max allowed months based on selected years
  const getMaxMonths = (yearCount: number) => {
    if (yearCount === 0) return MAX_TOTAL_ENTRIES;
    return Math.floor(MAX_TOTAL_ENTRIES / yearCount);
  };

  // Calculate max allowed years based on selected months
  const getMaxYears = (monthCount: number) => {
    if (monthCount === 0) return MAX_TOTAL_ENTRIES;
    return Math.floor(MAX_TOTAL_ENTRIES / monthCount);
  };

  /** Handle Year Selection */
  const handleYearToggle = (year: number) => {
    const years = selectedYears || [];

    if (year === 0) {
      // "All" toggle - not allowed in limit mode
      if (limitSelection) {
        alert(
          "Please select specific years. 'All' is not available in this view."
        );
        return;
      }
      // Original "All" logic for non-limit mode
      if (
        years.includes(0) ||
        years.length === yearOptions.filter((y) => y.value !== 0).length
      ) {
        onYearsChange([]);
      } else {
        const allYearValues = yearOptions
          .filter((y) => y.value !== 0)
          .map((y) => y.value);
        onYearsChange([0, ...allYearValues]);
      }
      setIsYearDropdownOpen(false);

      return;
    }

    // Individual year selection
    let newYears = [...years.filter((y) => y !== 0)];
    // Restrict: If all 12 months are selected, don't allow adding another year
    if (
      limitSelection &&
      getActiveMonths().length === 12 &&
      !newYears.includes(year) && // Only block add, not removal
      newYears.length >= 1 // Already at 1+ years
    ) {
      alert("Cannot add another year when all 12 months are selected.");
      return;
    }

    if (newYears.includes(year)) {
      // Remove year
      newYears = newYears.filter((y) => y !== year);
    } else {
      // Add year - check limit
      if (limitSelection) {
        const activeMonths = getActiveMonths();
        const monthCount = activeMonths.length || 1; // At least 1 month will be shown
        const maxYears = getMaxYears(monthCount);
        const totalEntries = (newYears.length + 1) * monthCount;

        if (totalEntries > MAX_TOTAL_ENTRIES) {
          alert(
            `Cannot add more years. Maximum ${MAX_TOTAL_ENTRIES} total entries allowed.\nReduce months to ${getMaxMonths(
              newYears.length + 1
            )} or fewer to add this year.`
          );
          return;
        }
      }
      newYears = [...newYears, year];
    }

    // Check if all individual years are now selected (non-limit mode)
    if (!limitSelection) {
      const allYearValues = yearOptions
        .filter((y) => y.value !== 0)
        .map((y) => y.value);
      const allSelected = allYearValues.every((y) => newYears.includes(y));
      if (allSelected) {
        newYears = [0, ...newYears];
      }
    }

    onYearsChange(newYears);
    setIsYearDropdownOpen(false);
  };

  /** Handle Month Selection */
  const handleMonthToggle = (month: number) => {
    const months = selectedMonths || [];

    if (month === 0) {
      // "All" toggle - not allowed in limit mode
      if (limitSelection) {
        alert(
          "Please select specific months. 'All' is not available in this view."
        );
        return;
      }
      // Original "All" logic for non-limit mode
      if (
        months.includes(0) ||
        months.length === monthOptions.filter((m) => m.value !== 0).length
      ) {
        onMonthsChange([]);
      } else {
        const allMonthValues = monthOptions
          .filter((m) => m.value !== 0)
          .map((m) => m.value);
        onMonthsChange([0, ...allMonthValues]);
      }
      setIsMonthDropdownOpen(false);

      return;
    }

    // Individual month selection
    let newMonths = [...months.filter((m) => m !== 0)];

    if (newMonths.includes(month)) {
      // Remove month
      newMonths = newMonths.filter((m) => m !== month);
    } else {
      // Add month - check limit
      if (limitSelection) {
        const activeYears = getActiveYears();
        const yearCount = activeYears.length || 1; // At least 1 year will be shown
        const totalEntries = yearCount * (newMonths.length + 1);

        if (totalEntries > MAX_TOTAL_ENTRIES) {
          alert(
            `Cannot add more months. Maximum ${MAX_TOTAL_ENTRIES} total entries allowed.\nYou can select up to ${getMaxMonths(
              yearCount
            )} months with ${yearCount} year(s).`
          );
          return;
        }
      }
      newMonths = [...newMonths, month];
    }

    // Check if all individual months are now selected (non-limit mode)
    if (!limitSelection) {
      const allMonthValues = monthOptions
        .filter((m) => m.value !== 0)
        .map((m) => m.value);
      const allSelected = allMonthValues.every((m) => newMonths.includes(m));
      if (allSelected) {
        newMonths = [0, ...newMonths];
      }
    }

    onMonthsChange(newMonths);
    setIsMonthDropdownOpen(false);
  };

  const getYearDisplayText = () => {
    const activeYears = getActiveYears();

    if (
      !selectedYears ||
      selectedYears.length === 0 ||
      activeYears.length === 0
    ) {
      return "Select";
    }

    // Check if "All" is selected or all individual years are selected
    const hasAll = selectedYears.includes(0);
    const allYearValues = yearOptions
      .filter((y) => y.value !== 0)
      .map((y) => y.value);
    const allSelected = allYearValues.every((y) => selectedYears.includes(y));

    // if (!limitSelection && (hasAll || allSelected)) return "All"
    if (activeYears.length === 1) return activeYears[0].toString();
    return `${activeYears.length} selected`;
  };

  const getMonthDisplayText = () => {
    const activeMonths = getActiveMonths();

    if (
      !selectedMonths ||
      selectedMonths.length === 0 ||
      activeMonths.length === 0
    ) {
      return "Select";
    }

    // Check if "All" is selected or all individual months are selected
    const hasAll = selectedMonths.includes(0);
    const allMonthValues = monthOptions
      .filter((m) => m.value !== 0)
      .map((m) => m.value);
    const allSelected = allMonthValues.every((m) => selectedMonths.includes(m));

    // if (!limitSelection && (hasAll || allSelected)) return "All"
    if (activeMonths.length === 1) {
      const month = monthOptions.find((m) => m.value === activeMonths[0]);
      return month?.label || "Select month(s)";
    }
    return `${activeMonths.length} selected`;
  };

  const removeYear = (year: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const years = selectedYears || [];

    if (year === 0) {
      // Remove "All" - deselect everything
      onYearsChange([]);
    } else {
      // Remove individual year
      const filtered = years.filter((y) => y !== year && y !== 0);

      // If no years left, also deselect "All"
      if (filtered.length === 0) {
        onYearsChange([]);
      } else {
        // Check if all remaining years are still selected
        const allYearValues = yearOptions
          .filter((y) => y.value !== 0)
          .map((y) => y.value);
        const allSelected = allYearValues.every((y) => filtered.includes(y));

        if (allSelected) {
          // If all remaining years are selected, also select "All"
          onYearsChange([0, ...filtered]);
        } else {
          // If not all years are selected, don't include "All"
          onYearsChange(filtered);
        }
      }
    }
  };

  const removeMonth = (month: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const months = selectedMonths || [];

    if (month === 0) {
      // Remove "All" - deselect everything
      onMonthsChange([]);
    } else {
      // Remove individual month
      const filtered = months.filter((m) => m !== month && m !== 0);

      // If no months left, also deselect "All"
      if (filtered.length === 0) {
        onMonthsChange([]);
      } else {
        // Check if all remaining months are still selected
        const allMonthValues = monthOptions
          .filter((m) => m.value !== 0)
          .map((m) => m.value);
        const allSelected = allMonthValues.every((m) => filtered.includes(m));

        if (allSelected) {
          // If all remaining months are selected, also select "All"
          onMonthsChange([0, ...filtered]);
        } else {
          // If not all months are selected, don't include "All"
          onMonthsChange(filtered);
        }
      }
    }
  };

  return (
    <div className="space-y-4 mb-2">
      {dashboardType && (
        <div className="flex justify-end">
          <LastUpdatedDisplay
            className="text-gray-600"
            refreshTrigger={refreshTrigger}
          />
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Currency Format */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className=" text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">
              Currency Format
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <select
              value={currencyFormat}
              onChange={(e) =>
                onCurrencyFormatChange(e.target.value as CurrencyFormat)
              }
              className="w-full h-9 px-3 py-2 border border-gray-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="none">None</option>
              <option value="thousands">Thousands</option>
              <option value="lakhs">Lakhs</option>
              <option value="crores">Crores</option>
            </select>
          </CardContent>
        </Card>

        {/* Year Multi-Selector */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">
              Year
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="relative" ref={yearDropdownRef}>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-600" />
                <button
                  type="button"
                  onClick={() => setIsYearDropdownOpen(!isYearDropdownOpen)}
                  className="w-full h-9 px-3 py-2 border border-gray-200 rounded-md text-sm text-left focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between"
                >
                  <span>{getYearDisplayText()}</span>
                  <span className="text-gray-400">▼</span>
                </button>
              </div>

              {isYearDropdownOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                  {yearOptions
                    .filter((year) => !limitSelection || year.value !== 0)
                    .map((year) => (
                      <label
                        key={year.value}
                        className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={(selectedYears || []).includes(year.value)}
                          onChange={() => handleYearToggle(year.value)}
                          className="mr-2"
                        />
                        <span className="text-sm">{year.label}</span>
                      </label>
                    ))}
                </div>
              )}

              {/* Selected Years Tags */}
              {(selectedYears || []).length > 0 &&
                !selectedYears.includes(0) && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedYears.map((year) => (
                      <span
                        key={year}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                      >
                        {year}
                        <X
                          className="w-3 h-3 cursor-pointer hover:text-blue-600"
                          onClick={(e) => removeYear(year, e)}
                        />
                      </span>
                    ))}
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        {/* Month Multi-Selector */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className=" text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">
              Month
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <div className="relative" ref={monthDropdownRef}>
              <button
                type="button"
                onClick={() => setIsMonthDropdownOpen(!isMonthDropdownOpen)}
                className="w-full h-9 px-3 py-2 border border-gray-200 rounded-md text-sm text-left focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center justify-between"
              >
                <span>{getMonthDisplayText()}</span>
                <span className="text-gray-400">▼</span>
              </button>

              {isMonthDropdownOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                  {monthOptions
                    .filter((month) => !limitSelection || month.value !== 0)
                    .map((month) => (
                      <label
                        key={month.value}
                        className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={(selectedMonths || []).includes(month.value)}
                          onChange={() => handleMonthToggle(month.value)}
                          className="mr-2"
                        />
                        <span className="text-sm">{month.label}</span>
                      </label>
                    ))}
                </div>
              )}

              {/* Selected Months Tags */}
              {(selectedMonths || []).length > 0 &&
                !selectedMonths.includes(0) && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedMonths.map((month) => {
                      const monthLabel =
                        monthOptions.find((m) => m.value === month)?.label ||
                        month;
                      return (
                        <span
                          key={month}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded"
                        >
                          {monthLabel}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-green-600"
                            onClick={(e) => removeMonth(month, e)}
                          />
                        </span>
                      );
                    })}
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        {/* Refresh Button */}
        <Card className="bg-white border border-gray-200 rounded-lg">
          <CardHeader className="text-black py-2 rounded-t-lg">
            <CardTitle className="text-sm font-medium text-center">
              Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            <Button
              onClick={onRefresh}
              disabled={loading}
              className="w-full h-9  hover:bg-gray-200  bg-white text-black"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
