import axios from 'axios';
import { getUserRoleFromToken, getUserEmailFromToken, getUserGuidFromToken } from '@/utils/jwtUtils';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Default refresh interval (e.g., every 15 minutes)
const TOKEN_REFRESH_INTERVAL = Number(import.meta.env.VITE_TOKEN_REFRESH_INTERVAL) || 15 * 60 * 1000;

class AuthService {
  private refreshPromise: Promise<string> | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private lastRefreshTime: number = 0;

  // Check if user is authenticated
  public isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  // Check if token needs refresh based on time elapsed
  public needsRefresh(): boolean {
    // If no token exists, no need to refresh
    if (!this.isAuthenticated()) return false;
    
    // Check time since last refresh
    const now = Date.now();
    return now - this.lastRefreshTime >= TOKEN_REFRESH_INTERVAL;
  }

  // Handle token refresh
  public async refreshToken(): Promise<string> {
    // If a refresh is already in progress, return that promise
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      this.logout();
      return Promise.reject('No refresh token available');
    }

    // Create a new refresh promise
    this.refreshPromise = new Promise(async (resolve, reject) => {
      try {
        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken: refreshToken.replace('Bearer ', '')
        });

        if (response.data && response.data.data) {
          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          
          // Update last refresh time
          this.lastRefreshTime = Date.now();
          
          resolve(accessToken);
        } else {
          reject('Invalid response from refresh token endpoint');
        }
      } catch (error) {
        console.error('Error refreshing token:', error);
        // If refresh fails, log the user out
        this.logout();
        reject(error);
      } finally {
        this.refreshPromise = null;
      }
    });

    return this.refreshPromise;
  }

  public logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('guid');
    localStorage.removeItem('passwordUpdatedAt');
    
    // Clear the refresh timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
    
    window.location.href = '/login';
  }

  // Get the current access token, refreshing if needed
  public async getAccessToken(): Promise<string> {
    if (this.needsRefresh()) {
      return this.refreshToken();
    }
    return localStorage.getItem('token') || '';
  }

  // Get user role
  public getRole(): string | null {
    return getUserRoleFromToken();
  }

  // Get user email
  public getEmail(): string | null {
    return getUserEmailFromToken();
  }

  // Get user guid
  public getGuid(): string | null {
    return getUserGuidFromToken();
  }

  // Initialize token refresh schedule
  public initTokenRefresh(): void {
    // Clear any existing timer
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }
    
    // If not authenticated, don't set up refresh
    if (!this.isAuthenticated()) return;
    
    // Set the last refresh time if it's not set
    if (this.lastRefreshTime === 0) {
      this.lastRefreshTime = Date.now();
    }
    
    // Schedule the next refresh
    this.refreshTimer = setTimeout(() => {
      this.refreshToken()
        .then(() => this.initTokenRefresh())
        .catch(console.error);
    }, TOKEN_REFRESH_INTERVAL);
  }
  
  // Set authentication data after login
  public setAuthData(data: { 
    accessToken: string; 
    refreshToken: string;
    email: string;
    guid: string;
    role: string;
    passwordUpdatedAt: string;
  }): void {
    const { accessToken, refreshToken, email, guid, role, passwordUpdatedAt } = data;
    
    localStorage.setItem('token', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('email', email);
    localStorage.setItem('guid', guid);
    localStorage.setItem('role', role);
    localStorage.setItem('passwordUpdatedAt', passwordUpdatedAt);
    
    // Set last refresh time to now
    this.lastRefreshTime = Date.now();
    
    // Initialize the refresh cycle
    this.initTokenRefresh();
  }
}

export default new AuthService();