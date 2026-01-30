// @ts-nocheck
import apiClient from '@/modules/auth/services/apiClient';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const QUERYDB_BASE_URL = import.meta.env.VITE_QUERYDB_BASE_URL || API_BASE_URL;

// ============================================
// Tables & Columns API (for Report Builder data loading)
// ============================================

/**
 * Fetch all accessible tables from the backend
 */
export const getTables = async () => {
  try {
    const response = await apiClient.get(`${QUERYDB_BASE_URL}/queryDB/tables`);
    return response.data?.data ?? [];
  } catch (error) {
    console.error("Error fetching tables:", error);
    throw error;
  }
};

/**
 * Fetch columns with their data types for a specific table
 */
export const getTableColumnsWithTypes = async (tableName: string) => {
  try {
    const response = await apiClient.get(
      `${QUERYDB_BASE_URL}/queryDB/tables/${encodeURIComponent(tableName)}/columns-with-types`
    );
    return response.data?.data ?? [];
  } catch (error) {
    console.error(`Error fetching columns for table ${tableName}:`, error);
    throw error;
  }
};

/**
 * Fetch data from a single table (no joins)
 */
export const getTableData = async (tableName: string) => {
  try {
    const response = await apiClient.get(
      `${QUERYDB_BASE_URL}/queryDB/tables/${encodeURIComponent(tableName)}/data`
    );
    return response.data?.data ?? [];
  } catch (error) {
    console.error(`Error fetching data from table ${tableName}:`, error);
    throw error;
  }
};

/**
 * Execute a query with optional join support
 * This is the main data loading function that handles joins on the backend
 */
export interface ExecuteQueryParams {
  mainTable: string;
  joinTable?: string;
  selectedColumns: { [key: string]: string[] };
  joinType?: string;
  joinCondition?: string;
  dateColumn?: string;
  startDate?: string;
  endDate?: string;
  dataType?: 'Default' | 'Monthly' | 'Yearly';
  limit?: number;
}

export const executeQuery = async (params: ExecuteQueryParams) => {
  try {
    const response = await apiClient.post(
      `${QUERYDB_BASE_URL}/queryDB/execute-query`,
      params
    );
    return response.data?.data ?? [];
  } catch (error) {
    console.error("Error executing query:", error);
    throw error;
  }
};

/**
 * Unified function to fetch data - handles both single table and join queries
 * This is the recommended function to use for data loading in report builder
 */
export const fetchReportData = async (params: {
  mainTable: string;
  joinTable?: string;
  columns: { [tableName: string]: Array<{ column_name: string; data_type: string }> };
  joinType?: string;
  joinCondition?: string;
  dateColumn?: string;
  startDate?: string;
  endDate?: string;
  dataType?: 'Default' | 'Monthly' | 'Yearly';
  limit?: number;
}) => {
  const { mainTable, joinTable, columns, joinType, joinCondition, dateColumn, startDate, endDate, dataType, limit } = params;

  // If no join is specified, use the simpler single table endpoint
  if (!joinType || !joinTable) {
    return await getTableData(mainTable);
  }

  // Build selectedColumns object from the columns data
  const selectedColumns: { [key: string]: string[] } = {};
  if (mainTable && columns[mainTable]) {
    selectedColumns[mainTable] = columns[mainTable].map((col) => col.column_name);
  }
  if (joinTable && columns[joinTable]) {
    selectedColumns[joinTable] = columns[joinTable].map((col) => col.column_name);
  }

  // Execute join query through the backend
  return await executeQuery({
    mainTable,
    joinTable,
    selectedColumns,
    joinType,
    joinCondition,
    dateColumn,
    startDate,
    endDate,
    dataType: dataType || 'Default',
    limit,
  });
};

// ============================================
// Reports API
// ============================================

export const saveReport = async (name: string, data: any) => {
  try {
    const response = await apiClient.post('/reports', { name, data });
    return response.data;
  } catch (error) {
    console.error("Error saving report to server:", error);
    throw error;
  }
};

