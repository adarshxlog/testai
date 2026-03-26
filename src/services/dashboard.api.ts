//@ts-nocheck

import apiClient from '@/modules/auth/services/apiClient';
import { URLSearchParams } from 'url';

export interface OverviewDashboardData {
  last_updated_time: string;
  revenue: {
    current: number;
  };
  profitLoss: {
    current: number;
  };
  netReceivables: {
    current: number;
    netPayables: number;
  };
  collections: {
    current: number;
  };
  cashFlow: {
    inflow: number;
    outflow: number;
    openingBalance: number;
    closingBalance: number;
  };
}



export interface CollectionsData {
  collectionsMTD: number;
  avgVelocityDays: number;
  salesToCollectionPercentage: number;
  monthlySalesVsCollection: Array<{
    month: string;
    sales: number;
    collections: number;
  }>;
  dailyCollectionsTrend: Array<{
    date: string;
    value: number;
  }>;
  // New data for Page 2
  maxCustomerVelocityDays: Array<{
    name: string;
    value: number;
  }>;
  maxSalesPersonVelocityDays: Array<{
    name: string;
    value: number;
  }>;
  velocityDaysBySalesPerson: Array<{
    salesPerson: string;
    velocityDays: number;
  }>;
  velocityDaysByCustomer: Array<{
    customer: string;
    velocityDays: number;
  }>;
  // Add new data for Page 3
  maxCustomerVelocity: {
    customerName: string;
    maxVelocityDays: number;
  };
  maxSalesPersonVelocity: {
    salesPersonName: string;
    maxVelocityDays: number;
  };
  velocityDaysBySalesPersonChart: Array<{
    salesPersonName: string;
    avgVelocityDays: number;
  }>;
  velocityDaysByCustomerChart: Array<{
    customerName: string;
    velocityDays: number;
  }>;
}

export interface SalesData {
  averageSales: any[];
  customerGrowth: any[];
  customerRevenue: any;
  monthlySalesTrend: Array<{
    month: string;
    totalSales: number;
  }>;
  salesByRegion: Array<{
    state: string;
    totalSales: number;
  }>;
  ytdSales: number;
  mtdSales: number;
  revenueComparison: Array<{
    year: number;
    month: number;
    revenue: number;
  }>;
  currentDaySales: { 
    billDate: string;
    totalSales: number;
  } | null;
  previousDaySales: {
    billDate: string;
    totalSales: number;
  } | null;
  dailySalesTrend: Array<{
    billDate: string;
    totalAmount: number;
  }>;
  // Add new data for Sales Page 2
  customerSalesGrowth: Array<{
    customerName: string;
    currentYearSales: number;
    previousYearSales: number;
    percentageGrowth: number | null;
  }>;
  averageSalesByCustomer: Array<{
    customerName: string;
    avgSales: number;
  }>;
  // Add new data for Sales Page 3
  topCustomers: Array<{
    customerName: string;
    totalSales: number;
  }>;
  bottomCustomers: Array<{
    customerName: string;
    totalSales: number;
  }>;
  topSalesTypes: Array<{
    salesType: string;
    salesTypeCount: number;
  }>;
  // Add new data for Sales Page 4
  salesCurrentMonth: Array<{
    customerName: string;
    invoiceNumber: string;
    billDate: string;
    totalAmountSum: number;
  }>;
  avgSalesVsCurrentMonth: Array<{
    customerName: string;
    avgSalesLast3Months: number;
    currentMonthSales: number;
  }>;
  salespersonSalesCurrentMonth: Array<{
    salesPersonName: string;
    totalSales: number;
  }>;
  // Add new data for Sales Page 5 - Credit Notes
  creditNotesCurrentMonth: Array<{
    customerName: string;
    cnNumber: string;
    cnAgainstInvoice: string;
    billDate: string;
    sumTotalAmount: number;
  }>;
  cnSummaryByCustomer: Array<{
    customerName: string;
    cnCount: number;
    totalCnAmount: number;
  }>;
  cnSummaryBySalesPerson: Array<{
    salesPersonName: string;
    cnCount: number;
    cnTotalAmount: number;
  }>;
  // Add new data for Sales Page 6 - Customer Revenue Comparison
  customerRevenueComparison: Array<{
    customerName: string;
    currentMonth: number;
    prevMonth1: number;
    prevMonth2: number;
    prevMonth3: number;
    prevMonth4: number;
    prevMonth5: number;
    total: number;
  }>;
}

