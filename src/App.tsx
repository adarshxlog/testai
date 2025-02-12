import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import SignIn from '@/modules/auth/SignIn';
import ForgotPassword from '@/modules/auth/ForgotPassword';
import SignUp from '@/modules/auth/SignUp';
import ActivateAccount from '@/modules/auth/ActivateAccount';
import ResetPassword from '@/modules/auth/ResetPassword';
import { Dashboard } from '@/modules/dashboard/App';
import Sidebar from '@/components/Sidebar/App';
import { Layout } from 'antd';
import { useState } from 'react';
import ChatbotPage from '@/modules/chatbot/App';
import ReportBuilder from '@/modules/reportBuilder/App';
import { AdminDashboard } from "@/modules/admin/App";

const { Content } = Layout;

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
              <Layout style={{ minHeight: "100vh" }}>
                <Sidebar />
                <Layout>
                  <Content
                    style={{
                      margin: "16px",
                      padding: "16px",
                      background: "#fff",
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                      overflow: "auto",
                    }}
                  >
                    <Outlet />
                  </Content>
                </Layout>
              </Layout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          {/* Protected Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/chatbot" element={<ChatbotPage />} />
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          {/* <Route path="/upload" element={<UploadPage />} />
          <Route path="/reportbuilder" element={<ReportBuilder />} />
          <Route path="/chartreport" element={<ChartApp />} /> */}
          <Route path="/reportdesigner" element={<ReportBuilder />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
