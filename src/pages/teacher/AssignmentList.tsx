import { assessmentLabel } from "../../i18n/assessmentLabels";
import { formatDate } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { ClipboardList, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { courseAssignmentsKey } from '../../api/queryKeys';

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

interface AssignmentListProps {
  courseId: number;
  assignments: Assignment[];
}

export function AssignmentList({ courseId, assignments }: AssignmentListProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [aiGradingMode, setAiGradingMode] = useState('review_required');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('POST', `/courses/${courseId}/assignments`, { token, body }),
    onSuccess: () => {
      setShowForm(false);
      setTitle('');
      setDescription('');
      setDueAt('');
      setAiGradingMode('review_required');
      setError('');
      setSaving(false);
      queryClient.invalidateQueries({ queryKey: courseAssignmentsKey(courseId) });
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
    });
    if (result.error) {
      setError(result.error);
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text">{t("ui.assignments")}</h3>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t("ui.newAssignment")}
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-surface-elevated border border-border rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-medium text-text">{t("ui.createAssignment")}</h4>
          {error && (
            <div className="bg-danger-500/10 border border-danger-500/20 text-danger-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.title")}</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.description")}</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.dueDate")}</label>
              <input
                type="datetime-local"
                value={dueAt}
                onChange={e => setDueAt(e.target.value)}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.aiGradingMode")}</label>
              <select
                value={aiGradingMode}
                onChange={e => setAiGradingMode(e.target.value)}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              >
                <option value="review_required">{t("ui.reviewRequired")}</option>
                <option value="auto_release">{t("ui.autoRelease")}</option>
              </select>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium text-secondary hover:text-text transition-colors"
            >
              {t("ui.cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
              {saving ? t("ui.creating") : t("ui.create")}
            </button>
          </div>
        </form>
      )}

      {assignments.length === 0 ? (
        <div className="bg-surface-elevated border border-border rounded-xl p-6 text-center shadow-sm">
          <ClipboardList className="w-8 h-8 text-muted mx-auto mb-2" />
          <p className="text-muted">{t("ui.noAssignmentsYet")}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map(assignment => (
            <Link
              key={assignment.id}
              to={`/assignments/${assignment.id}`}
              className="flex items-center justify-between p-4 bg-surface-elevated border border-border rounded-xl hover:border-border-strong transition-colors shadow-xs"
            >
              <div>
                <p className="font-medium text-text">{assignment.title}</p>
                <p className="text-sm text-muted mt-1 line-clamp-1">{assignment.description}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted">
                  <span className={`px-2 py-0.5 rounded border font-medium ${ assignment.status === 'published' ? 'bg-success-500/10 text-success-700 border-success-500/20' : assignment.status === 'draft' ? 'bg-warning-500/10 text-warning-700 border-warning-500/20' : 'bg-surface-active text-secondary border-border' }`}>
                    {assessmentLabel(t, assignment.status)}
                  </span>
                  {assignment.due_at && (
                    <span>{t("ui.due") + " "}{formatDate(new Date(assignment.due_at))}</span>
                  )}
                  <span>{assignment.questions_count} {t("ui.questions")}</span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-muted shrink-0 rtl:rotate-180" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
