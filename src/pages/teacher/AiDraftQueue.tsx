import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, XCircle, Sparkles, Loader2 } from 'lucide-react';
import { aiDraftsKey, topicQuestionsKey } from '../../api/queryKeys';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';

interface GeneratedPayload {
  prompt?: string;
  type?: string;
  points?: number;
  difficulty?: string | null;
  options?: Record<string, string> | string[];
  correct_option?: string | null;
  model_answer?: string | null;
  rubric?: string[] | null;
}

interface AiDraft {
  id: number;
  topic_id: number;
  review_status: string;
  generated_payload?: GeneratedPayload | null;
  rejection_reason: string | null;
  created_at?: string;
  approved_at?: string;
}

export function AiDraftQueue({ topicId }: { topicId: number }) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [rejectId, setRejectId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [generating, setGenerating] = useState(false);
  const [genCount, setGenCount] = useState(3);
  const [genTypes, setGenTypes] = useState<string[]>(['mcq', 'short_answer']);
  const [genDifficulty, setGenDifficulty] = useState('medium');
  const [genError, setGenError] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: aiDraftsKey(topicId),
    queryFn: async () => {
      const result = await callApi('GET', `/topics/${topicId}/ai-questions/drafts`, { token });
      if (result.error) throw new Error(result.error);
      return result;
    },
    enabled: !!topicId,
  });

  const approveMutation = useMutation({
    mutationFn: (draftId: number) =>
      callApi('POST', `/ai-drafts/${draftId}/approve`, { token }),
    onSuccess: () => {
      refetch();
      queryClient.invalidateQueries({ queryKey: topicQuestionsKey(topicId) });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ draftId, reason }: { draftId: number; reason: string }) =>
      callApi('POST', `/ai-drafts/${draftId}/reject`, { token, body: { reason } }),
    onSuccess: () => {
      setRejectId(null);
      setRejectReason('');
      refetch();
    },
  });

  const generateMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('POST', `/topics/${topicId}/ai-questions/generate`, { token, body }),
    onSuccess: () => {
      setGenerating(false);
      setGenError('');
      setTimeout(() => refetch(), 2000);
    },
    onError: (err: Error) => {
      setGenerating(false);
      setGenError(err.message);
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setGenError('');
    setGenerating(true);
    generateMutation.mutate({
      count: genCount,
      types: genTypes,
      difficulty: genDifficulty,
    });
  };

  const drafts = (data?.data ?? []) as AiDraft[];
  const pendingCount = drafts.filter(d => (d.review_status || 'pending_review') === 'pending_review' || d.review_status === 'pending').length;

  return (
    <div className="space-y-6 font-sans">
      {/* AI Generator Controls Card */}
      <Panel variant="bordered">
        <PanelHeader className="flex items-center gap-2">
          <SignalDot status="unconfirmed" size="md" />
          <h4 className="font-display font-semibold text-base text-text">
            {t("ui.dispatchAiQuestionGeneration")}
          </h4>
        </PanelHeader>
        <PanelContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.questionCount")}
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={genCount}
                  onChange={e => setGenCount(Number(e.target.value))}
                  className="w-full bg-surface border border-border-subtle rounded px-3 py-1.5 text-sm font-mono text-text"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.targetDifficulty")}
                </label>
                <select
                  value={genDifficulty}
                  onChange={e => setGenDifficulty(e.target.value)}
                  className="w-full bg-surface border border-border-subtle rounded px-3 py-1.5 text-sm font-sans text-text"
                >
                  <option value="easy">{t("ui.easy")}</option>
                  <option value="medium">{t("ui.medium")}</option>
                  <option value="hard">{t("ui.hard")}</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1.5">
                  {t("ui.types")}
                </label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['mcq', 'true_false', 'short_answer', 'essay'].map(t => (
                    <label key={t} className="flex items-center gap-1.5 text-xs font-mono text-secondary">
                      <input
                        type="checkbox"
                        checked={genTypes.includes(t)}
                        onChange={e => {
                          if (e.target.checked) setGenTypes([...genTypes, t]);
                          else setGenTypes(genTypes.filter(x => x !== t));
                        }}
                        className="rounded border-border-subtle bg-surface text-accent-teal focus:ring-accent-teal"
                      />
                      {t}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            {genError && (
              <div className="bg-danger/10 border border-danger/30 text-danger px-3 py-2 rounded text-xs font-mono">
                {genError}
              </div>
            )}
            <Button
              type="submit"
              isLoading={generating}
              disabled={genTypes.length === 0}
              variant="signal"
              size="sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {t("ui.generateDraftBatch")}
            </Button>
          </form>
        </PanelContent>
      </Panel>

      {/* Draft Queue List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-display font-semibold text-base text-text flex items-center gap-2">
            <span>{t("ui.draftSignalQueue")}</span>
            <span className="text-xs font-mono font-medium text-warning-600 dark:text-warning-400 bg-warning-500/10 dark:bg-warning-500/20 px-2 py-0.5 rounded border border-warning-500/20 dark:border-warning-500/30">
              {pendingCount} {t("ui.uncalibrated")}
            </span>
          </h4>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-accent-teal" />
          </div>
        ) : drafts.length === 0 ? (
          <Panel variant="subtle" className="p-8 text-center text-muted text-sm">
            <p>{t("ui.noDraftSignalsCurrentlyPendingDispatchA")}</p>
          </Panel>
        ) : (
          drafts.map(draft => {
            const status = draft.review_status || 'pending_review';
            const isPending = status === 'pending_review' || status === 'pending';
            const isApproved = status === 'approved';
            const isRejected = status === 'rejected';

            const payload = draft.generated_payload || {};
            const promptText = payload.prompt || 'Draft Question';
            const questionType = payload.type || 'short_answer';
            const pointsVal = payload.points ?? 1;
            const difficultyVal = payload.difficulty ?? null;

            const dotStatus = isPending ? 'unconfirmed' : isApproved ? 'confirmed' : isRejected ? 'alert' : 'neutral';

            return (
              <Panel key={draft.id} variant="default" className="p-4 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <SignalDot status={dotStatus} size="md" pulse={isPending} />
                      <StatusBadge status={status} />
                      <span className="text-xs font-mono text-muted">{questionType}</span>
                      <span className="text-xs font-mono font-bold text-secondary">{pointsVal} {t("ui.pts")}</span>
                      {difficultyVal && (
                        <span className="text-xs font-mono text-muted capitalize">
                          {difficultyVal}
                        </span>
                      )}
                    </div>
                    <p className="font-sans font-medium text-sm text-text">
                      {promptText}
                    </p>
                    {draft.rejection_reason && (
                      <p className="text-xs font-mono text-danger">
                        {t("ui.rejectionReason") + " "}{draft.rejection_reason}
                      </p>
                    )}
                  </div>


                  {/* Calibration Action Buttons */}
                  {isPending && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => approveMutation.mutate(draft.id)}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        className="px-3 py-1.5 rounded text-xs font-sans font-semibold bg-success-500/10 dark:bg-success-500/20 text-success-600 dark:text-success-400 hover:bg-success-500/20 dark:hover:bg-success-500/30 border border-success-500/30 dark:border-success-500/40 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={t("ui.confirmApproveToQuestionBank")}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t("ui.confirm")}
                      </button>
                      <button
                        onClick={() => setRejectId(draft.id)}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        className="px-3 py-1.5 rounded text-xs font-sans font-semibold bg-danger/10 text-danger hover:bg-danger/20 border border-danger/30 transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                        title={t("ui.rejectDraftSignal")}
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {t("ui.reject")}
                      </button>
                    </div>
                  )}
                </div>

                {/* Reject Form Input */}
                {rejectId === draft.id && (
                  <form
                    onSubmit={e => {
                      e.preventDefault();
                      if (!rejectReason.trim()) return;
                      rejectMutation.mutate({ draftId: draft.id, reason: rejectReason });
                    }}
                    className="mt-3 pt-3 border-t border-border-subtle flex gap-2"
                  >
                    <input
                      type="text"
                      value={rejectReason}
                      onChange={e => setRejectReason(e.target.value)}
                      placeholder={t("ui.provideRejectionFeedback")}
                      required
                      className="flex-1 bg-surface border border-border-subtle rounded px-3 py-1 text-xs font-sans text-text"
                    />
                    <Button type="submit" variant="danger" size="sm" isLoading={rejectMutation.isPending}>
                      {t("ui.confirmReject")}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => { setRejectId(null); setRejectReason(''); }}>
                      {t("ui.cancel")}
                    </Button>
                  </form>
                )}
              </Panel>
            );
          })
        )}
      </div>
    </div>
  );
}
