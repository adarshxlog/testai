//@ts-nocheck
"use client"

import { useState, useEffect } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { dashboardAPI, ReceivablesData } from "@/services/dashboard.api"
import { Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"

export default function ReceivablesPage4() {
  const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize] = useState(12) // Fixed page size

  useEffect(() => {
    fetchDashboardData()
  }, [currentPage])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getReceivablesDashboard(currentPage, pageSize)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching receivables dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number): string => {
    return amount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const formatDate = (dateString: string): string => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-IN')
    } catch {
      return dateString
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= (dashboardData?.detailedReceivablesPagination.totalPages || 1)) {
      setCurrentPage(newPage)
    }
  }

  const goToFirstPage = () => handlePageChange(1)
  const goToLastPage = () => handlePageChange(dashboardData?.detailedReceivablesPagination.totalPages || 1)
  const goToPrevPage = () => handlePageChange(currentPage - 1)
  const goToNextPage = () => handlePageChange(currentPage + 1)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading receivables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData || !dashboardData.detailedReceivables) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No detailed receivables data available</p>
        </div>
      </div>
    )
  }

  const pagination = dashboardData.detailedReceivablesPagination

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-full mx-auto">
        {/* Header with Title and Pagination Controls */}
        <div className="bg-purple-700 text-white p-3 rounded-t-lg mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">DETAILED RECEIVABLES TABLE</h2>
          
          {/* Pagination Controls in Header */}
          <div className="flex items-center space-x-2">
            {/* Page Info */}
            <span className="text-sm text-purple-100 mr-4">
              Page {pagination.currentPage} of {pagination.totalPages} ({pagination.totalRecords} records)
            </span>

            {/* Pagination Buttons */}
            <Button
              variant="outline"
              size="sm"
              onClick={goToFirstPage}
              disabled={!pagination.hasPreviousPage || loading}
              className="p-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ChevronsLeft className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrevPage}
              disabled={!pagination.hasPreviousPage || loading}
              className="p-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            {/* Page Numbers */}
            <div className="flex items-center space-x-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                let pageNumber;
                if (pagination.totalPages <= 5) {
                  pageNumber = i + 1;
                } else if (pagination.currentPage <= 3) {
                  pageNumber = i + 1;
                } else if (pagination.currentPage >= pagination.totalPages - 2) {
                  pageNumber = pagination.totalPages - 4 + i;
                } else {
                  pageNumber = pagination.currentPage - 2 + i;
                }

                return (
                  <Button
                    key={pageNumber}
                    variant={pageNumber === pagination.currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNumber)}
                    disabled={loading}
                    className={`w-8 h-8 p-0 ${
                      pageNumber === pagination.currentPage 
                        ? "bg-white text-purple-700 hover:bg-white/90" 
                        : "bg-white/10 border-white/20 text-white hover:bg-white/20"
                    }`}
                  >
                    {pageNumber}
                  </Button>
                );
              })}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={goToNextPage}
              disabled={!pagination.hasNextPage || loading}
              className="p-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToLastPage}
              disabled={!pagination.hasNextPage || loading}
              className="p-2 bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              <ChevronsRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col max-h-[70vh]">
          <div className="flex-1 overflow-y-scroll">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-100">
                  <TableHead className="w-8 px-2">
                    <Checkbox />
                  </TableHead>
                  <TableHead className="font-semibold min-w-[150px]">Customer Name ▲</TableHead>
                  <TableHead className="font-semibold min-w-[120px]">Invoice Number</TableHead>
                  <TableHead className="font-semibold min-w-[100px]">Bill Date</TableHead>
                  <TableHead className="font-semibold min-w-[60px]">Age</TableHead>
                  <TableHead className="font-semibold min-w-[120px]">Sales Person - Name</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">Invoice Amount</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">&gt; 90 Days</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">&lt; 90 Days</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">0-30 Days</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">30-60 Days</TableHead>
                  <TableHead className="font-semibold min-w-[100px] text-right">60+ Days</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {dashboardData.detailedReceivables.map((row, index) => (
                  <TableRow key={index} className="hover:bg-gray-50 border-b border-gray-100">
                    <TableCell className="px-2">
                      <Checkbox />
                    </TableCell>
                    <TableCell className="font-medium text-sm">
                      {row.customerName}
                    </TableCell>
                    <TableCell className="text-sm">
                      {row.invoiceNumber}
                    </TableCell>
                    <TableCell className="text-sm">
                      {formatDate(row.billDate)}
                    </TableCell>
                    <TableCell className="text-sm text-center">
                      {row.age}
                    </TableCell>
                    <TableCell className="text-sm">
                      {row.salesPersonName}
                    </TableCell>
                    <TableCell className="text-right text-sm font-mono">
                      {row.invoiceAmount !== 0 ? formatCurrency(row.invoiceAmount) : ''}
                    </TableCell>
                    <TableCell className={`text-right text-sm font-mono ${
                      row.over90Days > 0 ? 'text-red-600' : 
                      row.over90Days < 0 ? 'text-blue-600' : ''
                    }`}>
                      {row.over90Days !== 0 ? formatCurrency(row.over90Days) : ''}
                    </TableCell>
                    <TableCell className={`text-right text-sm font-mono ${
                      row.under90Days > 0 ? 'text-red-600' : 
                      row.under90Days < 0 ? 'text-blue-600' : ''
                    }`}>
                      {row.under90Days !== 0 ? formatCurrency(row.under90Days) : ''}
                    </TableCell>
                    <TableCell className={`text-right text-sm font-mono ${
                      row.days0To30 > 0 ? 'text-red-600' : 
                      row.days0To30 < 0 ? 'text-blue-600' : ''
                    }`}>
                      {row.days0To30 !== 0 ? formatCurrency(row.days0To30) : ''}
                    </TableCell>
                    <TableCell className={`text-right text-sm font-mono ${
                      row.days30To60 > 0 ? 'text-red-600' : 
                      row.days30To60 < 0 ? 'text-blue-600' : ''
                    }`}>
                      {row.days30To60 !== 0 ? formatCurrency(row.days30To60) : ''}
                    </TableCell>
                    <TableCell className={`text-right text-sm font-mono ${
                      row.days60Plus > 0 ? 'text-red-600' : 
                      row.days60Plus < 0 ? 'text-blue-600' : ''
                    }`}>
                      {row.days60Plus !== 0 ? formatCurrency(row.days60Plus) : ''}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Summary Footer (simplified without pagination) */}
        {/* <div className="mt-4 bg-white border border-gray-300 p-4 rounded-lg">
          <div className="text-sm text-gray-600">
            <span className="font-medium text-gray-800">
              Showing {((pagination.currentPage - 1) * pagination.pageSize) + 1} - {Math.min(pagination.currentPage * pagination.pageSize, pagination.totalRecords)} of {pagination.totalRecords} records
            </span>
            <span className="ml-4">
              Total Outstanding: ₹{formatCurrency(
                dashboardData.detailedReceivables.reduce((sum, row) => 
                  sum + row.over90Days + row.under90Days + row.days0To30 + row.days30To60 + row.days60Plus, 0
                )
              )}
            </span>
          </div>
        </div> */}
      </div>
    </div>
  )
}
