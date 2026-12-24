import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, ChevronRight } from 'lucide-react';
import { teacherSubmissionsKey } from '../../api/queryKeys';

interface Submission {
  id: number;
  assignment_id: number;
  assignment_title?: string;
  student_id: number;
  student_name: string;
  status: string;
  submitted_at: string | null;
  total_score: number | null;
  answers_pending_ai: number;
}

export function TeacherSubmissions() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: teacherSubmissionsKey(),
    queryFn: () => callApi('GET', '/teacher/submissions', { token }),
  });

  const rawSubmissions = data?.data;
  const submissions = Array.isArray(rawSubmissions) ? (rawSubmissions as Submission[]) : [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-surface-elevated border border-border rounded-xl p-8 text-center">
        <p className="text-danger-400">{t("ui.failedToLoadSubmissions")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-text">{t("ui.allSubmissions")}</h2>

      {submissions.length === 0 ? (
        <div className="bg-surface-elevated border border-border rounded-xl p-8 text-center">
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
                <p className="text-sm text-muted mt-1">
                  {submission.assignment_title ?? t("shared.assignmentReference", { id: submission.assignment_id })}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted">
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
                <ChevronRight className="w-5 h-5 text-muted shrink-0 rtl:rotate-180" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
