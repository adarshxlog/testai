"use client";

import { useState, useEffect } from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Loader2, Search, FileText } from "lucide-react";
import { dashboardAPI, type StocksData } from "@/services/dashboard.api";

export default function StockPage2() {
  const [dashboardData, setDashboardData] = useState<StocksData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState<
    StocksData["detailedInventory"]
  >([]);

  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set())

  const toggleRow = (index: number): void => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedRows(newExpanded)
  }

  const [cellDrilldowns, setCellDrilldowns] = useState<Record<number, {
    itemName: boolean,
    unitOfMeasure: boolean,
    openingQty: boolean,
    openingBalance: boolean,
    closingQty: boolean,
    closingBalance: boolean,
    }>>({})
    
    
    const columnOrder: (keyof typeof cellDrilldowns[number])[] = [
      'itemName',
      'unitOfMeasure',
      'openingQty',
      'openingBalance',
      'closingQty',
      'closingBalance'
    ]
    
    const toggleCell = (rowIndex: number, column: keyof typeof cellDrilldowns[number]) => {
      setCellDrilldowns(prev => {
      const currentRow = prev[rowIndex] || { itemName: true, unitOfMeasure: true, openingQty: true, openingBalance: true, closingQty: true, closingBalance: true }
      const newRow = { ...currentRow }
      const idx = columnOrder.indexOf(column)
      const newValue = !currentRow[column]
      newRow[column] = newValue
      // cascade hide/show to the right for this row
      for (let i = idx + 1; i < columnOrder.length; i++) {
      newRow[columnOrder[i]] = newValue
      }
      return { ...prev, [rowIndex]: newRow }
      })
      }
  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (dashboardData?.detailedInventory) {
      const filtered = dashboardData.detailedInventory.filter(
        (item) =>
          item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.unitOfMeasure.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredData(filtered);
    }
  }, [dashboardData, searchTerm]);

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

  return (
    <div className="h-[80vh]  p-4">
      <div className="h-full bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">Detailed Inventory</h2>
                <p className="text-purple-100 text-sm">
                  {filteredData.length} of{" "}
                  {dashboardData.detailedInventory.length} items
                </p>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Search items..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64 bg-white/10 border-white/20 text-white placeholder:text-white/70"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-gray-50 border-b border-gray-200">
              <TableRow>
                <TableHead className="font-semibold text-gray-700 w-1/3">
                  Item Name
                </TableHead>
                <TableHead className="font-semibold text-gray-700 text-center">
                  Unit of Measure
                </TableHead>
                <TableHead className="font-semibold text-gray-700 text-right">
                  Opening Qty
                </TableHead>
                <TableHead className="font-semibold text-gray-700 text-right">
                  Opening Balance
                </TableHead>
                <TableHead className="font-semibold text-gray-700 text-right">
                  Closing Qty
                </TableHead>
                <TableHead className="font-semibold text-gray-700 text-right">
                  Closing Balance
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => {
                  const drill = cellDrilldowns[index] || {itemName: true, unitOfMeasure: true, openingQty: true, openingBalance: true, closingQty: true, closingBalance: true}
                  return (
                  <TableRow
                    key={index}
                    className="hover:bg-blue-50/50 transition-colors duration-150"
                    onClick={() => toggleRow(index)}
                  >
                    
                    <TableCell className="font-medium max-w-0">
                      <div className="truncate" title={item.itemName}>
                      {expandedRows.has(index) ? (
                        <span className="inline-block h-4 w-4 font-bold text-lg">−</span>
                      ) : (
                        <span className="inline-block h-4 w-4 font-bold text-lg">+</span>
                      )}
                        {item.itemName}
                      </div>
                    </TableCell>
                    <TableCell className="text-center text-sm text-gray-600">
                      {expandedRows.has(index) ? (
                        <div className="flex items-center justify-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'unitOfMeasure') }}
                          >
                            {drill.unitOfMeasure ? '−' : '+'}
                          </button>
                          {drill.unitOfMeasure ? item.unitOfMeasure : item.unitOfMeasure}
                        </div>
                      ) : ''}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {expandedRows.has(index) && drill.unitOfMeasure ? (
                        <div className="flex items-center justify-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'openingQty') }}
                          >
                            {drill.openingQty ? '−' : '+'}
                          </button>
                          {drill.openingQty ? item.openingQty : item.openingQty}
                        </div>
                      ) : ''}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {expandedRows.has(index) && drill.unitOfMeasure && drill.openingQty ? (
                        <div className="flex items-center justify-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'openingBalance') }}
                          >
                            {drill.openingBalance ? '−' : '+'}
                          </button>
                          {drill.openingBalance ? item.openingBalance : item.openingBalance}
                        </div>
                      ) : ''}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {expandedRows.has(index) && drill.unitOfMeasure && drill.openingQty && drill.openingBalance ? (
                        <div className="flex items-center justify-center">
                          <button 
                            className="mr-2 font-bold text-lg hover:bg-gray-200 px-1 rounded"
                            onClick={(e) => { e.stopPropagation(); toggleCell(index, 'closingQty') }}
                          >
                            {drill.closingQty ? '−' : '+'}
                          </button>
                          {drill.closingQty ? item.closingQty : item.closingQty}
                        </div>
                      ) : ''}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {expandedRows.has(index) && drill.unitOfMeasure && drill.openingQty && drill.openingBalance && drill.closingQty ? (
                        `₹${formatNumber(item.closingBalance)}`
                      ) : ''}
                    </TableCell>
                  </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12">
                    <div className="text-gray-500">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="text-lg font-medium mb-2">No items found</p>
                      <p className="text-sm">
                        {searchTerm
                          ? "Try adjusting your search terms"
                          : "No inventory data available"}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-gray-600">
              <span className="flex items-center space-x-1">
                <FileText className="h-4 w-4" />
                <span>{filteredData.length} Items Shown</span>
              </span>
              <span>Total Items: {dashboardData.detailedInventory.length}</span>
            </div>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>
                Total Opening Value: ₹
                {formatNumber(
                  filteredData.reduce(
                    (sum, item) => sum + item.openingBalance,
                    0
                  )
                )}
              </span>
              <span>
                Total Closing Value: ₹
                {formatNumber(
                  filteredData.reduce(
                    (sum, item) => sum + item.closingBalance,
                    0
                  )
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}