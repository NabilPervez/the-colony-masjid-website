// Same-origin proxy for the masjid's FaithfulTimes feed (the API sends no CORS headers).
// Cached 5 minutes at the CDN and in browsers. On any failure the page falls back to the calculation.
const UPSTREAM = 'https://api.faithfultimes.net/data/public/masjid/prayer-times/iatc';

export default async () => {
  try {
    const r = await fetch(UPSTREAM, { signal: AbortSignal.timeout(4000), headers: { accept: 'application/json' } });
    if (!r.ok) return new Response('upstream error', { status: 502, headers: { 'cache-control': 'no-store' } });
    const body = await r.text();
    JSON.parse(body); // refuse non-JSON
    return new Response(body, {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'public, max-age=300',
        'netlify-cdn-cache-control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    });
  } catch {
    return new Response('upstream unavailable', { status: 504, headers: { 'cache-control': 'no-store' } });
  }
};

