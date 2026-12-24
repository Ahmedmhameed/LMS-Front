import { useTranslation } from "react-i18next";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { callApi } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { courseAssignmentsKey } from '../../api/queryKeys';
import { X, Loader2, BookOpen } from 'lucide-react';

interface Question {
  id: number;
  prompt: string;
  type: string;
  points: number;
  options?: Record<string, string> | string[];
  is_attached?: boolean;
}

interface QuestionAttachPickerProps {
  assignmentId: number;
  courseId: number;
}

export function QuestionAttachPicker({ assignmentId, courseId }: QuestionAttachPickerProps) {
  const { t } = useTranslation();
  const { token } = useAuth();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
  const [pointsOverrides, setPointsOverrides] = useState<Record<number, string>>({});

  const { data: questionsData, isLoading: questionsLoading } = useQuery({
    queryKey: ['course-questions', courseId, assignmentId],
    queryFn: () => callApi('GET', `/courses/${courseId}/questions?assignment_id=${assignmentId}`, { token }),
    enabled: open && !!courseId,
  });

  const allQuestions = (questionsData?.data ?? []) as Question[];

  const attachMutation = useMutation({
    mutationFn: (questionIds: number[]) =>
      Promise.all(
        questionIds.map(qId =>
          callApi('POST', `/assignments/${assignmentId}/questions`, {
            token,
            body: {
              question_id: qId,
              points_override: pointsOverrides[qId] ? Number(pointsOverrides[qId]) : undefined,
            },
          })
        )
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseAssignmentsKey(courseId) });
      queryClient.invalidateQueries({ queryKey: ['course-questions', courseId, assignmentId] });
      setOpen(false);
      setSelectedQuestions([]);
      setPointsOverrides({});
    },
  });

  const toggleQuestion = (q: Question) => {
    if (q.is_attached) return;
    setSelectedQuestions(prev =>
      prev.includes(q.id) ? prev.filter(id => id !== q.id) : [...prev, q.id]
    );
  };

  const handleAttach = async () => {
    if (selectedQuestions.length === 0) return;
    await attachMutation.mutateAsync(selectedQuestions);
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <BookOpen className="w-4 h-4" />
        {t("ui.attachQuestions")}
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface-elevated border border-border rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text">{t("ui.attachQuestions")}</h3>
              <button onClick={() => setOpen(false)} className="text-muted hover:text-text">
                <X className="w-5 h-5" />
              </button>
            </div>

            {questionsLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-brand-500" />
              </div>
            ) : allQuestions.length === 0 ? (
              <div className="bg-surface-elevated border border-border rounded-xl p-6 text-center">
                <p className="text-muted">{t("ui.noQuestionsAvailableAddQuestionsToA")}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allQuestions.map(q => (
                  <div
                    key={q.id}
                    className={`p-4 border rounded-xl transition-colors ${ q.is_attached ? 'bg-surface-active border-border opacity-60 cursor-not-allowed' : selectedQuestions.includes(q.id) ? 'bg-brand-500/10 border-brand-500/30 cursor-pointer' : 'bg-surface-elevated border-border hover:border-border-alt cursor-pointer' }`}
                    onClick={() => toggleQuestion(q)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-text">{q.prompt}</p>
                          {q.is_attached && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-success-500/10 text-success-400 border border-success-500/20">
                              {t("ui.attached")}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted">
                          <span className="px-2 py-0.5 rounded bg-brand-500/10 text-action-link border border-brand-500/20">
                            {q.type}
                          </span>
                          <span>{q.points} {t("ui.pts")}</span>
                        </div>
                      </div>
                      {selectedQuestions.includes(q.id) && !q.is_attached && (
                        <div className="shrink-0" onClick={e => e.stopPropagation()}>
                          <input
                            type="number"
                            min={0}
                            placeholder={`pts (default ${q.points})`}
                            value={pointsOverrides[q.id] ?? ''}
                            onChange={e => setPointsOverrides(prev => ({ ...prev, [q.id]: e.target.value }))}
                            className="w-32 bg-surface-elevated border border-border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-border">
              <button
                onClick={() => setOpen(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-subtle hover:text-text transition-colors"
              >
                {t("ui.cancel")}
              </button>
              <button
                onClick={handleAttach}
                disabled={selectedQuestions.length === 0 || attachMutation.isPending}
                className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {attachMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t("ui.attaching")}
                  </>
                ) : (
                  `Attach ${selectedQuestions.length} Question${selectedQuestions.length !== 1 ? 's' : ''}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
