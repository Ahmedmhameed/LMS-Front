import { formatDate, formatTime } from "../i18n/format";
import { useTranslation } from "react-i18next";
import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { callApi } from '../api/client';
import type { CalendarEvent } from '../types';
import { Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface UpcomingEventsWidgetProps {
  limit?: number;
}

export const UpcomingEventsWidget: React.FC<UpcomingEventsWidgetProps> = ({ limit = 4 }) => {
  const { t } = useTranslation();
  const { token } = useAuth();
  
  const { data: events = [], isLoading: loading } = useQuery({
    queryKey: ['calendar', 'upcoming'],
    queryFn: async () => {
      const res = await callApi('GET', '/calendar', { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as CalendarEvent[];
    },
    enabled: !!token,
    select: (data) => data.slice(0, limit),
  });

  if (loading) return null;

  return (
    <div className="bg-surface rounded-xl border border-border p-5 shadow-sm space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-text text-base flex items-center gap-2">
          <Calendar className="w-4 h-4 text-action-link dark:text-action-link" /> {" " + t("ui.upcomingDeadlinesEvents")}
        </h3>
        <Link to="/calendar" className="text-xs text-action-link dark:text-action-link font-semibold hover:underline flex items-center gap-1">
          {t("ui.viewAll2") + " "}<ArrowRight className="w-3 h-3 rtl:rotate-180" />
        </Link>
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-text-muted dark:text-subtle italic">{t("ui.noUpcomingDeadlinesOrScheduledEvents")}</p>
      ) : (
        <div className="space-y-2.5">
          {events.map(evt => {
            const date = new Date(evt.starts_at);
            return (
              <div key={evt.id} className="p-3 bg-surface-muted dark:bg-surface-elevated rounded-lg border border-tone-100 dark:border-border-subtle flex justify-between items-center text-xs">
                <div>
                  <span className="font-semibold text-text block truncate max-w-[200px]">{evt.title}</span>
                  <span className="text-[10px] text-text-muted dark:text-subtle">{evt.course_name}</span>
                </div>
                <div className="text-end text-muted font-mono text-[11px]">
                  <div>{formatDate(date, { month: 'short', day: 'numeric' })}</div>
                  <div className="text-[10px] text-text-muted dark:text-subtle">{formatTime(date, { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
