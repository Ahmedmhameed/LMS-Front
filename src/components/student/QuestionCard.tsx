import { useTranslation } from "react-i18next";
import React from 'react';
import { Save, ArrowLeft, ArrowRight } from 'lucide-react';
import type { Question } from '../../types';
import { Button } from '../ui/Button';

export interface QuestionCardProps {
  currentQ: Question | undefined;
  currentIndex: number;
  totalQuestions: number;
  answers: Record<number, { text?: string; option?: string }>;
  saveStatus: string | null;
  onOptionSelect: (questionId: number, optionKey: string) => void;
  onTextChange: (questionId: number, textValue: string) => void;
  onTextBlur: (questionId: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  currentQ,
  currentIndex,
  totalQuestions,
  answers,
  saveStatus,
  onOptionSelect,
  onTextChange,
  onTextBlur,
  onPrev,
  onNext,
}) => {
  const { t } = useTranslation();
  return (
    <div className="lg:col-span-3 bg-surface rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between space-y-6">
      <div className="space-y-4">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <span className="text-sm font-semibold text-slate-500">
            {t("ui.question") + " "}{currentIndex + 1} {" " + t("ui.of") + " "}{totalQuestions}
          </span>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {saveStatus && (
              <span className="flex items-center gap-1 text-emerald-600">
                <Save className="w-3.5 h-3.5 animate-bounce" /> {saveStatus}
              </span>
            )}
            <span className="font-semibold text-slate-700">{currentQ?.points || 1} {" " + t("ui.points2")}</span>
          </div>
        </div>

        {currentQ && (
          <div className="space-y-6">
            <h2 className="text-lg font-medium text-slate-900 leading-relaxed">
              {currentQ.prompt}
            </h2>

            {(currentQ.type === 'mcq' || currentQ.type === 'true_false') && currentQ.options && (
              <div className="space-y-3">
                {Object.entries(currentQ.options).map(([key, label]) => {
                  const isSelected = answers[currentQ.id]?.option === key;
                  return (
                    <label
                      key={key}
                      onClick={() => onOptionSelect(currentQ.id, key)}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                        isSelected
                          ? 'bg-indigo-50/70 border-indigo-500 text-indigo-950 font-medium shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`question-${currentQ.id}`}
                        checked={isSelected}
                        onChange={() => {}}
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-bold text-slate-400 w-6">{key}.</span>
                      <span className="text-sm">{String(label)}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {(currentQ.type === 'short_answer' || currentQ.type === 'essay') && (
              <div className="space-y-2">
                <textarea
                  rows={currentQ.type === 'essay' ? 6 : 3}
                  value={answers[currentQ.id]?.text || ''}
                  onChange={e => onTextChange(currentQ.id, e.target.value)}
                  onBlur={() => onTextBlur(currentQ.id)}
                  placeholder={t("ui.typeYourResponseHereAutosavesWhenClicking")}
                  className="w-full p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-slate-800"
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-6 border-t border-slate-100">
        <Button
          variant="outline"
          disabled={currentIndex === 0}
          onClick={onPrev}
          className="flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {" " + t("ui.previous")}
        </Button>

        <Button
          variant="primary"
          disabled={currentIndex === totalQuestions - 1}
          onClick={onNext}
          className="flex items-center gap-1.5"
        >
          {t("ui.next") + " "}<ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </Button>
      </div>
    </div>
  );
};
