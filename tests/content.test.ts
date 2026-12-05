import { describe, it, expect, vi } from 'vitest';
vi.mock('astro:content', () => ({ getCollection: async () => [] }));
const { scheduleForDayRow, weekRows } = await import('../src/lib/content');

describe('weekly class rows', () => {
  it('drops a pure day prefix', () => expect(scheduleForDayRow('Every Monday, Wednesday and Friday · Between Maghrib and Isha · One hour session')).toBe('Between Maghrib and Isha · One hour session'));
  it('keeps nth-weekday info', () => expect(scheduleForDayRow('Every 2nd Wednesday of the month · 6:00 PM - 8:00 PM')).toBe('Every 2nd Wednesday of the month · 6:00 PM - 8:00 PM'));
  it('groups by day, Sunday first', () => {
    const rows = weekRows([
      { data: { title: 'Q', schedule: 'Every Monday and Friday · x', days: ['mon', 'fri'] } },
      { data: { title: 'A', schedule: 'Every Sunday · y', days: ['sun'] } },
    ]);
    expect(rows.map((r) => r.day)).toEqual(['Sunday', 'Monday', 'Friday']);
    expect(rows[1].items).toEqual([{ title: 'Q', when: 'x' }]);
  });
});
