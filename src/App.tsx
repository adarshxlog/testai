import { BrowserRouter as Router, Routes, Route, Navigate,Outlet } from 'react-router-dom';
import SignIn from '@/modules/auth/SignIn';
import ForgotPassword from '@/modules/auth/ForgotPassword';
import SignUp from '@/modules/auth/SignUp';
import ActivateAccount from '@/modules/auth/ActivateAccount';
import ResetPassword from '@/modules/auth/ResetPassword';
import { Dashboard } from '@/modules/dashboard/App';
// import MainLayout from './MainLayout'; // Import the new layout component
import ChatbotPage from '@/modules/chatbot/App';
import ReportBuilder from '@/modules/reportBuilder/App';
import AdminDashboard from "@/modules/admin/App";
import RolesPage from '@/modules/admin/roles/page';
import PoliciesPage from '@/modules/admin/policies/page';
import { useState } from 'react';
import Sidebar from './components/Sidebar/App';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem('token');
  });

  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  return (
    <Router>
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
              <main className="flex-1 overflow-auto p-4">
                <div className="h-full w-full bg-white rounded-lg shadow-sm p-4">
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
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/users" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/tables" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/policies" element={<PoliciesPage/>} />
          <Route path="/dashboard/admin/roles" element={<RolesPage />} />
          <Route path="/reportdesigner" element={<ReportBuilder />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;