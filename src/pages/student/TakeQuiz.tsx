import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { callApi } from '../../api/client';
import type { Quiz, QuizAttempt, Question } from '../../types';
import { AlertCircle, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { QuizHeader } from '../../components/student/QuizHeader';
import { QuestionNavigator } from '../../components/student/QuestionNavigator';
import { QuestionCard } from '../../components/student/QuestionCard';
import { QuizSubmissionDialog } from '../../components/student/QuizSubmissionDialog';

export const TakeQuiz: React.FC = () => {
  const { t } = useTranslation();
  const { quizId } = useParams<{ quizId: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, { text?: string; option?: string }>>({});
  
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const { data: quiz, isLoading: loadingQuiz, error: quizError } = useQuery({
    queryKey: ['quiz', quizId],
    queryFn: async () => {
      const res = await callApi('GET', `/quizzes/${quizId}`, { token });
      if (res.error) throw new Error(res.error);
      return res.data as Quiz;
    },
    enabled: !!quizId && !!token,
  });

  const { data: attempt, isLoading: loadingAttempt, error: attemptError } = useQuery({
    queryKey: ['quiz-attempt', quizId],
    queryFn: async () => {
      const res = await callApi('GET', `/quizzes/${quizId}/active-attempt`, { token });
      if (res.data) return res.data as QuizAttempt;
      
      const startRes = await callApi('POST', `/quizzes/${quizId}/start`, { token });
      if (startRes.error) throw new Error(startRes.error);
      return startRes.data as QuizAttempt;
    },
    enabled: !!quizId && !!token && !!quiz,
  });

  const loading = loadingQuiz || loadingAttempt;
  const error = (quizError as Error)?.message || (attemptError as Error)?.message || null;

  const submitMut = useMutation({
    mutationFn: async () => {
      if (!attempt) throw new Error(t("student.noAttempt"));
      const res = await callApi('POST', `/quiz-attempts/${attempt.id}/submit`, { token: token! });
      if (res.error) throw new Error(res.error);
      return res.data as QuizAttempt;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['quiz-attempt', quizId] });
      setShowSubmitModal(false);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleFinalSubmit = React.useCallback((isAutoExpired = false) => {
    submitMut.mutate(undefined, {
      onSuccess: () => {
        if (isAutoExpired) toast.info(t("ui.timeHasExpiredYourAttemptWasAutomatically"));
      }
    });
  }, [submitMut, t]);

  // Sync quiz & attempt into local state for UI driving
  useEffect(() => {
    if (quiz && attempt) {
      const qList: Question[] = quiz.questions || [];
      if (attempt.question_order && attempt.question_order.length > 0) {
        const orderMap = new Map(qList.map(q => [q.id, q]));
        const ordered = attempt.question_order
          .map(id => orderMap.get(id))
          .filter((q): q is Question => q !== undefined);
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setQuestions(ordered.length > 0 ? ordered : qList);
      } else {
        setQuestions(qList);
      }

      if (attempt.answers) {
        const initialAnswers: Record<number, { text?: string; option?: string }> = {};
        attempt.answers.forEach(ans => {
          initialAnswers[ans.question_id] = {
            text: ans.answer_text || undefined,
            option: ans.selected_option || undefined,
          };
        });
        setAnswers(initialAnswers);
      }
    }
  }, [quiz, attempt]);

  // Server-authoritative timer sync
  useEffect(() => {
    if (!attempt || attempt.status !== 'in_progress' || !attempt.expires_at) {
      return;
    }

    const updateTimer = () => {
      const expires = new Date(attempt.expires_at).getTime();
      const now = Date.now();
      const diff = Math.max(0, Math.floor((expires - now) / 1000));
      setTimeRemaining(diff);

      if (diff <= 0 && attempt.status === 'in_progress') {
        void handleFinalSubmit(true);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [attempt, handleFinalSubmit]);

  const saveAnswerMut = useMutation({
    mutationFn: async ({ questionId, option, text }: { questionId: number; option?: string; text?: string }) => {
      if (!attempt || attempt.status !== 'in_progress') throw new Error(t("student.cannotSave"));
      const res = await callApi(
        'PUT',
        `/quiz-attempts/${attempt.id}/answers/${questionId}`,
        {
          token: token!,
          body: {
            selected_option: option !== undefined ? option : answers[questionId]?.option,
            answer_text: text !== undefined ? text : answers[questionId]?.text,
          },
        }
      );
      if (res.error) throw new Error(res.error);
      return res;
    },
    onMutate: () => setSaveStatus('Saving...'),
    onSuccess: () => {
      setSaveStatus('Saved');
      setTimeout(() => setSaveStatus(null), 2000);
    },
    onError: () => setSaveStatus('Save error'),
  });

  const saveAnswer = (questionId: number, option?: string, text?: string) => {
    saveAnswerMut.mutate({ questionId, option, text });
  };

  const handleOptionSelect = (questionId: number, optionKey: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], option: optionKey },
    }));
    saveAnswer(questionId, optionKey, answers[questionId]?.text);
  };

  const handleTextChange = (questionId: number, textValue: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: { ...prev[questionId], text: textValue },
    }));
  };

  const handleTextBlur = (questionId: number) => {
    saveAnswer(questionId, answers[questionId]?.option, answers[questionId]?.text);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-danger-50 border border-danger-200 rounded-xl text-danger-700 my-8">
        <div className="flex items-center gap-3">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <div>
            <h3 className="font-semibold text-lg">{t("ui.unableToAccessQuiz")}</h3>
            <p className="text-sm mt-1">{error}</p>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-danger-600 text-white rounded-lg hover:bg-danger-700 text-sm font-medium transition"
        >
          {t("ui.returnToCourse")}
        </button>
      </div>
    );
  }

  if (!quiz || !attempt) return null;

  const isCompleted = attempt.status !== 'in_progress';
  const currentQ = questions[currentIndex];
  const unansweredCount = questions.filter(q => {
    const a = answers[q.id];
    return !a || (!a.option && !a.text?.trim());
  }).length;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
      {/* Quiz Header Bar */}
      <QuizHeader
        quiz={quiz}
        attempt={attempt}
        timeRemaining={timeRemaining}
        isCompleted={isCompleted}
        formatTimer={formatTimer}
      />

      {/* Main Attempt Body */}
      {isCompleted ? (
        <div className="bg-surface-elevated border dark:border-border rounded-2xl shadow-sm border border-tone-200 p-8 text-center space-y-4">
          <div className="w-16 h-16 bg-success-100 text-success-600 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-text">{t("ui.attemptSubmittedLocked")}</h2>
          <p className="text-text-muted max-w-md mx-auto">
            {t("ui.yourAnswersHaveBeenSecurelyRecordedScore") + " "}<span className="font-bold text-text">{attempt.total_score} {" " + t("ui.points2")}</span>.
          </p>
          {attempt.answers_pending_ai > 0 && (
            <div className="p-4 bg-brand-50 border border-brand-200 rounded-lg text-brand-800 text-sm max-w-md mx-auto">
              {t("ui.openEndedAnswersAreCurrentlyBeingEvaluated")}
            </div>
          )}
          <div className="pt-4">
            <button
              onClick={() => navigate(`/courses/${quiz.course_id}`)}
              className="px-6 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition"
            >
              {t("ui.returnToCourse")}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <QuestionNavigator
            questions={questions}
            currentIndex={currentIndex}
            answers={answers}
            unansweredCount={unansweredCount}
            onSelectIndex={setCurrentIndex}
            onSubmitClick={() => setShowSubmitModal(true)}
          />

          <QuestionCard
            currentQ={currentQ}
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            answers={answers}
            saveStatus={saveStatus}
            onOptionSelect={handleOptionSelect}
            onTextChange={handleTextChange}
            onTextBlur={handleTextBlur}
            onPrev={() => setCurrentIndex(prev => prev - 1)}
            onNext={() => setCurrentIndex(prev => prev + 1)}
          />
        </div>
      )}

      {/* Confirmation Submit Modal */}
      <QuizSubmissionDialog
        isOpen={showSubmitModal}
        unansweredCount={unansweredCount}
        isSubmitting={submitMut.isPending}
        onClose={() => setShowSubmitModal(false)}
        onConfirm={() => handleFinalSubmit(false)}
      />
    </div>
  );
};
