import { describe, it, expect } from 'vitest';
import { buildIcs, icsLocal, rruleFor } from '../src/lib/ics';
describe('ics', () => {
  it('formats local time', () => expect(icsLocal('2026-12-11', 13 * 60 + 45)).toBe('20261211T134500'));
  it('rrules', () => {
    expect(rruleFor('monthly-nth-weekday', { weekday: 'sat', nth: 3 })).toBe('FREQ=MONTHLY;BYDAY=3SA');
    expect(rruleFor('weekly', { weekday: 'fri' }, '2027-06-01')).toBe('FREQ=WEEKLY;BYDAY=FR;UNTIL=20270601T235959Z');
    expect(rruleFor('none')).toBeUndefined();
  });
  it('escapes and uses CRLF', () => {
    const s = buildIcs([{ uid: 'a', title: 'A, B; C', start: '20261211T134500' }], new Date('2026-12-05T00:00:00Z'));
    expect(s).toContain(String.raw`SUMMARY:A\, B\; C` + '\r\n');
    expect(s).toContain('DTSTAMP:20261205T000000Z');
    expect(s.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
  });
});
