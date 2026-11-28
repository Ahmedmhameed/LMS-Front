import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { adminUsersKey } from '../../api/queryKeys';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  status: string;
  email_verified_at: string | null;
  created_at: string;
}

interface DeleteUserConfirmProps {
  user: User;
  currentPage: number;
  onClose: () => void;
  onDeleted: () => void;
}

export function DeleteUserConfirm({ user, currentPage, onClose, onDeleted }: DeleteUserConfirmProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: () => callApi('DELETE', `/admin/users/${user.id}`, { token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminUsersKey(currentPage) });
      onDeleted();
    },
    onError: (err: Error) => {
      setError(err.message);
      setDeleting(false);
    },
  });

  const handleDelete = async () => {
    if (confirmText !== user.email) {
      setError(t("ui.pleaseTypeTheUserEmailToConfirm"));
      return;
    }
    setDeleting(true);
    setError('');
    await deleteMutation.mutateAsync();
  };

  return (
    <ConfirmDialog
      isOpen={true}
      title={t("ui.deleteUserAccount")}
      confirmLabel={t("ui.deleteUser")}
      cancelLabel={t("ui.cancel")}
      isDestructive
      isLoading={deleting}
      onConfirm={handleDelete}
      onCancel={onClose}
    >
      <p className="text-xs text-muted leading-relaxed">
        {t("ui.areYouSureYouWantToPermanently") + " "}<span className="text-text font-medium">{user.name}</span> ({user.email}{t("ui.thisActionWillRevokeAllPermissionsImmediately")}
      </p>
      <div className="bg-warning-500/10 border border-warning-500/20 rounded-md p-3 text-xs font-mono text-warning-300">
        <strong>{t("ui.warning")}</strong> {t("ui.deletingAccountsMayCauseOrphanedCourseEnrollments")}
      </div>
      {error && (
        <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-4 py-3 rounded-md text-xs font-mono">
          {error}
        </div>
      )}
      <div>
        <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">
          {t("ui.type") + " "}<span className="text-text bg-surface px-1.5 py-0.5 rounded border border-border font-mono">{user.email}</span> {t("ui.toConfirm")}
        </label>
        <input
          type="text"
          value={confirmText}
          onChange={e => setConfirmText(e.target.value)}
          placeholder={user.email}
          className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-xs text-text font-mono focus:outline-none focus:border-danger-400 transition-colors"
        />
      </div>
    </ConfirmDialog>
  );
}

