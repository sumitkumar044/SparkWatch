import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Layout
import AppLayout from './components/layout/AppLayout';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BuildingsPage from './pages/BuildingsPage';
import FloorsAndRoomsPage from './pages/FloorsAndRoomsPage';
import ElectricityMetersPage from './pages/ElectricityMetersPage';
import WaterMetersPage from './pages/WaterMetersPage';
import ReadingManagementPage from './pages/ReadingManagementPage';
import AnalyticsAndReportsPage from './pages/AnalyticsAndReportsPage';
import AlertsAndNotificationsPage from './pages/AlertsAndNotificationsPage';
import SavingTargetsPage from './pages/SavingTargetsPage';
import EcoLeaderboardPage from './pages/EcoLeaderboardPage';
import CarbonFootprintPage from './pages/CarbonFootprintPage';
import BillEstimatorPage from './pages/BillEstimatorPage';
import LiveMonitoringPage from './pages/LiveMonitoringPage';
import UsageForecastPage from './pages/UsageForecastPage';
import UserManagementPage from './pages/UserManagementPage';
import ProfileAndSettingsPage from './pages/ProfileAndSettingsPage';
import ResidentDashboardPage from './pages/ResidentDashboardPage';

// Smart Home redirection based on logged-in role
function RoleBasedHome() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (user?.role === 'Admin') return <Navigate to="/dashboard" replace />;
  if (user?.role === 'Facility Manager') return <Navigate to="/buildings" replace />;
  return <Navigate to="/resident-dashboard" replace />; // Resident
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Role-Based Smart Root Redirect */}
      <Route path="/" element={<RoleBasedHome />} />

      {/* Authenticated Application Shell */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Admin Exclusive Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/users"
          element={
            <ProtectedRoute allowedRoles={['Admin']}>
              <UserManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Admin & Facility Manager Routes */}
        <Route
          path="/buildings"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <BuildingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/floors-rooms"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <FloorsAndRoomsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/electricity-meters"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <ElectricityMetersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/water-meters"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <WaterMetersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/readings"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <ReadingManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <AnalyticsAndReportsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/alerts"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <AlertsAndNotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/carbon-footprint"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <CarbonFootprintPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bill-estimator"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <BillEstimatorPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forecast"
          element={
            <ProtectedRoute allowedRoles={['Admin', 'Facility Manager']}>
              <UsageForecastPage />
            </ProtectedRoute>
          }
        />

        {/* Resident Exclusive Dashboard */}
        <Route
          path="/resident-dashboard"
          element={
            <ProtectedRoute allowedRoles={['Resident']}>
              <ResidentDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* All Roles (Admin, Facility Manager, Resident) */}
        <Route path="/live-monitoring" element={<LiveMonitoringPage />} />
        <Route path="/targets" element={<SavingTargetsPage />} />
        <Route path="/leaderboard" element={<EcoLeaderboardPage />} />
        <Route path="/settings" element={<ProfileAndSettingsPage />} />
      </Route>

      {/* Catch-all Fallback */}
      <Route path="*" element={<RoleBasedHome />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
