// Lists every [CONFIRM…] / [ADD…] placeholder left on public pages in dist/.
// Exits non-zero only when LAUNCH=true, so demo and preview deploys still build.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = 'dist';
if (!existsSync(root)) { console.error('check:placeholders: run `astro build` first (no dist/).'); process.exit(1); }

const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? (f === 'admin' ? [] : walk(p)) : p.endsWith('.html') ? [p] : [];
});

const hits = [];
for (const file of walk(root)) {
  const text = readFileSync(file, 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&');
  for (const m of text.matchAll(/\[(CONFIRM|ADD)[^\]]*\]/g)) hits.push(`${relative(root, file)}: ${m[0].replace(/\s+/g, ' ')}`);
}
const unique = [...new Set(hits)];
if (unique.length) {
  console.log(`check:placeholders: ${unique.length} placeholder(s) on public pages:`);
  for (const h of unique) console.log('  ' + h);
} else console.log('check:placeholders: clean.');

// Blocks only the real launch build (LAUNCH=true in Netlify env). Demo deploys still build.
if (unique.length && process.env.LAUNCH === 'true') {
  console.error('Production build blocked: resolve the placeholders above in the CMS.');
  process.exit(1);
}
