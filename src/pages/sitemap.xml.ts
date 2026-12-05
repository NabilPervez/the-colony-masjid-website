// sitemap.xml: only pages we want indexed. Past events/archived posts are noindex and left out.
import type { APIRoute } from 'astro';
import { feed } from '../lib/content';
import { today } from '../lib/dates';
import { SITE_URL } from '../lib/schema';

const STATIC: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/prayer-times', priority: '0.9', changefreq: 'daily' },
  { path: '/events', priority: '0.8', changefreq: 'daily' },
  { path: '/classes', priority: '0.8', changefreq: 'weekly' },
  { path: '/classes/sunday-school', priority: '0.8', changefreq: 'monthly' },
  { path: '/donate', priority: '0.8', changefreq: 'monthly' },
  { path: '/visit', priority: '0.8', changefreq: 'monthly' },
  { path: '/new-masjid', priority: '0.7', changefreq: 'weekly' },
  { path: '/community', priority: '0.6', changefreq: 'monthly' },
];

export const GET: APIRoute = async () => {
  const t = today();
  const items = await feed(t);
  const urls = [
    ...STATIC.map((s) => ({ loc: SITE_URL + (s.path === '/' ? '/' : s.path), lastmod: t, ...s })),
    ...items.map((i) => ({ loc: SITE_URL + i.href, lastmod: i.kind === 'announcement' ? i.date : t, changefreq: 'weekly', priority: '0.6' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
