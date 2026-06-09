import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types';

export function RoleGuard({ roles }: { roles: Role[] }) {
  const { hasRole } = useAuth();
  return hasRole(roles) ? <Outlet /> : <Navigate to="/forbidden" replace />;
}
