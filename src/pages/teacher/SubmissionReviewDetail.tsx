import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, Loader2, AlertCircle, BookOpen } from 'lucide-react';
import { AnswerGradeCard } from './AnswerGradeCard';
import { ReleaseGradesButton } from './ReleaseGradesButton';
import { submissionReviewKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { DataValue } from '../../components/ui/DataValue';
import { SignalDot } from '../../components/ui/SignalDot';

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

interface Submission {
  id: number;
  assignment_id: number;
  student_id: number;
  student_name: string;
  status: string;
  submitted_at: string | null;
  total_score: number | null;
  answers_pending_ai: number;
  answers: Answer[];
}

export function SubmissionReviewDetail() {
  const { t } = useTranslation();
  const { submissionId } = useParams<{ submissionId: string }>();
  const submissionIdNum = Number(submissionId);
  const { token } = useAuth();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: submissionReviewKey(submissionIdNum),
    queryFn: () => callApi('GET', `/submissions/${submissionId}/review`, { token }),
    enabled: !!submissionId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-accent-teal" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <Panel variant="bordered" className="p-8 text-center">
        <p className="text-danger font-mono text-sm">{t("ui.submissionNotFoundOrAccessRestricted")}</p>
      </Panel>
    );
  }

  const submission = data.data as Submission;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={`/assignments/${submission.assignment_id}`}
            className="text-xs font-mono text-muted hover:text-text flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            {t("ui.backToAssignment")}
          </Link>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-display font-bold text-text">
              {submission.student_name || t("shared.studentReference", { id: submission.student_id })}
            </h2>
            <SignalDot
              status={submission.status === 'released' ? 'confirmed' : 'needs_review'}
              size="md"
            />
          </div>
          <p className="text-xs font-mono text-muted mt-1">
            {t("ui.submitted2") + " "}{submission.submitted_at ? formatDateTime(new Date(submission.submitted_at)) : '—'} ·{' '}
            <span className={`capitalize font-semibold ${ submission.status === 'released' ? 'text-success-600 dark:text-success-400' : 'text-warning-600 dark:text-warning-400' }`}>
              {assessmentLabel(t, submission.status)}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          <DataValue
            label={t("ui.totalScore")}
            value={submission.total_score ?? '—'}
            status={submission.status === 'released' ? 'confirmed' : 'signal'}
            size="lg"
          />
          {submission.status !== 'released' && (
            <ReleaseGradesButton
              submissionId={submission.id}
              onReleased={() => refetch()}
            />
          )}
        </div>
      </div>

      {submission.answers_pending_ai > 0 && (
        <div className="bg-warning-500/10 dark:bg-warning-500/20 border border-warning-500/30 dark:border-warning-500/40 text-warning-600 dark:text-warning-400 px-4 py-2.5 rounded text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {submission.answers_pending_ai} {t("ui.answerSAwaitingAiSignalCalculation")}
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-display font-semibold text-text border-b border-border-subtle pb-2">
          {t("ui.answerBreakdownCalibration")}
        </h3>
        {submission.answers.length === 0 ? (
          <Panel variant="subtle" className="p-6 text-center">
            <BookOpen className="w-6 h-6 text-muted mx-auto mb-2" />
            <p className="text-xs font-mono text-muted">{t("ui.noAnswersRecordedForThisSubmission")}</p>
          </Panel>
        ) : (
          <div className="space-y-3">
            {submission.answers.map(answer => (
              <AnswerGradeCard
                key={answer.id}
                answer={answer}
                onUpdated={() => refetch()}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
