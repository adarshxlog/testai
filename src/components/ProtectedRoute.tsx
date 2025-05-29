import React from 'react';
import { Navigate } from 'react-router-dom';
import { useFeatureAccess } from '@/contexts/FeatureAccessContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  route: string;
  fallbackRoute?: string;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  route, 
  fallbackRoute = '/dashboard' 
}) => {
  const { hasFeatureAccess, loading } = useFeatureAccess();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!hasFeatureAccess(route)) {
    return <Navigate to={fallbackRoute} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;