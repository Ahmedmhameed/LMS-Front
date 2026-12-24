import { useTranslation } from "react-i18next";
import React from 'react';
import type { Question } from '../../types';
import { Button } from '../ui/Button';

export interface QuestionNavigatorProps {
  questions: Question[];
  currentIndex: number;
  answers: Record<number, { text?: string; option?: string }>;
  unansweredCount: number;
  onSelectIndex: (index: number) => void;
  onSubmitClick: () => void;
}

export const QuestionNavigator: React.FC<QuestionNavigatorProps> = ({
  questions,
  currentIndex,
  answers,
  unansweredCount,
  onSelectIndex,
  onSubmitClick,
}) => {
  const { t } = useTranslation();
  return (
    <div className="lg:col-span-1 bg-surface rounded-xl shadow-sm border border-tone-200 p-5 space-y-4 h-fit">
      <h3 className="font-semibold text-text text-sm tracking-wide uppercase">{t("ui.questionNavigator")}</h3>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, idx) => {
          const isAnswered = !!answers[q.id]?.option || !!answers[q.id]?.text?.trim();
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={q.id}
              onClick={() => onSelectIndex(idx)}
              className={`h-10 text-sm font-medium rounded-lg transition flex items-center justify-center ${
                isCurrent
                  ? 'ring-2 ring-focus bg-brand-600 text-white font-bold'
                  : isAnswered
                  ? 'bg-success-100 text-success-800 border border-success-300'
                  : 'bg-surface-muted text-text-secondary hover:bg-tone-200'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-tone-100 space-y-2 text-xs text-text-muted">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-success-400"></span>
          <span>{t("ui.answered")}{questions.length - unansweredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-tone-300"></span>
          <span>{t("ui.unanswered")}{unansweredCount})</span>
        </div>
      </div>

      <div className="pt-4 border-t border-tone-100">
        <Button
          variant="primary"
          onClick={onSubmitClick}
          className="w-full bg-success-600 hover:bg-success-700 text-white font-medium rounded-lg text-sm transition shadow-sm"
        >
          {t("ui.submitQuizAttempt")}
        </Button>
      </div>
    </div>
  );
};
