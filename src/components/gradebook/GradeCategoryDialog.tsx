import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface GradeCategoryDialogProps {
  courseId: string;
  onClose: () => void;
}

export const GradeCategoryDialog: React.FC<GradeCategoryDialogProps> = ({ courseId, onClose }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();

  const [categoryTitle, setCategoryTitle] = useState('');
  const [categoryWeight, setCategoryWeight] = useState('20');

  const createCategoryMutation = useMutation({
    mutationFn: async () => {
      if (!courseId || !token || !categoryTitle.trim()) throw new Error(t("shared.missingData"));
      const res = await callApi('POST', `/courses/${courseId}/grade-categories`, {
        token,
        body: {
          title: categoryTitle,
          weight: parseFloat(categoryWeight),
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

  const handleCreateCategory = () => {
    createCategoryMutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface-elevated border border-border rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
        <h3 className="text-lg font-bold text-text">{t("ui.addGradeCategory")}</h3>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.categoryName")}</label>
            <input
              type="text"
              value={categoryTitle}
              onChange={e => setCategoryTitle(e.target.value)}
              placeholder={t("ui.eGMidtermExamsQuizzes")}
              className="w-full p-2.5 bg-surface-muted dark:bg-surface-elevated border border-border rounded-lg text-sm text-text"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.weightPercentage")}</label>
            <input
              type="number"
              value={categoryWeight}
              onChange={e => setCategoryWeight(e.target.value)}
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
            onClick={handleCreateCategory}
            disabled={createCategoryMutation.isPending || !categoryTitle.trim()}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-xs font-medium hover:bg-brand-700 disabled:opacity-50"
          >
            {createCategoryMutation.isPending ? t("ui.creating") : t("ui.createCategory")}
          </button>
        </div>
      </div>
    </div>
  );
};
