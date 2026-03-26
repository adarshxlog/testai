import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import SignIn from '@/modules/auth/SignIn';
import ForgotPassword from '@/modules/auth/ForgotPassword';
import SignUp from '@/modules/auth/SignUp';
import ActivateAccount from '@/modules/auth/ActivateAccount';
import ResetPassword from '@/modules/auth/ResetPassword';
import { Dashboard } from '@/modules/dashboard/App';
import ChatbotPage from '@/modules/chatbot/App';
import ReportBuilder from '@/modules/reportBuilder/App';
import UploadPage from '@/modules/upload/App';
import AdminDashboard from "@/modules/admin/App";
import RolesPage from '@/modules/admin/roles/page';
import PoliciesPage from '@/modules/admin/policies/page';
import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar/App';
import Overview from '@/modules/admin/overview/page';
import UserManagementPage from '@/components/admin-page/userManagement/page';
import TablesPage from '@/components/admin-page/tables/page';
import FeatureManagement from '@/components/admin-page/featureManagement/page';
import { ChatProvider } from '@/contexts/ChatContext';
import { FeatureAccessProvider } from '@/contexts/FeatureAccessContext';
import { DashboardFiltersProvider } from '@/contexts/DashboardFiltersContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import authService from '@/modules/auth/services/authService';
import CustomExpressions from '@/components/admin-page/customExpressions/page';
import { ToastContainer } from 'react-toastify';

import { useTokenRefresh } from '@/hooks/useTokenRefresh';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('token');
  });

  useTokenRefresh();

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(authService.isAuthenticated());
    };

    const interval = setInterval(checkAuth, 30000);

    window.addEventListener('storage', (e) => {
      if (e.key === 'token' || e.key === null) {
        checkAuth();
      }
    });

    return () => {
      clearInterval(interval);
      window.removeEventListener('storage', checkAuth);
    };
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    // Force a small delay to ensure token is set before feature loading
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('refreshFeatures'));
    }, 100);
  };

  return (
    <Router>
      <ChatProvider>
        <FeatureAccessProvider>
          <DashboardFiltersProvider>
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/login" 
              element={
                isAuthenticated ? 
                  <Navigate to="/dashboard" /> : 
                  <SignIn onLogin={handleLogin} />
              } 
            />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/activateAccount/:token" element={<ActivateAccount />} />
            <Route path="/forgetPassword/:token" element={<ResetPassword isForgotPassword={true} />} />

            {/* Protected Layout Route */}
            <Route
              element={
                isAuthenticated ? (
                  <div className="flex h-screen w-full bg-gray-50">
                    <Sidebar />
                    <main className="flex-1 flex flex-col overflow-y-auto">
                      <div className="flex-1">
                        <Outlet />
                      </div>
                    </main>
                  </div>
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            >
              {/* Protected Routes with Feature Access Control */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute route="/dashboard">
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/chatbot" 
                element={
                  <ProtectedRoute route="/chatbot">
                    <ChatbotPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/reportdesigner" 
                element={
                  <ProtectedRoute route="/reportdesigner">
                    <ReportBuilder />
                  </ProtectedRoute>
                } 
              />

              <Route 
                path="/upload" 
                element={
                  <ProtectedRoute route="/upload">
                    <UploadPage />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Section - Always accessible for admins */}
              <Route path="/dashboard/admin" element={<AdminDashboard />}>
                <Route path="roles" element={<RolesPage />} />
                <Route path="policies" element={<PoliciesPage />} />
                <Route index element={<Overview/>} />
                <Route path="users" element={<UserManagementPage />} />
                <Route path="tables" element={<TablesPage />} />
                <Route path="features" element={<FeatureManagement />} />
                <Route path="custom-expressions" element={<CustomExpressions />} />
                <Route path="custom-expressions/:userId" element={<CustomExpressions />} />
              </Route>
            </Route>

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          </DashboardFiltersProvider>
        </FeatureAccessProvider>
      </ChatProvider>
    <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
    </Router>
  );
};

export default App;