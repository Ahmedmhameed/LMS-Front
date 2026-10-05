export interface CalendarDayInfo {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  dateString: string; // YYYY-MM-DD local format
}

export function getCalendarGrid(year: number, month: number): CalendarDayInfo[] {
  // month is 0-indexed (0 = Jan, 11 = Dec)
  const grid: CalendarDayInfo[] = [];
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  const startOffset = firstDayOfMonth.getDay(); // 0 = Sunday, 6 = Saturday
  const endOffset = 6 - lastDayOfMonth.getDay();

  const startDate = new Date(year, month, 1 - startOffset);
  const endDate = new Date(year, month + 1, endOffset);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const isCurrentMonth = currentDate.getMonth() === month;
    
    // Normalize date to 00:00:00 for accurate comparison
    const normDate = new Date(currentDate);
    normDate.setHours(0, 0, 0, 0);
    const isToday = normDate.getTime() === today.getTime();

    // Format YYYY-MM-DD securely for local time zone
    const y = normDate.getFullYear();
    const m = String(normDate.getMonth() + 1).padStart(2, '0');
    const d = String(normDate.getDate()).padStart(2, '0');
    const dateString = `${y}-${m}-${d}`;

    grid.push({
      date: new Date(normDate),
      isCurrentMonth,
      isToday,
      dateString,
    });

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return grid;
}

export function formatDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getEventStatus(startsAt: string): 'past' | 'today' | 'upcoming' {
  const eventDate = new Date(startsAt);
  const now = new Date();
  
  const eventDay = new Date(eventDate);
  eventDay.setHours(0, 0, 0, 0);
  
  const todayDay = new Date(now);
  todayDay.setHours(0, 0, 0, 0);

  if (eventDay.getTime() === todayDay.getTime()) {
    return 'today';
  }
  if (eventDay.getTime() < todayDay.getTime()) {
    return 'past';
  }
  return 'upcoming';
}
