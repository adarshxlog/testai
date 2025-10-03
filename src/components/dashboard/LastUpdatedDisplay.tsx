import React, { useState, useEffect } from 'react';
import { Clock, RefreshCw } from 'lucide-react';
import { dashboardAPI } from '@/services/dashboard.api';

interface LastUpdatedDisplayProps {
  dashboardType: string;
  className?: string;
  showRefresh?: boolean;
  onRefresh?: () => void;
}

export const LastUpdatedDisplay: React.FC<LastUpdatedDisplayProps> = ({
  dashboardType,
  className = "",
  showRefresh = false,
  onRefresh
}) => {
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchLastUpdated = async () => {
    try {
      setLoading(true);
      const response = await dashboardAPI.getDashboardLastUpdated(dashboardType);
      setLastUpdated(response.data.lastUpdatedTime);
    } catch (error) {
      console.error('Error fetching last updated time:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dashboardType) {
      fetchLastUpdated();
    }
  }, [dashboardType]);

  const formatLastUpdated = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return 'Unknown';
    }
  };

  const handleRefresh = () => {
    fetchLastUpdated();
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <div className={`flex items-center gap-2 text-xs ${className}`}>
      <Clock className="w-3 h-3" />
      <span>
        Last updated: {loading ? 'Loading...' : (lastUpdated ? formatLastUpdated(lastUpdated) : 'Unknown')}
      </span>
      {showRefresh && (
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="p-1 hover:bg-gray-100 rounded transition-colors disabled:opacity-50"
          title="Refresh update time"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
        </button>
      )}
    </div>
  );
};

export default LastUpdatedDisplay;