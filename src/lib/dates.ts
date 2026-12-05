// Date helpers. All "calendar" logic runs in the masjid's time zone (America/Chicago),
// using plain YYYY-MM-DD strings so builds on a UTC server give the same answer.

export const TZ = 'America/Chicago';

export type YMD = string; // 'YYYY-MM-DD'

const pad = (n: number) => String(n).padStart(2, '0');

/** Calendar date of an instant, in the masjid's time zone. */
export function ymdInTz(d: Date, tz = TZ): YMD {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)!.value;
  return `${g('year')}-${g('month')}-${g('day')}`;
}

/** Minutes after midnight of an instant, in the masjid's time zone. */
export function minutesInTz(d: Date, tz = TZ): number {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d);
  return +p.find((x) => x.type === 'hour')!.value * 60 + +p.find((x) => x.type === 'minute')!.value;
}

export function parseYmd(s: YMD): { y: number; m: number; d: number } {
  const [y, m, d] = s.split('-').map(Number);
  return { y, m, d };
}

export function addDays(s: YMD, n: number): YMD {
  const { y, m, d } = parseYmd(s);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** 0 = Sunday … 6 = Saturday */
export function weekdayOf(s: YMD): number {
  const { y, m, d } = parseYmd(s);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;
export type Weekday = (typeof WEEKDAYS)[number];
export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Offset of `tz` from UTC in minutes at the given UTC instant (e.g. -360 for CST). */
function tzOffsetMinutes(utc: Date, tz: string): number {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric',
  }).formatToParts(utc);
  const g = (t: string) => +p.find((x) => x.type === t)!.value;
  const asUtc = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
  return Math.round((asUtc - utc.getTime()) / 60000);
}

/** The instant for a wall-clock time (minutes after midnight) on a date in `tz`. DST-safe. */
export function zonedInstant(date: YMD, minutes: number, tz = TZ): Date {
  const { y, m, d } = parseYmd(date);
  const guess = new Date(Date.UTC(y, m - 1, d, 0, minutes));
  const off1 = tzOffsetMinutes(guess, tz);
  const t1 = new Date(guess.getTime() - off1 * 60000);
  const off2 = tzOffsetMinutes(t1, tz);
  return off1 === off2 ? t1 : new Date(guess.getTime() - off2 * 60000);
}

export function fmtTime(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${pad(m % 60)} ${h < 12 ? 'AM' : 'PM'}`;
}

/** "Sat, Dec 19" */
export function fmtShort(s: YMD): string {
  const { y, m, d } = parseYmd(s);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "Saturday, December 19, 2026" */
export function fmtLong(s: YMD): string {
  const { y, m, d } = parseYmd(s);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** "December 2026" style or "March 23, 2025" */
export function fmtDate(s: YMD): string {
  const { y, m, d } = parseYmd(s);
  return new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(Date.UTC(y, m - 1, d)));
}

/** Today (build or request time) in the masjid's time zone. BUILD_DATE=YYYY-MM-DD overrides for testing. */
export function today(): YMD {
  const o = typeof process !== 'undefined' ? process.env?.BUILD_DATE : undefined;
  return o && /^\d{4}-\d{2}-\d{2}$/.test(o) ? o : ymdInTz(new Date());
}

/** '2026-12-19', 600 → '2026-12-19T10:00:00-06:00' (offset of the masjid's time zone on that date). */
export function isoLocal(date: YMD, minutes: number, tz = TZ): string {
  const inst = zonedInstant(date, minutes, tz);
  const { y, m, d } = parseYmd(date);
  const off = Math.round((Date.UTC(y, m - 1, d, 0, minutes) - inst.getTime()) / 60000);
  const sign = off < 0 ? '-' : '+';
  const a = Math.abs(off);
  return `${date}T${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:00${sign}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}
