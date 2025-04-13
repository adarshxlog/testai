import { useEffect } from 'react';
import authService from '@/modules/auth/services/authService';

export const useTokenRefresh = () => {
  useEffect(() => {
    // Initialize token refresh schedule
    authService.initTokenRefresh();
    
    // Check token when window regains focus (for long inactive periods)
    const handleFocus = () => {
      if (authService.needsRefresh()) {
        authService.refreshToken();
      }
    };

    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);
};