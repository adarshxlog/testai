import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface LastUpdatedDisplayProps {
  dashboardType: string;
  className?: string;
}

export const LastUpdatedDisplay: React.FC<LastUpdatedDisplayProps> = ({
  dashboardType,
  className = ""
}) => {
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  useEffect(() => {
    // Set initial refresh time when component mounts
    setLastRefreshed(new Date());
  }, []);

  useEffect(() => {
    // Update refresh time when component remounts (triggered by key change)
    setLastRefreshed(new Date());
  }, [dashboardType]);

  const formatLastUpdated = (date: Date): string => {
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className={`flex items-center gap-2 text-xs ${className}`}>
      <Clock className="w-3 h-3" />
      <span>
        Last refreshed: {lastRefreshed ? formatLastUpdated(lastRefreshed) : 'Unknown'}
      </span>
    </div>
  );
};

export default LastUpdatedDisplay;