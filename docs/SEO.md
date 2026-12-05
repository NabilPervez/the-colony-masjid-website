# SEO and discoverability

What the site does on its own, what the build checks, and what someone has to do by hand after launch.

## Built into the site
| Area | What | Where |
|---|---|---|
| Titles & descriptions | Unique per page, `Page | IATC, The Colony` pattern, descriptions 70–170 chars | `src/components/Seo.astro`, each page |
| Canonical URLs | Absolute `https://iatcus.org/...`, no trailing slash, one host (www → apex 301) | `Seo.astro`, `netlify.toml` |
| Old URLs | 301s from every GoDaddy URL to its new page, so existing Google rankings carry over | `netlify.toml` |
| Structured data | `NGO` + `Mosque`/`PlaceOfWorship` (address, geo, phones, tax ID, weekly Jumu'ah schedule) + `WebSite` on every page; `BreadcrumbList` on inner pages; `Event` on each upcoming event (next date, place, flyer image, ticket offer) | `src/lib/schema.ts` |
| Sharing | Open Graph + Twitter cards; each event uses its flyer as the preview image (WhatsApp, Facebook, iMessage) | `Seo.astro` |
| Sitemap | `/sitemap.xml` lists only indexable pages, rebuilt daily with the 3 AM build | `src/pages/sitemap.xml.ts` |
| Robots | Production allows crawling except `/admin`, `/thank-you`, `/offline`; deploy previews are `Disallow: /` | `src/pages/robots.txt.ts` |
| Stale content | Past events stay reachable for old links but are `noindex` and drop out of the sitemap | `src/pages/events/[slug].astro` |
| AI assistants | `/llms.txt`: plain-text summary (address, Jumu'ah, classes, upcoming events) | `src/pages/llms.txt.ts` |
| Text, not images | Every flyer's content is page text; prayer times are a real `<table>`, not an iframe | throughout |
| Speed | Static HTML, <50 KB JS, AVIF/WebP images, self-hosted fonts | Core Web Vitals are a ranking signal |
| Icons | `favicon.ico`, 48 px PNG (Google needs a multiple of 48), Apple touch icon | `public/`, `scripts/make-icons.mjs` |

## Checked on every build (`npm run check:seo`, part of `npm run build`)
`scripts/seo-audit.mjs` fails the build if any page has: no/duplicate title, no description, missing or wrong canonical, missing Open Graph tags, not exactly one `<h1>`, an image without `alt`, invalid JSON-LD, a broken internal link, or if `sitemap.xml` doesn't match the indexable pages exactly. Length issues are warnings.

## After launch (by hand, once): owner checklist
These need the masjid's own accounts, so they can't be done from code. Do them after DNS points at Netlify.

1. **Google Search Console**: add `iatcus.org` as a Domain property (DNS TXT record at GoDaddy). Submit `https://iatcus.org/sitemap.xml`. Use URL Inspection on `/`, `/prayer-times`, `/events`.
2. **Google Business Profile**: claim or create "Islamic Association of The Colony", category **Mosque**. Use *exactly* the address and phone on the site (NAP consistency). Website: `https://iatcus.org`. Add Jumu'ah under "More hours" if wanted. Post events there too.
3. **Bing Webmaster Tools**: import from Search Console (one click). This also feeds DuckDuckGo and many AI assistants.
4. **Apple Business Connect**: claim the place so Apple Maps (used by "Get directions" on iPhones) shows the right name, address and website.
5. **Rich results check**: run `https://search.google.com/test/rich-results` on the home page and one event page. Expect "Event" and "Breadcrumbs" as valid.
6. **Keep the address consistent everywhere**: Facebook page, masjid directories, FaithfulTimes profile, Zeffy profile. Link each back to `https://iatcus.org`. Once leadership answers PRD §10 Q1 (which address), update every listing the same day.
7. **Social links**: add any official social profiles in the CMS (Site settings → Social links). They're published as `sameAs` in the structured data, which helps Google connect them to the masjid.
8. **Monitor monthly** (Search Console → Pages and Enhancements): new 404s, pages "Crawled – not indexed", Event errors.

## Content habits that help
- Write event **summaries** that say what, when and where in plain words. They become the Google snippet.
- Always fill **Full details** with the flyer's text. Google can't read flyers.
- Use real titles ("Sunday School Registration Open", not "Announcement").
