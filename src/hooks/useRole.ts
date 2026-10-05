import { useAuth } from '../context/AuthContext';

export type Role = 'student' | 'teacher' | 'admin';

export function useRole() {
  const { user, isLoading } = useAuth();
  const roles = (user?.roles ?? []) as Role[];
  const hasNoRoles = !!user && roles.length === 0;

  return {
    roles,
    isLoading,
    hasNoRoles,
    hasRole: (role: Role) => roles.includes(role),
    primaryRole: roles[0] ?? null,
    role: (roles[0] as Role) ?? null,
    isStudent: roles.includes('student'),
    isTeacher: roles.includes('teacher'),
    isAdmin: roles.includes('admin'),
  };
}

