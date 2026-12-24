import { useTranslation } from "react-i18next";
import { useMutation } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import { Loader2, Send } from 'lucide-react';

interface ReleaseGradesButtonProps {
  submissionId: number;
  onReleased: () => void;
}

export function ReleaseGradesButton({ submissionId, onReleased }: ReleaseGradesButtonProps) {
  const { t } = useTranslation();
  const { token } = useAuth();

  const confirm = useConfirm();

  const releaseMutation = useMutation({
    mutationFn: () => callApi('POST', `/submissions/${submissionId}/release`, { token }),
    onSuccess: () => {
      onReleased();
    },
  });

  return (
    <button
      onClick={async () => {
        const ok = await confirm({
          title: t("ui.releaseGrades"),
          message: t("ui.releaseGradesToTheStudentThisWill"),
          confirmLabel: t("ui.release")
        });
        if (ok) {
          releaseMutation.mutate();
        }
      }}
      disabled={releaseMutation.isPending}
      className="flex items-center gap-2 bg-confirmed-green opacity-90 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {releaseMutation.isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Send className="w-4 h-4" />
      )}
      {t("ui.releaseGrades")}
    </button>
  );
}
