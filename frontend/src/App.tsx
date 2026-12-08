import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminAwardsPage } from './pages/admin/AdminAwardsPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminNominationsPage } from './pages/admin/AdminNominationsPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AwardsPage } from './pages/customer/AwardsPage';
import { DashboardPage } from './pages/customer/DashboardPage';
import { LoginPage } from './pages/customer/LoginPage';
import { MyNominationsPage } from './pages/customer/MyNominationsPage';
import { NominatePage } from './pages/customer/NominatePage';
import { RegisterPage } from './pages/customer/RegisterPage';

export function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<AwardsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRole="customer">
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nominate"
          element={
            <ProtectedRoute allowedRole="customer">
              <NominatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-nominations"
          element={
            <ProtectedRoute allowedRole="customer">
              <MyNominationsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/nominations"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminNominationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/awards"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminAwardsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
