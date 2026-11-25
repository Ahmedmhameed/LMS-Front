import { formatDateTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface CalendarHeaderProps {
  currentDate: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  isLoading?: boolean;
}

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentDate,
  onPrevMonth,
  onNextMonth,
  onToday,
  isLoading
}) => {
  const { t } = useTranslation();
  const monthYear = formatDateTime(currentDate, { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-surface rounded-xl border border-border p-4 shadow-sm mb-6">
      <div className="flex items-center gap-3 w-full sm:w-auto">
        <div className="p-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
          <CalendarIcon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-text leading-tight flex items-center gap-2">
            {monthYear}
            {isLoading && (
              <span className="w-4 h-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin ms-2"></span>
            )}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <button
          onClick={onPrevMonth}
          className="p-2 border border-border rounded-lg text-slate-600 dark:text-slate-300 hover:bg-surface-hover transition"
          aria-label={t("ui.previousMonth")}
        >
          <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
        </button>
        <button
          onClick={onToday}
          className="px-4 py-2 bg-slate-100 dark:bg-surface-active text-slate-700 dark:text-slate-200 font-medium text-sm rounded-lg hover:bg-slate-200 dark:hover:bg-surface-elevated transition"
        >
          {t("ui.today")}
        </button>
        <button
          onClick={onNextMonth}
          className="p-2 border border-border rounded-lg text-slate-600 dark:text-slate-300 hover:bg-surface-hover transition"
          aria-label={t("ui.nextMonth")}
        >
          <ChevronRight className="w-5 h-5 rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
