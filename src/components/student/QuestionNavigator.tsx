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
  return (
    <div className="lg:col-span-1 bg-surface rounded-xl shadow-sm border border-slate-200 p-5 space-y-4 h-fit">
      <h3 className="font-semibold text-slate-900 text-sm tracking-wide uppercase">Question Navigator</h3>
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
                  ? 'ring-2 ring-indigo-600 bg-indigo-600 text-white font-bold'
                  : isAnswered
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
          <span>Answered ({questions.length - unansweredCount})</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-slate-300"></span>
          <span>Unanswered ({unansweredCount})</span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <Button
          variant="primary"
          onClick={onSubmitClick}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg text-sm transition shadow-sm"
        >
          Submit Quiz Attempt
        </Button>
      </div>
    </div>
  );
};