// Slicer-related API clients
export const getDatasetFields = async (tableName: string) => {
  try {
    const res = await apiClient.get(`${QUERYDB_BASE_URL}/queryDB/dataset/${encodeURIComponent(tableName)}/fields`);
    return res.data?.data ?? [];
  } catch (err: any) {
    // Fallback to existing endpoint if new endpoint not available on backend
    if (err?.response?.status === 404) {
      const res2 = await apiClient.get(`${QUERYDB_BASE_URL}/queryDB/tables/${encodeURIComponent(tableName)}/columns-with-types`);
      const cols = res2.data?.data ?? [];
      const mapType = (dbType: string) => {
        const t = (dbType || '').toLowerCase();
        if (['integer','bigint','smallint','numeric','decimal','double precision','real'].some(x => t.includes(x))) return 'number';
        if (['timestamp','timestamp without time zone','timestamp with time zone','date','time'].some(x => t.includes(x))) return 'date';
        if (t.includes('boolean')) return 'boolean';
        if (t.includes('text')) return 'text';
        return 'string';
      };
      return cols.map((c: any) => ({ field: c.column_name, type: mapType(c.data_type) }));
    }
    throw err;
  }
};

export const getFieldValues = async (
  tableName: string,
  field: string,
  body: {
    filters?: any[];
    search?: string;
    page?: number;
    pageSize?: number;
  } = {}
) => {
  try {
    const res = await apiClient.post(
      `${QUERYDB_BASE_URL}/queryDB/dataset/${encodeURIComponent(tableName)}/field/${encodeURIComponent(field)}/values`,
      body
    );
    return res.data?.data;
  } catch (err: any) {
    // Fallback to legacy distinct endpoint without filters/pagination
    if (err?.response?.status === 404) {
      const res2 = await apiClient.get(`${QUERYDB_BASE_URL}/queryDB/tables/${encodeURIComponent(tableName)}/columns/${encodeURIComponent(field)}/distinct`);
      const values = res2.data?.data ?? [];
      return { type: 'string', values, page: 1, pageSize: values.length, total: values.length, meta: { legacyFallback: true } };
    }
    throw err;
  }
};

export const getFilteredDataset = async (
  tableName: string,
  body: { filters?: any[]; limit?: number; offset?: number; orderBy?: string } = {}
) => {
  try {
    // Sanitize payload to satisfy backend ValidationPipe
    const cleanedFilters = (body.filters || []).map((f) => {
      const out: any = { field: f.field, operator: f.operator };
      if (Array.isArray(f.values) && f.values.length > 0) out.values = f.values;
      if (f.min !== undefined && f.max !== undefined) { out.min = f.min; out.max = f.max; }
      if (f.start) out.start = f.start;
      if (f.end) out.end = f.end;
      return out;
    });
    const payload: any = {
      filters: cleanedFilters,
      limit: typeof body.limit === 'number' ? body.limit : 1000,
      offset: typeof body.offset === 'number' ? body.offset : 0,
    };
    if (body.orderBy) payload.orderBy = body.orderBy;

    const res = await apiClient.post(`${QUERYDB_BASE_URL}/queryDB/dataset/${encodeURIComponent(tableName)}/query`, payload);
    return res.data?.data ?? [];
  } catch (err: any) {
    // Let caller fall back to client-side filtering
    if (err?.response?.status === 404) return null as any;
    throw err;
  }
};

export const updateReport = async (id: string, name: string, data: any) => {
  try {
    const response = await apiClient.put(`/reports/${id}`, { name, data });
    return response.data;
  } catch (error) {
    console.error("Error updating report to server:", error);
    throw error;
  }
};

export const loadReports = async () => {
  try {
    const response = await apiClient.get('/reports');
    console.log("API Response:", response.data);
    console.log("Response structure:", Object.keys(response.data));
    
    // The NestJS backend returns data in response.data.data format
    if (response.data && response.data.data) {
      console.log("Using response.data.data:", response.data.data);
      return response.data.data;
    } else if (Array.isArray(response.data)) {
      console.log("Using response.data directly (array):", response.data);
      return response.data;
    } else {
      console.log("Unexpected response structure:", response.data);
      return [];
    }
  } catch (error) {
    console.error("Error loading reports from server:", error);
    console.error("Error response:", error.response?.data);
    console.error("Error status:", error.response?.status);
    throw error;
  }
};

export const loadReport = async (id: string) => {
  try {
    const response = await apiClient.get(`/reports/${id}`);
    
    // The NestJS backend returns data in response.data.data format
    if (response.data && response.data.data) {
      return response.data.data;
    } else {
      throw new Error("Invalid report data structure");
    }
  } catch (error) {
    console.error("Error loading report from server:", error);
    throw error;
  }
};

export const deleteReport = async (id: string) => {
  try {
    const response = await apiClient.delete(`/reports/${id}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting report from server:", error);
    throw error;
  }
};

