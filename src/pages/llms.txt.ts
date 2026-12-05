// /llms.txt: a plain-text summary for AI assistants and answer engines (https://llmstxt.org).
import type { APIRoute } from 'astro';
import { site, prayer, fullAddress } from '../lib/settings';
import { activePrograms, upcomingEvents } from '../lib/content';
import { fmt, toMin } from '../lib/prayer';
import { fmtLong } from '../lib/dates';
import { SITE_URL } from '../lib/schema';

const clean = (s?: string | null) => (s ?? '').replace(/\[(CONFIRM|ADD)[^\]]*\]\s*/g, '').trim();

export const GET: APIRoute = async () => {
  const programs = await activePrograms();
  const events = (await upcomingEvents()).slice(0, 10);
  const body = `# ${site.name} (${site.shortName})

> ${site.tagline} A masjid and 501(c)(3) non-profit (Fed Tax ID ${site.taxId}) in The Colony, Texas.

- Address: ${fullAddress}
- New masjid (under construction): ${site.newMasjidAddress}
- Phone: ${site.phone} · ${site.phoneSecondary.label}: ${site.phoneSecondary.number}
- Email: ${site.email}
- Jumu'ah (every Friday): Khutbah ${fmt(toMin(prayer.jumuah.khutbah))}, Iqamah ${fmt(toMin(prayer.jumuah.iqamah))} (Central time)
- Daily prayer and iqamah times: ${SITE_URL}/prayer-times (adhan by the ISNA method)

## Pages
- [Prayer Times](${SITE_URL}/prayer-times): today's adhan and iqamah, Jumu'ah, monthly timetable
- [Events & Announcements](${SITE_URL}/events)
- [Classes](${SITE_URL}/classes) and [Sunday School](${SITE_URL}/classes/sunday-school)
- [Community service](${SITE_URL}/community)
- [New Masjid construction](${SITE_URL}/new-masjid)
- [Donate](${SITE_URL}/donate): Zeffy online, Zelle and Chase Quick Pay (${site.donate.zelle}), or check payable to ${site.donate.checkPayableTo}
- [Visit & Contact](${SITE_URL}/visit)

## Classes
${programs.map((p) => `- ${p.data.title}: ${p.data.schedule}${p.data.teacher ? ` (with ${p.data.teacher})` : ''}`).join('\n')}

## Upcoming events
${events.map(({ e, next }) => `- ${fmtLong(next)}: ${e.data.title}. ${clean(e.data.summary)} ${SITE_URL}/events/${e.id}`).join('\n') || '- See the events page.'}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
