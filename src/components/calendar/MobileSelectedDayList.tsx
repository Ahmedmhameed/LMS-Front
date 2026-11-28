import { formatDate, formatTime } from "../../i18n/format";
import { useTranslation } from "react-i18next";
import React from 'react';
import { Link } from 'react-router-dom';
import type { CalendarEvent } from '../../types';
import { getEventStatus } from '../../lib/calendar/calendarGrid';
import { BookOpen, Clock, Megaphone, CheckCircle2 } from 'lucide-react';

interface MobileSelectedDayListProps {
  date: Date;
  events: CalendarEvent[];
}

export const MobileSelectedDayList: React.FC<MobileSelectedDayListProps> = ({ date, events }) => {
  const { t } = useTranslation();
  if (events.length === 0) {
    return (
      <div className="p-6 text-center bg-surface rounded-xl border border-dashed border-tone-300 dark:border-border mt-4">
        <p className="text-muted text-sm">{t("communication.noEventsOn", { date: formatDate(date, { month: "long", day: "numeric" }) })}</p>
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      <h3 className="font-bold text-text text-lg px-1">
        {t("communication.eventsOn", { date: formatDate(date, { month: "long", day: "numeric" }) })}
      </h3>
      <div className="space-y-3">
        {events.map((evt) => {
          const status = getEventStatus(evt.starts_at);
          const eventDate = new Date(evt.starts_at);
          
          let badgeStyle = 'bg-success-100 dark:bg-success-900/30 text-success-900 dark:text-success-400 border-success-300 dark:border-success-900/50';
          if (evt.event_type === 'assignment_due') {
            badgeStyle = 'bg-warning-100 dark:bg-warning-900/30 text-warning-900 dark:text-warning-400 border-warning-300 dark:border-warning-900/50';
          } else if (evt.event_type === 'quiz_due') {
            badgeStyle = 'bg-danger-100 dark:bg-danger-900/30 text-danger-900 dark:text-danger-400 border-danger-300 dark:border-danger-900/50';
          } else if (evt.event_type === 'quiz_start') {
            badgeStyle = 'bg-brand-100 dark:bg-brand-900/30 text-brand-900 dark:text-brand-400 border-brand-300 dark:border-brand-900/50';
          } else if (evt.event_type === 'announcement') {
            badgeStyle = 'bg-brand-100 dark:bg-brand-900/30 text-brand-900 dark:text-action-link border-brand-300 dark:border-brand-900/50';
          }

          const EventIcon =
            evt.event_type === 'assignment_due' ? BookOpen :
            evt.event_type === 'quiz_due' || evt.event_type === 'quiz_start' ? Clock :
            evt.event_type === 'announcement' ? Megaphone : CheckCircle2;

          return (
            <Link
              key={evt.id}
              to={evt.url}
              className={`block bg-surface rounded-xl border p-4 shadow-sm hover:border-brand-400 transition focus:outline-none focus:ring-2 focus:ring-focus ${
                status === 'past' ? 'opacity-75 border-border' : 'border-border'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase ${badgeStyle}`}>
                    <EventIcon className="w-3 h-3" /> {evt.event_type.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-xs font-mono text-muted flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatTime(eventDate, { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              <h4 className="font-bold text-text">{evt.title}</h4>
              <p className="text-xs text-action-link dark:text-action-link font-medium mt-1">{evt.course_name}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
