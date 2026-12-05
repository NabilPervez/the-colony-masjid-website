# Launch checklist (PRD §13)

Status as of 2026-12-05: **built, not launched.** Everything below needs a person (leadership answers, Netlify/GoDaddy accounts, real phones).

## 1. Leadership answers (PRD §10): each one clears a placeholder
`npm run check:placeholders` lists where each appears. A launch build (`LAUNCH=true`) fails until all are resolved.

| # | Question | Where to fix it | Placeholder on the site |
|---|---|---|---|
| 1 | Which address should visitors use today: 5201 South Colony Blvd., Suite 535, or the new masjid at 4803 South Colony Blvd? | CMS → Site settings → Address / "Note under the address" | Home, Visit: `[CONFIRM which address visitors should use today]` |
| 2 | Jumu'ah: is 1:45 PM the khutbah and 2:10 PM the iqamah? | CMS → Prayer & iqamah times → Jumu'ah (clear the note) | Home, Prayer: `[CONFIRM khutbah vs iqamah labels]` |
| 3 | Food Distribution: next date and location | CMS → Events → Food Distribution Program | Home, Events, Community |
| 4 | Are all five programs still running (Monday has Qur'an Classes and Dars Hadith)? | CMS → Classes & Programs → "Running now" | (none visible; HTML comments) |
| 5 | Venue name: "The Colony Masjid" or "The Colony Musallah"? | CMS → Classes & Programs descriptions | (none visible) |
| 6 | Who answers 972-971-0554, and which email gets each form? | Netlify → Forms → notifications | (none visible) |
| 7 | Construction goal, amount raised, target opening date | CMS → Site settings → Construction fundraising | New Masjid: `[ADD MILESTONES, TARGET OPENING AND FUNDRAISING GOAL]` (in `src/pages/new-masjid.astro`) |
| 8 | Sponsor logos, or remove Sponsors | CMS → Home page → Community → Sponsors (empty = hidden) | Community: `[ADD SPONSOR LOGOS or remove section]` |
| 9 | CMS editors (names + emails) | Netlify → Identity → Invite | — |
| 10 | Who controls iatcus.org DNS at GoDaddy? | — | — |

Also flagged in content: city officials' visit date (from photo files), Dec 2025 drive location (`[CONFIRM]` on that archived event), Sunday School registration post date.

## 2. Before DNS
- [ ] Netlify site created from `NabilPervez/the-colony-masjid-website`, badge removed, Identity + Git Gateway on, `BUILD_HOOK_URL` set.
- [ ] All placeholders resolved, then set `LAUNCH=true` in Netlify → Environment variables. Until then the site deploys as a hidden demo: placeholders allowed, `robots.txt` blocks search engines.
- [ ] Lighthouse mobile on every page: Performance ≥90, Accessibility ≥95, Best Practices ≥95, SEO ≥95.
- [ ] Real-device test: one Android, one iPhone, system text at largest size. Prayer card, Menu sheet, bottom bar, flyer zoom/share, each form.
- [ ] Two volunteers each publish a test event with a flyer from their phone, unaided, in ≤5 minutes; an admin approves it.
- [ ] Each form submission arrives at the right inbox.
- [ ] `/.netlify/functions/prayer-times` returns JSON on the deploy preview; times match the masjid board.

## 3. Cutover (whoever controls GoDaddy DNS; ask first)
- [ ] Add `iatcus.org` and `www.iatcus.org` as custom domains in Netlify; follow its DNS instructions at GoDaddy.
- [ ] Wait for HTTPS certificate.
- [ ] Test the old URLs, each should 301:
  `/prayer-time → /prayer-times`, `/community-announcements → /events`, `/sunday-school → /classes/sunday-school`,
  `/programs → /classes`, `/construction → /new-masjid`, `/contact → /visit`, `www → apex`.
- [ ] Keep the GoDaddy site **unpublished, not deleted**, for 30 days as a backup.
- [ ] Do the "After launch" steps in `docs/SEO.md` (Search Console, sitemap, Business Profile, Bing, Apple).

## Rollback
Netlify → Deploys → pick the last good deploy → "Publish deploy". For DNS problems, point the records back to GoDaddy (the old site is still there for 30 days).
