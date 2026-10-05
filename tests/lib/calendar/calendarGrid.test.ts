import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getCalendarGrid, formatDateString, getEventStatus } from '../../../src/lib/calendar/calendarGrid';

describe('calendarGrid utilities', () => {
  beforeEach(() => {
    // Mock current date to be 2026-09-15
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 15, 12, 0, 0)); // Month 8 is September
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('getCalendarGrid', () => {
    it('generates a grid for September 2026 (starts on Tuesday)', () => {
      // 2026-09-01 is a Tuesday, 30 days in September.
      // So the grid should have Sun (Aug 30) and Mon (Aug 31) as padding.
      const grid = getCalendarGrid(2026, 8);
      
      expect(grid.length).toBe(35); // 5 weeks * 7 days
      
      expect(grid[0].dateString).toBe('2026-08-30');
      expect(grid[0].isCurrentMonth).toBe(false);
      
      expect(grid[2].dateString).toBe('2026-09-01');
      expect(grid[2].isCurrentMonth).toBe(true);

      expect(grid[16].dateString).toBe('2026-09-15');
      expect(grid[16].isToday).toBe(true);
      expect(grid[16].isCurrentMonth).toBe(true);
    });

    it('generates a grid for February 2024 (Leap year, starts on Thursday)', () => {
      // 2024-02-01 is Thursday.
      // 29 days in Feb 2024.
      const grid = getCalendarGrid(2024, 1);
      
      expect(grid.length).toBe(35); // 5 weeks
      
      expect(grid[4].dateString).toBe('2024-02-01');
      expect(grid[32].dateString).toBe('2024-02-29');
      expect(grid[32].isCurrentMonth).toBe(true);
      
      expect(grid[33].dateString).toBe('2024-03-01');
      expect(grid[33].isCurrentMonth).toBe(false);
    });
  });

  describe('formatDateString', () => {
    it('formats dates properly with leading zeros', () => {
      const d = new Date(2026, 8, 5); // Sept 5, 2026
      expect(formatDateString(d)).toBe('2026-09-05');
    });
  });

  describe('getEventStatus', () => {
    it('returns "past" for previous days', () => {
      expect(getEventStatus('2026-09-14T10:00:00Z')).toBe('past');
    });

    it('returns "today" for current day', () => {
      // Note: we are relying on local timezone in the mock and original function
      expect(getEventStatus('2026-09-15T09:00:00Z')).toBe('today');
    });

    it('returns "upcoming" for future days', () => {
      expect(getEventStatus('2026-09-16T15:00:00Z')).toBe('upcoming');
    });
  });
});
