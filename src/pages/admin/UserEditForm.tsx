import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { X, AlertCircle } from 'lucide-react';
import { adminUsersKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';

interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  status: string;
  email_verified_at: string | null;
  created_at: string;
}

interface UserEditFormProps {
  user: User;
  currentPage: number;
  onClose: () => void;
  onSaved: () => void;
}

export function UserEditForm({ user, currentPage, onClose, onSaved }: UserEditFormProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('PUT', `/admin/users/${user.id}`, { token, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUsersKey(currentPage) });
      onSaved();
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const result = await updateMutation.mutateAsync({ name, email });
    if (result.error) {
      setError(result.error);
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
      <Panel variant="bordered" className="bg-surface-elevated p-6 w-full max-w-lg space-y-4 border-border">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-text">{t("ui.editUserAccount")}</h3>
            <p className="text-xs font-mono text-muted">{t("ui.userId")}{user.id}</p>
          </div>
          <button onClick={onClose} className="text-muted hover:text-text transition-colors p-1 rounded-md hover:bg-surface-raised">
            <X className="w-5 h-5" />
          </button>
        </div>
        {error && (
          <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-4 py-3 rounded-md text-xs font-mono">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.fullName2")}</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors"
            />
          </div>
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.emailAddress2")}</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors font-mono"
            />
          </div>
          <div className="bg-warning-500/10 border border-warning-500/20 rounded-md p-3 text-xs font-mono text-warning-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-warning-400 shrink-0 mt-0.5" />
            <span>
              {t("ui.roleModificationIsManagedThroughAdministrativePolicy")}
            </span>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              {t("ui.cancel")}
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={saving}
            >
              {saving ? t("ui.saving") : t("ui.saveChanges")}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}

