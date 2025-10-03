import { useState, useEffect } from 'react';
import { dashboardAPI } from '@/services/dashboard.api';

export const useLastUpdated = (dashboardType: string) => {
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLastUpdated = async () => {
    if (!dashboardType) return;
    
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getDashboardLastUpdated(dashboardType);
      setLastUpdated(response.data.lastUpdatedTime);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch last updated time');
      console.error('Error fetching last updated time:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLastUpdated();
  }, [dashboardType]);

  const refresh = () => {
    fetchLastUpdated();
  };

  return {
    lastUpdated,
    loading,
    error,
    refresh
  };
};