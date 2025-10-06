// @ts-nocheck
// Simple smoke script for local dev: node + ts-node or vite node runner
import apiClient from '@/modules/auth/services/apiClient';

async function run() {
  const table = process.env.VITE_SMOKE_TABLE || 'your_table';
  try {
    console.log('GET fields');
    const fieldsRes = await apiClient.get(`/queryDB/dataset/${encodeURIComponent(table)}/fields`);
    const fields = fieldsRes.data?.data || [];
    console.log('fields:', fields.slice(0, 5));
    const stringField = fields.find((f: any) => f.type === 'string')?.field;
    const numberField = fields.find((f: any) => f.type === 'number')?.field;

    if (stringField) {
      console.log('POST values (string)', stringField);
      const valsRes = await apiClient.post(`/queryDB/dataset/${encodeURIComponent(table)}/field/${encodeURIComponent(stringField)}/values`, { page: 1, pageSize: 20 });
      console.log('string values length:', valsRes.data?.data?.values?.length);
    }
    if (numberField) {
      console.log('POST values (number range)', numberField);
      const rangeRes = await apiClient.post(`/queryDB/dataset/${encodeURIComponent(table)}/field/${encodeURIComponent(numberField)}/values`, {});
      console.log('range:', rangeRes.data?.data);
    }

    // Query with two filters (if possible)
    const filters: any[] = [];
    if (stringField) filters.push({ field: stringField, operator: 'in', values: ['Sample'] });
    if (numberField) filters.push({ field: numberField, operator: 'between', min: 0, max: 999999 });
    console.log('POST dataset query with filters');
    const dataRes = await apiClient.post(`/queryDB/dataset/${encodeURIComponent(table)}/query`, { filters, limit: 10 });
    console.log('rows:', (dataRes.data?.data || []).length);
  } catch (e) {
    console.error('Smoke slicer flow failed:', e?.response?.data || e);
  }
}

run();

