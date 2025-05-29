import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import authService from '@/modules/auth/services/authService';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

class ApiClient {
  private axios: AxiosInstance;
  
  constructor() {
    this.axios = axios.create({
      baseURL: API_BASE_URL,
    });
    
    // Request interceptor
    this.axios.interceptors.request.use(
      async (config) => {
        // Get fresh token if needed before request
        if (authService.isAuthenticated()) {
          const token = await authService.getAccessToken();
          if (token) {
            config.headers.Authorization = token;
          }
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    
    // Response interceptor
    this.axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;
        
        // If error is 401 and we haven't retried the request yet
        if (
          error.response?.status === 401 && 
          !originalRequest._retry && 
          originalRequest.url !== '/auth/refresh-token' &&
          authService.isAuthenticated()
        ) {
          originalRequest._retry = true;
          
          try {
            // Try to refresh the token
            await authService.refreshToken();
            // Retry the original request with new token
            const token = await authService.getAccessToken();
            originalRequest.headers.Authorization = token;
            return this.axios(originalRequest);
          } catch (refreshError) {
            // If refresh fails, redirect to login
            authService.logout();
            return Promise.reject(refreshError);
          }
        }
        
        return Promise.reject(error);
      }
    );
  }
  
  // Expose methods to use the axios instance
  get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.get<T>(url, config);
  }
  
  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.post<T>(url, data, config);
  }
  
  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.put<T>(url, data, config);
  }
  
  delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.delete<T>(url, config);
  }
}

export default new ApiClient();