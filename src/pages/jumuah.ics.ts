// "Add Jumu'ah to calendar": weekly Friday event from settings/prayer.json.
import type { APIRoute } from 'astro';
import { buildIcs, icsLocal } from '../lib/ics';
import { prayer, site, fullAddress } from '../lib/settings';
import { today, addDays, weekdayOf } from '../lib/dates';
import { toMin } from '../lib/prayer';

export const GET: APIRoute = () => {
  const t = today();
  const friday = addDays(t, (5 - weekdayOf(t) + 7) % 7);
  const body = buildIcs([{
    uid: 'jumuah-weekly@iatcus.org',
    title: `Jumu'ah at ${site.shortName}`,
    start: icsLocal(friday, toMin(prayer.jumuah.khutbah)),
    end: icsLocal(friday, toMin(prayer.jumuah.iqamah)),
    rrule: 'FREQ=WEEKLY;BYDAY=FR',
    location: `${site.name}, ${fullAddress}`,
    description: `Khutbah ${prayer.jumuah.khutbah}, Iqamah ${prayer.jumuah.iqamah}. Check https://iatcus.org/prayer-times for changes.`,
    url: 'https://iatcus.org/prayer-times',
  }]);
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
