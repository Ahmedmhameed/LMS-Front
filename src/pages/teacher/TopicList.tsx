import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import { Plus, Pencil, Trash2, ChevronRight, FileUp } from 'lucide-react';
import { courseTopicsKey } from '../../api/queryKeys';
import { Panel } from '../../components/ui/Panel';
import { Button } from '../../components/ui/Button';
import { QuestionImportExportWizard } from '../../components/QuestionImportExportWizard';
import { EmptyState } from '../../components/ui/StateViews';

interface Topic {
  id: number;
  course_id: number;
  title: string;
  curriculum_text: string | null;
  curriculum_file_path: string | null;
  extraction_status: string | null;
  extraction_error: string | null;
  created_at: string;
  updated_at: string;
}

interface TopicListProps {
  courseId: number;
  topics: Topic[];
}

export function TopicList({ courseId, topics }: TopicListProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const confirm = useConfirm();
  const queryClient = useQueryClient();
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [title, setTitle] = useState('');
  const [curriculumText, setCurriculumText] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [activeImportTopic, setActiveImportTopic] = useState<{ id: number; title: string } | null>(null);

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('POST', `/courses/${courseId}/topics`, { token, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseTopicsKey(courseId) });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      callApi('PUT', `/topics/${id}`, { token, body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseTopicsKey(courseId) });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) =>
      callApi('DELETE', `/topics/${id}`, { token }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseTopicsKey(courseId) });
    },
  });

  const resetForm = () => {
    setTitle('');
    setCurriculumText('');
    setEditingTopic(null);
    setError('');
    setSaving(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const body = { title, curriculum_text: curriculumText || null };
    if (editingTopic) {
      await updateMutation.mutateAsync({ id: editingTopic.id, body });
    } else {
      await createMutation.mutateAsync(body);
    }
  };

  const handleEdit = (topic: Topic) => {
    setEditingTopic(topic);
    setTitle(topic.title);
    setCurriculumText(topic.curriculum_text || '');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-text">{t("ui.courseTopics")}</h3>
        {!editingTopic && (
          <Button
            onClick={() => setEditingTopic({} as Topic)}
            variant="primary"
            size="sm"
          >
            <Plus className="w-4 h-4 me-1.5 inline-block" />
            {t("ui.newTopic")}
          </Button>
        )}
      </div>

      {editingTopic && (
        <Panel variant="bordered" className="p-5 bg-surface-elevated space-y-4 border-border">
          <h4 className="font-medium text-sm text-text">{editingTopic.id ? t("ui.editTopic") : t("ui.newTopic")}</h4>
          {error && (
            <div className="bg-danger-500/10 border border-danger-500/20 text-danger-400 px-4 py-3 rounded-md text-xs font-mono">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.title")}</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
                className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors"
                placeholder={t("ui.eGDataStructuresAlgorithms")}
              />
            </div>
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-muted mb-1.5">{t("ui.curriculumTextOptional")}</label>
              <textarea
                value={curriculumText}
                onChange={e => setCurriculumText(e.target.value)}
                rows={4}
                className="w-full bg-surface border border-border rounded-md px-3.5 py-2 text-sm text-text focus:outline-none focus:border-primary transition-colors resize-none font-mono"
                placeholder={t("ui.pasteCourseSyllabusOrTopicLearningObjectives")}
              />
            </div>
            <div className="flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
              >
                {t("ui.cancel")}
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={saving}
              >
                {saving ? t("ui.saving") : editingTopic.id ? t("ui.updateTopic") : t("ui.createTopic")}
              </Button>
            </div>
          </form>
        </Panel>
      )}

      {topics.length === 0 ? (
        <EmptyState
          title={t("ui.noTopicsCreatedYet")}
          message={t("ui.noTopicsCreatedForThisCourseYet")}
        />
      ) : (
        <div className="space-y-3">
          {topics.map(topic => (
            <Panel
              key={topic.id}
              variant="bordered"
              className="p-4 bg-surface-elevated flex items-center justify-between border-border"
            >
              <div className="flex-1 pe-4">
                <p className="font-medium text-sm text-text">{topic.title}</p>
                {topic.extraction_status && (
                  <span className="text-xs font-mono text-accent-teal mt-1 block capitalize">{t("ui.status2") + " "}{topic.extraction_status}</span>
                )}
                {topic.extraction_error && (
                  <p className="text-xs font-mono text-danger-400 mt-1">{topic.extraction_error}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveImportTopic({ id: topic.id, title: topic.title })}
                  className="text-xs font-mono text-accent-teal hover:underline flex items-center gap-1 bg-surface px-2.5 py-1.5 rounded border border-border hover:border-accent-teal/40"
                  title={t("ui.importExportQuestions")}
                >
                  <FileUp className="w-3.5 h-3.5" />
                  {t("ui.qBank")}
                </button>
                <Link
                  to={`/topics/${topic.id}`}
                  className="text-xs font-mono text-primary hover:underline flex items-center gap-1"
                >
                  {t("ui.viewDetails") + " "}<ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
                <button
                  onClick={() => handleEdit(topic)}
                  className="p-2 text-muted hover:text-text transition-colors rounded-md hover:bg-surface-raised"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={async () => {
                    const ok = await confirm({
                      title: t("ui.deleteTopic"),
                      message: t("ui.thisWillPermanentlyRemoveTheTopicAnd"),
                      confirmLabel: t("ui.deleteTopic"),
                      danger: true,
                    });
                    if (ok) {
                      deleteMutation.mutate(topic.id);
                    }
                  }}
                  className="p-2 text-muted hover:text-danger-400 transition-colors rounded-md hover:bg-danger-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {activeImportTopic && (
        <QuestionImportExportWizard
          topicId={activeImportTopic.id}
          topicTitle={activeImportTopic.title}
          onClose={() => setActiveImportTopic(null)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: courseTopicsKey(courseId) });
          }}
        />
      )}
    </div>
  );
}

