import { useTranslation } from "react-i18next";
import { useAuth } from '../../context/AuthContext';
import { Mail, Shield } from 'lucide-react';
import { Panel } from '../../components/ui/Panel';
import { UserProfileEditor } from '../../components/profile/UserProfileEditor';

export function AdminProfile() {
  const { t } = useTranslation();
  const { user: authUser } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-text tracking-tight">{t("ui.systemAdministratorProfile")}</h2>
        <p className="text-xs text-muted mt-0.5">{t("ui.rootAccessCredentialsAndAuthorizationScope")}</p>
      </div>

      <UserProfileEditor />

      <Panel variant="bordered" className="p-6 bg-surface-elevated space-y-5 border-border">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-md bg-accent-teal/10 border border-accent-teal/20 flex items-center justify-center">
            <Mail className="w-5 h-5 text-accent-teal" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.contactEmail")}</p>
            <p className="text-sm font-mono text-text mt-0.5">{authUser?.email ?? '—'}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-border">
          <div className="w-10 h-10 rounded-md bg-secondary/10 border border-secondary/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.systemScopes")}</p>
            <div className="flex items-center gap-2 mt-1">
              {(authUser?.roles ?? []).map((r) => (
                <span
                  key={t(`roles.${r}`, { defaultValue: r })}
                  className="px-2 py-0.5 rounded bg-secondary/10 text-secondary border border-secondary/20 font-mono text-xs uppercase font-bold"
                >
                  {t(`roles.${r}`, { defaultValue: r })}
                </span>
              )) || <span className="text-xs text-muted">—</span>}
            </div>
          </div>
        </div>
      </Panel>
    </div>
  );
}

