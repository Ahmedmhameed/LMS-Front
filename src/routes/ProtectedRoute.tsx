import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRole, type Role } from '../hooks/useRole';
import { UnauthorizedAccount } from '../pages/UnauthorizedAccount';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasRole, isLoading: roleLoading, hasNoRoles } = useRole();

  const isLoading = authLoading || roleLoading;

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (hasNoRoles) {
    return <UnauthorizedAccount />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.some(hasRole)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

