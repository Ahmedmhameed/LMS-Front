import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Plus, Trash2, Calendar, FileQuestion, Users } from 'lucide-react';
import { useState } from 'react';
import { teacherAssignmentsKey, teacherCoursesKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { PageHeader } from '../../components/ui/PageHeader';
import { LoadingState, ErrorState, EmptyState } from '../../components/ui/StateViews';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface Assignment {
  id: number;
  course_id: number;
  course_name?: string;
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

interface Course {
  id: number;
  name: string;
}

export function TeacherAssignments() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [aiGradingMode, setAiGradingMode] = useState('review_required');
  const [courseId, setCourseId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, error: fetchError, refetch } = useQuery({
    queryKey: teacherAssignmentsKey(),
    queryFn: () => callApi('GET', '/teacher/assignments', { token }),
  });

  const { data: coursesData } = useQuery({
    queryKey: teacherCoursesKey(),
    queryFn: () => callApi('GET', '/teacher/courses', { token }),
  });

  const courses = (coursesData?.data ?? []) as Course[];
  const assignments = (data?.data ?? []) as Assignment[];

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('POST', `/courses/${body.course_id}/assignments`, { token, body }),
    onSuccess: () => {
      setShowForm(false);
      setTitle('');
      setDescription('');
      setDueAt('');
      setAiGradingMode('review_required');
      setCourseId('');
      setError('');
      setSaving(false);
      queryClient.invalidateQueries({ queryKey: teacherAssignmentsKey() });
      queryClient.invalidateQueries({ queryKey: teacherCoursesKey() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      callApi('DELETE', `/assignments/${id}`, { token }),
    onSuccess: () => {
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: teacherAssignmentsKey() });
      queryClient.invalidateQueries({ queryKey: teacherCoursesKey() });
    },
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const result = await createMutation.mutateAsync({
      title,
      description,
      due_at: dueAt || null,
      ai_grading_mode: aiGradingMode,
      course_id: Number(courseId),
    });
    if (result.error) {
      setError(result.error);
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteMutation.mutateAsync(deleteId);
  };

  if (isLoading) {
    return <LoadingState message={t("ui.loadingTeacherAssignments")} />;
  }

  if (fetchError) {
    return (
      <ErrorState
        title={t("ui.assignmentLoadError")}
        message={t("ui.failedToLoadAssignmentsDatabase")}
        onRetry={refetch}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4">
      <PageHeader
        title={t("ui.myAssignments")}
        description={t("ui.manageAndCreateCourseAssessments")}
        action={
          !showForm ? (
            <Button
              onClick={() => setShowForm(true)}
              variant="primary"
              size="sm"
            >
              <Plus className="w-4 h-4 me-1.5 inline-block" />
              {t("ui.newAssignment")}
            </Button>
          ) : undefined
        }
      />

      {showForm && (
        <Panel variant="bordered" className="p-6 bg-surface-elevated space-y-4">
          <h3 className="text-base font-semibold text-text">{t("ui.createAssignment")}</h3>
          {error && (
            <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-4 py-3 rounded-md text-xs font-mono">
              {error}
            </div>
          )}
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.course2")}</label>
              <select
                value={courseId}
                onChange={e => setCourseId(e.target.value)}
                required
                className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors"
              >
                <option value="">{t("ui.selectACourse")}</option>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.title")}</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors"
                placeholder={t("ui.eGMidtermPracticalExam")}
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.description")}</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors resize-none"
                placeholder={t("ui.assignmentGuidelinesAndInstructions")}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.dueDate")}</label>
                <input
                  type="datetime-local"
                  value={dueAt}
                  onChange={e => setDueAt(e.target.value)}
                  className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.aiGradingMode")}</label>
                <select
                  value={aiGradingMode}
                  onChange={e => setAiGradingMode(e.target.value)}
                  className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="review_required">{t("ui.reviewRequiredHumanOversight")}</option>
                  <option value="auto_release">{t("ui.autoReleaseInstantFeedback")}</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                {t("ui.cancel")}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving || !courseId}
              >
                {saving ? t("ui.creating") : t("ui.createAssignment")}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {assignments.length === 0 ? (
        <EmptyState
          title={t("ui.noAssignmentsCreated")}
          message={t("ui.createYourFirstCourseAssignmentToBegin")}
        />
      ) : (
        <div className="space-y-3">
          {assignments.map(assignment => (
            <Panel
              key={assignment.id}
              variant="bordered"
              className="p-4 bg-surface-elevated hover:border-primary/40 transition-colors flex items-center justify-between group"
            >
              <Link
                to={`/assignments/${assignment.id}`}
                className="flex-1 min-w-0 pe-4"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-text group-hover:text-primary transition-colors">{assignment.title}</p>
                    <StatusBadge status={assignment.status === 'published' ? 'published' : assignment.status === 'draft' ? 'draft' : 'neutral'} />
                  </div>
                  {assignment.description && (
                    <p className="text-xs text-muted line-clamp-1 mb-2">{assignment.description}</p>
                  )}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-muted">
                    {assignment.due_at && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-disabled" />
                        {t("ui.due") + " "}{formatDate(new Date(assignment.due_at))}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <FileQuestion className="w-3.5 h-3.5 text-disabled" />
                      {assignment.questions_count} {t("ui.questions")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-disabled" />
                      {assignment.submissions_count} {t("ui.submissions2")}
                    </span>
                    <span className="text-accent-teal">
                      {assignment.ai_grading_mode === 'auto_release' ? t("ui.autoRelease") : t("ui.reviewRequired")}
                    </span>
                  </div>
                </div>
              </Link>
              <button
                onClick={() => setDeleteId(assignment.id)}
                className="p-2 text-muted hover:text-danger-400 transition-colors rounded-md hover:bg-danger-500/10 ms-2"
                title={t("ui.deleteAssignment")}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </Panel>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={deleteId !== null}
        title={t("ui.deleteAssignment2")}
        description={t("ui.areYouSureYouWantToDelete2")}
        confirmLabel={t("ui.deleteAssignment2")}
        cancelLabel={t("ui.cancel")}
        isDestructive
        isLoading={deleteMutation.isPending}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

