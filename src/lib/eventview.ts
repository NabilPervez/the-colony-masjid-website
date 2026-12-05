// Display helpers shared by event cards and detail pages.
import type { FeedItem } from './content';
import { fmtShort, fmtLong, fmtDate, fmtTime } from './dates';
import { timeRange } from './recurrence';

export function timeText(item: FeedItem): string | null {
  if (item.kind !== 'event') return null;
  const ev = item.entry.data as { start: Date; end?: Date };
  const { start, end } = timeRange(ev);
  return end != null ? `${fmtTime(start)} – ${fmtTime(end)}` : fmtTime(start);
}

export function whenShort(item: FeedItem): string {
  if (item.kind === 'announcement') return fmtDate(item.date);
  const t = timeText(item);
  return `${item.recurrence ? 'Next: ' : ''}${fmtShort(item.date)}${t ? ' · ' + t : ''}`;
}

export function whenLong(item: FeedItem): string {
  if (item.kind === 'announcement') return `Posted ${fmtDate(item.date)}`;
  const t = timeText(item);
  return `${fmtLong(item.date)}${t ? ', ' + t : ''}`;
}

export function locationText(d: { location?: string; locationOther?: string; address?: string }): string | null {
  const place = d.location === 'Other' ? d.locationOther : d.location;
  return [place, d.address].filter(Boolean).join(', ') || null;
}

/** Event location's map query: address when present, else the masjid. */
export function mapQuery(d: { location?: string; address?: string }, masjid: string, newMasjid: string): string {
  if (d.address) return d.address;
  if (d.location === 'New Masjid site') return newMasjid;
  return masjid;
}
