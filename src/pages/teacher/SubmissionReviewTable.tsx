import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, ChevronRight, Loader2 } from 'lucide-react';
import { assignmentSubmissionsKey } from '../../api/queryKeys';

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

export function SubmissionReviewTable({ assignmentId }: { assignmentId: number }) {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: assignmentSubmissionsKey(assignmentId),
    queryFn: () => callApi('GET', `/assignments/${assignmentId}/submissions`, { token }),
    enabled: !!assignmentId,
  });

  const submissions = (data?.data ?? []) as Submission[];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-4 py-3 rounded-lg text-sm">
        {t("ui.failedToLoadSubmissions")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-text">{t("ui.submissions")}</h3>
      {submissions.length === 0 ? (
        <div className="bg-surface-elevated border border-border rounded-xl p-6 text-center">
          <ClipboardList className="w-8 h-8 text-secondary mx-auto mb-2" />
          <p className="text-muted">{t("ui.noSubmissionsYet")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map(submission => (
            <Link
              key={submission.id}
              to={`/submissions/${submission.id}/review`}
              className="flex items-center justify-between p-4 bg-surface-elevated border border-border rounded-xl hover:border-border-alt transition-colors"
            >
              <div>
                <p className="font-medium text-text">
                  {submission.student_name || t("shared.studentReference", { id: submission.student_id })}
                </p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted">
                  <span className={`px-2 py-0.5 rounded border ${ submission.status === 'released' ? 'bg-success-500/10 text-success-400 border-success-500/20' : submission.status === 'submitted' ? 'bg-warning-500/10 text-warning-400 border-warning-500/20' : 'bg-surface-active text-muted border-border-alt' }`}>
                    {assessmentLabel(t, submission.status)}
                  </span>
                  {submission.submitted_at && (
                    <span>{formatDate(new Date(submission.submitted_at))}</span>
                  )}
                  {submission.answers_pending_ai > 0 && (
                    <span className="text-warning-400">{t("ui.processing")}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-end">
                  <p className="text-lg font-bold text-text">{submission.total_score ?? '—'}</p>
                  <p className="text-xs text-muted">{t("ui.score")}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted rtl:rotate-180" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
