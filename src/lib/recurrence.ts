// L1 recurrence + expiry helpers. Pure functions; unit-tested in tests/recurrence.test.ts.
import { addDays, parseYmd, weekdayOf, WEEKDAYS, WEEKDAY_NAMES, ymdInTz, minutesInTz, type YMD, type Weekday } from './dates';

export type Recurrence = 'none' | 'weekly' | 'monthly-nth-weekday' | 'monthly-day';
export interface RecurrenceRule {
  weekday?: Weekday;
  nth?: number; // 1-4, or -1 for "last"
  day?: number; // 1-31 for monthly-day
}
export interface Schedulable {
  start: Date;
  end?: Date | null;
  recurrence?: Recurrence;
  recurrenceRule?: RecurrenceRule | null;
  recurrenceUntil?: Date | string | null;
  expires?: Date | string | null;
}

const ordinal = (n: number) => (n === -1 ? 'last' : n + (['th', 'st', 'nd', 'rd'][((n % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th'));

/** Date-times (start/end) → their calendar day in Central time. */
const toYmd = (v: Date | string): YMD => (typeof v === 'string' ? v.slice(0, 10) : ymdInTz(v));
/** Date-only fields (expires, recurrenceUntil, publish date) are parsed as UTC midnight: read the UTC day. */
export const dateOnly = (v: Date | string): YMD => (typeof v === 'string' ? v.slice(0, 10) : v.toISOString().slice(0, 10));

/** Date of the nth weekday (0=Sun) in a month. nth=-1 means last. Returns null if it doesn't exist (e.g. 5th). */
export function nthWeekdayOfMonth(y: number, m: number, weekday: number, nth: number): YMD | null {
  const pad = (n: number) => String(n).padStart(2, '0');
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  if (nth === -1) {
    const last = `${y}-${pad(m)}-${pad(daysInMonth)}`;
    return addDays(last, -((weekdayOf(last) - weekday + 7) % 7));
  }
  const first = `${y}-${pad(m)}-01`;
  const d = 1 + ((weekday - weekdayOf(first) + 7) % 7) + (nth - 1) * 7;
  return d <= daysInMonth ? `${y}-${pad(m)}-${pad(d)}` : null;
}

/** First date on or after `from` (and on or after the series start) that matches the rule. */
export function nextOccurrence(item: Schedulable, from: YMD): YMD | null {
  const startDay = toYmd(item.start);
  const rec = item.recurrence ?? 'none';
  const until = item.recurrenceUntil ? dateOnly(item.recurrenceUntil) : null;
  const base = from > startDay ? from : startDay;

  let found: YMD | null = null;
  if (rec === 'none') {
    const endDay = item.end ? toYmd(item.end) : startDay;
    return endDay >= from ? startDay : null;
  } else if (rec === 'weekly') {
    const wd = item.recurrenceRule?.weekday ? WEEKDAYS.indexOf(item.recurrenceRule.weekday) : weekdayOf(startDay);
    found = addDays(base, (wd - weekdayOf(base) + 7) % 7);
  } else if (rec === 'monthly-nth-weekday') {
    const wd = item.recurrenceRule?.weekday ? WEEKDAYS.indexOf(item.recurrenceRule.weekday) : weekdayOf(startDay);
    const nth = item.recurrenceRule?.nth ?? Math.ceil(parseYmd(startDay).d / 7);
    let { y, m } = parseYmd(base);
    for (let i = 0; i < 24 && !found; i++) {
      const c = nthWeekdayOfMonth(y, m, wd, nth);
      if (c && c >= base) found = c;
      if (++m > 12) { m = 1; y++; }
    }
  } else if (rec === 'monthly-day') {
    const day = item.recurrenceRule?.day ?? parseYmd(startDay).d;
    let { y, m } = parseYmd(base);
    const pad = (n: number) => String(n).padStart(2, '0');
    for (let i = 0; i < 24 && !found; i++) {
      const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
      if (day <= dim) {
        const c = `${y}-${pad(m)}-${pad(day)}`;
        if (c >= base) found = c;
      }
      if (++m > 12) { m = 1; y++; }
    }
  }
  if (found && until && found > until) return null;
  return found;
}

/** Last day the item should be listed: explicit `expires`, else the day after end/start (one-off), else recurrenceUntil + 1. */
export function expiryDate(item: Schedulable): YMD | null {
  if (item.expires) return dateOnly(item.expires);
  const rec = item.recurrence ?? 'none';
  if (rec !== 'none') return item.recurrenceUntil ? addDays(dateOnly(item.recurrenceUntil), 1) : null;
  return addDays(toYmd(item.end ?? item.start), 1);
}

/** PRD F1: hidden when expires < today. */
export function isExpired(item: Pick<Schedulable, 'expires'> & Partial<Schedulable>, today: YMD): boolean {
  const e = item.start ? expiryDate(item as Schedulable) : item.expires ? dateOnly(item.expires) : null;
  return e !== null && e < today;
}

/** Human rule text, e.g. "Every 3rd Saturday of the month". */
export function recurrenceText(item: Schedulable): string | null {
  const rec = item.recurrence ?? 'none';
  const startDay = toYmd(item.start);
  const wdIdx = item.recurrenceRule?.weekday ? WEEKDAYS.indexOf(item.recurrenceRule.weekday) : weekdayOf(startDay);
  const wd = WEEKDAY_NAMES[wdIdx];
  if (rec === 'weekly') return `Every ${wd}`;
  if (rec === 'monthly-nth-weekday') return `Every ${ordinal(item.recurrenceRule?.nth ?? Math.ceil(parseYmd(startDay).d / 7))} ${wd} of the month`;
  if (rec === 'monthly-day') return `Monthly on the ${ordinal(item.recurrenceRule?.day ?? parseYmd(startDay).d)}`;
  return null;
}

/** Start/end wall-clock minutes of the event, in the masjid's time zone. */
export function timeRange(item: Schedulable): { start: number; end: number | null } {
  return { start: minutesInTz(item.start), end: item.end ? minutesInTz(item.end) : null };
}
