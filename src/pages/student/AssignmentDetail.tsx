import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, FileText, AlertCircle, Play, Send, ArrowLeft } from 'lucide-react';
import { studentAssignmentKey, studentSubmissionsKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';

interface Assignment {
  id: number;
  course_id: number;
  teacher_id: number;
  title: string;
  description: string;
  due_at: string | null;
  ai_grading_mode: string;
  status: string;
  questions_count: number;
  submissions_count: number;
  created_at: string;
  updated_at: string;
}

interface Submission {
  id: number;
  assignment_id: number;
  status: string;
}

export function AssignmentDetail() {
  const { t } = useTranslation();
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const { token } = useAuth();

  const assignmentIdNum = Number(assignmentId);

  const { data, isLoading, error } = useQuery({
    queryKey: studentAssignmentKey(assignmentIdNum),
    queryFn: () => callApi('GET', `/assignments/${assignmentId}`, { token }),
    enabled: !!assignmentId,
  });

  const { data: submissionsData } = useQuery({
    queryKey: studentSubmissionsKey(),
    queryFn: () => callApi('GET', '/student/submissions', { token }),
    enabled: !!assignmentId,
  });

  const assignment = data?.data as Assignment | undefined;
  const submissions = (submissionsData?.data ?? []) as Submission[];
  const existingSubmission = submissions.find(s => s.assignment_id === assignmentIdNum);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <Panel variant="bordered" className="p-8 text-center font-sans">
        <p className="text-danger font-mono text-xs">{t("ui.assignmentRecordNotFoundOrAccessRestricted")}</p>
      </Panel>
    );
  }

  const isPublished = assignment.status === 'published';
  const hasSubmission = !!existingSubmission;
  const isReleased = existingSubmission?.status === 'released';

  return (
    <div className="space-y-6 font-sans">
      <Panel variant="bordered" className="p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              to={`/courses/${assignment.course_id}`}
              className="text-xs font-mono text-muted hover:text-text inline-flex items-center gap-1 mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              {t("ui.backToCourse")}
            </Link>
            <h2 className="text-2xl font-display font-bold text-text">{assignment.title}</h2>
            <p className="text-sm text-muted mt-1 leading-relaxed">{assignment.description}</p>
          </div>
          <span
            className="text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-[9999px] bg-primary/10 text-primary-light border border-primary/20 uppercase shrink-0"
          >
            {assessmentLabel(t, assignment.status)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-mono text-muted border-t border-border-subtle pt-4">
          <span className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-primary-light" />
            {assignment.questions_count} {" " + t("ui.questions")}
          </span>
          <span className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary-light" />
            {assignment.submissions_count} {" " + t("ui.submissions2")}
          </span>
          {assignment.due_at && (
            <span className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-danger" />
              {t("ui.due") + " "}{formatDate(new Date(assignment.due_at))}
            </span>
          )}
        </div>
      </Panel>

      {isPublished && (
        <Panel variant="default" className="p-6">
          <h3 className="text-base font-display font-semibold text-text mb-4">{t("ui.examActions")}</h3>
          <div className="flex flex-wrap gap-3">
            {isReleased ? (
              <Link to={`/submissions/${existingSubmission.id}/results`}>
                <Button variant="primary" size="md">
                  <Send className="w-4 h-4" />
                  {t("ui.viewFinalResults")}
                </Button>
              </Link>
            ) : hasSubmission ? (
              <Link to={`/assignments/${assignment.id}/take`}>
                <Button variant="primary" size="md">
                  <Play className="w-4 h-4" />
                  {t("ui.continueAssignmentSession")}
                </Button>
              </Link>
            ) : (
              <Link to={`/assignments/${assignment.id}/take`}>
                <Button variant="primary" size="md">
                  <Play className="w-4 h-4" />
                  {t("ui.startAssignmentSession")}
                </Button>
              </Link>
            )}
          </div>
        </Panel>
      )}
    </div>
  );
}
