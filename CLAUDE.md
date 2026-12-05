# CLAUDE.md: IATC website

You're building the new website for the Islamic Association of The Colony (iatcus.org). Leadership reviews everything before launch, and most visitors are on phones, many of them older.

## Read first
1. `PRD.md`: what to build and why.
2. `SPRINT_PLAN.md`: order of work and the Definition of Done. Work one sprint at a time; push at the end of each.
3. `design/DESIGN.md`: how to read the design files and the tokens.
4. `seed/README.md`: the content to import.

## Hard rules
- **Phone first.** Build and check at 375 px before wider sizes. Bottom tab bar under 768 px. Tap targets ≥48 px. Body text 18 px.
- **Never invent content.** No made-up names, times, phone numbers, programs, amounts or quotes. Use only `seed/` and `source-content/`. If something is missing, add a visible `[CONFIRM …]` placeholder and list it in your sprint summary.
- **Keep Arabic exactly as written**, diacritics included, with `lang="ar"`.
- **Flyers are never the only source of information.** Every flyer has text next to it and alt text.
- **Don't redraw the logo.** Use `src/assets/iatc-logo.jpg`.
- Keep JS small (<50 KB gzipped per public page). Prefer Astro components and vanilla islands.
- Accessibility is part of done: real buttons and links, labels, focus states, WCAG AA contrast.
- Ask before: changing DNS, inviting CMS users, deleting content, adding paid services.
- Flag any change from the PRD in the sprint summary with the reason.

## Stack
Astro (static) · Tailwind · Decap CMS (`/admin`) · Netlify (Forms, Functions, Identity, scheduled builds). Node 20+.

## Commands (create these)
- `npm run dev`, `npm run build`, `npm test` (Vitest)
- `npm run check:placeholders`: lists `[CONFIRM`/`[ADD` on public pages; non-zero exit when `CONTEXT=production`.

## Prayer times
Reference implementation: `reference/prayer-times-widget.html`, `reference/prayer-calc.js` (ISNA, verified against the masjid board), `reference/netlify/functions/prayer-times.js` (FaithfulTimes proxy). Iqamah and Jumu'ah come from `src/content/settings/prayer.json`.

## Reusable blocks
Nabil's Notion Component Library may be available: P1 prayer times, L1 recurrence, D1/D2/D4/D8 PWA blocks, U1 sheet, U2 toast, U8 bottom nav. Use them if you can reach them; otherwise build from `reference/`.
