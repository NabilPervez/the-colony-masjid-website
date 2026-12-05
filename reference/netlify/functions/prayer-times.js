// Netlify Function: same-origin proxy for the masjid's FaithfulTimes feed.
// The FaithfulTimes API sends no CORS headers, so the browser can't call it directly.
export default async () => {
  const r = await fetch('https://api.faithfultimes.net/data/public/masjid/prayer-times/iatc');
  if (!r.ok) return new Response('upstream error', { status: 502 });
  return new Response(await r.text(), {
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' }
  });
};
