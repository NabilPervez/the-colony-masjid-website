# Sprint plan: IATC website

Sizes are **estimates** for one developer working with Claude Code (S ≈ half a day, M ≈ 1 day, L ≈ 2 days). Push to GitHub at the end of every sprint; Netlify deploys a preview each push.

## Definition of Done (applies to every sprint)
- Works at **360, 390, 430, 768 and 1280 px**, no horizontal scroll; checked with system text at 200%.
- Lighthouse **mobile**: Performance ≥90, Accessibility ≥95, Best Practices ≥95, SEO ≥95 on every page touched.
- Keyboard and screen-reader pass: visible focus, real buttons and links, labels on all inputs, alt text on all images.
- No invented content. `npm run check:placeholders` reports every `[CONFIRM…]`/`[ADD…]` left (allowed in previews, fails production build).
- Tests pass (`npm test`); new logic has unit tests (recurrence, expiry, prayer calc, iqamah `+N`).
- Committed and pushed; Netlify preview link added to the sprint's Notion Change Log row.

---

## Sprint 0: Setup and assets (S–M)
- Private repo `iatc-website`, Astro + Tailwind, Netlify site linked, badge removed, `netlify.toml` with redirects from PRD §5.
- Run `assets/download-images.sh`; move outputs into `src/assets/`. Verify 38 files; drop the duplicate.
- Self-host Figtree + Amiri (Arabic subset). Tokens from `design/design-tokens.json` into Tailwind config.
- `CLAUDE.md` in repo root (copy from this package), README stub.
**Done when:** preview deploys a blank page with fonts and tokens; all images are in the repo.

## Sprint 1: Layout shell + content model (M)
- Base layout, top header (≥768), phone top bar + Menu sheet, **bottom tab bar** (<768), footer.
- Content collections + Zod schemas for `events`, `announcements`, `programs`, `settings`, matching PRD F1 fields.
- Import `seed/`; recurrence (L1) + expiry helpers with tests.
- `check:placeholders` script.
**Done when:** every route renders seeded content in the shell, past items are hidden, tests pass.

## Sprint 2: Prayer times (M)
- Prayer component (F3): build-time render + client refresh, next-prayer highlight, countdown, Jumu'ah block, Hijri date.
- Netlify Function proxy + 5-min cache; fallback to calculation + `settings/prayer.json`.
- `/prayer-times` with monthly timetable, Print stylesheet, Jumu'ah .ics.
**Done when:** times match FaithfulTimes for today; with the function disabled the calculated fallback shows; unit test on Dec 5, 2026 expects 6:03 / 7:16 / 12:18 / 3:02 / 5:20 / 6:33.

## Sprint 3: Home, Events, flyers (L)
- Home (F4) in the phone order.
- Events list with category chips + detail pages (F5), .ics, Web Share.
- Flyer thumbnail + lightbox + download/share (F2); `og:image` per event.
**Done when:** a seeded recurring event shows the right next date; a flyer opens, zooms and shares on a real phone.

## Sprint 4: Content pages + forms (L)
- Classes & Sunday School (F6), Community (F7), New Masjid (F8, progress bar hidden until values set), Donate (F9, lazy Zeffy), Visit (F10).
- Netlify Forms: contact (with topic), Sunday School interest, volunteer; honeypot; thank-you pages.
**Done when:** each form submits on a phone and arrives in Netlify Forms.

## Sprint 5: CMS (M)
- Decap at `/admin`: collections, required `flyerAlt` when flyer set, editorial workflow, media folder `src/assets/uploads`, previews styled like the site.
- Netlify Identity invite-only + Git Gateway; daily 3 AM Central build hook (scheduled function).
- 1-page **Editor Guide** (`docs/EDITOR_GUIDE.md`, with screenshots): post an event, add a flyer, update iqamah.
**Done when:** a non-developer posts an event with a flyer from a phone in ≤5 min and it goes live after approval.

## Sprint 6: PWA, SEO, polish (M)
- Manifest, icons from logo, offline page, cached prayer page (F11); install banner after 2nd visit.
- Meta, JSON-LD (Mosque, Event), sitemap, robots (F12). Analytics (cookieless).
- Accessibility and performance pass; real-device test (Android + iPhone, large text).
**Done when:** full DoD met on every page.

## Sprint 7: Launch (S)
- Leadership review; resolve all PRD §10 questions in the CMS; `check:placeholders` clean.
- DNS cutover from GoDaddy; verify redirects from old URLs; keep old site unpublished 30 days.
- Real README (setup, deploy, CMS, prayer data, who to contact).
**Done when:** iatcus.org serves the new site and the launch checklist in PRD §13 is ticked.

### Later (v1.1+)
Push notifications (opt-in), events archive, Urdu/Arabic UI, role-based editors (Decap paid tier), photo gallery albums.
