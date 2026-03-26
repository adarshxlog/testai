import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { CurrencyFormat } from '@/modules/dashboard/predefined/components/DashboardFilters';

// Interface for individual dashboard page filter settings
interface DashboardPageFilters {
  selectedYears: number[];
  selectedMonths: number[];
  currencyFormat: CurrencyFormat;
}

// Default filter settings — no auto-selection; user must pick year/month explicitly
const defaultFilters: DashboardPageFilters = {
  selectedYears: [],
  selectedMonths: [],
  currencyFormat: 'lakhs',
};

// Context interface
interface DashboardFiltersContextType {
  getFilters: (dashboardPageId: string) => DashboardPageFilters;
  setFilters: (dashboardPageId: string, filters: Partial<DashboardPageFilters>) => void;
  resetFilters: (dashboardPageId: string) => void;
}

// Create context
const DashboardFiltersContext = createContext<DashboardFiltersContextType | undefined>(undefined);

// Storage key — bumped to v2 so previously cached auto-selected values are cleared
const STORAGE_KEY = 'dashboardFiltersState_v2';

// Provider component
export const DashboardFiltersProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial state from localStorage
  const [allFilters, setAllFilters] = useState<Record<string, DashboardPageFilters>>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading dashboard filters from localStorage:', error);
    }
    return {};
  });

  // Save to localStorage whenever filters change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allFilters));
    } catch (error) {
      console.error('Error saving dashboard filters to localStorage:', error);
    }
  }, [allFilters]);

  // Get filters for a specific dashboard page
  const getFilters = useCallback((dashboardPageId: string): DashboardPageFilters => {
    return allFilters[dashboardPageId] || { ...defaultFilters };
  }, [allFilters]);

  // Set filters for a specific dashboard page
  const setFilters = useCallback((dashboardPageId: string, filters: Partial<DashboardPageFilters>) => {
    setAllFilters(prev => ({
      ...prev,
      [dashboardPageId]: {
        ...defaultFilters,
        ...prev[dashboardPageId],
        ...filters,
      },
    }));
  }, []);

  // Reset filters for a specific dashboard page
  const resetFilters = useCallback((dashboardPageId: string) => {
    setAllFilters(prev => {
      const newFilters = { ...prev };
      delete newFilters[dashboardPageId];
      return newFilters;
    });
  }, []);

  return (
    <DashboardFiltersContext.Provider value={{ getFilters, setFilters, resetFilters }}>
      {children}
    </DashboardFiltersContext.Provider>
  );
};

// Type for setter functions that accept either a value or a callback (like useState)
type SetStateAction<T> = T | ((prev: T) => T);

// Custom hook for using the context
export const useDashboardFilters = (dashboardPageId: string) => {
  const context = useContext(DashboardFiltersContext);
  
  if (!context) {
    throw new Error('useDashboardFilters must be used within a DashboardFiltersProvider');
  }

  const filters = context.getFilters(dashboardPageId);

  // Support both direct value and callback function patterns (like useState)
  const setSelectedYears = useCallback((yearsOrUpdater: SetStateAction<number[]>) => {
    const currentFilters = context.getFilters(dashboardPageId);
    const newYears = typeof yearsOrUpdater === 'function' 
      ? yearsOrUpdater(currentFilters.selectedYears)
      : yearsOrUpdater;
    context.setFilters(dashboardPageId, { selectedYears: newYears });
  }, [context, dashboardPageId]);

  const setSelectedMonths = useCallback((monthsOrUpdater: SetStateAction<number[]>) => {
    const currentFilters = context.getFilters(dashboardPageId);
    const newMonths = typeof monthsOrUpdater === 'function'
      ? monthsOrUpdater(currentFilters.selectedMonths)
      : monthsOrUpdater;
    context.setFilters(dashboardPageId, { selectedMonths: newMonths });
  }, [context, dashboardPageId]);

  const setCurrencyFormat = useCallback((format: CurrencyFormat) => {
    context.setFilters(dashboardPageId, { currencyFormat: format });
  }, [context, dashboardPageId]);

  const resetFilters = useCallback(() => {
    context.resetFilters(dashboardPageId);
  }, [context, dashboardPageId]);

  return {
    selectedYears: filters.selectedYears,
    selectedMonths: filters.selectedMonths,
    currencyFormat: filters.currencyFormat,
    setSelectedYears,
    setSelectedMonths,
    setCurrencyFormat,
    resetFilters,
  };
};

export default DashboardFiltersContext;
