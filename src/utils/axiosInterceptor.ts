import axios, { AxiosError } from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      // Remove 'Bearer ' prefix if it exists, then add it back
      const cleanToken = token.replace('Bearer ', '');
      config.headers.Authorization = `Bearer ${cleanToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle unauthorized access and errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Token expired or invalid
          toast.error('Session expired. Please login again.');
          localStorage.removeItem('token');
          localStorage.removeItem('guid');
          localStorage.removeItem('role');
          // Redirect to login
          window.location.href = '/login';
          break;
          
        case 403:
          // Feature access denied
          const errorMessage = (data as any)?.message || 'Access denied';
          if (errorMessage.includes('feature') || errorMessage.includes('access')) {
            // Store the error for the component to handle
            sessionStorage.setItem('featureAccessError', errorMessage);
            // Trigger a custom event to notify components
            window.dispatchEvent(new CustomEvent('featureAccessDenied', {
              detail: { message: errorMessage }
            }));
          }
          toast.error(errorMessage);
          break;
          
        case 404:
          toast.error('Resource not found');
          break;
          
        case 500:
          toast.error('Internal server error. Please try again later.');
          break;
          
        default:
          toast.error((data as any)?.message || 'An error occurred');
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;