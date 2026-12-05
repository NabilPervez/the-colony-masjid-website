# IATC website (iatcus.org)

The website for the **Islamic Association of The Colony**: phone-first, fast on older phones, and editable by volunteers without a developer.

**Stack:** Astro (static) · Tailwind CSS 4 · Decap CMS at `/admin` · Netlify (Forms, Functions, Identity, scheduled builds). Node 20+.

## Run it
```bash
npm install
npm run dev        # http://localhost:4321
npm test           # unit tests (prayer calc, recurrence/expiry, iqamah +N, .ics, JSON-LD)
npm run build      # build + SEO audit + placeholder check
npm run preview    # serve dist/
```
`BUILD_DATE=2026-12-19 npm run build` builds the site "as of" another day (useful to check expiry and recurrence).

## How content works
| What | Where | Edited in |
|---|---|---|
| Events (dated, can repeat) | `src/content/events/*.md` | CMS → Events |
| Announcements (news, construction updates) | `src/content/announcements/*.md` | CMS → Announcements |
| Classes & programs | `src/content/programs/*.md` | CMS → Classes & Programs |
| Address, phones, donation details, fundraising bar | `src/content/settings/site.json` | CMS → Site settings |
| Iqamah + Jumu'ah times | `src/content/settings/prayer.json` | CMS → Site settings |
| Home page text and sections | `src/content/settings/home.json` | CMS → Site settings |
| Images and flyers | `src/assets/images`, uploads in `src/assets/uploads` | CMS image fields |

- Past items hide themselves: an item disappears when its `expires` date (default: the day after it ends) is before today. A scheduled Netlify function rebuilds the site **every day at 3:00 AM Central** so this happens without edits.
- Repeating events (e.g. "every 3rd Saturday") show their next date automatically (`src/lib/recurrence.ts`).
- Placeholders like `[CONFIRM …]` are shown highlighted on preview sites and **block production builds** (`npm run check:placeholders`). Leadership resolves them in the CMS.

## Prayer times
- Adhan: ISNA calculation in `src/lib/prayer.ts` (verified against the masjid board on 2026-12-05; see `tests/prayer.test.ts`).
- Live data: `netlify/functions/prayer-times.mjs` proxies the masjid's FaithfulTimes feed (cached 5 min). If it fails, the page uses the calculation + iqamah from `prayer.json`.
- Today's times are in the HTML at build time, so they show with JavaScript off; the page then refreshes them.

## Deploy (Netlify)
1. Create the Netlify site from this repo. Build command and publish folder come from `netlify.toml`. Remove the Netlify badge.
2. **Identity:** enable, set registration to *Invite only*, enable **Git Gateway**. Invite editors (leadership supplies names, PRD §10 Q9).
3. **Build hook:** Site configuration → Build & deploy → Build hooks → add "Daily rebuild". Put its URL in the environment variable `BUILD_HOOK_URL` (used by `netlify/functions/daily-rebuild.mjs`).
4. **Forms:** after the first deploy, Netlify lists `contact`, `sunday-school-interest` and `volunteer`. Set email notifications per form (PRD §10 Q6).
5. **Analytics:** turn on Netlify Analytics if wanted (server-side, cookieless; no code needed). It is a paid add-on, so ask leadership first.
6. **Domain:** see `docs/LAUNCH_CHECKLIST.md`.

## Docs
- `docs/EDITOR_GUIDE.md`: one page for volunteers (post an event, add a flyer, update iqamah).
- `docs/SEO.md`: what's built in and the post-launch Google/Bing/Apple checklist.
- `docs/LAUNCH_CHECKLIST.md`: open questions, launch steps, rollback.
- `PRD.md`, `SPRINT_PLAN.md`, `design/`: the brief this was built from. `CLAUDE.md`: rules for AI-assisted work on this repo.

## Who to contact
Site admin / volunteer PM: Nabil Pervez. Masjid: iatcus@gmail.com · 469-277-7248.
