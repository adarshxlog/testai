import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import SignIn from "@/modules/auth/SignIn";
import ForgotPassword from "@/modules/auth/ForgotPassword";
import SignUp from "@/modules/auth/SignUp";
import ActivateAccount from "@/modules/auth/ActivateAccount";
import ResetPassword from "@/modules/auth/ResetPassword";
import { Dashboard } from "@/modules/dashboard/App";
import ChatbotPage from "@/modules/chatbot/App";
import ReportBuilder from "@/modules/reportBuilder/App";
import AdminDashboard from "@/modules/admin/App";
import RolesPage from "@/modules/admin/roles/page";
import PoliciesPage from "@/modules/admin/policies/page";
import { useState } from "react";
import Sidebar from "@/components/Sidebar/App";
import Overview from "@/modules/admin/overview/page";
import TablesPage from "@/components/admin-page/tables/TablesPage";
import UserManagementPage from "@/components/admin-page/users/UserManagementPage";

const App = () => {
  // Temporarily set isAuthenticated to true for testing
  // const [isAuthenticated, setIsAuthenticated] = useState(true);

  // const handleLogin = () => {
  //   setIsAuthenticated(true);
  // };

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return !!localStorage.getItem("token"); // Check for a token in localStorage
  });

  const handleLogin = () => {
    setIsAuthenticated(true);

    localStorage.setItem("token", "your-auth-token"); // Set a token on login
  };

  const handleLogout = () => {
    setIsAuthenticated(false);

    localStorage.removeItem("token"); // Remove the token on logout
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" />
            ) : (
              <SignIn onLogin={handleLogin} />
            )
          }
        />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/activateAccount/:token" element={<ActivateAccount />} />
        <Route
          path="/forgetPassword/:token"
          element={<ResetPassword isForgotPassword={true} />}
        />

        {/* Protected Layout Route */}
        <Route
          element={
            <div className="flex h-screen w-full bg-gray-50">
              <Sidebar />
              <main className="flex-1 overflow-auto p-4">
                <div className="h-full w-full bg-white rounded-lg shadow-sm p-4">
                  <Outlet />
                </div>
              </main>
            </div>
          }
        >
          {/* Protected Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chatbot" element={<ChatbotPage />} />

          {/* Admin Section */}
          <Route path="/dashboard/admin" element={<AdminDashboard />}>
            <Route path="roles" element={<RolesPage />} />
            <Route path="policies" element={<PoliciesPage />} />
            <Route index element={<Overview />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="tables" element={<TablesPage />} />
          </Route>

          <Route path="/reportdesigner" element={<ReportBuilder />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
