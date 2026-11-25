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
    bgClass = 'bg-slate-50 dark:bg-surface text-muted border-border opacity-70';
  } else {
    switch (event.event_type) {
      case 'assignment_due':
        bgClass = 'bg-amber-100 dark:bg-amber-900/30 text-amber-900 dark:text-amber-400 border-amber-300 dark:border-amber-900/50';
        break;
      case 'quiz_due':
        bgClass = 'bg-red-100 dark:bg-red-900/30 text-red-900 dark:text-red-400 border-red-300 dark:border-red-900/50';
        break;
      case 'quiz_start':
        bgClass = 'bg-purple-100 dark:bg-purple-900/30 text-purple-900 dark:text-purple-400 border-purple-300 dark:border-purple-900/50';
        break;
      case 'announcement':
        bgClass = 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-400 border-blue-300 dark:border-blue-900/50';
        break;
      default:
        bgClass = 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-400 border-emerald-300 dark:border-emerald-900/50';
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
      className={`block px-1.5 py-1 mb-1 rounded text-xs font-medium border truncate transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-1 dark:focus:ring-offset-surface ${bgClass}`}
      title={`${event.title} - ${timeString}`}
    >
      <div className="flex items-center gap-1">
        <EventIcon className="w-3 h-3 shrink-0" />
        <span className="truncate">{timeString} {event.title}</span>
      </div>
    </Link>
  );
};
