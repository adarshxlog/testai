"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { dashboardAPI, type ReceivablesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

export default function ReceivablesPage1() {
    const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        try {
            setLoading(true)
            setError(null)
            console.log('Fetching receivables dashboard data...')
            const response = await dashboardAPI.getReceivablesDashboard()
            console.log('Received response:', response)
            setDashboardData(response.data)
        } catch (err: any) {
            setError(err.message || 'Failed to load dashboard data')
            console.error('Error fetching receivables dashboard:', err)
        } finally {
            setLoading(false)
        }
    }

    const formatCurrency = (value: number): string => {
        if (!value || isNaN(value)) return "0"
        
        switch (currencyFormat) {
            case "thousands":
                return (value / 1000).toFixed(2) + "K"
            case "lakhs":
                return (value / 100000).toFixed(2) + "L"
            case "crores":
                return (value / 10000000).toFixed(2) + "Cr"
            default:
                return value.toLocaleString()
        }
    }

    const formatDisplayValue = (value: number): string => {
        if (!value || isNaN(value)) return "0"
        
        if (Math.abs(value) >= 10000000) {
            return (value / 10000000).toFixed(2) + "Cr"
        } else if (Math.abs(value) >= 100000) {
            return (value / 100000).toFixed(2) + "L"
        } else if (Math.abs(value) >= 1000) {
            return (value / 1000).toFixed(2) + "K"
        }
        return value.toString()
    }

    // Process aging metrics data to get summary values
    const getAgingSummary = () => {
        if (!dashboardData?.agingMetrics || dashboardData.agingMetrics.length === 0) {
            return {
                '0-30': 0,
                '30-60': 0,
                '60-90': 0,
                '>90': 0,
                clientsWithGt50OS: 0,
                invoicesWithGt50OS: 0,
                daySalesOutstanding: 0
            }
        }

        const summary = {
            '0-30': 0,
            '30-60': 0,
            '60-90': 0,
            '>90': 0,
            clientsWithGt50OS: 0,
            invoicesWithGt50OS: 0,
            daySalesOutstanding: 0
        }

        dashboardData.agingMetrics.forEach(metric => {
            summary.clientsWithGt50OS += metric.noOfClientsWithGt50OS || 0
            summary.invoicesWithGt50OS += metric.noOfInvoicesWithGt50OS || 0
            
            // Map bucket names to summary keys
            if (metric.bucket.includes('0-30') || metric.bucket.includes('0 - 45')) {
                summary['0-30'] += metric.daySalesOutstanding || 0
            } else if (metric.bucket.includes('30-60') || metric.bucket.includes('46 - 90')) {
                summary['30-60'] += metric.daySalesOutstanding || 0
            } else if (metric.bucket.includes('60-90')) {
                summary['60-90'] += metric.daySalesOutstanding || 0
            } else if (metric.bucket.includes('90')) {
                summary['>90'] += metric.daySalesOutstanding || 0
            }
        })

        // Calculate average DSO
        summary.daySalesOutstanding = dashboardData.agingMetrics.length > 0 
            ? dashboardData.agingMetrics.reduce((sum, metric) => sum + (metric.daySalesOutstanding || 0), 0) / dashboardData.agingMetrics.length
            : 0

        return summary
    }

    // Process top customers data for chart
    const processTopCustomersData = () => {
        if (!dashboardData?.topCustomers || dashboardData.topCustomers.length === 0) {
            return []
        }
        
        return dashboardData.topCustomers.map(customer => ({
            name: customer.customerName.length > 30 
                ? customer.customerName.substring(0, 30) + "..." 
                : customer.customerName,
            value: (customer.totalOutstanding || 0) / 100000, // Convert to lakhs for display
            fullName: customer.customerName,
            rawValue: customer.totalOutstanding || 0
        })).filter(item => item.value > 0) // Filter out zero or negative values
    }

    // Process top invoices data for chart
    const processTopInvoicesData = () => {
        if (!dashboardData?.topInvoices || dashboardData.topInvoices.length === 0) {
            return []
        }
        
        return dashboardData.topInvoices.map(invoice => ({
            name: invoice.invoiceNumber.length > 15 
                ? invoice.invoiceNumber.substring(0, 15) + "..." 
                : invoice.invoiceNumber,
            value: (invoice.outstanding || 0) / 100000, // Convert to lakhs for display
            fullName: invoice.invoiceNumber,
            customer: invoice.customerName,
            rawValue: invoice.outstanding || 0
        })).filter(item => item.value > 0) // Filter out zero or negative values
    }

    if (loading) {
        return (
            <div className="space-y-4 flex items-center justify-center h-64">
                <div className="flex items-center space-x-2">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span>Loading receivables data...</span>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="space-y-4 flex items-center justify-center h-64">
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
        )
    }

    if (!dashboardData) {
        return null
    }

    const agingSummary = getAgingSummary()
    const topCustomersChartData = processTopCustomersData()
    const topInvoicesChartData = processTopInvoicesData()

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Aging Bucket Table */}
                <Card className="p-3">
                    <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
                        <h3 className="text-base font-semibold text-center">Receivables Aging Bucket</h3>
                    </div>
                    <Table className="text-sm">
                        <TableHeader>
                            <TableRow>
                                <TableHead className="font-semibold py-2">Bucket</TableHead>
                                <TableHead className="font-semibold py-2">Amount</TableHead>
                                <TableHead className="font-semibold py-2">%_Outstanding</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {dashboardData.agingBucket && dashboardData.agingBucket.length > 0 ? (
                                dashboardData.agingBucket.map((row, index) => (
                                    <TableRow key={index}>
                                        <TableCell className="font-medium py-1">
                                            {row.bucket}
                                        </TableCell>
                                        <TableCell className="text-right py-1">
                                            {formatDisplayValue(row.amount)}
                                        </TableCell>
                                        <TableCell className="text-right py-1">
                                            {(row.percentOutstanding || 0).toFixed(2)}%
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center py-4 text-gray-500">
                                        No aging bucket data available
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Card>

                {/* Currency Format and Summary */}
                <Card className="p-3 space-y-3">
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs font-medium text-gray-700 mb-1 block">Currency Format</label>
                            <Select 
                                value={currencyFormat} 
                                onValueChange={(value: CurrencyFormat) => setCurrencyFormat(value)}
                            >
                                <SelectTrigger className="h-8 text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="lakhs">Lakhs</SelectItem>
                                    <SelectItem value="crores">Crores</SelectItem>
                                    <SelectItem value="thousands">Thousands</SelectItem>
                                    <SelectItem value="none">Default</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <div className="border rounded-lg p-2 text-center">
                                <div className="text-xs font-medium text-blue-600">Net Receivables</div>
                                <div className="text-lg font-bold">
                                    {dashboardData.netReceivables < 0 ? '-' : ''}
                                    {formatCurrency(Math.abs(dashboardData.netReceivables || 0))}
                                </div>
                            </div>
                            <div className="border rounded-lg p-2 text-center">
                                <div className="text-xs font-medium text-blue-600">Not Due</div>
                                <div className="text-lg font-bold">
                                    {(dashboardData.notDue || 0) === 0 ? "(Blank)" : formatCurrency(dashboardData.notDue || 0)}
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Aging Summary Boxes */}
                <Card className="p-3">
                    <div className="text-center mb-2">
                        <h3 className="text-base font-semibold text-blue-600">Receivables - Aging</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="border-2 border-blue-500 rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">0 - 30</div>
                            <div className="text-base font-bold">{agingSummary['0-30'].toFixed(0)}</div>
                        </div>
                        <div className="border-2 border-blue-500 rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">30 - 60</div>
                            <div className="text-base font-bold">{agingSummary['30-60'].toFixed(0)}</div>
                        </div>
                        <div className="border-2 border-blue-500 rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">60 - 90</div>
                            <div className="text-base font-bold">{agingSummary['60-90'].toFixed(0)}</div>
                        </div>
                        <div className="border-2 border-blue-500 rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">&gt; 90</div>
                            <div className="text-base font-bold">{agingSummary['>90'].toFixed(0)}</div>
                        </div>
                    </div>
                    <div className="mt-3 space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                            <div className="border rounded-lg p-1.5 text-center">
                                <div className="text-xs text-blue-600">No of Clients with &gt; 50% OS</div>
                                <div className="text-base font-bold">{agingSummary.clientsWithGt50OS}</div>
                            </div>
                            <div className="border rounded-lg p-1.5 text-center">
                                <div className="text-xs text-blue-600">No of Invoices with &gt; 50% OS</div>
                                <div className="text-base font-bold">{agingSummary.invoicesWithGt50OS}</div>
                            </div>
                        </div>
                        <div className="border rounded-lg p-1.5 text-center">
                            <div className="text-xs text-blue-600">Day Sales Outstanding</div>
                            <div className="text-base font-bold">{agingSummary.daySalesOutstanding.toFixed(0)}</div>
                        </div>
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Top 10 Customers */}
                <Card className="p-3">
                    <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
                        <h3 className="text-base font-semibold text-center">Top 10 Customers by Outstanding Amount</h3>
                    </div>
                    <div className="h-72">
                        {topCustomersChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={topCustomersChartData}
                                    layout="horizontal"
                                    margin={{ top: 15, right: 25, left: 60, bottom: 5 }}
                                >
                                    <XAxis 
                                        type="number" 
                                        domain={[0, 'dataMax']} 
                                        tickFormatter={(value) => formatDisplayValue(value * 100000)}
                                        fontSize={12} 
                                    />
                                    <YAxis 
                                        type="category" 
                                        dataKey="name" 
                                        tickFormatter={(name) => name.length > 15 ? name.substring(0, 15) + "..." : name}
                                        fontSize={12} 
                                        width={100}
                                    />
                                    <Bar 
                                        dataKey="value" 
                                        fill="#a855f7"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No customer data available
                            </div>
                        )}
                    </div>
                </Card>

                {/* Top 10 Invoices */}
                <Card className="p-3">
                    <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3">
                        <h3 className="text-base font-semibold text-center">Top 10 Invoices by Outstanding Amount</h3>
                    </div>
                    <div className="h-72">
                        {topInvoicesChartData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={topInvoicesChartData}
                                    layout="horizontal"
                                    margin={{ top: 15, right: 25, left: 60, bottom: 5 }}
                                >
                                    <XAxis 
                                        type="number" 
                                        domain={[0, 'dataMax']} 
                                        tickFormatter={(value) => formatDisplayValue(value * 100000)}
                                        fontSize={13} 
                                    />
                                    <YAxis 
                                        type="category" 
                                        dataKey="name" 
                                        fontSize={12}
                                        width={80}
                                        tickFormatter={(name) => name.length > 15 ? name.substring(0, 15) + "..." : name}
                                    />
                                    <Bar 
                                        dataKey="value" 
                                        fill="#a855f7"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No invoice data available
                            </div>
                        )}
                    </div>
                </Card>
            </div>

            {/* Data Summary */}
            <div className="mt-4 bg-white border border-gray-300 p-3 rounded">
                <div className="text-xs text-gray-600">
                    Data Summary: 
                    <span className="ml-2">Net Receivables: {formatCurrency(dashboardData.netReceivables || 0)}</span>
                    <span className="ml-4">Aging Buckets: {dashboardData.agingBucket?.length || 0}</span>
                    <span className="ml-4">Top Customers: {dashboardData.topCustomers?.length || 0}</span>
                    <span className="ml-4">Top Invoices: {dashboardData.topInvoices?.length || 0}</span>
                    <span className="ml-4">Clients with &gt; 50% OS: {agingSummary.clientsWithGt50OS}</span>
                    <span className="ml-4">Avg DSO: {agingSummary.daySalesOutstanding.toFixed(2)} days</span>
                </div>
            </div>
        </div>
    )
}
