import { useTranslation } from "react-i18next";
import { formatDate, formatNumber } from "../../i18n/format";
import React from 'react';
import type { CalendarEvent } from '../../types';
import type { CalendarDayInfo } from '../../lib/calendar/calendarGrid';
import { CalendarEventChip } from './CalendarEventChip';

interface CalendarGridProps {
  days: CalendarDayInfo[];
  events: CalendarEvent[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const WEEKDAY_DATES = Array.from({ length: 7 }, (_, day) => new Date(2024, 0, day + 7));

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  days,
  events,
  selectedDate,
  onSelectDate,
}) => {
  const { t } = useTranslation();
  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden shadow-sm">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 border-b border-border bg-slate-50 dark:bg-surface-elevated">
        {WEEKDAY_DATES.map((day) => (
          <div key={day.getDay()} className="py-3 text-center text-xs font-semibold text-muted uppercase tracking-wider">
            {formatDate(day, { weekday: "short" })}
          </div>
        ))}
      </div>

      {/* Grid Cells */}
      <div className="grid grid-cols-7 auto-rows-[minmax(80px,auto)] sm:auto-rows-[minmax(120px,auto)]">
        {days.map((dayInfo, index) => {
          // Find events for this day
          const dayEvents = events.filter((evt) => {
            const eDate = new Date(evt.starts_at);
            return (
              eDate.getFullYear() === dayInfo.date.getFullYear() &&
              eDate.getMonth() === dayInfo.date.getMonth() &&
              eDate.getDate() === dayInfo.date.getDate()
            );
          });

          const isSelected =
            selectedDate.getFullYear() === dayInfo.date.getFullYear() &&
            selectedDate.getMonth() === dayInfo.date.getMonth() &&
            selectedDate.getDate() === dayInfo.date.getDate();

          return (
            <div
              key={dayInfo.dateString + '-' + index}
              onClick={() => onSelectDate(dayInfo.date)}
              className={`min-h-[80px] sm:min-h-[120px] p-1 sm:p-2 border-b border-e border-slate-100 dark:border-border transition-colors cursor-pointer sm:cursor-default flex flex-col focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500 ${
                !dayInfo.isCurrentMonth ? 'bg-slate-50/50 dark:bg-surface-active/30' : 'bg-surface hover:bg-surface-hover'
              } ${isSelected ? 'ring-2 ring-inset ring-indigo-500 dark:ring-indigo-400 bg-indigo-50/30 dark:bg-indigo-500/10' : ''}`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectDate(dayInfo.date);
                }
              }}
              aria-label={t("communication.dayLabel", { date: formatDate(dayInfo.date, { dateStyle: "full" }), total: formatNumber(dayEvents.length) })}
            >
              <div className="flex justify-between items-start mb-1">
                <span
                  className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium ${
                    dayInfo.isToday
                      ? 'bg-indigo-600 text-white shadow-md'
                      : !dayInfo.isCurrentMonth
                      ? 'text-slate-400 dark:text-slate-500'
                      : 'text-secondary'
                  }`}
                >
                  {formatNumber(dayInfo.date.getDate())}
                </span>
                
                {/* Mobile event indicator dots */}
                {dayEvents.length > 0 && (
                  <div className="flex sm:hidden items-center gap-0.5 mt-1">
                    {dayEvents.slice(0, 3).map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    ))}
                    {dayEvents.length > 3 && <span className="text-[8px] text-slate-400 font-bold leading-none ms-0.5">+{dayEvents.length - 3}</span>}
                  </div>
                )}
              </div>

              {/* Desktop events list */}
              <div className="hidden sm:flex flex-col gap-1 overflow-y-auto max-h-[100px] flex-1">
                {dayEvents.map((evt) => (
                  <CalendarEventChip key={evt.id} event={evt} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
