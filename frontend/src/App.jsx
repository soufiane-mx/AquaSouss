import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { FarmProvider } from './context/FarmContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import UserLayout from './layouts/UserLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ActivateInvitationPage from './pages/auth/ActivateInvitationPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminIrrigationPage from './pages/admin/AdminIrrigationPage';
import TeamManagementPage from './pages/admin/TeamManagementPage';
import UserIrrigationPage from './pages/user/UserIrrigationPage';
import { AlertsPage, FarmMapPage, HistoryPage } from './pages/shared/SharedPages';
import ChatbotPage from './pages/shared/ChatbotPage';
import AccountPage from './pages/shared/AccountPage';

export default function App() {
  return (
    <AuthProvider>
      <FarmProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/activate" element={<ActivateInvitationPage />} />

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="farm" element={<FarmMapPage />} />
                <Route path="irrigation" element={<AdminIrrigationPage />} />
                <Route path="team" element={<TeamManagementPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="alerts" element={<AlertsPage />} />
                <Route path="chatbot" element={<ChatbotPage />} />
                <Route path="account" element={<AccountPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
              <Route path="/user" element={<UserLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<UserIrrigationPage />} />
                <Route path="irrigation" element={<UserIrrigationPage />} />
                <Route path="farm" element={<FarmMapPage />} />
                <Route path="history" element={<HistoryPage />} />
                <Route path="alerts" element={<AlertsPage />} />
                <Route path="chatbot" element={<ChatbotPage />} />
                <Route path="account" element={<AccountPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </FarmProvider>
    </AuthProvider>
  );
}
