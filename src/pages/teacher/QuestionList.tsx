import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../hooks/useConfirm';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { topicQuestionsKey } from '../../api/queryKeys';
import { LoadingState, EmptyState } from '../../components/ui/StateViews';

interface Question {
  id: number;
  topic_id: number;
  created_by: number;
  type: string;
  prompt: string;
  options?: Record<string, string> | string[];
  correct_option?: string | null;
  model_answer?: string | null;
  rubric?: string[] | null;
  points: number;
  difficulty?: string | null;
  source?: string;
  status?: string;
}

interface QuestionListProps {
  topicId: number;
}

export function QuestionList({ topicId }: QuestionListProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const confirm = useConfirm();
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState('mcq');
  const [points, setPoints] = useState(1);
  const [difficulty, setDifficulty] = useState('');
  const [options, setOptions] = useState<string>('A. Option 1\nB. Option 2\nC. Option 3\nD. Option 4');
  const [correctOption, setCorrectOption] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [rubric, setRubric] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: topicQuestionsKey(topicId),
    queryFn: () => callApi('GET', `/topics/${topicId}/questions`, { token }),
    enabled: !!topicId,
  });

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      callApi('POST', `/topics/${topicId}/questions`, { token, body }),
    onSuccess: () => {
      refetch();
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) =>
      callApi('PUT', `/questions/${id}`, { token, body }),
    onSuccess: () => {
      refetch();
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => callApi('DELETE', `/questions/${id}`, { token }),
    onSuccess: () => {
      refetch();
    },
  });

  const resetForm = () => {
    setPrompt('');
    setType('mcq');
    setPoints(1);
    setDifficulty('');
    setOptions('A. Option 1\nB. Option 2\nC. Option 3\nD. Option 4');
    setCorrectOption('');
    setModelAnswer('');
    setRubric('');
    setEditingQuestion(null);
    setError('');
    setSaving(false);
  };

  const handleEdit = (question: Question) => {
    setEditingQuestion(question);
    setPrompt(question.prompt);
    setType(question.type);
    setPoints(question.points);
    setDifficulty(question.difficulty || '');
    if (question.options) {
      const opts = Array.isArray(question.options) ? question.options : Object.values(question.options);
      setOptions(opts.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join('\n'));
    }
    setCorrectOption(question.correct_option || '');
    setModelAnswer(question.model_answer || '');
    setRubric((question.rubric || []).join('\n'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const parsedOptions = options.split('\n').filter(Boolean).map(line => line.replace(/^[A-Z]\.\s*/, ''));
    const body: Record<string, unknown> = {
      prompt,
      type,
      points,
      difficulty: difficulty || null,
      correct_option: type === 'mcq' || type === 'true_false' ? correctOption : null,
      options: type === 'mcq' ? parsedOptions : undefined,
      model_answer: type === 'short_answer' || type === 'essay' ? modelAnswer : null,
      rubric: type === 'short_answer' || type === 'essay' ? rubric.split('\n').filter(Boolean) : null,
    };
    if (editingQuestion) {
      await updateMutation.mutateAsync({ id: editingQuestion.id, body });
    } else {
      await createMutation.mutateAsync(body);
    }
  };

  const questions = (data?.data ?? []) as Question[];

  if (isLoading) {
    return <LoadingState message={t("ui.loadingQuestionBank")} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text">{t("ui.questions2")}</h3>
        {!editingQuestion && (
          <button
            onClick={() => setEditingQuestion({} as Question)}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            {t("ui.newQuestion")}
          </button>
        )}
      </div>

      {editingQuestion && (
        <form onSubmit={handleSubmit} className="bg-surface-elevated border border-border rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-medium text-text">{editingQuestion.id ? t("ui.editQuestion") : t("ui.newQuestion")}</h4>
          {error && (
            <div className="bg-danger-500/10 border border-danger-500/20 text-danger-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.prompt")}</label>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              required
              rows={3}
              className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.type")}</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              >
                <option value="mcq">{t("ui.multipleChoice")}</option>
                <option value="true_false">{t("ui.trueFalse")}</option>
                <option value="short_answer">{t("ui.shortAnswer")}</option>
                <option value="essay">{t("ui.essay")}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.points")}</label>
              <input
                type="number"
                min={1}
                value={points}
                onChange={e => setPoints(Number(e.target.value))}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              />
            </div>
          </div>

          {(type === 'mcq' || type === 'true_false') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">
                {type === 'mcq' ? t("ui.optionsOnePerLinePrefixWithA") : t("ui.correctOptionTrueOrFalse")}
              </label>
              {type === 'mcq' ? (
                <textarea
                  value={options}
                  onChange={e => setOptions(e.target.value)}
                  rows={4}
                  className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500 font-mono"
                />
              ) : (
                <select
                  value={correctOption}
                  onChange={e => setCorrectOption(e.target.value)}
                  className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
                >
                  <option value="">{t("ui.select")}</option>
                  <option value="True">{t("ui.true")}</option>
                  <option value="False">{t("ui.false")}</option>
                </select>
              )}
            </div>
          )}

          {(type === 'mcq' || type === 'true_false') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.correctOption")}</label>
              <input
                type="text"
                value={correctOption}
                onChange={e => setCorrectOption(e.target.value)}
                required
                placeholder={type === 'true_false' ? t("ui.trueOrFalse") : 'e.g. A'}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              />
            </div>
          )}

          {(type === 'short_answer' || type === 'essay') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.modelAnswer")}</label>
              <textarea
                value={modelAnswer}
                onChange={e => setModelAnswer(e.target.value)}
                rows={3}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              />
            </div>
          )}

          {(type === 'short_answer' || type === 'essay') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">{t("ui.rubricOneCriterionPerLine")}</label>
              <textarea
                value={rubric}
                onChange={e => setRubric(e.target.value)}
                rows={3}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg text-sm font-medium text-secondary hover:text-text transition-colors"
            >
              {t("ui.cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
              {saving ? t("ui.saving") : editingQuestion.id ? t("ui.update") : t("ui.create")}
            </button>
          </div>
        </form>
      )}

      {questions.length === 0 ? (
        <EmptyState
          title={t("ui.noQuestionsYet")}
          message={t("ui.noQuestionsInThisQuestionBankTopic")}
        />
      ) : (
        <div className="space-y-3">
          {questions.map(q => (
            <div
              key={q.id}
              className="flex items-center justify-between p-4 bg-surface-elevated border border-border rounded-xl shadow-xs"
            >
              <div className="flex-1">
                <p className="font-medium text-text line-clamp-2">{q.prompt}</p>
                <div className="flex items-center gap-3 mt-2 text-xs text-muted">
                  <span className="px-2 py-0.5 rounded bg-brand-500/10 text-action-link border border-brand-500/20 font-medium">
                    {q.type}
                  </span>
                  <span>{q.points} {t("ui.pts")}</span>
                  {q.difficulty && <span className="capitalize">{q.difficulty}</span>}
                  <span className="capitalize">{q.source || t("ui.manual")}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(q)}
                  className="p-2 text-muted hover:text-secondary transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={async () => {
                    const ok = await confirm({
                      title: t("ui.deleteQuestion"),
                      message: t("ui.areYouSureYouWantToDelete"),
                      confirmLabel: t("ui.deleteQuestion"),
                      danger: true,
                    });
                    if (ok) {
                      deleteMutation.mutate(q.id);
                    }
                  }}
                  className="p-2 text-danger-600 hover:text-danger-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
