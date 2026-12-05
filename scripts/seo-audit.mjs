// SEO + discoverability audit over the built site (dist/). Fails the build on errors.
// Checks every HTML page: title/description length + uniqueness, canonical, robots, one <h1>, lang,
// image alt text, valid JSON-LD, internal links that resolve, and that sitemap.xml lists exactly
// the indexable pages.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = 'dist';
const SITE = 'https://iatcus.org';
const errors = [], warnings = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warnings.push(`${f}: ${m}`);

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? (f === 'admin' || f === '_astro' ? [] : walk(p)) : [p];
});
const files = walk(ROOT);
const html = files.filter((f) => f.endsWith('.html'));
const routeOf = (f) => {
  const r = '/' + relative(ROOT, f).split(sep).join('/').replace(/\.html$/, '');
  return r === '/index' ? '/' : r.replace(/\/index$/, '');
};
const exists = (path) => {
  const clean = path.split('#')[0].split('?')[0].replace(/\/$/, '') || '/';
  if (clean === '/') return true;
  return [clean + '.html', clean + '/index.html', clean].some((p) => existsSync(join(ROOT, p)));
};
const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const titles = new Map(), descs = new Map(), indexable = new Set();

for (const f of html) {
  const route = routeOf(f);
  const name = route;
  const s = readFileSync(f, 'utf8');
  const head = s.split('</head>')[0];
  const isNoindex = /<meta name="robots" content="noindex/.test(head);
  const is404 = route === '/404';

  if (!/<html lang="en"/.test(s)) err(name, 'missing <html lang="en">');
  const t = [...head.matchAll(/<title>([^<]*)<\/title>/g)];
  if (t.length !== 1) err(name, `expected 1 <title>, found ${t.length}`);
  const title = decode(t[0]?.[1] ?? '');
  if (title.length < 15 || title.length > 65) warn(name, `title length ${title.length} (aim 15–65): "${title}"`);
  const desc = decode(head.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!desc) err(name, 'missing meta description');
  else if (desc.length < 70 || desc.length > 170) warn(name, `description length ${desc.length} (aim 70–170)`);
  const canon = head.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!canon) err(name, 'missing canonical');
  else if (!canon.startsWith(SITE)) err(name, `canonical not absolute on ${SITE}: ${canon}`);
  else if (!isNoindex && !is404 && canon !== SITE + (route === '/' ? '/' : route)) err(name, `canonical ${canon} ≠ route ${route}`);
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url']) if (!head.includes(`property="${p}"`)) err(name, `missing ${p}`);
  if (!head.includes('rel="icon"')) err(name, 'missing favicon link');

  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) err(name, `expected 1 <h1>, found ${h1}`);

  for (const img of s.match(/<img\b[^>]*>/g) || []) {
    if (!/\salt(=|\s|>)/.test(img)) err(name, `<img> without alt: ${attr(img, 'src')}`);
    if (!/\swidth="/.test(img) && !img.includes('data-lb-img')) warn(name, `<img> without width/height (CLS risk): ${attr(img, 'src')}`);
  }

  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); if (!j['@context']) err(name, 'JSON-LD without @context'); }
    catch (e) { err(name, `invalid JSON-LD: ${e.message}`); }
  }
  if (!s.includes('"Mosque"')) err(name, 'missing Mosque JSON-LD');

  for (const m of s.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)) {
    const href = decode(m[1]);
    if (href.startsWith('//')) continue;
    if (!exists(href)) err(name, `broken internal link ${href}`);
  }

  if (!isNoindex && !is404) {
    indexable.add(SITE + (route === '/' ? '/' : route));
    if (titles.has(title)) err(name, `duplicate title with ${titles.get(title)}`); else titles.set(title, name);
    if (descs.has(desc)) warn(name, `duplicate description with ${descs.get(desc)}`); else descs.set(desc, name);
  }
}

// sitemap.xml ⇔ indexable pages
const smPath = join(ROOT, 'sitemap.xml');
if (!existsSync(smPath)) err('sitemap.xml', 'missing');
else {
  const locs = new Set([...readFileSync(smPath, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  for (const u of locs) if (!indexable.has(u)) err('sitemap.xml', `lists non-indexable or missing page ${u}`);
  for (const u of indexable) if (!locs.has(u)) err('sitemap.xml', `missing indexable page ${u}`);
}
const robots = existsSync(join(ROOT, 'robots.txt')) ? readFileSync(join(ROOT, 'robots.txt'), 'utf8') : '';
if (!robots) err('robots.txt', 'missing');
else if (!process.env.CONTEXT || process.env.CONTEXT === 'production') {
  if (!/Disallow: \/admin/.test(robots)) err('robots.txt', 'does not disallow /admin');
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) err('robots.txt', 'no Sitemap line');
}

console.log(`seo-audit: ${html.length} pages, ${indexable.size} indexable.`);
for (const w of warnings) console.log('  warn  ' + w);
for (const e of errors) console.log('  ERROR ' + e);
if (errors.length) { console.error(`seo-audit: ${errors.length} error(s).`); process.exit(1); }
console.log('seo-audit: passed.');
