import { useAuth } from '../../context/AuthContext';
import { Mail, Shield, CheckCircle } from 'lucide-react';
import { Panel } from '../../components/ui/Panel';
import { UserProfileEditor } from '../../components/profile/UserProfileEditor';

export function StudentProfile() {
  const { user: authUser } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-bold text-text">Account Settings & Profile</h2>
        <p className="text-sm text-muted mt-1">Manage your scholar profile, institutional details, and account security.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Form Stack */}
        <div className="lg:col-span-8 space-y-6">
          <UserProfileEditor />
        </div>

        {/* Right Info Box */}
        <div className="lg:col-span-4 space-y-6">
          <Panel variant="bordered" className="p-6 space-y-4 bg-surface-elevated border-border">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">Email Address</label>
                <div className="p-3 rounded-[8px] bg-surface border border-border-subtle text-sm font-mono text-text-secondary flex items-center gap-2">
                  <Mail className="w-4 h-4 text-subtle" />
                  {authUser?.email ?? '—'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-medium uppercase tracking-wider text-muted mb-1">Assigned Roles</label>
                <div className="p-3 rounded-[8px] bg-surface border border-border-subtle text-xs font-mono text-primary-light flex items-center gap-2">
                  <Shield className="w-4 h-4 text-primary" />
                  {(authUser?.roles ?? []).join(', ') || 'Student'}
                </div>
              </div>
            </div>
          </Panel>

          <Panel variant="default" className="p-6 bg-emerald-500/5 border-emerald-500/20">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-mono font-bold uppercase text-emerald-400">Self-Service Profile Enabled</h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  You can edit your name, institution, department, bio, and avatar. Email address updates require institutional verification.
                </p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
