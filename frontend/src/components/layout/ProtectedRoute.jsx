import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#060B14] bg-trading-grid">
        <div className="flex flex-col items-center gap-3.5 rounded-2xl border border-slate-800 bg-[#0D1526] px-8 py-6 shadow-2xl">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-emerald-500 border-t-transparent" />
          <p className="text-xs font-semibold tracking-wide text-slate-400">Verifying session permissions...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    // Redirect unauthorized user to their respective default allowed page
    if (user?.role === 'Facility Manager') {
      return <Navigate to="/buildings" replace />;
    } else {
      return <Navigate to="/live-monitoring" replace />;
    }
  }

  return children;
}
