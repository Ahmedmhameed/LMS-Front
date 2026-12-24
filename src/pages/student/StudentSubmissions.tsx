import { formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { studentSubmissionsKey } from '../../api/queryKeys';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Download, ChevronRight, Award } from 'lucide-react';

interface Submission {
  id: number;
  assignment_id: number;
  assignment_title?: string | null;
  status: string;
  submitted_at: string | null;
  total_score: number | null;
}

export function StudentSubmissions() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: studentSubmissionsKey(),
    queryFn: () => callApi('GET', '/student/submissions', { token }),
  });

  const rawSubmissions = data?.data;
  const submissions = Array.isArray(rawSubmissions) ? (rawSubmissions as Submission[]) : [];
  const gradedSubmissions = submissions.filter(s => s.total_score !== null);
  const avgScore = gradedSubmissions.length > 0
    ? Math.round(gradedSubmissions.reduce((acc, s) => acc + (s.total_score ?? 0), 0) / gradedSubmissions.length)
    : 0;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <Panel variant="bordered" className="p-8 text-center font-sans">
        <p className="text-danger font-mono text-xs">{t("ui.failedToLoadSubmissionHistory")}</p>
      </Panel>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-text">{t("ui.academicPerformanceSubmissions")}</h2>
          <p className="text-sm text-muted mt-1">{t("ui.detailedBreakdownOfYourCompletedExamsScores")}</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-dark font-semibold px-4 py-2 rounded-[8px] font-sans text-xs hover:bg-primary-light transition-all">
          <Download className="w-3.5 h-3.5" />
          {t("ui.exportTranscriptReport")}
        </button>
      </div>

      {/* Bento Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Panel variant="bordered" className="p-5">
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-accent-teal">{t("ui.averageScore")}</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-text">{avgScore > 0 ? `${avgScore}%` : '—'}</span>
            <span className="text-xs font-mono text-accent-teal">+0.12 ↑</span>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5">
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-secondary">{t("ui.completedExams")}</span>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-bold text-text">{submissions.length}</span>
            <span className="text-xs font-mono text-muted">{t("ui.submissionsRecorded")}</span>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5 relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-xs font-mono font-medium uppercase tracking-wider text-primary-light">{t("ui.academicStanding")}</span>
            <h3 className="mt-1 font-display font-semibold text-lg text-text">{t("ui.honorStanding")}</h3>
            <p className="text-xs text-muted mt-0.5">{t("ui.top5CohortVelocity")}</p>
          </div>
          <Award className="absolute -end-2 -bottom-2 w-16 h-16 text-primary/10" />
        </Panel>
      </div>

      {/* Submissions List */}
      <div className="space-y-4">
        <Panel variant="default">
          <PanelHeader>
            <h3 className="text-base font-display font-semibold text-text">{t("ui.submissionHistory")}</h3>
            <span className="text-xs font-mono text-muted">{submissions.length} {" " + t("ui.records")}</span>
          </PanelHeader>
          <PanelContent className="space-y-3">
            {submissions.length === 0 ? (
              <div className="py-8 text-center text-muted text-xs font-mono">
                <p>{t("ui.noSubmissionsRecordedYet")}</p>
              </div>
            ) : (
              submissions.map(submission => (
                <div
                  key={submission.id}
                  className="flex items-center justify-between p-4 rounded-[8px] bg-surface border border-border-subtle gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={submission.status} />
                      <span className="text-xs font-mono text-muted">{t("ui.submission")}{submission.id}</span>
                    </div>
                    <p className="font-semibold text-sm text-text">
                      {submission.assignment_title?.trim() || t("shared.assignmentReference", { id: submission.assignment_id })}
                    </p>
                    {submission.submitted_at && (
                      <p className="text-[10px] font-mono text-muted">
                        {t("ui.submitted") + " "}{formatDateTime(new Date(submission.submitted_at))}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-end font-mono">
                      <p className="text-xl font-bold text-primary-light">
                        {submission.total_score !== null ? submission.total_score : '—'}
                      </p>
                      <p className="text-[10px] text-muted uppercase">{t("ui.finalScore")}</p>
                    </div>
                    {submission.status === "released" && (
                      <Link
                        to={`/submissions/${submission.id}/results`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-action-link hover:underline"
                      >
                        {t("student.viewSubmissionResult")}
                        <ChevronRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </PanelContent>
        </Panel>
      </div>
    </div>
  );
}
