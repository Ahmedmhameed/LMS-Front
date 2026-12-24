import { assessmentLabel } from "../../i18n/assessmentLabels";
import { useTranslation } from "react-i18next";
import type { Question } from '../../types';

interface QuestionRendererProps {
  question: Question;
  answer?: {
    answer_text: string | null;
    selected_option: string | null;
  };
  onChange: (answer: { answer_text: string | null; selected_option: string | null }) => void;
  disabled?: boolean;
}

export function QuestionRenderer({ question, answer, onChange, disabled }: QuestionRendererProps) {
  const { t } = useTranslation();
  const currentAnswer = answer ?? { answer_text: null, selected_option: null };

  const handleSelectOption = (option: string) => {
    onChange({ selected_option: option, answer_text: null });
  };

  const handleTextChange = (text: string) => {
    onChange({ answer_text: text, selected_option: null });
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-5 space-y-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-brand-500/10 text-action-link dark:text-action-link border border-brand-500/20">
              {assessmentLabel(t, question.type)}
            </span>
            <span className="text-xs text-muted">{question.points} {" " + t("ui.pts")}</span>
            {question.difficulty && (
              <span className="text-xs text-muted capitalize">{question.difficulty}</span>
            )}
          </div>
          <p className="text-text font-medium">{question.prompt}</p>
        </div>
      </div>

      {question.type === 'mcq' && question.options && (
        <div className="space-y-2">
          {Array.isArray(question.options) ? (
            question.options.length > 0 ? (
              question.options.map((option, idx) => {
                const optionKey = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={disabled}
                    onClick={() => handleSelectOption(optionKey)}
                    className={`w-full text-start px-4 py-3 rounded-lg border text-sm transition-colors ${
                      currentAnswer.selected_option === optionKey
                        ? 'bg-brand-500/10 border-brand-500/40 text-action-link dark:text-brand-300 font-medium'
                        : 'bg-surface-muted dark:bg-surface-muted border-border text-secondary hover:border-tone-300 dark:hover:border-tone-700'
                    } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <span className="font-mono font-bold me-2">{optionKey}.</span>
                    {option}
                  </button>
                );
              })
            ) : (
              <p className="text-sm text-muted">{t("ui.noOptionsProvidedForThisQuestion")}</p>
            )
          ) : (
            Object.entries(question.options).length > 0 ? (
              Object.entries(question.options).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleSelectOption(key)}
                  className={`w-full text-start px-4 py-3 rounded-lg border text-sm transition-colors ${
                    currentAnswer.selected_option === key
                      ? 'bg-brand-500/10 border-brand-500/40 text-action-link dark:text-brand-300 font-medium'
                      : 'bg-surface-muted dark:bg-surface-muted border-border text-secondary hover:border-tone-300 dark:hover:border-tone-700'
                  } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span className="font-mono font-bold me-2">{key}.</span>
                  {value}
                </button>
              ))
            ) : (
              <p className="text-sm text-muted">{t("ui.noOptionsProvidedForThisQuestion")}</p>
            )
          )}
        </div>
      )}

      {question.type === 'true_false' && (
        <div className="flex items-center gap-3">
          {['True', 'False'].map(option => (
            <button
              key={option}
              type="button"
              disabled={disabled}
              onClick={() => handleSelectOption(option)}
              className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                currentAnswer.selected_option === option
                  ? 'bg-brand-500/10 border-brand-500/40 text-action-link dark:text-brand-300 font-medium'
                  : 'bg-surface-muted dark:bg-surface-muted border-border text-secondary hover:border-tone-300 dark:hover:border-tone-700'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {(question.type === 'short_answer' || question.type === 'essay') && (
        <textarea
          value={currentAnswer.answer_text ?? ''}
          onChange={e => handleTextChange(e.target.value)}
          disabled={disabled}
          rows={question.type === 'essay' ? 6 : 3}
          placeholder={t("ui.typeYourAnswerHere")}
          className="w-full bg-surface-muted dark:bg-surface-muted border border-tone-300 dark:border-tone-800 rounded-lg px-4 py-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-focus/50 focus:border-brand-500 disabled:opacity-50"
        />
      )}
    </div>
  );
}
