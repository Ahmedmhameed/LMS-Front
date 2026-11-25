import { useTranslation } from "react-i18next";
import React from 'react';
import { Clock, CheckCircle } from 'lucide-react';
import type { Quiz, QuizAttempt } from '../../types';

export interface QuizHeaderProps {
  quiz: Quiz;
  attempt: QuizAttempt;
  timeRemaining: number | null;
  isCompleted: boolean;
  formatTimer: (seconds: number) => string;
}

export const QuizHeader: React.FC<QuizHeaderProps> = ({
  quiz,
  attempt,
  timeRemaining,
  isCompleted,
  formatTimer,
}) => {
  const { t } = useTranslation();
  return (
    <div className="bg-surface-elevated border dark:border-border rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 mb-2">
          {t("ui.attempt")}{attempt.attempt_number}
        </span>
        <h1 className="text-2xl font-bold text-slate-900">{quiz.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{quiz.description || t("ui.completeAllQuestionsBeforeSubmitting")}</p>
      </div>

      {!isCompleted && timeRemaining !== null && (
        <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-lg font-mono font-bold ${
          timeRemaining < 300 
            ? 'bg-amber-50 border-amber-300 text-amber-700 animate-pulse' 
            : 'bg-slate-900 border-slate-800 text-emerald-400'
        }`}>
          <Clock className="w-5 h-5" />
          <span>{formatTimer(timeRemaining)}</span>
        </div>
      )}

      {isCompleted && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium text-sm">
          <CheckCircle className="w-5 h-5" />
          <span>{t("ui.status2") + " "}{attempt.status.toUpperCase()}</span>
        </div>
      )}
    </div>
  );
};
