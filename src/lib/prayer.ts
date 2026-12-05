// Prayer times (PRD F3). ISNA calculation ported from reference/prayer-calc.js (PrayTimes.org method,
// Fajr/Isha 15°, Shafi Asr), verified against the masjid board on 2026-12-05. Runs at build and in the browser.

export const PRAYERS = [
  { key: 'fajr', en: 'Fajr', ar: 'الفجر' },
  { key: 'sunrise', en: 'Sunrise', ar: 'الشروق' },
  { key: 'dhuhr', en: 'Dhuhr', ar: 'الظهر' },
  { key: 'asr', en: 'Asr', ar: 'العصر' },
  { key: 'maghrib', en: 'Maghrib', ar: 'المغرب' },
  { key: 'isha', en: 'Isha', ar: 'العشاء' },
] as const;
export type PrayerKey = (typeof PRAYERS)[number]['key'];
export type IqamahKey = Exclude<PrayerKey, 'sunrise'>;
/** Minutes after midnight, local masjid time. */
export type Times = Record<PrayerKey, number>;

export interface CalcConfig { lat: number; lng: number; timezone: string; fajrAngle?: number; ishaAngle?: number }

/** UTC offset (hours) of `tz` at noon UTC on y-m-d. */
function tzOffsetHours(y: number, m: number, d: number, tz: string): number {
  const noon = new Date(Date.UTC(y, m - 1, d, 12));
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).formatToParts(noon);
  return +p.find((x) => x.type === 'hour')!.value - 12;
}

/** Adhan times for a calendar date (YYYY-MM-DD) at a location. */
export function calcTimes(ymd: string, c: CalcConfig): Times {
  const [y, m, day] = ymd.split('-').map(Number);
  const { lat, lng } = c;
  const fajrA = c.fajrAngle ?? 15, ishaA = c.ishaAngle ?? 15;
  const d2r = Math.PI / 180, r2d = 180 / Math.PI;
  const fix = (a: number, b: number) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
  const tz = tzOffsetHours(y, m, day, c.timezone);
  let Y = y, M = m;
  if (M <= 2) { Y -= 1; M += 12; }
  const A = Math.floor(Y / 100), B = 2 - A + Math.floor(A / 4);
  const jd = Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + day + B - 1524.5 - lng / (15 * 24);
  const sun = (t: number) => {
    const D = jd - 2451545 + t;
    const g = fix(357.529 + 0.98560028 * D, 360), q = fix(280.459 + 0.98564736 * D, 360);
    const L = fix(q + 1.915 * Math.sin(g * d2r) + 0.02 * Math.sin(2 * g * d2r), 360), e = 23.439 - 0.00000036 * D;
    const RA = fix(Math.atan2(Math.cos(e * d2r) * Math.sin(L * d2r), Math.cos(L * d2r)) * r2d, 360) / 15;
    return { decl: Math.asin(Math.sin(e * d2r) * Math.sin(L * d2r)) * r2d, eqt: q / 15 - fix(RA, 24) };
  };
  const fixh = (h: number) => fix(h, 24);
  const mid = (t: number) => fixh(12 - sun(t).eqt);
  const ang = (a: number, t: number, ccw?: boolean) => {
    const D = sun(t).decl;
    const T = (Math.acos((-Math.sin(a * d2r) - Math.sin(D * d2r) * Math.sin(lat * d2r)) / (Math.cos(D * d2r) * Math.cos(lat * d2r))) * r2d) / 15;
    return mid(t) + (ccw ? -T : T);
  };
  const asrA = (t: number) => { const D = sun(t).decl; return -Math.atan(1 / (1 + Math.tan(Math.abs(lat - D) * d2r))) * r2d; };
  let t: Record<PrayerKey, number> = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, maghrib: 18, isha: 18 };
  for (let i = 0; i < 2; i++) {
    const p = Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v / 24])) as Record<PrayerKey, number>;
    t = {
      fajr: ang(fajrA, p.fajr, true), sunrise: ang(0.833, p.sunrise, true), dhuhr: mid(p.dhuhr),
      asr: ang(asrA(p.asr), p.asr), maghrib: ang(0.833, p.maghrib), isha: ang(ishaA, p.isha),
    };
  }
  const out = {} as Times;
  for (const k of Object.keys(t) as PrayerKey[]) out[k] = Math.round(fixh(t[k] + tz - lng / 15) * 60);
  return out;
}

export const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

/** Iqamah from settings: fixed "HH:MM", or "+N" = N minutes after adhan. */
export function resolveIqamah(rule: string, adhan: number): number {
  return rule.startsWith('+') ? adhan + Number(rule.slice(1)) : toMin(rule);
}

export interface Row { key: PrayerKey; en: string; ar: string; adhan: number; iqamah: number | null }

export interface LiveData { [k: string]: { adhan: number; iq: number | null } }

/** Six rows for a day: calculated adhan, iqamah from settings, then live (FaithfulTimes) values override when present. */
export function dayRows(times: Times, iqamah: Record<IqamahKey, string>, live?: LiveData | null): Row[] {
  return PRAYERS.map(({ key, en, ar }) => {
    let adhan = times[key];
    let iq: number | null = key === 'sunrise' ? null : resolveIqamah(iqamah[key as IqamahKey], adhan);
    const l = live?.[key];
    if (l) { adhan = l.adhan; if (l.iq != null) iq = l.iq; else if (key !== 'sunrise') iq = resolveIqamah(iqamah[key as IqamahKey], adhan); }
    return { key, en, ar, adhan, iqamah: iq };
  });
}

/** Next prayer whose iqamah hasn't passed; after Isha it's tomorrow's Fajr. */
export function nextPrayer(rows: Row[], nowMin: number): { row: Row; minutes: number; tomorrow: boolean } {
  const r = rows.find((x) => x.iqamah != null && x.iqamah > nowMin);
  if (r) return { row: r, minutes: r.iqamah! - nowMin, tomorrow: false };
  const f = rows[0];
  return { row: f, minutes: f.iqamah! + 1440 - nowMin, tomorrow: true };
}

/** Parse the FaithfulTimes payload (via our proxy). Returns null if it doesn't look right. */
export function parseLive(j: unknown): LiveData | null {
  const list = (j as { prayerTimes?: Array<{ nameEn?: string; athanTime?: string; iqama?: string }> })?.prayerTimes;
  if (!Array.isArray(list)) return null;
  const valid = (s?: string) => !!s && /^\d{1,2}:\d{2}$/.test(s);
  const m: LiveData = {};
  for (const p of list) {
    const k = (p.nameEn || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!valid(p.athanTime)) continue;
    m[k] = { adhan: toMin(p.athanTime!), iq: valid(p.iqama) ? toMin(p.iqama!) : null };
  }
  return m.fajr && m.isha ? m : null;
}

export const fmt = (minutes: number) => {
  const m = ((minutes % 1440) + 1440) % 1440, h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

export const fmtCountdown = (mins: number) => (mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`);
