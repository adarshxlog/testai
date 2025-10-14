import { useState } from 'react';

export const useLastUpdated = () => {
  const [lastUpdatedKey, setLastUpdatedKey] = useState(0);

  const updateLastUpdated = () => {
    setLastUpdatedKey(prev => prev + 1);
  };

  return {
    lastUpdatedKey,
    updateLastUpdated
  };
};