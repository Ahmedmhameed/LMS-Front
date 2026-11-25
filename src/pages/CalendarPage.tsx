import { useTranslation } from "react-i18next";
import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { callApi } from '../api/client';
import type { CalendarEvent } from '../types';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import { getCalendarGrid, formatDateString } from '../lib/calendar/calendarGrid';
import { CalendarHeader } from '../components/calendar/CalendarHeader';
import { CalendarGrid } from '../components/calendar/CalendarGrid';
import { MobileSelectedDayList } from '../components/calendar/MobileSelectedDayList';

export const CalendarPage: React.FC = () => {
  const { t } = useTranslation();
  const { token, user } = useAuth();
  const isTeacher = user?.roles?.includes('teacher') || user?.roles?.includes('admin');
  const queryClient = useQueryClient();

  const [currentDate, setCurrentDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });

  const [showModal, setShowModal] = useState(false);
  const [courseId, setCourseId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startsAt, setStartsAt] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Generate the grid cells to figure out exactly what date range to request
  const days = useMemo(() => getCalendarGrid(year, month), [year, month]);
  
  const fromDateStr = days.length > 0 ? formatDateString(days[0].date) : '';
  const toDateStr = days.length > 0 ? formatDateString(days[days.length - 1].date) : '';

  const { data: events = [], isLoading: loadingEvents, isFetching } = useQuery({
    queryKey: ['calendar', year, month],
    queryFn: async () => {
      const res = await callApi('GET', `/calendar?from=${fromDateStr}&to=${toDateStr}`, { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as CalendarEvent[];
    },
    enabled: !!token && !!fromDateStr && !!toDateStr,
  });

  const { data: teacherCourses = [], isLoading: loadingCourses } = useQuery({
    queryKey: ['teacher-courses', user?.roles?.includes('admin') ? 'admin' : 'teacher'],
    queryFn: async () => {
      const res = await callApi('GET', user?.roles?.includes('admin') ? '/courses' : '/teacher/courses', { token });
      if (res.error) throw new Error(res.error);
      return (res.data || []) as Array<{ id: number; name: string }>;
    },
    enabled: !!token && isTeacher,
  });

  const activeCourseId = courseId || (teacherCourses.length > 0 ? String(teacherCourses[0].id) : '');

  const createEventMut = useMutation({
    mutationFn: async () => {
      if (!token || !activeCourseId || !title.trim() || !startsAt) throw new Error(t("communication.missingData"));
      const res = await callApi('POST', `/courses/${activeCourseId}/events`, {
        token,
        body: { title, description, starts_at: startsAt },
      });
      if (res.error) throw new Error(res.error);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      setShowModal(false);
      setTitle('');
      setDescription('');
      toast.success(t("ui.eventAddedToCalendar"));
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    createEventMut.mutate();
  };

  const handlePrevMonth = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setMonth(next.getMonth() - 1);
      return next;
    });
  };

  const handleNextMonth = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      next.setMonth(next.getMonth() + 1);
      return next;
    });
  };

  const handleToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const selectedDayEvents = useMemo(() => {
    return events.filter((evt) => {
      const eDate = new Date(evt.starts_at);
      return (
        eDate.getFullYear() === selectedDate.getFullYear() &&
        eDate.getMonth() === selectedDate.getMonth() &&
        eDate.getDate() === selectedDate.getDate()
      );
    });
  }, [events, selectedDate]);

  if (isTeacher && loadingCourses) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header (moved button to header slightly) */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text">{t("ui.academicCalendar")}</h1>
          <p className="text-sm text-muted mt-0.5">{t("ui.manageYourDeadlinesAndEvents")}</p>
        </div>
        {isTeacher && (
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <Plus className="w-4 h-4" /> {t("ui.addEvent")}
          </button>
        )}
      </div>

      <CalendarHeader
        currentDate={currentDate}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onToday={handleToday}
        isLoading={isFetching && !loadingEvents}
      />

      {loadingEvents ? (
        <div className="flex items-center justify-center min-h-[40vh] bg-surface rounded-xl border border-border shadow-sm">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          <CalendarGrid
            days={days}
            events={events}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
          />
          
          <div className="sm:hidden">
            <MobileSelectedDayList date={selectedDate} events={selectedDayEvents} />
          </div>
        </>
      )}

      {/* Teacher Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleCreateEvent} className="bg-surface-elevated rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border dark:border-border">
            <h3 className="text-xl font-bold text-text">{t("ui.addCustomCourseEvent")}</h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.targetCourse")}</label>
                <select
                  value={activeCourseId}
                  onChange={e => setCourseId(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 dark:border-border rounded-lg text-sm bg-surface-active dark:text-text"
                >
                  <option value="" disabled>{t("ui.selectACourse2")}</option>
                  {teacherCourses.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} {t("ui.id2") + " "}{c.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.eventTitle")}</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder={t("ui.eGLiveQAWebinar")}
                  className="w-full p-2.5 border border-slate-300 dark:border-border rounded-lg text-sm bg-surface-active dark:text-text placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.dateTime")}</label>
                <input
                  type="datetime-local"
                  required
                  value={startsAt}
                  onChange={e => setStartsAt(e.target.value)}
                  className="w-full p-2.5 border border-slate-300 dark:border-border rounded-lg text-sm bg-surface-active dark:text-text"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-secondary block mb-1">{t("ui.description")}</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder={t("ui.eventDetails")}
                  className="w-full p-2.5 border border-slate-300 dark:border-border rounded-lg text-sm bg-surface-active dark:text-text placeholder-slate-400 dark:placeholder-slate-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-border">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-slate-300 dark:border-border text-slate-600 dark:text-slate-300 rounded-lg text-xs font-medium hover:bg-surface-hover"
              >
                {t("ui.cancel")}
              </button>
              <button
                type="submit"
                disabled={createEventMut.isPending}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {createEventMut.isPending ? t("ui.saving") : t("ui.addEvent")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
