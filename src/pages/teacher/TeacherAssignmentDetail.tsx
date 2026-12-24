import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { BookOpen, Users, Loader2, Clock, Award } from 'lucide-react';
import { QuestionAttachPicker } from './QuestionAttachPicker';
import { PublishButton } from './PublishButton';
import { SubmissionReviewTable } from './SubmissionReviewTable';
import { ExtensionManagerModal } from '../../components/ExtensionManagerModal';
import { RubricBuilder } from '../../components/RubricBuilder';
import { teacherAssignmentKey } from '../../api/queryKeys';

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

export function TeacherAssignmentDetail() {
  const { t } = useTranslation();
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const assignmentIdNum = Number(assignmentId);
  const { token } = useAuth();

  const [showExtensionModal, setShowExtensionModal] = useState(false);
  const [showRubricModal, setShowRubricModal] = useState(false);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: teacherAssignmentKey(assignmentIdNum),
    queryFn: () => callApi('GET', `/assignments/${assignmentId}`, { token }),
    enabled: !!assignmentId,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="bg-surface-elevated border border-border rounded-xl p-8 text-center">
        <p className="text-danger-400">{t("ui.assignmentNotFoundOrYouDonT")}</p>
      </div>
    );
  }

  const assignment = data.data as Assignment;

  return (
    <div className="space-y-6">
      <div className="bg-surface-elevated border border-border rounded-xl p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-text">{assignment.title}</h2>
            <p className="text-muted mt-1">{assignment.description}</p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-1 rounded border shrink-0 ${ assignment.status === 'published' ? 'bg-success-500/10 text-success-400 border-success-500/20' : assignment.status === 'draft' ? 'bg-warning-500/10 text-warning-400 border-warning-500/20' : 'bg-surface-active text-muted border-border-alt' }`}
          >
            {assessmentLabel(t, assignment.status)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-6 mt-4 text-sm text-muted">
          <span className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            {assignment.questions_count} {t("ui.questions")}
          </span>
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            {assignment.submissions_count} {t("ui.submissions2")}
          </span>
          {assignment.due_at && (
            <span className="flex items-center gap-2">
              {t("ui.due") + " "}{formatDateTime(new Date(assignment.due_at))}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 mt-6">
          <Link
            to={`/courses/${assignment.course_id}`}
            className="text-sm text-action-link hover:text-brand-300"
          >
            {t("ui.backToCourse2")}
          </Link>
          <span className="text-secondary">|</span>
          <span className="text-xs text-muted">
            {t("ui.gradingMode") + " "}{assessmentLabel(t, assignment.ai_grading_mode)}
          </span>
        </div>
      </div>

      <div className="bg-surface-elevated border border-border rounded-xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-text">{t("ui.manageAssignment")}</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowExtensionModal(true)}
              className="px-3 py-1.5 bg-surface-active hover:bg-surface-hover text-text rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-border-alt"
            >
              <Clock className="w-4 h-4 text-action-link" /> {t("ui.grantExtensions")}
            </button>
            <button
              onClick={() => setShowRubricModal(true)}
              className="px-3 py-1.5 bg-surface-active hover:bg-surface-hover text-text rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-border-alt"
            >
              <Award className="w-4 h-4 text-action-link" /> {t("ui.rubricComposer")}
            </button>
            <QuestionAttachPicker assignmentId={assignment.id} courseId={assignment.course_id} />
            <PublishButton assignmentId={assignment.id} courseId={assignment.course_id} currentStatus={assignment.status} />
          </div>
        </div>

        <SubmissionReviewTable assignmentId={assignment.id} />
      </div>

      {showExtensionModal && (
        <ExtensionManagerModal
          assignmentId={assignment.id}
          courseId={assignment.course_id}
          onClose={() => setShowExtensionModal(false)}
        />
      )}

      {showRubricModal && (
        <RubricBuilder
          courseId={assignment.course_id}
          assignmentId={assignment.id}
          onClose={() => setShowRubricModal(false)}
          onSaved={() => refetch()}
        />
      )}
    </div>
  );
}
