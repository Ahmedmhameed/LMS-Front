import { formatDate, formatNumber } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { studentCoursesKey, studentAssignmentsKey, studentSubmissionsKey } from '../../api/queryKeys';
import { ChevronRight, ArrowRight, Calendar, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UpcomingEventsWidget } from '../../components/UpcomingEventsWidget';

interface Course {
  id: number;
  name: string;
  description: string;
  assignments_count: number;
}

interface Assignment {
  id: number;
  title: string;
  description: string;
  due_at: string | null;
  status: string;
}

interface Submission {
  id: number;
  assignment_id: number;
  status: string;
  submitted_at: string | null;
  total_score: number | null;
  answers_pending_ai: number;
}

export function StudentDashboard() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data: coursesData } = useQuery({
    queryKey: studentCoursesKey(),
    queryFn: () => callApi('GET', '/student/courses', { token }),
  });

  const { data: assignmentsData } = useQuery({
    queryKey: studentAssignmentsKey(),
    queryFn: () => callApi('GET', '/student/assignments', { token }),
  });

  const { data: submissionsData } = useQuery({
    queryKey: studentSubmissionsKey(),
    queryFn: () => callApi('GET', '/student/submissions', { token }),
  });

  const rawCourses = coursesData?.data;
  const courses = Array.isArray(rawCourses) ? (rawCourses as Course[]) : [];

  const rawAssignments = assignmentsData?.data;
  const assignments = Array.isArray(rawAssignments) ? (rawAssignments as Assignment[]) : [];

  const rawSubmissions = submissionsData?.data;
  const submissions = Array.isArray(rawSubmissions) ? (rawSubmissions as Submission[]) : [];

  const recentCourses = courses.slice(0, 4);
  const pendingAssignments = assignments.filter(a => a.status === 'published').slice(0, 5);
  const recentSubmissions = submissions.slice(0, 4);

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-display font-extrabold text-text">{t("ui.studentDashboard")}</h2>
        <p className="text-sm text-muted mt-1">{t("ui.trackActiveAssignmentsCourseProgressAndAcademic")}</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-brand-500/10 text-action-link dark:text-action-link">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("ui.enrolledCourses")}</p>
            <p className="text-3xl font-bold font-mono text-action-link dark:text-brand-300 mt-0.5">{formatNumber(courses.length)}</p>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-warning-500/10 text-warning-600 dark:text-warning-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("ui.pendingAssignments")}</p>
            <p className="text-3xl font-bold font-mono text-warning-600 dark:text-warning-300 mt-0.5">{formatNumber(pendingAssignments.length)}</p>
          </div>
        </Panel>

        <Panel variant="bordered" className="p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-success-500/10 text-success-600 dark:text-success-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">{t("ui.completedSubmissions")}</p>
            <p className="text-3xl font-bold font-mono text-success-600 dark:text-success-300 mt-0.5">{formatNumber(submissions.length)}</p>
          </div>
        </Panel>
      </div>

      {/* Main Grid: Priority Pending Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Assignments List (2 Cols Priority) */}
        <div className="lg:col-span-2 space-y-4">
          <Panel variant="default">
            <PanelHeader>
              <div>
                <h3 className="text-base font-display font-bold text-text">{t("ui.pendingAssignments")}</h3>
                <p className="text-xs text-muted mt-0.5">{t("ui.tasksRequiringYourAttention")}</p>
              </div>
              <Link to="/assignments" className="text-xs font-semibold text-action-link dark:text-action-link hover:underline flex items-center gap-1">
                {t("ui.viewAll") + " "}<ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {pendingAssignments.length === 0 ? (
                <div className="py-8 text-center text-muted text-sm">
                  <p>{t("ui.noPendingAssignmentsRightNowAllCaught")}</p>
                </div>
              ) : (
                pendingAssignments.map(assignment => (
                  <Link
                    key={assignment.id}
                    to={`/assignments/${assignment.id}`}
                    className="flex items-center justify-between p-4 rounded-xl bg-surface-muted dark:bg-surface border border-border hover:border-brand-500/50 transition-all group"
                  >
                    <div>
                      <h4 className="font-semibold text-text group-hover:text-action-link dark:group-hover:text-action-link transition-colors">{assignment.title}</h4>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-muted">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {assignment.due_at ? t("student.due", { date: formatDate(new Date(assignment.due_at)) }) : t("ui.noDeadline")}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-action-link dark:group-hover:text-action-link transition-colors shrink-0 rtl:rotate-180" />
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>
        </div>

        {/* My Enrolled Courses & Calendar Side List (1 Col) */}
        <div className="space-y-4">
          <UpcomingEventsWidget limit={4} />

          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-base font-display font-bold text-text">{t("ui.myCourses")}</h3>
              <Link to="/courses" className="text-xs font-semibold text-action-link dark:text-action-link hover:underline">
                {t("ui.viewAll")}
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {recentCourses.length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">{t("ui.noEnrolledCoursesYet")}</p>
              ) : (
                recentCourses.map(course => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="block p-3 rounded-xl bg-surface-muted dark:bg-surface border border-border hover:border-brand-500/40 transition-all"
                  >
                    <p className="text-sm font-semibold font-display text-text line-clamp-1">{course.name}</p>
                    <p className="text-xs text-muted mt-1 font-mono">{course.assignments_count} {" " + t("ui.assignments2")}</p>
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>

          {/* Recent Submissions */}
          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-base font-display font-bold text-text">{t("ui.recentSubmissions")}</h3>
              <Link to="/submissions" className="text-xs font-semibold text-action-link dark:text-action-link hover:underline">
                {t("ui.viewAll")}
              </Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {recentSubmissions.length === 0 ? (
                <p className="text-xs text-muted py-4 text-center">{t("ui.noSubmissionsRecorded")}</p>
              ) : (
                recentSubmissions.map(submission => (
                  <Link
                    key={submission.id}
                    to={`/submissions/${submission.id}/results`}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-muted dark:bg-surface border border-border hover:border-brand-500/40 transition-all"
                  >
                    <div>
                      <p className="text-xs font-mono font-bold text-text">
                        {t("ui.submission")}{submission.id}
                      </p>
                      <div className="mt-1">
                        <StatusBadge status={submission.status} />
                      </div>
                    </div>
                    <div className="text-end">
                      <p className="text-base font-bold font-mono text-action-link dark:text-brand-300">
                        {submission.total_score !== null ? submission.total_score : '—'}
                      </p>
                    </div>
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>
        </div>
      </div>
    </div>
  );
}

