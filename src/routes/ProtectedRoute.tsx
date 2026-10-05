import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRole, type Role } from '../hooks/useRole';
import { UnauthorizedAccount } from '../pages/UnauthorizedAccount';

const DEBUG = true;
const log = (...args: unknown[]) => DEBUG && console.log('[ProtectedRoute]', ...args);

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { hasRole, isLoading: roleLoading, roles, hasNoRoles } = useRole();

  const isLoading = authLoading || roleLoading;

  log('isLoading:', isLoading, 'isAuthenticated:', isAuthenticated, 'roles:', roles);

  if (isLoading) {
    log('→ still loading, rendering nothing yet');
    return null;
  }

  if (!isAuthenticated) {
    log('→ not authenticated, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  if (hasNoRoles) {
    log('→ user authenticated but has no assigned roles, rendering UnauthorizedAccount');
    return <UnauthorizedAccount />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.some(hasRole)) {
    log('→ authenticated but wrong role, redirecting to /');
    return <Navigate to="/" replace />;
  }

  log('→ access granted');
  return <>{children}</>;
}

