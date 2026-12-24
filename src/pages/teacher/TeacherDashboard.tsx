import { assessmentLabel } from "../../i18n/assessmentLabels";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { teacherCoursesKey, teacherAssignmentsKey } from '../../api/queryKeys';
import { Panel, PanelHeader, PanelContent } from '../../components/ui/Panel';
import { SignalDot } from '../../components/ui/SignalDot';
import { PageHeader } from '../../components/ui/PageHeader';
import { KpiCard } from '../../components/ui/KpiCard';
import { BookOpen, FileText, Sparkles, AlertTriangle } from 'lucide-react';
import { LoadingState } from '../../components/ui/StateViews';
import { UpcomingEventsWidget } from '../../components/UpcomingEventsWidget';

export function TeacherDashboard() {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: teacherCoursesKey(),
    queryFn: () => callApi('GET', '/teacher/courses', { token }),
  });

  const { data: assignmentsData, isLoading: assignmentsLoading } = useQuery({
    queryKey: teacherAssignmentsKey(),
    queryFn: () => callApi('GET', '/teacher/assignments', { token }),
  });

  const { data: submissionsData } = useQuery({
    queryKey: ['teacher-submissions-dashboard'],
    queryFn: () => callApi('GET', '/teacher/submissions', { token }),
  });

  if (coursesLoading || assignmentsLoading) {
    return <LoadingState message={t("ui.loadingTeacherDashboardCurriculumOverview")} />;
  }

  const rawCourses = coursesData?.data;
  const courses = Array.isArray(rawCourses) ? (rawCourses as Array<{ id: number; name: string }>) : [];
  
  const rawAssignments = assignmentsData?.data;
  const assignments = Array.isArray(rawAssignments) ? (rawAssignments as Array<{ id: number; title: string; due_at: string | null }>) : [];

  const rawSubmissions = submissionsData?.data;
  const submissions = Array.isArray(rawSubmissions) ? (rawSubmissions as Array<{ id: number; status: string; student_name: string }>) : [];
  const pendingReviews = submissions.filter(s => s.status === 'submitted' || s.status === 'graded');

  return (
    <div className="space-y-8 font-sans max-w-7xl mx-auto px-4">
      {/* Header */}
      <PageHeader
        title={t("ui.teacherOverview")}
        description={t("ui.curriculumManagementGradingCalibrationAndStudentTelemetry")}
        action={
          <Link
            to="/ai-review"
            className="flex items-center gap-2 px-3 py-1.5 rounded-[8px] bg-accent-teal/10 text-accent-teal border border-accent-teal/20 font-mono text-xs font-semibold hover:bg-accent-teal/20 transition-all"
          >
            <SignalDot status="needs_review" size="sm" pulse />
            {t("ui.reviewQueue")}{pendingReviews.length})
          </Link>
        }
      />

      {/* Telemetry Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <KpiCard
          label={t("ui.activeCourses")}
          value={courses.length}
          icon={BookOpen}
        />
        <KpiCard
          label={t("ui.assignments")}
          value={assignments.length}
          icon={FileText}
        />
        <KpiCard
          label={t("ui.pendingReviews")}
          value={pendingReviews.length}
          icon={Sparkles}
          accent="teal"
        />
        <KpiCard
          label={t("ui.totalSubmissions")}
          value={submissions.length}
          icon={AlertTriangle}
          accent="purple"
        />
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-lg font-display font-semibold text-text">{t("ui.courseModules")}</h3>
              <Link to="/courses" className="text-xs font-semibold text-primary-light hover:underline">{t("ui.viewAll2")}</Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {courses.length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">{t("ui.noActiveCoursesConfigured")}</p>
              ) : (
                courses.slice(0, 5).map(c => (
                  <Link key={c.id} to={`/courses/${c.id}`} className="flex items-center justify-between p-3.5 rounded-[8px] bg-surface border border-border-subtle hover:border-primary-light/40 transition-all">
                    <span className="font-semibold text-sm text-text">{c.name}</span>
                    <span className="text-xs font-mono text-muted">{t("ui.module")}{c.id}</span>
                  </Link>
                ))
              )}
            </PanelContent>
          </Panel>
        </div>

        <div className="space-y-4">
          <UpcomingEventsWidget limit={4} />

          <Panel variant="default">
            <PanelHeader>
              <h3 className="text-lg font-display font-semibold text-text">{t("ui.recentSubmissions")}</h3>
              <Link to="/submissions" className="text-xs font-semibold text-primary-light hover:underline">{t("ui.viewAll2")}</Link>
            </PanelHeader>
            <PanelContent className="space-y-3">
              {submissions.length === 0 ? (
                <p className="text-xs text-muted py-6 text-center">{t("ui.noSubmissionsRecorded")}</p>
              ) : (
                submissions.slice(0, 5).map(s => (
                  <Link key={s.id} to={`/submissions/${s.id}/review`} className="flex items-center justify-between p-3 rounded-[8px] bg-surface border border-border-subtle hover:border-border-subtle transition-all">
                    <div>
                      <p className="text-xs font-semibold text-text">{s.student_name || `Submission #${s.id}`}</p>
                      <p className="text-[10px] font-mono text-muted capitalize mt-0.5">{assessmentLabel(t, s.status)}</p>
                    </div>
                    <SignalDot status={s.status === 'released' ? 'confirmed' : 'needs_review'} size="sm" />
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
