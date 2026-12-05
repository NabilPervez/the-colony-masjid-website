// Minimal iCalendar (RFC 5545) builder for "Add to calendar" links.
export interface IcsEvent {
  uid: string;
  title: string;
  /** Local wall-clock start in America/Chicago, 'YYYYMMDDTHHMMSS' */
  start: string;
  end?: string;
  description?: string;
  location?: string;
  url?: string;
  rrule?: string;
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');

/** Fold lines longer than 75 octets (approximate by chars). */
const fold = (line: string) => line.match(/.{1,73}/gu)!.join('\r\n ');

const VTIMEZONE = [
  'BEGIN:VTIMEZONE', 'TZID:America/Chicago',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0600', 'TZOFFSETTO:-0500', 'TZNAME:CDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0600', 'TZNAME:CST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
  'END:VTIMEZONE',
];

export function buildIcs(events: IcsEvent[], stamp = new Date()): string {
  const dtstamp = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//IATC//iatcus.org//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...VTIMEZONE];
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${dtstamp}`, `DTSTART;TZID=America/Chicago:${e.start}`);
    if (e.end) lines.push(`DTEND;TZID=America/Chicago:${e.end}`);
    if (e.rrule) lines.push(`RRULE:${e.rrule}`);
    lines.push(`SUMMARY:${esc(e.title)}`);
    if (e.description) lines.push(`DESCRIPTION:${esc(e.description)}`);
    if (e.location) lines.push(`LOCATION:${esc(e.location)}`);
    if (e.url) lines.push(`URL:${e.url}`);
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** 'YYYY-MM-DD' + minutes → 'YYYYMMDDTHHMMSS' */
export const icsLocal = (ymd: string, minutes: number) =>
  `${ymd.replace(/-/g, '')}T${String(Math.floor(minutes / 60)).padStart(2, '0')}${String(minutes % 60).padStart(2, '0')}00`;

const BYDAY = { sun: 'SU', mon: 'MO', tue: 'TU', wed: 'WE', thu: 'TH', fri: 'FR', sat: 'SA' } as const;

/** RRULE for our recurrence model. */
export function rruleFor(rec: string, rule?: { weekday?: keyof typeof BYDAY; nth?: number; day?: number } | null, until?: string | null): string | undefined {
  const u = until ? `;UNTIL=${until.replace(/-/g, '')}T235959Z` : '';
  if (rec === 'weekly' && rule?.weekday) return `FREQ=WEEKLY;BYDAY=${BYDAY[rule.weekday]}${u}`;
  if (rec === 'monthly-nth-weekday' && rule?.weekday && rule.nth) return `FREQ=MONTHLY;BYDAY=${rule.nth}${BYDAY[rule.weekday]}${u}`;
  if (rec === 'monthly-day' && rule?.day) return `FREQ=MONTHLY;BYMONTHDAY=${rule.day}${u}`;
  return undefined;
}
