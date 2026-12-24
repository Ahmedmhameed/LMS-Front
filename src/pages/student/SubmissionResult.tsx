import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { callApi, type CallApiResponse } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, ArrowLeft } from 'lucide-react';
import { submissionResultKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';

interface SubmissionResultProps {
  submissionId?: string;
}

interface Answer {
  id: number;
  question_id: number;
  answer_text: string | null;
  selected_option: string | null;
  ai_score: number | null;
  ai_feedback: string | null;
  final_score: number | null;
  graded_by: string | null;
}

export function SubmissionResult({ submissionId: propSubmissionId }: SubmissionResultProps) {
  const { t } = useTranslation();
  const params = useParams<{ submissionId: string }>();
  const submissionId = propSubmissionId ?? params.submissionId;
  const { token } = useAuth();

  const submissionIdNum = Number(submissionId);

  const { data, isLoading, error } = useQuery({
    queryKey: submissionResultKey(submissionIdNum),
    queryFn: () => callApi('GET', `/submissions/${submissionId}/results`, { token }),
    enabled: !!submissionId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const response = data as CallApiResponse | undefined;
  const isForbidden = response?.status === 403
    || (error as Record<string, unknown> | null)?.status === 403
    || error?.message?.includes('403')
    || error?.message?.includes('not been released');

  if (isForbidden) {
    return (
      <Panel variant="bordered" className="p-8 text-center space-y-3 font-sans">
        <div className="flex justify-center">
          <SignalDot status="needs_review" size="lg" pulse />
        </div>
        <p className="text-secondary font-mono text-sm font-semibold">{t("ui.resultsPendingTeacherCalibration")}</p>
        <p className="text-xs text-muted">
          {t("ui.yourSubmissionHasBeenReceivedAndIs")}
        </p>
        <Link to="/submissions" className="text-xs text-primary-light hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t("ui.backToSubmissions")}
        </Link>
      </Panel>
    );
  }

  if (error) {
    return (
      <Panel variant="bordered" className="p-8 text-center space-y-3 font-sans">
        <p className="text-danger font-mono text-xs font-semibold">{t("ui.unableToLoadSubmissionResults")}</p>
        <p className="text-xs text-muted">
          {t("ui.gradesMayNotBeReleasedYetOr")}
        </p>
        <Link to="/submissions" className="text-xs text-primary-light hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
          {t("ui.backToSubmissions")}
        </Link>
      </Panel>
    );
  }

  const submission = data?.data as Record<string, unknown> | undefined;
  const rawAnswers = submission?.answers;
  const answers = Array.isArray(rawAnswers) ? (rawAnswers as (Answer & { score?: number; feedback?: string; question?: { id: number } })[]) : [];

  return (
    <div className="space-y-6 font-sans">
      <Panel variant="bordered" className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-display font-bold text-text">{t("ui.submissionResults")}</h2>
              <SignalDot status={submission?.status === 'released' ? 'confirmed' : 'needs_review'} size="md" />
            </div>
            <p className="text-xs font-mono text-muted mt-1">
              {t("ui.status2") + " "}<span className="capitalize font-semibold text-text">{submission?.status as string}</span>
            </p>
          </div>
          <div className="text-end">
            <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.totalScore")}</p>
            <p className="text-3xl font-bold font-mono text-action-link dark:text-action-link">{submission?.total_score as number ?? '—'}</p>
          </div>
        </div>
      </Panel>

      <div className="space-y-4">
        <h3 className="text-base font-display font-semibold text-text border-b border-border pb-2">
          {t("ui.answerBreakdownAssessment")}
        </h3>
        {answers.length === 0 ? (
          <Panel variant="subtle" className="p-6 text-center">
            <ClipboardList className="w-8 h-8 text-text-muted dark:text-text-muted mx-auto mb-2" />
            <p className="text-xs font-mono text-muted">{t("ui.noAnswersRecordedForThisSubmission")}</p>
          </Panel>
        ) : (
          <div className="space-y-3">
            {answers.map(answer => {
              const qId = answer.question_id ?? answer.question?.id;
              const displayScore = answer.final_score ?? answer.score ?? '—';
              const displayFeedback = answer.ai_feedback ?? answer.feedback;
              return (
                <Panel key={answer.id} variant="default" className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-surface-active text-action-link dark:text-brand-300 border border-border">
                          Q{qId ?? answer.id}
                        </span>
                        <span className="text-xs font-mono text-muted">
                          {t("ui.evaluator") + " "}{answer.graded_by ?? '—'}
                        </span>
                      </div>
                      {answer.answer_text && (
                        <p className="text-sm text-text mt-1 bg-surface-muted dark:bg-surface-muted p-2.5 rounded-lg border border-border">{answer.answer_text}</p>
                      )}
                      {answer.selected_option && (
                        <p className="text-sm text-text mt-1 bg-surface-muted dark:bg-surface-muted p-2.5 rounded-lg border border-border">{t("ui.selected") + " "}{answer.selected_option}</p>
                      )}
                      {displayFeedback && (
                        <p className="text-xs text-secondary mt-2 italic bg-accent-500/10 border border-accent-500/20 px-3 py-2 rounded-lg">
                          &ldquo;{displayFeedback}&rdquo;
                        </p>
                      )}
                    </div>
                    <div className="text-end shrink-0 font-mono">
                      <p className="text-2xl font-bold text-text">{displayScore}</p>
                      {answer.ai_score !== null && answer.ai_score !== undefined && (
                        <p className="text-xs text-accent-600 dark:text-accent-400">{t("ui.aiSignal") + " "}{answer.ai_score}</p>
                      )}
                    </div>
                  </div>
                </Panel>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
