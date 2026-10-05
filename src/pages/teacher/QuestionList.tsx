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
    return <LoadingState message="Loading question bank..." />;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-text">Questions</h3>
        {!editingQuestion && (
          <button
            onClick={() => setEditingQuestion({} as Question)}
            className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            New Question
          </button>
        )}
      </div>

      {editingQuestion && (
        <form onSubmit={handleSubmit} className="bg-surface-elevated border border-border rounded-xl p-5 space-y-4 shadow-sm">
          <h4 className="font-medium text-text">{editingQuestion.id ? 'Edit Question' : 'New Question'}</h4>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-secondary mb-1.5">Prompt</label>
            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              required
              rows={3}
              className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value)}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
              >
                <option value="mcq">Multiple Choice</option>
                <option value="true_false">True / False</option>
                <option value="short_answer">Short Answer</option>
                <option value="essay">Essay</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">Points</label>
              <input
                type="number"
                min={1}
                value={points}
                onChange={e => setPoints(Number(e.target.value))}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
              />
            </div>
          </div>

          {(type === 'mcq' || type === 'true_false') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">
                {type === 'mcq' ? 'Options (one per line, prefix with A. B. C.)' : 'Correct Option (True or False)'}
              </label>
              {type === 'mcq' ? (
                <textarea
                  value={options}
                  onChange={e => setOptions(e.target.value)}
                  rows={4}
                  className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 font-mono"
                />
              ) : (
                <select
                  value={correctOption}
                  onChange={e => setCorrectOption(e.target.value)}
                  className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="True">True</option>
                  <option value="False">False</option>
                </select>
              )}
            </div>
          )}

          {(type === 'mcq' || type === 'true_false') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">Correct Option</label>
              <input
                type="text"
                value={correctOption}
                onChange={e => setCorrectOption(e.target.value)}
                required
                placeholder={type === 'true_false' ? 'True or False' : 'e.g. A'}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
              />
            </div>
          )}

          {(type === 'short_answer' || type === 'essay') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">Model Answer</label>
              <textarea
                value={modelAnswer}
                onChange={e => setModelAnswer(e.target.value)}
                rows={3}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
              />
            </div>
          )}

          {(type === 'short_answer' || type === 'essay') && (
            <div>
              <label className="block text-sm font-medium text-secondary mb-1.5">Rubric (one criterion per line)</label>
              <textarea
                value={rubric}
                onChange={e => setRubric(e.target.value)}
                rows={3}
                className="w-full bg-surface border border-border-strong rounded-lg px-4 py-2.5 text-sm text-text focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
              />
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-lg text-sm font-medium text-secondary hover:text-text transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
              {saving ? 'Saving...' : editingQuestion.id ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      )}

      {questions.length === 0 ? (
        <EmptyState
          title="No questions yet"
          message="No questions in this question bank topic."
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
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 border border-blue-500/20 font-medium">
                    {q.type}
                  </span>
                  <span>{q.points} pts</span>
                  {q.difficulty && <span className="capitalize">{q.difficulty}</span>}
                  <span className="capitalize">{q.source || 'manual'}</span>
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
                      title: 'Delete Question',
                      message: 'Are you sure you want to delete this question? This action cannot be undone.',
                      confirmLabel: 'Delete Question',
                      danger: true,
                    });
                    if (ok) {
                      deleteMutation.mutate(q.id);
                    }
                  }}
                  className="p-2 text-red-600 hover:text-red-700 transition-colors"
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
