import apiClient from '@/modules/auth/services/apiClient';

export interface OverviewDashboardData {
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
}

export const dashboardAPI = {
  getOverviewDashboard: async (): Promise<{ data: OverviewDashboardData; message: string }> => {
    try {
      const response = await apiClient.get('/dashboards/overview');
      return response.data;
    } catch (error) {
      console.error('Error fetching overview dashboard data:', error);
      throw error;
    }
  },

  getPayablesDashboard: async (): Promise<{ data: PayablesData; message: string }> => {
    try {
      const response = await apiClient.get('/dashboards/payables');
      return response.data;
    } catch (error) {
      console.error('Error fetching payables dashboard data:', error);
      throw error;
    }
  },

  getCollectionsDashboard: async (): Promise<{ data: CollectionsData; message: string }> => {
    try {
      const response = await apiClient.get('/dashboards/collections');
      return response.data;
    } catch (error) {
      console.error('Error fetching collections dashboard data:', error);
      throw error;
    }
  },
};