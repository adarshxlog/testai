import React, { createContext, useContext, useState, useEffect } from 'react';
import { featureManagementAPI } from '@/services/featureManagement.api';
import { getUserRoleFromToken, getUserGuidFromToken } from '@/utils/jwtUtils';

interface Feature {
  id: string;
  name: string;
  displayName: string;
  route: string;
  description?: string;
}

interface FeatureAccessContextType {
  userFeatures: Feature[];
  loading: boolean;
  hasFeatureAccess: (route: string) => boolean;
  refreshFeatures: () => Promise<void>;
}

const FeatureAccessContext = createContext<FeatureAccessContextType | undefined>(undefined);

export const useFeatureAccess = () => {
  const context = useContext(FeatureAccessContext);
  if (!context) {
    throw new Error('useFeatureAccess must be used within a FeatureAccessProvider');
  }
  return context;
};

export const FeatureAccessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [userFeatures, setUserFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);

  const fetchUserFeatures = async (force = false) => {
    try {
      const userId = getUserGuidFromToken();
      if (!userId) {
        setLoading(false);
        return;
      }

      // Always fetch on first load or when forced
      const now = Date.now();
      if (!force && lastFetchTime > 0 && now - lastFetchTime < 30000) {
        setLoading(false);
        return;
      }

      const response = await featureManagementAPI.getUserFeatures(userId);
      if (response.status === 200) {
        setUserFeatures(response.data);
        setLastFetchTime(now);
      }
    } catch (error) {
      console.error('Error fetching user features:', error);
      setUserFeatures([]);
    } finally {
      setLoading(false);
    }
  };

  const hasFeatureAccess = (route: string): boolean => {
    // SUPER_ADMIN has access to all features for system administration
    const userRole = getUserRoleFromToken();
    if (userRole === 'SUPER_ADMIN') {
      return true;
    }

    // All other users (including ADMIN) must have features explicitly assigned
    return userFeatures.some(feature => feature.route === route);
  };

  const refreshFeatures = async () => {
    setLoading(true);
    await fetchUserFeatures(true);
  };

  // Auto-refresh features periodically
  useEffect(() => {
    // Immediate fetch on mount
    fetchUserFeatures(true);
    
    // Set up periodic refresh every 2 minutes
    const interval = setInterval(() => {
      fetchUserFeatures(false);
    }, 120000);

    // Listen for storage events (when features might change)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token' || e.key === 'features_updated') {
        fetchUserFeatures(true);
      }
    };

    // Listen for focus events (when user returns to tab)
    const handleFocus = () => {
      fetchUserFeatures(false);
    };

    // Listen for custom refresh events
    const handleRefreshEvent = () => {
      fetchUserFeatures(true);
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('refreshFeatures', handleRefreshEvent);

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('refreshFeatures', handleRefreshEvent);
    };
  }, []);

  return (
    <FeatureAccessContext.Provider
      value={{
        userFeatures,
        loading,
        hasFeatureAccess,
        refreshFeatures,
      }}
    >
      {children}
    </FeatureAccessContext.Provider>
  );
};