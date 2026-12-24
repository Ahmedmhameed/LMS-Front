import { useTranslation } from "react-i18next";
import { Panel } from '../components/ui/Panel';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

export function UnauthorizedAccount() {
  const { t } = useTranslation();
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface p-4">
      <Panel variant="bordered" className="w-full max-w-md p-8 text-center bg-surface-elevated border-border space-y-4">
        <div className="w-12 h-12 rounded-full bg-danger-500/10 border border-danger-500/20 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6 text-danger-400" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-text mb-1">{t("ui.unauthorizedAccount")}</h1>
          <p className="text-xs text-muted leading-relaxed">
            {t("ui.yourUserAccountIsAuthenticatedButNo")}</p>
        </div>
        <div className="pt-2">
          <Button variant="primary" size="sm" onClick={logout}>
            {t("ui.logOut")}</Button>
        </div>
      </Panel>
    </div>
  );
}
