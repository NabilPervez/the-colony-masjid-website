// Scheduled function: rebuild the site every day at 3:00 AM Central so expired posts drop off
// and recurring events roll forward with no edits (PRD F1).
// Netlify cron runs in UTC, so it fires at 08:00 and 09:00 UTC and only triggers when it is 3 AM in Chicago
// (08:00 UTC during daylight time, 09:00 UTC in winter).
// Set BUILD_HOOK_URL in Netlify: Site configuration → Build & deploy → Build hooks.
export default async () => {
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hour: 'numeric', hourCycle: 'h23' }).format(new Date()));
  if (hour !== 3) return new Response(`skip: ${hour}:00 in Chicago`);
  const hook = process.env.BUILD_HOOK_URL;
  if (!hook) return new Response('BUILD_HOOK_URL not set', { status: 500 });
  const r = await fetch(`${hook}?trigger_title=${encodeURIComponent('Daily 3 AM rebuild (expiry + recurrence)')}`, { method: 'POST' });
  return new Response(`build hook: ${r.status}`, { status: r.ok ? 200 : 502 });
};

export const config = { schedule: '0 8,9 * * *' };
