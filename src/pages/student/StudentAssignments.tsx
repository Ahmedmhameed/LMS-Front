import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { studentAssignmentsKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/StateViews';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Calendar, Clock, ArrowRight, Sparkles } from 'lucide-react';

interface Assignment {
  id: number;
  title: string;
  description: string;
  due_at: string | null;
  status: string;
  questions_count: number;
}

export function StudentAssignments() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: studentAssignmentsKey(),
    queryFn: () => callApi('GET', '/student/assignments', { token }),
  });

  const rawAssignments = data?.data;
  const assignments = Array.isArray(rawAssignments) ? (rawAssignments as Assignment[]) : [];
  const publishedAssignments = assignments.filter(a => a.status === 'published');

  if (isLoading) {
    return <LoadingState message={t("ui.loadingYourAssignments")} />;
  }

  if (error) {
    return (
      <ErrorState
        title={t("ui.assignmentLoadError")}
        message={t("ui.failedToLoadAssignmentRecords")}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto px-4">
      {/* Header Section */}
      <PageHeader
        title={t("ui.myAssignments")}
        description={t("ui.keepTrackOfYourAcademicMilestonesQuizzes")}
        action={
          <div className="flex items-center gap-2 bg-accent-teal-hover/10 border border-accent-teal-hover/20 px-3 py-1.5 rounded-[8px] text-xs font-mono text-accent-teal">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t("ui.aiStudyAssistantActive")}</span>
          </div>
        }
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Filters Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 space-y-4">
          <Panel variant="bordered" className="p-5">
            <h3 className="text-xs font-mono font-medium uppercase tracking-wider text-muted mb-3">{t("ui.quickFilters")}</h3>
            <div className="space-y-1 font-mono text-xs">
              <button className="w-full flex items-center justify-between px-3 py-2 rounded-[8px] bg-primary/10 text-primary-light font-semibold">
                <span>{t("ui.allPublished")}</span>
                <span className="bg-primary/20 px-2 py-0.5 rounded-[4px]">{publishedAssignments.length}</span>
              </button>
            </div>
          </Panel>
        </aside>

        {/* Assignments Stack */}
        <div className="lg:col-span-9 space-y-4">
          {publishedAssignments.length === 0 ? (
            <EmptyState
              title={t("ui.noPublishedAssignments")}
              message={t("ui.noPublishedAssignmentsAvailableRightNow")}
            />
          ) : (
            publishedAssignments.map(assignment => (
              <Panel key={assignment.id} variant="default" className="p-5 hover:border-primary-light/40 transition-all group">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={assignment.status === 'published' ? 'published' : 'draft'} />
                      <span className="text-xs font-mono text-muted">{assignment.questions_count} {" " + t("ui.questions")}</span>
                    </div>

                    <h4 className="text-lg font-display font-semibold text-text group-hover:text-primary-light transition-colors">
                      {assignment.title}
                    </h4>

                    {assignment.description && (
                      <p className="text-xs text-muted line-clamp-2 leading-relaxed">{assignment.description}</p>
                    )}

                    <div className="flex items-center gap-4 pt-1 text-xs font-mono text-muted">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-subtle" />
                        <span>{assignment.due_at ? t("student.due", { date: formatDate(new Date(assignment.due_at)) }) : t("ui.noDeadline")}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-subtle" />
                        <span>{t("ui.singleSession")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center shrink-0">
                    <Link to={`/assignments/${assignment.id}`}>
                      <Button variant="primary" size="md">
                        {t("ui.startAssignment")}
                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </Panel>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

