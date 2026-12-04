import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/** Sends unauthenticated users to /signin and remembers where they wanted to go. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="container">Loading…</p>;
  if (!user) return <Navigate to="/signin" replace state={{ from: location }} />;
  return <Outlet />;
}
