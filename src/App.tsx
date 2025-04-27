import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import SignIn from '@/modules/auth/SignIn';
import ForgotPassword from '@/modules/auth/ForgotPassword';
import SignUp from '@/modules/auth/SignUp';
import ActivateAccount from '@/modules/auth/ActivateAccount';
import ResetPassword from '@/modules/auth/ResetPassword';
import { Dashboard } from '@/modules/dashboard/App';
import ChatbotPage from '@/modules/chatbot/App';
import ReportBuilder from '@/modules/reportBuilder/App';
import AdminDashboard from "@/modules/admin/App";
import RolesPage from '@/modules/admin/roles/page';
import PoliciesPage from '@/modules/admin/policies/page';
import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar/App';
import Overview from '@/modules/admin/overview/page';
import UserManagementPage from '@/components/admin-page/userManagement/page';
import TablesPage from '@/components/admin-page/tables/page';
import { useTokenRefresh } from '@/hooks/useTokenRefresh';
import authService from '@/modules/auth/services/authService';
import { ChatProvider } from '@/context/ChatContext';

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
  };

  return (
    <Router>
      <ChatProvider>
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

          {/* Protected Layout Route with fixed height structure */}
          <Route
            element={
              isAuthenticated ? (
                <div className="flex h-screen w-full overflow-hidden bg-gray-50">
                  <Sidebar />
                  <main className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-hidden">
                    <Outlet />
                  </div>
                </main>
              </div>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          >
            {/* Protected Routes */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/chatbot" element={<ChatbotPage />} />

              {/* Admin Section */}
            <Route path="/dashboard/admin" element={<AdminDashboard />}>
              <Route path="roles" element={<RolesPage />} />
              <Route path="policies" element={<PoliciesPage />} />
              <Route index element={<Overview/>} />
              <Route path="users" element={<UserManagementPage />} />
              <Route path="tables" element={<TablesPage />} />
            </Route>

            <Route path="/reportdesigner" element={<ReportBuilder />} />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ChatProvider>
    </Router>
  );
};

export default App;