// @ts-nocheck
import apiClient from '@/modules/auth/services/apiClient';

export const saveReport = async (name: string, data: any) => {
  try {
    const response = await apiClient.post('/reports', { name, data });
    return response.data;
  } catch (error) {
    console.error("Error saving report to server:", error);
    throw error;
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

