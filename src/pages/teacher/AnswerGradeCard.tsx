import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2 } from 'lucide-react';
import { Panel } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';
import { Button } from '../../components/ui/Button';

interface Answer {
  id: number;
  submission_id: number;
  question_id: number;
  answer_text: string | null;
  selected_option: string | null;
  ai_score: number | null;
  ai_feedback: string | null;
  ai_confidence: number | null;
  teacher_score: number | null;
  teacher_feedback: string | null;
  final_score: number | null;
  graded_by: string | null;
  reviewed_by: number | null;
  reviewer: string | null;
  question: {
    id: number;
    prompt: string;
    type: string;
    points: number;
    model_answer?: string | null;
    rubric?: string[] | null;
  } | null;
}

interface AnswerGradeCardProps {
  answer: Answer;
  onUpdated: () => void;
}

export function AnswerGradeCard({ answer, onUpdated }: AnswerGradeCardProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [teacherScore, setTeacherScore] = useState(answer.teacher_score?.toString() ?? '');
  const [teacherFeedback, setTeacherFeedback] = useState(answer.teacher_feedback ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const overrideMutation = useMutation({
    mutationFn: () =>
      callApi('PUT', `/answers/${answer.id}/override`, {
        token,
        body: {
          teacher_score: Number(teacherScore),
          teacher_feedback: teacherFeedback || null,
        },
      }),
    onSuccess: () => {
      setSaving(false);
      setError('');
      onUpdated();
    },
    onError: (err: Error) => {
      setError(err.message);
      setSaving(false);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const score = Number(teacherScore);
    if (Number.isNaN(score)) {
      setError(t("ui.pleaseEnterAValidScore"));
      setSaving(false);
      return;
    }
    await overrideMutation.mutateAsync();
  };

  const maxScore = answer.question?.points ?? 10;
  const isOverridden = answer.teacher_score !== null && answer.teacher_score !== undefined;
  const dotStatus = isOverridden ? 'confirmed' : answer.ai_score !== null ? 'unconfirmed' : 'needs_review';

  return (
    <Panel variant="bordered" className="p-4 font-sans">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <SignalDot status={dotStatus} size="sm" />
              <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded bg-surface-active text-text border border-border-subtle">
                Q{answer.question_id}
              </span>
              <span className="text-xs font-mono text-muted capitalize">
                {answer.question?.type}
              </span>
            </div>
            <p className="text-sm font-sans font-medium text-text">
              {answer.question?.prompt}
            </p>
          </div>

          <div className="text-xs font-sans text-secondary bg-surface-elevated p-2.5 rounded border border-border-subtle">
            <span className="font-mono uppercase text-[10px] text-muted block mb-1">{t("ui.studentAnswer")}</span>
            {answer.answer_text || answer.selected_option || '—'}
          </div>

          {answer.question?.model_answer && (
            <div className="text-xs font-sans text-muted">
              <span className="font-mono text-[10px] uppercase text-muted block mb-0.5">{t("ui.modelAnswer")}</span>
              {answer.question.model_answer}
            </div>
          )}

          {/* AI Signal Readout */}
          {answer.ai_score !== null && answer.ai_score !== undefined && (
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted pt-1">
              <span className="text-accent-teal font-semibold">
                {t("ui.aiSignal") + " "}{answer.ai_score}/{maxScore}
              </span>
              {answer.ai_confidence !== null && answer.ai_confidence !== undefined && (
                <span>{t("ui.conf") + " "}{Math.round(answer.ai_confidence * 100)}%</span>
              )}
              {answer.graded_by && <span className="capitalize">{t("ui.by") + " "}{answer.graded_by}</span>}
            </div>
          )}

          {answer.ai_feedback && (
            <div className="text-xs font-sans text-muted italic bg-accent-teal/5 border border-accent-teal/15 px-3 py-2 rounded">
              &ldquo;{answer.ai_feedback}&rdquo;
            </div>
          )}

          {/* Calibration Form */}
          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            {error && (
              <div className="bg-danger/10 border border-danger/30 text-danger px-3 py-2 rounded text-xs font-mono">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1">
                  {t("ui.humanScoreMax") + " "}{maxScore})
                </label>
                <input
                  type="number"
                  min={0}
                  max={maxScore}
                  value={teacherScore}
                  onChange={e => setTeacherScore(e.target.value)}
                  required
                  className="w-full bg-surface border border-border-subtle rounded px-3 py-1.5 text-xs font-mono text-text focus:ring-2 focus:ring-accent-teal/40"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-medium uppercase tracking-wider text-muted mb-1">
                  {t("ui.feedbackNotes")}
                </label>
                <input
                  type="text"
                  value={teacherFeedback}
                  onChange={e => setTeacherFeedback(e.target.value)}
                  placeholder={t("ui.optionalTeacherRationale")}
                  className="w-full bg-surface border border-border-subtle rounded px-3 py-1.5 text-xs font-sans text-text focus:ring-2 focus:ring-accent-teal/40"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={saving}
              isLoading={saving}
              variant={isOverridden ? "secondary" : "primary"}
              size="sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isOverridden ? t("ui.updateHumanOverride") : t("ui.confirmHumanScore")}
            </Button>
          </form>
        </div>

        <div className="text-end shrink-0">
          <div className="font-mono text-2xl font-bold tracking-tight text-text">
            {answer.final_score ?? '—'}
            <span className="text-xs text-muted font-normal ms-0.5">/{maxScore}</span>
          </div>
          <p className="text-[10px] font-mono uppercase text-muted tracking-wider mt-0.5">
            {isOverridden ? t("ui.confirmed") : t("ui.unconfirmed")}
          </p>
        </div>
      </div>
    </Panel>
  );
}
