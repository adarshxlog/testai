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

  const fetchUserFeatures = async () => {
    try {
      const userId = getUserGuidFromToken();
      if (!userId) {
        setLoading(false);
        return;
      }

      const response = await featureManagementAPI.getUserFeatures(userId);
      if (response.status === 200) {
        setUserFeatures(response.data);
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
    await fetchUserFeatures();
  };

  useEffect(() => {
    fetchUserFeatures();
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