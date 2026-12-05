import { describe, it, expect } from 'vitest';
import { nextOccurrence, nthWeekdayOfMonth, expiryDate, isExpired, recurrenceText } from '../src/lib/recurrence';
import { addDays, zonedInstant, ymdInTz, isoLocal } from '../src/lib/dates';

const food = {
  start: new Date('2026-12-19T10:00:00-06:00'),
  end: new Date('2026-12-19T12:00:00-06:00'),
  recurrence: 'monthly-nth-weekday' as const,
  recurrenceRule: { weekday: 'sat' as const, nth: 3 },
};

describe('nthWeekdayOfMonth', () => {
  it('3rd Saturday of Dec 2026 is the 19th', () => expect(nthWeekdayOfMonth(2026, 12, 6, 3)).toBe('2026-12-19'));
  it('3rd Saturday of Jan 2027 is the 16th', () => expect(nthWeekdayOfMonth(2027, 1, 6, 3)).toBe('2027-01-16'));
  it('2nd Wednesday of Jan 2027 is the 13th', () => expect(nthWeekdayOfMonth(2027, 1, 3, 2)).toBe('2027-01-13'));
  it('last Friday of Feb 2027 is the 26th', () => expect(nthWeekdayOfMonth(2027, 2, 5, -1)).toBe('2027-02-26'));
  it('no 5th Monday in Feb 2027', () => expect(nthWeekdayOfMonth(2027, 2, 1, 5)).toBeNull());
});

describe('nextOccurrence', () => {
  it('Food Distribution from Dec 5 2026 → Sat Dec 19', () => expect(nextOccurrence(food, '2026-12-05')).toBe('2026-12-19'));
  it('on the day itself it is still that day', () => expect(nextOccurrence(food, '2026-12-19')).toBe('2026-12-19'));
  it('the day after rolls to January', () => expect(nextOccurrence(food, '2026-12-20')).toBe('2027-01-16'));
  it('respects recurrenceUntil', () => expect(nextOccurrence({ ...food, recurrenceUntil: '2027-01-01' }, '2026-12-20')).toBeNull());
  it('weekly', () => expect(nextOccurrence({ start: new Date('2026-11-01T10:30:00-05:00'), recurrence: 'weekly', recurrenceRule: { weekday: 'sun' } }, '2026-12-05')).toBe('2026-12-06'));
  it('monthly-day skips short months', () =>
    expect(nextOccurrence({ start: new Date('2027-01-31T10:00:00-06:00'), recurrence: 'monthly-day', recurrenceRule: { day: 31 } }, '2027-02-01')).toBe('2027-03-31'));
  it('one-off in the past → null', () => expect(nextOccurrence({ start: new Date('2026-11-14T18:00:00-06:00') }, '2026-12-05')).toBeNull());
  it('one-off in the future → its date', () => expect(nextOccurrence({ start: new Date('2027-01-02T18:00:00-06:00') }, '2026-12-05')).toBe('2027-01-02'));
  it('late-evening Central start keeps its Central date', () => expect(nextOccurrence({ start: new Date('2027-01-02T21:30:00-06:00') }, '2026-12-05')).toBe('2027-01-02'));
});

describe('expiry', () => {
  const dinner = { start: new Date('2026-11-14T18:00:00-06:00'), end: new Date('2026-11-14T21:00:00-06:00') };
  it('defaults to the day after end', () => expect(expiryDate(dinner)).toBe('2026-11-15'));
  it('explicit expires wins', () => expect(expiryDate({ ...dinner, expires: '2026-12-01' })).toBe('2026-12-01'));
  it('recurring with no until never expires', () => expect(expiryDate(food)).toBeNull());
  it('hidden only when expires < today', () => {
    expect(isExpired(dinner, '2026-11-15')).toBe(false);
    expect(isExpired(dinner, '2026-11-16')).toBe(true);
    expect(isExpired(food, '2030-01-01')).toBe(false);
  });
  it('date-only expires parsed as a Date keeps its calendar day', () => {
    const e = { start: new Date('2025-12-20T10:00:00-06:00'), expires: new Date('2025-12-21') };
    expect(expiryDate(e)).toBe('2025-12-21');
    expect(isExpired(e, '2025-12-21')).toBe(false);
    expect(isExpired(e, '2025-12-22')).toBe(true);
  });
  it('announcement without expires never expires', () => expect(isExpired({ expires: null }, '2030-01-01')).toBe(false));
});

describe('recurrenceText', () => {
  it('3rd Saturday', () => expect(recurrenceText(food)).toBe('Every 3rd Saturday of the month'));
  it('2nd Wednesday', () => expect(recurrenceText({ start: new Date('2027-01-13T18:00:00-06:00'), recurrence: 'monthly-nth-weekday', recurrenceRule: { weekday: 'wed', nth: 2 } })).toBe('Every 2nd Wednesday of the month'));
  it('one-off has none', () => expect(recurrenceText({ start: new Date() })).toBeNull());
});

describe('dates', () => {
  it('addDays crosses year', () => expect(addDays('2026-12-31', 1)).toBe('2027-01-01'));
  it('zonedInstant handles DST (CDT in July)', () => expect(zonedInstant('2026-07-01', 600).toISOString()).toBe('2026-07-01T15:00:00.000Z'));
  it('zonedInstant handles CST in December', () => expect(zonedInstant('2026-12-05', 600).toISOString()).toBe('2026-12-05T16:00:00.000Z'));
  it('isoLocal gives CST/CDT offsets', () => {
    expect(isoLocal('2026-12-19', 600)).toBe('2026-12-19T10:00:00-06:00');
    expect(isoLocal('2027-07-17', 600)).toBe('2027-07-17T10:00:00-05:00');
  });
  it('ymdInTz uses Central time', () => expect(ymdInTz(new Date('2026-12-06T03:00:00Z'))).toBe('2026-12-05'));
});
