import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export function UnauthorizedAccount() {
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Panel variant="bordered" className="w-full max-w-md p-8 text-center bg-surface-elevated border-border space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6 text-rose-400" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-text mb-1">Unauthorized Account</h1>
          <p className="text-xs text-muted leading-relaxed">
            Your user account is authenticated, but no access roles (Student, Teacher, or Admin) have been assigned. Contact your system administrator for authorization.
          </p>
        </div>
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={logout}>
            Log out
          </Button>
        </div>
      </Panel>
    </div>
  );
}