export interface CashflowData {
  totalOpeningBalance: number;
  totalReceipt: number;
  totalPayment: number;
  totalClosingBalance: number;
  cashflowStatement: Array<{
    ledgerSecondaryGroup: string;
    ledgerName: string;
    monthly?: { [key: string]: number };
    april2025Lakhs?: number;
    may2025Lakhs?: number;
    totalLakhs: number;
  }>;
  // Add new data for Page 2
  monthlyReceiptsByGroup: Array<{
    month: string;
    ledgerSecondaryGroup: string;
    totalReceipts: number;
  }>;
  monthlyPaymentsByGroup: Array<{
    month: string;
    ledgerSecondaryGroup: string;
    totalPayments: number;
  }>;
  waterfallChartData: Array<{
    ledgerSecondaryGroup: string;
    totalValue: number;
  }>;
}

export interface BalanceSheetData {
  assets: Array<{
    assetLedgerSecondaryGroup: string;
    ledgerName: string;
    secondaryLedgerName: string;
    ledgerGroup: string | null;
    may25: number;
    apr25: number;
    may24: number;
    apr24: number;
  }>;
  liabilities: Array<{
    ledgerSecondaryGroup: string;
    ledgerName: string;
    ledgerGroup: string;
    may25: number;
    apr25: number;
    may24: number;
  }>;
}

export interface StocksData {
  stocksSummary: {
    netOpeningQty: number;
    netOpeningValue: number;
    netClosingQty: number;
    netClosingValue: number;
  };
  topItemsByClosingQty: Array<{
    itemName: string;
    closingQty: number;
  }>;
  topItemsByClosingValue: Array<{
    itemName: string;
    closingValue: number;
  }>;
  detailedInventory: Array<{
    itemName: string;
    unitOfMeasure: string;
    openingQty: number;
    openingBalance: number;
    closingQty: number;
    closingBalance: number;
  }>;
}

export interface ReceivablesData {
  longDueMetrics: {
    longDueOS: number;
    noOfCustomers: number;
    noOfInvoices: number;
  };
  customersWithOutstanding90: Array<{
    customerName: string;
    receivables?: number; // For backward compatibility
    salesPersonName?: string;
    invoiceNumber?: string;
    totalAmount?: number;
    totalOS?: number;
  }>;
  // New interfaces for Page 1
  agingBucket: Array<{
    bucket: string;
    amount: number;
    percentOutstanding: number;
  }>;
  agingMetrics: Array<{
    bucket: string;
    noOfClientsWithGt50OS: number;
    noOfInvoicesWithGt50OS: number;
    daySalesOutstanding: number;
  }>;
  topCustomers: Array<{
    customerName: string;
    totalOutstanding: number;
  }>;
  topInvoices: Array<{
    invoiceNumber: string;
    customerName: string;
    outstanding: number;
  }>;
  netReceivables: number;
  notDue: number;
  // Add new interfaces for Page 2
  receivablesBySalesperson: Array<{
    customerName: string;
    percentOutstanding: number;
  }>;
  customerWiseOutstanding: Array<{
    customerName: string;
    invAmount: number;
    balanceAmount: number;
    percentOS: number;
  }>;
  salespersonWiseOutstanding: Array<{
    salesPersonName: string;
    invAmount: number;
    balanceAmount: number;
    percentOS: number;
  }>;

  // Add new interfaces for Page 5
  receivablesDueNext30Days: Array<{
    customerName: string;
    invoiceNumber: string;
    salesPersonName: string;
    dueDate: string;
    totalAmount: number;
  }>;
  receivablesDueUpcomingMonths: Array<{
    netDueDate: string;
    customerName: string;
    invoiceNumber: string;
    balanceAmount: number;
  }>;
  receivablesUpcomingMonthsByCustomer: Array<{
    customerName: string;
    dueMonth: string;
    totalDue: number;
  }>;
}

export interface ProfitLossData {
  ledgerPrimaryGroup: string;
  ledgerGroup: string;
  ledgerName: string;
  may24: number;
  apr25: number;
  may25: number;
  total: number;
}

// ---------------------------------------------------------------------------
// Helper: returns true when no year/month filter has been explicitly selected.
// An array containing only 0 means the user chose "All" – that IS a selection.
// ---------------------------------------------------------------------------
const hasNoFilterSelected = (months?: number[], years?: number[]): boolean => {
  const noMonths = !months || !Array.isArray(months) || months.length === 0;
  const noYears  = !years  || !Array.isArray(years)  || years.length  === 0;
  return noMonths && noYears;
};

