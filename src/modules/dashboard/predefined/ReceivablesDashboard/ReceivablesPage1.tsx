"use client"

import { useState, useEffect, useMemo } from "react"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { dashboardAPI, type ReceivablesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"
import DashboardFilters, { type CurrencyFormat } from "../components/DashboardFilters"

export default function ReceivablesPage1() {
    const [dashboardData, setDashboardData] = useState<ReceivablesData | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("lakhs")
    // Date selection state - Default to "All" (0 means all)
    const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1) // 0 means "All"
    const [selectedYear, setSelectedYear] = useState<number>('2025') // 0 means "All"

    const [topCustomerCount, setTopCustomerCount] = useState(10);
    const [topInvoiceCount, setTopInvoiceCount] = useState(10);

    useEffect(() => {
        fetchDashboardData()
    }, [selectedMonth, selectedYear])

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // If "All" is selected, don't pass month/year parameters
            const month = selectedMonth === 0 ? undefined : selectedMonth
            const year = selectedYear === 0 ? undefined : selectedYear
            
            const response = await dashboardAPI.getReceivablesDashboard(month, year);
            setDashboardData(response.data);
        } catch (err: any) {
            setError(err.message || 'Failed to load dashboard data');
            console.error('Error fetching receivables dashboard:', err);
        } finally {
            setLoading(false);
        }
    }

    const generateDropdownOptions = (totalItems: number) => {
        if (totalItems <= 5) return [totalItems > 0 ? totalItems : 5];
        const options = [5, 10];
        for (let i = 15; i < totalItems; i += 5) options.push(i);
        if (totalItems > 10 && options[options.length - 1] !== totalItems) options.push(totalItems);
        return Array.from(new Set(options)).filter(opt => opt <= totalItems).sort((a, b) => a - b);
    };


    const scaleValue = (value: number): number => {
        switch (currencyFormat) {
            case "thousands": return value / 1000;
            case "lakhs": return value / 100000;
            case "crores": return value / 10000000;
            default: return value;
        }
    }

    const getScaleSuffix = (): string => {
        switch (currencyFormat) {
            case "thousands": return "K";
            case "lakhs": return "L";
            case "crores": return "Cr";
            default: return "";
        }
    }
    
    const formatDynamicValue = (value: number): string => {
        if (!value || isNaN(value)) return currencyFormat === 'none' ? '0' : '0.00' + getScaleSuffix();
        if (currencyFormat === 'none') return value.toLocaleString();
        
        const scaled = scaleValue(value);
        const suffix = getScaleSuffix();
        return `${scaled.toFixed(2)}${suffix}`;
    }

    const getAgingSummary = () => {
        if (!dashboardData?.agingMetrics) return { '0-30': 0, '30-60': 0, '60-90': 0, '>90': 0, clientsWithGt50OS: 0, invoicesWithGt50OS: 0, daySalesOutstanding: 0 };
        const summary = { '0-30': 0, '30-60': 0, '60-90': 0, '>90': 0, clientsWithGt50OS: 0, invoicesWithGt50OS: 0, daySalesOutstanding: 0 };
        dashboardData.agingMetrics.forEach(metric => {
            summary.clientsWithGt50OS += metric.noOfClientsWithGt50OS || 0;
            summary.invoicesWithGt50OS += metric.noOfInvoicesWithGt50OS || 0;
            if (metric.bucket.includes('0-30')) summary['0-30'] += metric.daySalesOutstanding || 0;
        });
        summary.daySalesOutstanding = (dashboardData.agingMetrics.reduce((sum, item) => sum + (item.daySalesOutstanding || 0), 0)) / (dashboardData.agingMetrics.length || 1);
        return summary;
    }


    const topCustomersDisplayData = useMemo(() => {
        if (!dashboardData?.topCustomers) return [];
        return dashboardData.topCustomers
            .slice(0, topCustomerCount)
            .map(customer => ({
                name: customer.customerName,
                value: customer.totalOutstanding || 0,
            }));
    }, [dashboardData, topCustomerCount]);

    const topInvoicesDisplayData = useMemo(() => {
        if (!dashboardData?.topInvoices) return [];
        return dashboardData.topInvoices
            .slice(0, topInvoiceCount)
            .map(invoice => ({
                name: invoice.invoiceNumber,
                value: invoice.outstanding || 0,
                customer: invoice.customerName,
            }));
    }, [dashboardData, topInvoiceCount]);

    if (loading) { return (<div>Loading...</div>); }
    if (error) { return (<div>Error...</div>); }
    if (!dashboardData) { return null; }

    const agingSummary = getAgingSummary();
    const maxTopCustomerValue = topCustomersDisplayData.length > 0 ? Math.max(...topCustomersDisplayData.map(item => Math.abs(item.value))) : 1;
    const maxTopInvoiceValue = topInvoicesDisplayData.length > 0 ? Math.max(...topInvoicesDisplayData.map(item => Math.abs(item.value))) : 1;
    
    return (
        <div className="space-y-4 h-[calc(100vh-5rem)] !overflow-auto p-4">
            {/* Dashboard Filters */}
            <DashboardFilters
                selectedYear={selectedYear === 0 ? new Date().getFullYear() : selectedYear}
                selectedMonth={selectedMonth === 0 ? new Date().getMonth() + 1 : selectedMonth}
                currencyFormat={currencyFormat}
                onYearChange={setSelectedYear}
                onMonthChange={setSelectedMonth}
                onCurrencyFormatChange={setCurrencyFormat}
                onRefresh={fetchDashboardData}
                loading={loading}
                dashboardType="receivables"
            />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Aging Bucket Table (Now uses dynamic formatter) */}
                <Card className="p-3">
                    <div className="bg-purple-700 text-white p-2 rounded-t-lg -m-3 mb-3"><h3 className="text-base font-semibold text-center">Receivables Aging Bucket</h3></div>
                    {!dashboardData.agingBucket || dashboardData.agingBucket.length === 0 ? (
                        <div className="flex items-center justify-center h-32 text-gray-500 text-sm">No data available</div>
                    ) : (
                        <Table className="text-sm">
                            <TableHeader><TableRow><TableHead>Bucket</TableHead><TableHead>Amount</TableHead><TableHead>%_Outstanding</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {dashboardData.agingBucket.map((row, index) => (
                                    <TableRow key={index}><TableCell>{row.bucket}</TableCell><TableCell>{formatDynamicValue(row.amount)}</TableCell><TableCell>{(row.percentOutstanding || 0).toFixed(2)}%</TableCell></TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </Card>

                {/* Summary */}
                <Card className="p-3 space-y-3">
                    <div className="space-y-2">
                        <div className="border rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">Net Receivables</div>
                            <div className="text-lg font-bold">{formatDynamicValue(dashboardData.netReceivables || 0)}</div>
                        </div>
                        <div className="border rounded-lg p-2 text-center">
                            <div className="text-xs font-medium text-blue-600">Not Due</div>
                            <div className="text-lg font-bold">{(dashboardData.notDue || 0) === 0 ? "(Blank)" : formatDynamicValue(dashboardData.notDue || 0)}</div>
                        </div>
                    </div>
                </Card>
                
                {/* Aging Summary Boxes  */}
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
                
                {/* Top Customers CARD  */}
                <Card className="p-0 overflow-hidden rounded-lg flex flex-col h-[450px]">
                    <div className="bg-purple-800 text-white p-2 text-center">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-base text-center flex-1 ml-24">Top {topCustomerCount} Customers by Outstanding</h3>
                             <div className="flex items-center gap-2">
                                <label className="text-xs">Show:</label>
                                <Select value={topCustomerCount.toString()} onValueChange={(val) => setTopCustomerCount(parseInt(val))}>
                                    <SelectTrigger className="h-7 w-20 text-xs bg-purple-700 border-purple-600"/>
                                    <SelectContent>
                                        {generateDropdownOptions(dashboardData.topCustomers.length).map(opt => (
                                            <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-gray-100 flex-1 overflow-y-auto">
                        {topCustomersDisplayData.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-gray-500 text-sm">No data available</div>
                        ) : (
                            <div className="space-y-2">
                                {topCustomersDisplayData.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <div className="w-40 text-xs font-medium text-right" title={item.name}>
                                            {item.name.length > 25 ? item.name.substring(0, 25) + '...' : item.name}
                                        </div>
                                        <div className="flex-1 relative">
                                            <div className="bg-gray-300 h-5 rounded">
                                                <div className="bg-purple-600 h-5 rounded" style={{ width: `${(Math.abs(item.value) / maxTopCustomerValue) * 100}%` }}/>
                                            </div>
                                        </div>
                                        <div className="w-20 text-xs font-bold text-right" title={`₹${item.value.toLocaleString()}`}>
                                            {formatDynamicValue(item.value)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>

                {/* Top Invoices */}
                <Card className="p-0 overflow-hidden rounded-lg flex flex-col h-[450px]">
                    <div className="bg-purple-800 text-white p-2 text-center">
                         <div className="flex justify-between items-center">
                            <h3 className="font-bold text-base text-center flex-1 ml-24">Top {topInvoiceCount} Invoices by Outstanding</h3>
                             <div className="flex items-center gap-2">
                                <label className="text-xs">Show:</label>
                                <Select value={topInvoiceCount.toString()} onValueChange={(val) => setTopInvoiceCount(parseInt(val))}>
                                    <SelectTrigger className="h-7 w-20 text-xs bg-purple-700 border-purple-600"/>
                                    <SelectContent>
                                        {generateDropdownOptions(dashboardData.topInvoices.length).map(opt => (
                                            <SelectItem key={opt} value={opt.toString()}>{opt}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                     <div className="p-4 bg-gray-100 flex-1 overflow-y-auto">
                        {topInvoicesDisplayData.length === 0 ? (
                            <div className="flex items-center justify-center h-full text-gray-500 text-sm">No data available</div>
                        ) : (
                            <div className="space-y-2">
                                {topInvoicesDisplayData.map((item, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <div className="w-40 text-xs font-medium text-right" title={`${item.name} (${item.customer})`}>
                                            <p className="font-bold truncate">{item.name}</p>
                                            <p className="text-gray-500 truncate">{item.customer}</p>
                                        </div>
                                        <div className="flex-1 relative">
                                            <div className="bg-gray-300 h-5 rounded">
                                                <div className="bg-purple-600 h-5 rounded" style={{ width: `${(Math.abs(item.value) / maxTopInvoiceValue) * 100}%` }}/>
                                            </div>
                                        </div>
                                        <div className="w-20 text-xs font-bold text-right" title={`₹${item.value.toLocaleString()}`}>
                                            {formatDynamicValue(item.value)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </Card>
            </div>
            
            <div className="mt-4 bg-white border border-gray-300 p-3 rounded">
                <div className="text-xs text-gray-600">
                    Data Summary: 
                    <span className="ml-2">Net Receivables: {formatDynamicValue(dashboardData.netReceivables || 0)}</span>
                    <span className="ml-4">Top Customers: {dashboardData.topCustomers?.length || 0}</span>
                </div>
            </div>
        </div>
    )
}