import { formatTime } from "../../i18n/format";
import React from 'react';
import { Link } from 'react-router-dom';
import type { CalendarEvent } from '../../types';
import { getEventStatus } from '../../lib/calendar/calendarGrid';
import { BookOpen, Clock, Megaphone, CheckCircle2 } from 'lucide-react';

interface CalendarEventChipProps {
  event: CalendarEvent;
}

export const CalendarEventChip: React.FC<CalendarEventChipProps> = ({ event }) => {
  const status = getEventStatus(event.starts_at);
  const eventDate = new Date(event.starts_at);

  let bgClass: string;
  
  if (status === 'past') {
    bgClass = 'bg-surface-muted dark:bg-surface text-muted border-border opacity-70';
  } else {
    switch (event.event_type) {
      case 'assignment_due':
        bgClass = 'bg-warning-100 dark:bg-warning-900/30 text-warning-900 dark:text-warning-400 border-warning-300 dark:border-warning-900/50';
        break;
      case 'quiz_due':
        bgClass = 'bg-danger-100 dark:bg-danger-900/30 text-danger-900 dark:text-danger-400 border-danger-300 dark:border-danger-900/50';
        break;
      case 'quiz_start':
        bgClass = 'bg-brand-100 dark:bg-brand-900/30 text-brand-900 dark:text-brand-400 border-brand-300 dark:border-brand-900/50';
        break;
      case 'announcement':
        bgClass = 'bg-brand-100 dark:bg-brand-900/30 text-brand-900 dark:text-action-link border-brand-300 dark:border-brand-900/50';
        break;
      default:
        bgClass = 'bg-success-100 dark:bg-success-900/30 text-success-900 dark:text-success-400 border-success-300 dark:border-success-900/50';
        break;
    }
  }

  const EventIcon =
    event.event_type === 'assignment_due' ? BookOpen :
    event.event_type === 'quiz_due' || event.event_type === 'quiz_start' ? Clock :
    event.event_type === 'announcement' ? Megaphone : CheckCircle2;

  const timeString = formatTime(eventDate, { hour: '2-digit', minute: '2-digit' });

  return (
    <Link
      to={event.url}
      className={`block px-1.5 py-1 mb-1 rounded text-xs font-medium border truncate transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-1 dark:focus:ring-offset-surface ${bgClass}`}
      title={`${event.title} - ${timeString}`}
    >
      <div className="flex items-center gap-1">
        <EventIcon className="w-3 h-3 shrink-0" />
        <span className="truncate">{timeString} {event.title}</span>
      </div>
    </Link>
  );
};