// ---------------------------------------------------------------------------
// Empty data stubs – returned immediately when no filter is selected so that
// dashboard pages render their full layout with empty / zero-valued charts
// instead of making an unnecessary API call.
// ---------------------------------------------------------------------------
const EMPTY_OVERVIEW: OverviewDashboardData = {
  last_updated_time: '',
  revenue: { current: 0 },
  profitLoss: { current: 0 },
  netReceivables: { current: 0, netPayables: 0 },
  collections: { current: 0 },
  cashFlow: { inflow: 0, outflow: 0, openingBalance: 0, closingBalance: 0 },
};

const EMPTY_SALES: SalesData = {
  averageSales: [], customerGrowth: [], customerRevenue: {},
  monthlySalesTrend: [], salesByRegion: [], ytdSales: 0, mtdSales: 0,
  revenueComparison: [], currentDaySales: null, previousDaySales: null,
  dailySalesTrend: [], customerSalesGrowth: [], averageSalesByCustomer: [],
  topCustomers: [], bottomCustomers: [], topSalesTypes: [],
  salesCurrentMonth: [], avgSalesVsCurrentMonth: [],
  salespersonSalesCurrentMonth: [], creditNotesCurrentMonth: [],
  cnSummaryByCustomer: [], cnSummaryBySalesPerson: [],
  customerRevenueComparison: [],
};

const EMPTY_COLLECTIONS: CollectionsData = {
  collectionsMTD: 0, avgVelocityDays: 0, salesToCollectionPercentage: 0,
  monthlySalesVsCollection: [], dailyCollectionsTrend: [],
  maxCustomerVelocityDays: [], maxSalesPersonVelocityDays: [],
  velocityDaysBySalesPerson: [], velocityDaysByCustomer: [],
  maxCustomerVelocity: { customerName: '', maxVelocityDays: 0 },
  maxSalesPersonVelocity: { salesPersonName: '', maxVelocityDays: 0 },
  velocityDaysBySalesPersonChart: [], velocityDaysByCustomerChart: [],
};

const EMPTY_CASHFLOW: CashflowData = {
  totalOpeningBalance: 0, totalReceipt: 0, totalPayment: 0, totalClosingBalance: 0,
  cashflowStatement: [], monthlyReceiptsByGroup: [],
  monthlyPaymentsByGroup: [], waterfallChartData: [],
};

const EMPTY_BALANCE_SHEET: BalanceSheetData = {
  assets: [], liabilities: [], periodLabels: [],
} as any;

const EMPTY_STOCKS: StocksData = {
  stocksSummary: { netOpeningQty: 0, netOpeningValue: 0, netClosingQty: 0, netClosingValue: 0 },
  topItemsByClosingQty: [], topItemsByClosingValue: [], detailedInventory: [],
};

const EMPTY_RECEIVABLES: ReceivablesData = {
  longDueMetrics: { longDueOS: 0, noOfCustomers: 0, noOfInvoices: 0 },
  customersWithOutstanding90: [], agingBucket: [], agingMetrics: [],
  topCustomers: [], topInvoices: [], netReceivables: 0, notDue: 0,
  receivablesBySalesperson: [], customerWiseOutstanding: [],
  salespersonWiseOutstanding: [], receivablesDueNext30Days: [],
  receivablesDueUpcomingMonths: [], receivablesUpcomingMonthsByCustomer: [],
  detailedReceivables: [], detailedReceivablesPagination: { totalPages: 0, currentPage: 1, pageSize: 12, totalItems: 0 },
} as any;

const EMPTY_PAYABLES: PayablesData = {
  agingBucket: { moreThan90Days: 0, days0To30: 0, days30To60: 0, days60To90: 0 },
  metrics: { netPayables: 0, vendorsWithMoreThan50PercentOS: 0, invoicesWithMoreThan50PercentOS: 0 },
  topVendors: [], topInvoices: [], vendorPayablesOver90: [],
  vendorWisePercentage: [], invoiceLevelBreakup: [], detailedPayables: [],
};

