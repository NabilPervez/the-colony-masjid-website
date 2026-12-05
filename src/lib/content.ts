// Queries over the CMS collections: hides drafts + expired items, computes next dates, sorts.
import { getCollection, type CollectionEntry } from 'astro:content';
import { today, type YMD } from './dates';
import { dateOnly, isExpired, nextOccurrence, recurrenceText } from './recurrence';

export type EventEntry = CollectionEntry<'events'>;
export type AnnouncementEntry = CollectionEntry<'announcements'>;
export type ProgramEntry = CollectionEntry<'programs'>;

/** One list item for Events/Home: either a dated event or an announcement. */
export interface FeedItem {
  kind: 'event' | 'announcement';
  id: string;
  href: string;
  title: string;
  category: string;
  summary: string;
  featured: boolean;
  /** Next occurrence for events; publish date for announcements. */
  date: YMD;
  recurrence: string | null;
  entry: EventEntry | AnnouncementEntry;
}

export const eventHref = (id: string) => `/events/${id}`;

export async function upcomingEvents(on: YMD = today()) {
  const all = await getCollection('events', (e) => !e.data.draft);
  return all
    .filter((e) => !isExpired(e.data, on))
    .map((e) => ({ e, next: nextOccurrence(e.data, on) }))
    .filter((x): x is { e: EventEntry; next: YMD } => x.next !== null)
    .sort((a, b) => a.next.localeCompare(b.next));
}

export async function currentAnnouncements(on: YMD = today()) {
  const all = await getCollection('announcements', (a) => !a.data.draft);
  return all.filter((a) => !isExpired({ expires: a.data.expires }, on)).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Events (by next date) then announcements (newest first) as one feed. */
export async function feed(on: YMD = today()): Promise<FeedItem[]> {
  const ev = (await upcomingEvents(on)).map(({ e, next }): FeedItem => ({
    kind: 'event', id: e.id, href: eventHref(e.id), title: e.data.title, category: e.data.category,
    summary: e.data.summary, featured: e.data.featured, date: next, recurrence: recurrenceText(e.data), entry: e,
  }));
  const an = (await currentAnnouncements(on)).map((a): FeedItem => ({
    kind: 'announcement', id: a.id, href: eventHref(a.id), title: a.data.title, category: a.data.category,
    summary: a.data.summary, featured: a.data.featured, date: dateOnly(a.data.date), recurrence: null, entry: a,
  }));
  return [...ev, ...an];
}

/** Home "Coming up": featured first, then soonest event, then newest announcement. */
export async function comingUp(n = 3, on: YMD = today()) {
  const items = await feed(on);
  const rank = (i: FeedItem) => (i.featured ? 0 : i.kind === 'event' ? 1 : 2);
  return items
    .slice()
    .sort((a, b) => rank(a) - rank(b) || (a.kind === 'event' && b.kind === 'event' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))
    .slice(0, n);
}

export async function activePrograms() {
  return (await getCollection('programs', (p) => p.data.active)).sort((a, b) => a.data.order - b.data.order);
}

const DAY_RE = '(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)';
const PURE_DAYS = new RegExp(`^Every ${DAY_RE}((, | and )${DAY_RE})*$`);

/** Schedule text without a leading "Every Monday, Wednesday and Friday" (the row already says the day). */
export function scheduleForDayRow(schedule: string): string {
  const parts = schedule.split(' · ');
  return (PURE_DAYS.test(parts[0]) ? parts.slice(1) : parts).join(' · ');
}

/** Home "This week": programs grouped by weekday, Sunday first, empty days dropped. */
export function weekRows(programs: { data: { title: string; schedule: string; days: string[] } }[]) {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const keys = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return keys
    .map((k, i) => ({ day: names[i], items: programs.filter((p) => p.data.days.includes(k)).map((p) => ({ title: p.data.title, when: scheduleForDayRow(p.data.schedule) })) }))
    .filter((r) => r.items.length);
}
