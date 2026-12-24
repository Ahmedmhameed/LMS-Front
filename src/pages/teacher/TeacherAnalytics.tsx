import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Loader2, AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { teacherAnalyticsKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';

interface TeacherAnalyticsProps {
  courseId: number;
}

interface AtRiskStudent {
  student_id: number;
  student_name: string;
  student_email: string;
  risk_level: string;
  reasons: string[];
  progress_percent: number;
  overall_percent: number;
  days_inactive: number;
}

interface AssessmentItem {
  id: number;
  title: string;
  type: string;
  submission_count: number;
  completion_rate: number;
  avg_score: number;
  min_score: number;
  max_score: number;
  late_count: number;
}

interface CourseAnalyticsOverview {
  active_students?: number;
  submission_rate?: number;
  avg_final_score?: number;
  at_risk_students?: AtRiskStudent[];
  assessment_analytics?: {
    assignments: AssessmentItem[];
    quizzes: AssessmentItem[];
  };
}

export function TeacherAnalytics({ courseId }: TeacherAnalyticsProps) {
  const { t } = useTranslation();
  const { token } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: teacherAnalyticsKey(courseId),
    queryFn: () => callApi('GET', `/courses/${courseId}/analytics`, { token }),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <Panel variant="bordered" className="p-4 bg-danger-500/10 border-danger-500/20 text-danger-400 font-mono text-xs">
        <AlertCircle className="w-4 h-4 inline-block me-2" />
        {t("ui.failedToLoadAnalyticsData")}
      </Panel>
    );
  }

  const analyticsData = (data?.data ?? {}) as CourseAnalyticsOverview;
  const atRiskStudents = analyticsData.at_risk_students ?? [];
  const assessmentAnalytics = analyticsData.assessment_analytics ?? { assignments: [], quizzes: [] };

  const allAssessments = [...(assessmentAnalytics.assignments || []), ...(assessmentAnalytics.quizzes || [])];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-text">{t("ui.courseAnalyticsAtRiskMonitoring")}</h3>
        <p className="text-xs text-muted mt-0.5">{t("ui.academicTelemetryExplainableRiskIndicatorsAndAssessment")}</p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Panel variant="bordered" className="p-4 bg-surface-elevated">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.activeStudents")}</p>
          <p className="text-2xl font-mono font-bold text-accent-teal mt-2">{analyticsData.active_students ?? 0}</p>
        </Panel>
        <Panel variant="bordered" className="p-4 bg-surface-elevated">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.submissionRate")}</p>
          <p className="text-2xl font-mono font-bold text-secondary mt-2">{analyticsData.submission_rate ?? 0}%</p>
        </Panel>
        <Panel variant="bordered" className="p-4 bg-surface-elevated">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.avgScore")}</p>
          <p className="text-2xl font-mono font-bold text-primary mt-2">{analyticsData.avg_final_score ?? 0}</p>
        </Panel>
        <Panel variant="bordered" className="p-4 bg-surface-elevated">
          <p className="text-xs font-mono uppercase tracking-wider text-muted">{t("ui.atRiskStudents")}</p>
          <p className={`text-2xl font-mono font-bold ${atRiskStudents.length > 0 ? 'text-warning-400' : 'text-success-400'} mt-2`}>
            {atRiskStudents.length}
          </p>
        </Panel>
      </div>

      {/* At-Risk Students Widget */}
      <Panel variant="bordered" className="p-5 bg-surface-elevated">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning-400" />
            <h4 className="text-sm font-semibold text-text">{t("ui.atRiskAcademicAlerts")}</h4>
          </div>
          <span className="text-xs font-mono text-muted">{atRiskStudents.length} {t("ui.studentsFlagged")}</span>
        </div>

        {atRiskStudents.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success-400" />
            {t("ui.noStudentsCurrentlyMeetAtRiskThresholds")}
          </div>
        ) : (
          <div className="space-y-3">
            {atRiskStudents.map((s) => (
              <div key={s.student_id} className="p-3 bg-surface-deep rounded border border-warning-500/20 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text">{s.student_name} ({s.student_email})</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold ${s.risk_level === 'high' ? 'bg-danger-500/20 text-danger-300 border border-danger-500/30' : 'bg-warning-500/20 text-warning-300 border border-warning-500/30'}`}>
                    {s.risk_level} {t("ui.risk")}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {s.reasons.map((r, i) => (
                    <span key={i} className="px-2 py-0.5 bg-surface text-muted rounded text-[11px] font-mono border border-white/5">
                      • {r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {/* Assessment Performance Breakdown */}
      <Panel variant="bordered" className="p-5 bg-surface-elevated">
        <h4 className="text-sm font-semibold text-text mb-3">{t("ui.assessmentPerformanceBreakdown")}</h4>
        {allAssessments.length === 0 ? (
          <p className="text-xs text-muted py-4 text-center">{t("ui.noPublishedAssessmentsFoundForThisCourse")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs font-mono">
              <thead>
                <tr className="border-b border-border-alt bg-surface-active text-muted">
                  <th className="py-2 px-3">{t("ui.title")}</th>
                  <th className="py-2 px-3">{t("ui.type")}</th>
                  <th className="py-2 px-3 text-end">{t("ui.submissions")}</th>
                  <th className="py-2 px-3 text-end">{t("ui.completion")}</th>
                  <th className="py-2 px-3 text-end">{t("ui.avgScore")}</th>
                  <th className="py-2 px-3 text-end">{t("ui.minMax")}</th>
                  <th className="py-2 px-3 text-end">{t("ui.late")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-alt text-text-secondary">
                {allAssessments.map((a) => (
                  <tr key={`${a.type}-${a.id}`}>
                    <td className="py-2.5 px-3 font-semibold text-text">{a.title}</td>
                    <td className="py-2.5 px-3 capitalize">{a.type}</td>
                    <td className="py-2.5 px-3 text-end">{a.submission_count}</td>
                    <td className="py-2.5 px-3 text-end">{a.completion_rate}%</td>
                    <td className="py-2.5 px-3 text-end text-primary font-bold">{a.avg_score}</td>
                    <td className="py-2.5 px-3 text-end">{a.min_score} / {a.max_score}</td>
                    <td className="py-2.5 px-3 text-end text-warning-400">{a.late_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
