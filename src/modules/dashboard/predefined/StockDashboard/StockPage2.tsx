"use client";

import React, { useState, useEffect } from "react";
import {
  Loader2,
  FileText,
  Package,
} from "lucide-react";
import { dashboardAPI, type StocksData } from "@/services/dashboard.api";
import DrillDownTable from "@/components/common/DrillDownTable";

export default function StockPage2() {
  const [dashboardData, setDashboardData] = useState<StocksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [year, setYear] = useState<number>(2025);
  const [month, setMonth] = useState<string>("September");
  const [currencyUnit, setCurrencyUnit] = useState<string>("Thousands");

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getStocksDashboard();
      setDashboardData(response.data);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching stocks dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  // Currency formatter with Thousand, Lakh, Crore
  const formatCurrency = (value: number): string => {
    if (currencyUnit === "Thousands") {
      return (value / 1_000).toFixed(2) + " K";
    }
    if (currencyUnit === "Lakhs") {
      return (value / 1_00_000).toFixed(2) + " Lakh";
    }
    if (currencyUnit === "Crores") {
      return (value / 1_00_00_000).toFixed(2) + " Cr";
    }
    return value.toString();
  };

  const formatNumber = (value: number): string => {
    if (value === 0) return "0";
    return value.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  if (loading) {
    return (
      <div className="h-[85vh] bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 flex items-center space-x-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-lg font-medium text-gray-700">
            Loading detailed inventory...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[85vh] bg-gradient-to-br from-slate-50 to-red-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-red-600 mb-6 font-medium">
            Error loading inventory: {error}
          </p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData || !dashboardData.detailedInventory) {
    return (
      <div className="h-[85vh] bg-gradient-to-br from-slate-50 to-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">
            No Data Available
          </h3>
          <p className="text-gray-500 text-sm">
            No detailed inventory records found
          </p>
        </div>
      </div>
    );
  }

  const inventoryData = dashboardData.detailedInventory;

  return (
    <div className="h-[80vh] p-4">
      {/* 🔹 Filter Bar */}
      <div className="flex items-center justify-between bg-white shadow rounded-xl px-4 py-3 mb-4">
        <p className="text-sm text-gray-500">
          Last updated: {new Date().toLocaleString()}
        </p>
        <div className="flex items-center space-x-3">
          {/* Year */}
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="border rounded-md px-2 py-1"
          >
            {[2023, 2024, 2025].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {/* Month */}
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="border rounded-md px-2 py-1"
          >
            {months.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          {/* Currency Unit */}
          <select
            value={currencyUnit}
            onChange={(e) => setCurrencyUnit(e.target.value)}
            className="border rounded-md px-2 py-1"
          >
            <option value="Thousands">Thousands</option>
            <option value="Lakhs">Lakhs</option>
            <option value="Crores">Crores</option>
          </select>

          {/* Refresh */}
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* 🔹 Drill Down Table */}
      <div className="h-full">
        <DrillDownTable
          data={inventoryData.map((item, index) => ({
            id: index,
            itemName: item.itemName,
            unitOfMeasure: item.unitOfMeasure,
            openingQty: item.openingQty,
            openingBalance: item.openingBalance,
            closingQty: item.closingQty,
            closingBalance: item.closingBalance,
          }))}
          columns={[
            {
              key: "itemName",
              label: "Item Name",
              align: "left",
              render: (value) => (
                <span
                  className="font-medium text-gray-900 truncate"
                  title={value}
                >
                  {value.length > 30 ? value.substring(0, 30) + "..." : value}
                </span>
              ),
            },
            {
              key: "unitOfMeasure",
              label: "Unit of Measure",
              align: "left",
              render: (value) => <span>{value}</span>,
            },
            {
              key: "openingQty",
              label: "Opening Qty",
              align: "left",
              render: (value) => <span>{formatNumber(value)}</span>,
            },
            {
              key: "openingBalance",
              label: "Opening Balance",
              align: "left",
              render: (value) => <span>₹{formatCurrency(value)}</span>,
            },
            {
              key: "closingQty",
              label: "Closing Qty",
              align: "left",
              render: (value) => <span>{formatNumber(value)}</span>,
            },
            {
              key: "closingBalance",
              label: "Closing Balance",
              align: "center",
              className: "font-bold text-gray-900",
              render: (value) => <span>₹{formatCurrency(value)}</span>,
            },
          ]}
          title="Detailed Inventory - Item Wise Breakdown"
          icon={FileText}
          colorTheme="purple"
          maxHeight="calc(80vh - 8rem)"
          maxItems={50}
          emptyMessage="No inventory records found"
          emptyIcon={Package}
          enableCellDrillDown={true}
        />
      </div>
    </div>
  );
}
