import { useTranslation } from "react-i18next";
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import type { Quiz, Question } from '../../types';
import { Plus, Clock, HelpCircle, CheckCircle, Globe, Shuffle } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { LoadingState, EmptyState } from '../../components/ui/StateViews';
import { StatusBadge } from '../../components/ui/StatusBadge';

export const QuizList: React.FC = () => {
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const { token } = useAuth();

  // Quiz Form Modal state
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('30');
  const [maxAttempts, setMaxAttempts] = useState('1');
  const [passingGradePercent, setPassingGradePercent] = useState('70');
  const [shuffleQuestions, setShuffleQuestions] = useState(true);

  // Attach Question Modal state
  const [attachQuizId, setAttachQuizId] = useState<number | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);

  const queryClient = useQueryClient();

  const { data: quizzes = [], isLoading: loadingQuizzes } = useQuery({
    queryKey: ['quizzes', courseId],
    queryFn: async () => {
      const qRes = await callApi('GET', `/courses/${courseId}/quizzes`, { token });
      if (qRes.error) throw new Error(qRes.error);
      return (qRes.data || []) as Quiz[];
    },
    enabled: !!courseId && !!token,
  });

  const { data: questions = [], isLoading: loadingQuestions } = useQuery({
    queryKey: ['questions', courseId],
    queryFn: async () => {
      const bankRes = await callApi('GET', `/courses/${courseId}/questions`, { token });
      if (bankRes.error) throw new Error(bankRes.error);
      return (bankRes.data || []) as Question[];
    },
    enabled: !!courseId && !!token,
  });

  const loading = loadingQuizzes || loadingQuestions;

  const createQuizMut = useMutation({
    mutationFn: async () => {
      if (!courseId || !token || !title.trim()) throw new Error(t("shared.missingData"));
      const res = await callApi('POST', `/courses/${courseId}/quizzes`, {
        token,
        body: {
          title,
          description,
          duration_minutes: parseInt(durationMinutes, 10),
          max_attempts: parseInt(maxAttempts, 10),
          passing_grade_percent: parseInt(passingGradePercent, 10),
          shuffle_questions: shuffleQuestions,
        },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes', courseId] });
      setShowModal(false);
      setTitle('');
      setDescription('');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCreateQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    createQuizMut.mutate();
  };

  const publishMut = useMutation({
    mutationFn: async (quizId: number) => {
      const res = await callApi('POST', `/quizzes/${quizId}/publish`, { token: token! });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['quizzes', courseId] }),
    onError: (err: Error) => toast.error(err.message),
  });

  const handlePublishQuiz = (quizId: number) => publishMut.mutate(quizId);

  const attachMut = useMutation({
    mutationFn: async () => {
      if (!attachQuizId || !selectedQuestionId || !token) throw new Error(t("shared.missingData"));
      const res = await callApi('POST', `/quizzes/${attachQuizId}/questions`, {
        token,
        body: { question_id: selectedQuestionId },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quizzes', courseId] });
      setAttachQuizId(null);
      setSelectedQuestionId(null);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleAttachQuestion = () => attachMut.mutate();

  if (loading) {
    return <LoadingState message={t("ui.loadingTimedQuizzesAndQuestionBank")} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title={t("ui.timedQuizzesExams")}
        description={t("ui.manageTimedAssessmentEnginesAndAttachQuestion")}
        action={
          <Button onClick={() => setShowModal(true)} variant="primary" size="sm">
            <Plus className="w-4 h-4 me-1 inline-block" /> {t("ui.createTimedQuiz")}
          </Button>
        }
      />

      {/* Quiz List */}
      {quizzes.length === 0 ? (
        <EmptyState
          title={t("ui.noQuizzesCreatedYet")}
          message={t("ui.clickCreateTimedQuizAboveToConfigure")}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map(quiz => {
            const isPublished = quiz.status === 'published';
            const qCount = quiz.questions?.length || 0;

            return (
              <div key={quiz.id} className="bg-surface rounded-xl border border-border p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <StatusBadge status={isPublished ? 'published' : 'draft'} />
                    <h3 className="text-lg font-bold text-text mt-1">{quiz.title}</h3>
                    <p className="text-xs text-muted line-clamp-2 mt-0.5">{quiz.description || t("ui.noDescriptionProvided")}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-muted bg-surface-elevated p-3 rounded-lg border border-border-subtle">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <span>{t("ui.duration") + " "}{quiz.duration_minutes} {t("ui.mins")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span>{t("ui.passing") + " "}{quiz.passing_grade_percent}%</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-purple-500" />
                    <span>{t("ui.questions3") + " "}{qCount} {t("ui.attached2")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shuffle className="w-4 h-4 text-amber-500" />
                    <span>{t("ui.shuffle") + " "}{quiz.shuffle_questions ? t("ui.yes") : t("ui.no")}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-border-subtle">
                  <button
                    onClick={() => setAttachQuizId(quiz.id)}
                    className="flex-1 py-2 text-xs font-medium text-secondary border border-border-strong rounded-lg hover:bg-surface-elevated flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-primary" /> {t("ui.attachQuestion")}
                  </button>

                  {!isPublished && (
                    <button
                      onClick={() => handlePublishQuiz(quiz.id)}
                      className="flex-1 py-2 text-xs font-medium bg-confirmed-green text-white rounded-lg opacity-90 flex items-center justify-center gap-1 transition"
                    >
                      <Globe className="w-3.5 h-3.5" /> {t("ui.publishQuiz")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Quiz Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateQuiz} className="bg-surface-elevated rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 border">
            <h3 className="text-xl font-bold text-text">{t("ui.createTimedQuizExam")}</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.quizTitle")}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder={t("ui.eGChapter4MidtermExam")}
                  className="w-full p-2.5 border border-border-strong rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.instructionsDescription")}</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder={t("ui.instructionsForStudentsBeforeStarting")}
                  className="w-full p-2.5 border border-border-strong rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.durationMinutes")}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={durationMinutes}
                    onChange={e => setDurationMinutes(e.target.value)}
                    className="w-full p-2.5 border border-border-strong rounded-lg text-sm"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.maxAttempts")}</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={maxAttempts}
                    onChange={e => setMaxAttempts(e.target.value)}
                    className="w-full p-2.5 border border-border-strong rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.passingGrade")}</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    value={passingGradePercent}
                    onChange={e => setPassingGradePercent(e.target.value)}
                    className="w-full p-2.5 border border-border-strong rounded-lg text-sm"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-secondary">
                    <input
                      type="checkbox"
                      checked={shuffleQuestions}
                      onChange={e => setShuffleQuestions(e.target.checked)}
                      className="w-4 h-4 text-primary rounded"
                    />
                    {t("ui.shuffleQuestionOrder")}
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-border-strong text-muted rounded-lg text-xs font-medium hover:bg-surface-hover"
              >
                {t("ui.cancel")}
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary-hover"
              >
                {t("ui.createQuiz")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Attach Question Modal */}
      {attachQuizId !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-elevated rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border">
            <h3 className="text-lg font-bold text-text">{t("ui.attachQuestionFromBank")}</h3>

            {questions.length === 0 ? (
              <p className="text-xs text-muted">{t("ui.noQuestionsAvailableInQuestionBankFor")}</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {questions.map(q => (
                  <label
                    key={q.id}
                    onClick={() => setSelectedQuestionId(q.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer text-xs transition ${ selectedQuestionId === q.id ? 'bg-indigo-50 /20 border-indigo-500 font-semibold text-indigo-900 ' : 'bg-surface-elevated border-border text-secondary hover:bg-surface-hover ' }`}
                  >
                    <input
                      type="radio"
                      name="attach-question"
                      checked={selectedQuestionId === q.id}
                      onChange={() => {}}
                    />
                    <div className="flex-1 truncate">
                      <div>{q.prompt}</div>
                      <div className="text-[10px] text-muted font-normal">{t("ui.type2") + " "}{q.type} | {q.points} {t("ui.pts")}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-border-subtle">
              <button
                onClick={() => setAttachQuizId(null)}
                className="px-4 py-2 border border-border-strong text-muted rounded-lg text-xs font-medium hover:bg-surface-hover"
              >
                {t("ui.cancel")}
              </button>
              <button
                onClick={handleAttachQuestion}
                disabled={!selectedQuestionId || attachMut.isPending}
                className="px-4 py-2 bg-primary text-white rounded-lg text-xs font-medium hover:bg-primary-hover disabled:opacity-50"
              >
                {t("ui.attachSelectedQuestion")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
