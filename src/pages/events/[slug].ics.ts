// Per-event "Add to calendar" (.ics). Recurring events carry an RRULE from the CMS recurrence.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
import { buildIcs, icsLocal, rruleFor } from '../../lib/ics';
import { today, minutesInTz } from '../../lib/dates';
import { dateOnly, nextOccurrence } from '../../lib/recurrence';
import { locationText } from '../../lib/eventview';
import { site, fullAddress } from '../../lib/settings';

export const getStaticPaths: GetStaticPaths = async () =>
  (await getCollection('events', (e) => !e.data.draft)).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));

export const GET: APIRoute = ({ props }) => {
  const e = (props as { entry: CollectionEntry<'events'> }).entry;
  const d = e.data;
  const first = nextOccurrence(d, today()) ?? new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(d.start);
  const loc = locationText(d) ?? `${site.name}, ${fullAddress}`;
  const body = buildIcs([{
    uid: `${e.id}@iatcus.org`,
    title: d.title,
    start: icsLocal(first, minutesInTz(d.start)),
    end: d.end ? icsLocal(first, minutesInTz(d.end)) : undefined,
    rrule: rruleFor(d.recurrence, d.recurrenceRule, d.recurrenceUntil ? dateOnly(d.recurrenceUntil) : null),
    location: loc.replace(/\[(CONFIRM|ADD)[^\]]*\]\s*/g, ''),
    description: `${d.summary}\n\nhttps://iatcus.org/events/${e.id}`,
    url: `https://iatcus.org/events/${e.id}`,
  }]);
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
