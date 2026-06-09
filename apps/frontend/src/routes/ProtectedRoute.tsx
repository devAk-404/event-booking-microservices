import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingState } from '../components/common/LoadingState';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const location = useLocation();
  const { isAuthenticated, hasRole, isLoading } = useAuth();

  if (isLoading) return <LoadingState label="Restoring session" />;
  if (!isAuthenticated) {
    const isLoggingOut = sessionStorage.getItem('isLoggingOut') === 'true';

    if (!isLoggingOut) {
      sessionStorage.setItem(
        'redirectPath',
        location.pathname + location.search
      );
    }

    return <Navigate to="/login" replace />;
  }
  if (!hasRole(roles)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}
