import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

interface CreateThreadDialogProps {
  courseId: number;
  forumId: number;
  onClose: () => void;
  onSuccess: () => void;
}

export const CreateThreadDialog: React.FC<CreateThreadDialogProps> = ({ courseId, forumId, onClose, onSuccess }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [threadTitle, setThreadTitle] = useState('');
  const [threadBody, setThreadBody] = useState('');

  const createThreadMut = useMutation({
    mutationFn: async () => {
      if (!token || !forumId || !threadTitle.trim() || !threadBody.trim()) throw new Error(t("shared.missingData"));
      const res = await callApi('POST', `/forums/${forumId}/threads`, {
        token,
        body: { title: threadTitle, body: threadBody },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['forum-threads', forumId] });
      queryClient.invalidateQueries({ queryKey: ['forums', courseId] });
      onSuccess(); // The parent handles closing and updating state if needed
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createThreadMut.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-muted/60 backdrop-blur-sm flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-surface-elevated border dark:border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
        <h3 className="text-xl font-bold text-text">{t("ui.startNewDiscussionThread")}</h3>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-1">{t("ui.threadTitle")}</label>
            <input
              type="text"
              required
              value={threadTitle}
              onChange={e => setThreadTitle(e.target.value)}
              placeholder={t("ui.eGQuestionRegardingCalculusLimitsTheorem")}
              className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-text-secondary block mb-1">{t("ui.descriptionPostBody")}</label>
            <textarea
              rows={4}
              required
              value={threadBody}
              onChange={e => setThreadBody(e.target.value)}
              placeholder={t("ui.provideDetailsOrQuestionsTipUseName")}
              className="w-full p-2.5 border border-tone-300 rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-tone-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-tone-300 text-text-muted rounded-lg text-xs font-medium hover:bg-surface-muted"
          >
            {t("ui.cancel")}
          </button>
          <button
            type="submit"
            disabled={createThreadMut.isPending}
            className="px-5 py-2 bg-brand-600 text-white rounded-lg text-xs font-medium hover:bg-brand-700 disabled:opacity-50 transition"
          >
            {t("ui.postThread")}
          </button>
        </div>
      </form>
    </div>
  );
};