export const dashboardAPI = {
  getOverviewDashboard: async (months?: number[], years?: number[]): Promise<{ data: OverviewDashboardData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_OVERVIEW, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      // Handle months - if includes 0 ("All"), send all months explicitly
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      // Handle years - if includes 0 ("All"), send all years explicitly
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      
      const url = `/dashboards/overview?${params.join('&')}`;
      const response = await apiClient.get(url);

      return response.data;
    } catch (error) {
      console.error('Error fetching overview dashboard data:', error);
      throw error;
    }
  },

  getPayablesDashboard: async (months?: number[], years?: number[]): Promise<{ data: PayablesData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_PAYABLES, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      
      const url = `/dashboards/payables?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching payables dashboard data:', error);
      throw error;
    }
  },


  getProfitLossDashboard: async (months?: number[], years?: number[]): Promise<{ data: ProfitLossData[]; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: [] as any, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      
      const url = `/dashboards/profit-loss?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching profit loss dashboard data:', error);
      throw error;
    }
  },

  getCollectionsDashboard: async (months?: number[], years?: number[]): Promise<{ data: CollectionsData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_COLLECTIONS, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      const url = `/dashboards/collections?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching collections dashboard data:', error);
      throw error;
    }
  },

  getBalanceSheetDashboard: async (months?: number[], years?: number[]): Promise<{ data: BalanceSheetData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_BALANCE_SHEET, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      const url = `/dashboards/balance-sheet?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching balance sheet dashboard data:', error);
      throw error;
    }
  },

  getStocksDashboard: async (months?: number[], years?: number[]): Promise<{ data: StocksData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_STOCKS, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      const url = `/dashboards/stocks?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching stocks dashboard data:', error);
      throw error;
    }
  },

  getReceivablesDashboard: async (months?: number[], years?: number[], page?: number, pageSize?: number): Promise<{ data: ReceivablesData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_RECEIVABLES as any, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      if (page) params.push(`page=${page}`);
      if (pageSize) params.push(`pageSize=${pageSize}`);
      
      const url = `/dashboards/receivables?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching receivables dashboard data:', error);
      throw error;
    }
  },

  getCashflowDashboard: async (months?: number[], years?: number[]): Promise<{ data: CashflowData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_CASHFLOW, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      const url = `/dashboards/cashflow?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching cashflow dashboard data:', error);
      throw error;
    }
  },

  getSalesDashboard: async (months?: number[], years?: number[], topCustomerCount?: number, bottomCustomerCount?: number): Promise<{ data: SalesData; message: string }> => {
    if (hasNoFilterSelected(months, years)) {
      return { data: EMPTY_SALES, message: 'No filters selected' };
    }
    try {
      const params: string[] = [];
      if (months && Array.isArray(months) && months.includes(0)) {
        params.push('months=01,02,03,04,05,06,07,08,09,10,11,12');
      } else if (months && Array.isArray(months) && months.length > 0) {
        const monthStr = months.map(m => m.toString().padStart(2, '0')).join(',');
        params.push(`months=${monthStr}`);
      }
      if (years && Array.isArray(years) && years.includes(0)) {
        params.push('years=2021,2022,2023,2024,2025');
      } else if (years && Array.isArray(years) && years.length > 0) {
        params.push(`years=${years.join(',')}`);
      }
      if (topCustomerCount) params.push(`topCustomerCount=${topCustomerCount}`);
      if (bottomCustomerCount) params.push(`bottomCustomerCount=${bottomCustomerCount}`);
      
      const url = `/dashboards/sales?${params.join('&')}`;
      const response = await apiClient.get(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching sales dashboard data:', error);
      throw error;
    }
  }
}


export interface PayablesData {
  agingBucket: {
    moreThan90Days: number;
    days0To30: number;
    days30To60: number;
    days60To90: number;
  };
  metrics: {
    netPayables: number;
    vendorsWithMoreThan50PercentOS: number;
    invoicesWithMoreThan50PercentOS: number;
  };
  topVendors: Array<{
    name: string;
    amount: number;
  }>;
  topInvoices: Array<{
    name: string;
    amount: number;
  }>;
  // Additional data for PayablesPage2 and PayablesPage3
  vendorPayablesOver90?: Array<{
    name: string;
    amount: number;
  }>;
  vendorWisePercentage?: Array<{
    name: string;
    invAmount: number;
    balanceAmount: number;
    percentage: number;
  }>;
  invoiceLevelBreakup?: Array<{
    vendor: string;
    invoices: Array<{
      number: string;
      invAmount: number;
      balanceAmount: number;
    }>;
  }>;
  detailedPayables?: Array<{
    vendorName: string;
    invoiceNumber: string;
    billDate: string;
    age: number;
    invoiceAmount: number;
    moreThan90Days: number;
    zeroTo30Days: number;
    thirtyTo60Days: number;
    sixtyTo90Days: number;
    total: number;
  }>;
}




