import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export interface OverrideModalData {
  itemId: number;
  studentId: number;
  studentName: string;
  itemTitle: string;
  currentScore: number | null;
}

interface GradebookOverrideDialogProps {
  courseId: string;
  overrideData: OverrideModalData;
  onClose: () => void;
}

export const GradebookOverrideDialog: React.FC<GradebookOverrideDialogProps> = ({ courseId, overrideData, onClose }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const [overrideScore, setOverrideScore] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');

  const overrideMutation = useMutation({
    mutationFn: async () => {
      if (!token) throw new Error(t("shared.missingSession"));
      const res = await callApi('POST', `/grade-items/${overrideData.itemId}/override`, {
        token,
        body: {
          student_id: overrideData.studentId,
          override_score: parseFloat(overrideScore),
          override_reason: overrideReason,
        },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gradebook', courseId] });
      onClose();
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSaveOverride = () => {
    overrideMutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-elevated border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <h3 className="text-lg font-bold text-text">{t("ui.overrideStudentGrade")}</h3>
        <p className="text-xs text-muted">
          {t("ui.editingGradeFor") + " "}<span className="font-bold text-text">{overrideData.studentName}</span> {t("ui.on")}{' '}
          <span className="font-bold text-text">{overrideData.itemTitle}</span>.
        </p>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.overrideScore2")}</label>
            <input
              type="number"
              step="0.1"
              value={overrideScore}
              onChange={e => setOverrideScore(e.target.value)}
              placeholder={overrideData.currentScore !== null ? String(overrideData.currentScore) : 'e.g. 95'}
              className="w-full p-2.5 bg-surface-muted dark:bg-surface-elevated border border-border rounded-lg text-sm text-text"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.reasonForOverride")}</label>
            <textarea
              rows={2}
              value={overrideReason}
              onChange={e => setOverrideReason(e.target.value)}
              placeholder={t("ui.eGExtraCreditIllnessMakeupOr")}
              className="w-full p-2.5 bg-surface-muted dark:bg-surface-elevated border border-border rounded-lg text-sm text-text"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-tone-100 dark:border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-border text-text-muted dark:text-text-secondary rounded-lg text-xs font-medium hover:bg-surface-muted dark:hover:bg-surface-elevated"
          >
            {t("ui.cancel")}
          </button>
          <button
            onClick={handleSaveOverride}
            disabled={overrideMutation.isPending || !overrideScore}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {overrideMutation.isPending ? t("ui.saving") : t("ui.saveOverride")}
          </button>
        </div>
      </div>
    </div>
  );
};
