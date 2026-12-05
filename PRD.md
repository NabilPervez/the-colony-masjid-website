# PRD: IATC website rebuild (iatcus.org)

| | |
|---|---|
| Owner | Nabil Pervez (volunteer PM) |
| Client | Islamic Association of The Colony (IATC), leadership reviews before launch |
| Version | 1.0, 2026-12-05 |
| Status | Ready for build |
| Replaces | GoDaddy Website Builder site at https://iatcus.org (captured 2026-12-05, see `source-content/`) |

---

## 1. Problem

The current site is hard to keep current and hard to use on a phone:

- **No posting workflow.** Every announcement is a manual page edit in GoDaddy, so content goes stale. On capture day the home page still promoted a past dinner (Nov 14, 2026) and a "September" construction update.
- **Key information is locked in images.** The Programs page has no text at all: five flyers with no alt text. The Sunday School details live only in a flyer. Screen readers and Google can't read any of it.
- **Prayer times are an iframe** of a dark TV-display board (FaithfulTimes). It isn't built for phones and shows no prayer times as page text.
- **Broken and filler content.** The contact form has no message field, the Community page is mostly GoDaddy template text, "Our Sponsors" is empty, and the new masjid address appears only on one flyer.

## 2. Goals

1. **Phone first.** Most visitors use phones, many of them elders. Every page must be fully usable one-handed at 360–430 px wide.
2. **Volunteers can post without a developer.** Events and announcements are created in a CMS form in under 5 minutes, with a flyer upload. Posts expire on their own.
3. **Prayer times at a glance.** Today's adhan and iqamah times, the next prayer and Jumu'ah are visible within one scroll of the home page and on their own page, as real text.
4. **Every flyer is also text.** Flyers stay (people recognize them and share them), but each one is paired with readable text: what, when, where, contact.
5. **Accurate and trusted.** Only content from the current site and flyers (`source-content/`). Nothing invented. Unknowns are marked placeholders that leadership fills in.

### Non-goals (v1)
- Online payments built in-house. Donations stay on Zeffy (embedded).
- Member accounts, logins for the public, event RSVPs with capacity.
- Multi-language UI. Arabic text is shown where it already exists; full Urdu/Arabic translation is a later phase.
- Push notifications (designed for in §8, built in v1.1).

### Success metrics (estimates, measure after launch)
- 100% of events on the home page are current (no past events visible): checked weekly.
- Volunteer can publish an event with flyer in ≤5 min without help: tested with 2 volunteers before launch.
- Lighthouse mobile: Performance ≥90, Accessibility ≥95, Best Practices ≥95, SEO ≥95.
- Prayer section visible without scrolling past one screen on a 390×844 phone.

## 3. Users

| User | Device | Needs |
|---|---|---|
| Regular congregant (often 50+) | Phone, often with larger system text | Today's prayer and iqamah times, Jumu'ah time, address, directions. Big text, big buttons. |
| Parent | Phone | Sunday School times, cost, registration, contact number. Weekly class schedule. |
| Donor | Phone or desktop | Fast, trusted way to give; proof of construction progress; tax ID. |
| Newcomer / neighbor / city | Phone | Where is it, is it welcoming, what does the masjid do for the community. |
| Volunteer editor (non-technical) | Phone or laptop | Post an event or announcement with a flyer; update iqamah times; nothing to break. |
| Admin (leadership / Nabil) | Laptop | Approve posts, manage editors, change site-wide settings (address, phones, Jumu'ah). |

## 4. Recommended stack

| Layer | Choice | Why |
|---|---|---|
| Site | **Astro** (static output) + Tailwind CSS | Content site with collections and near-zero JS by default, which is fastest on older phones. **Deviation from the usual React + Vite default**, because Astro's content collections map 1:1 to CMS folders and ship far less JavaScript. Interactive bits (prayer widget, flyer lightbox, mobile menu) are small islands or vanilla scripts. |
| CMS | **Decap CMS** at `/admin` (git-based, free) | Posts are Markdown + images committed to the repo. No database. Editors get a form UI. |
| Editor login | Netlify Identity + Git Gateway (invite-only) | Supported by Netlify again as of Feb 2026. If leadership later wants roles (admin vs poster), upgrade to Decap's paid tier or DecapBridge. |
| Hosting | Netlify (repo `NabilPervez/iatc-website`, private) | Pre-approved. Builds on every CMS publish. Remove the Netlify badge. |
| Forms | Netlify Forms + honeypot | Contact, volunteer and Sunday School interest forms; routed by form name to different emails (set in Netlify UI). |
| Live prayer data | Netlify Function proxy → FaithfulTimes API | The API blocks direct browser calls (no CORS). Reference code in `reference/netlify/functions/prayer-times.js`. |
| Images | Astro `<Image>` → AVIF/WebP, responsive `srcset` | Flyers are 0.5–2.5 MB originals; phones must get ~100–200 KB versions. |

Reuse from the Notion Component Library where available (Nabil's Second Brain): **P1** prayer times, **L1** recurrence, **D1** update toast, **D2** install banner, **D4** share, **D8** theme/status bar, **U2** toast, **U8** bottom nav. If the library isn't reachable, use the reference code in `reference/`.

## 5. Information architecture

Sitemap (phone bottom bar in **bold**):

```
/                     Home                      **Home**
/prayer-times         Prayer Times              **Prayer**
/events               Events & Announcements    **Events**
/events/<slug>        Event / announcement detail
/classes              Classes & Sunday School
/classes/sunday-school
/community            Community service (food program, city visit, sponsors)
/new-masjid           New Masjid construction
/donate               Donate                    **Donate**
/visit                Visit & Contact           **Visit**
/admin                Decap CMS (editors only, noindex)
/404
```

Redirects from old URLs (301, in `netlify.toml`):
`/prayer-time → /prayer-times`, `/community-announcements → /events`, `/sunday-school → /classes/sunday-school`, `/programs → /classes`, `/construction → /new-masjid`, `/contact → /visit`.

Changes from the current site and the reasons: `source-content/sitemap.md` → "Changes from current site".

## 6. Mobile-first layout rules

These override anything in the desktop-width design files.

- **Design at 375 px first**, then 768 and 1280. Test at 360, 390, 430, 768, 1280.
- **Bottom tab bar on phones** (<768 px): Home · Prayer · Events · Donate · Visit. Icons plus labels, 56 px tall, respects `env(safe-area-inset-bottom)`. Active tab is maroon. On ≥768 px the top header nav from the design files is used and the bottom bar is hidden. *(The canvas shows only the top header; the bottom bar is a deliberate addition for phones.)*
- **Top bar on phones:** logo + "IATC" + a "Menu" button that opens a full-screen sheet with all pages (U1 sheet). No hover-only menus anywhere.
- **Type:** body 18 px (min 16), line height 1.6; H1 32–36 px on phones. Layout must survive 200% system text size without horizontal scroll.
- **Tap targets ≥48 px**, 8 px apart. Phone numbers are `tel:` links, addresses open maps, emails are `mailto:`.
- **One column** on phones. Cards stack. Tables (prayer times) stay as a 3-column grid that fits 360 px; no horizontal scroll.
- **Prayer card on Home appears right after a short welcome** (max ~180 px tall above it at 390 px wide).
- **Performance budget (phones, 4G):** LCP <2.0 s, CLS <0.05, JS <50 KB gzipped per page (excluding `/admin`), total page weight <600 KB above the fold.
- **No layout shift from fonts:** `font-display: swap` + size-adjusted fallback; self-host Figtree and Amiri (subset Amiri to the Arabic glyphs used).

## 7. Visual design

Source of truth: `design/` (Claude Design canvas export, see `design/DESIGN.md`).

- **Colors** (sampled from the logo): maroon `#680F1F` (primary), maroon-dark `#4A0A16` (hover), charcoal `#1B1B1B` (text), muted `#5A5250`, ground `#FBF8F5`, surface `#FFFFFF`, line `#E8E0DC`, tint `#F5EAEC`, placeholder border `#B89898`. All text pairs pass WCAG AA (verify in build).
- **Type:** Figtree 400–800 (UI and headings); Amiri for Arabic.
- **Shape:** 14–22 px radii on cards, pill buttons, 1 px warm borders, no shadows except focus.
- **Accent:** one faint 8-point geometric motif in the home hero (inline SVG, 7% opacity). No crescent-and-star clip-art, no gold gradients, no emoji.
- **Logo:** `assets/iatc-logo.jpg` (2000×2000, white background, served as JPEG). Use as-is; don't redraw. On maroon backgrounds put it on a white rounded tile.

## 8. Features and requirements

Priority: **P0** = launch blocker, **P1** = launch target, **P2** = fast follow.

### F1. CMS for events and announcements (P0)
Collections in Decap (`public/admin/config.yml`), files in `src/content/`:

**`events`** (anything with a date): fields
- `title` (string, required)
- `category` (select: Prayer & Worship, Classes, Sunday School, Sisters, Youth, Community Service, Fundraising, General)
- `start` (datetime, required), `end` (datetime, optional)
- `recurrence` (select: none, weekly, monthly-nth-weekday, monthly-day) + `recurrenceRule` (e.g. `weekday: sat, nth: 3`) + `recurrenceUntil` (date)
- `location` (select: IATC Musallah, New Masjid site, Other) + `locationOther` (string) + `address` (string)
- `summary` (text, ≤200 chars, required: shows on cards)
- `body` (rich text)
- `flyer` (image, optional) + `flyerAlt` (string, **required when flyer is set**: CMS validation)
- `contact` (string), `ctaLabel` + `ctaUrl` (e.g. Zeffy tickets)
- `featured` (boolean: pins to home)
- `expires` (date, optional; defaults to the day after `end`, or `start` +1 day)
- `draft` (boolean)

**`announcements`** (news without a date, e.g. "Registration open", "Construction update"): `title`, `category`, `date` (published), `summary`, `body`, `image` + `imageAlt`, `featured`, `expires`, `draft`.

**`programs`** (standing weekly/monthly classes): `title`, `teacher`, `schedule` (human text, e.g. "Every Thursday · Tajweed 8:15 PM · Tafseer 8:45 PM"), `days` (multi-select), `timeRule` (fixed time or "between Maghrib and Isha" / "after Isha"), `audience` (all, sisters, children), `description`, `flyer` + `flyerAlt`, `contact`, `order`, `active`.

**`settings`** (single files): `site.json` (address, new masjid address, phones, email, tax ID, Zeffy URLs, social links), `prayer.json` (iqamah times, Jumu'ah khutbah/iqamah, data source switch), `home.json` (hero text, which sections show).

Behaviour:
- **Auto-expiry:** build hides items where `expires < today`. A scheduled Netlify build hook runs **daily at 3:00 AM Central** so expiry and recurrences update with no edits.
- **Recurrence:** next occurrence computed at build (L1 block). Cards show "Next: Sat, Dec 19" plus the rule ("Every 3rd Saturday").
- **Editorial workflow on** (draft → review → ready). Only admins publish (v1: invite only trusted editors; roles via Decap paid tier if needed).
- **Mobile-friendly admin:** test the Decap UI on a phone; keep forms short; image upload from camera roll works.
- **Seed content:** import everything in `seed/` on first build.

### F2. Flyers + text together (P0)
- Every event/program card shows the **text first**, then a flyer thumbnail (max 120 px tall on phones).
- Tapping the flyer opens a full-screen **lightbox** (pinch-zoom, swipe to close, Esc on desktop) and has **Download** and **Share** buttons (Web Share API with the image + page link; fall back to copy link).
- Flyer pages have `og:image` = the flyer, so sharing a link on WhatsApp shows the flyer.
- `flyerAlt` is a one-sentence summary, not the full transcription; the full text is the event body.

### F3. Prayer times (P0)
- Component from `reference/prayer-times-widget.html` rebuilt as an Astro component (or P1 block).
- Shows: Gregorian + Hijri date, 6 rows (Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha) with Arabic names, adhan and iqamah, "Next" highlight + countdown (updates every 30 s), Jumu'ah block (Khutbah 1:45 PM · Iqamah 2:10 PM, from `settings/prayer.json`).
- **Data priority:** (1) live FaithfulTimes via `/.netlify/functions/prayer-times` (cache 5 min); (2) fallback: in-browser ISNA calculation (`reference/prayer-calc.js`, verified to match the masjid board to the minute on 2026-12-05) + iqamah from `settings/prayer.json`. Maghrib iqamah supports `+N` minutes.
- **Server-render today's times at build** so the table appears with no JS; JS then refreshes it.
- `/prayer-times` adds a **monthly timetable** (computed for the month) with Print and "Add Jumu'ah to calendar" (.ics).
- Accessible: real `<table>` with headers, live region for the countdown (polite, no more than once a minute).

### F4. Home page (P0)
Order on phones:
1. Welcome: "Islamic Association of The Colony" / "A welcoming masjid serving The Colony, Frisco, and surrounding communities." + 2 buttons (Prayer Times, Donate).
2. Prayer card (F3).
3. **Coming up:** next 3 events/announcements (featured first, then soonest) with flyer thumbnails. "See all" → `/events`.
4. **This week:** compact weekly class list from `programs`.
5. Donate band (new masjid appeal, tax ID).
6. At the Masjid: Sunday School, Classes, Community, Visit cards.
7. Find us: address, Get directions, Call.

### F5. Events page (P0)
- Filter chips by category (horizontal scroll on phones, 44 px chips), "This week / This month / All upcoming".
- Card list sorted by next date. Past items hidden (archive at `/events/past`, P2).
- Detail page: title, date/time, recurrence text, location with map link, body, flyer (F2), contact, CTA, **Add to calendar (.ics)** and **Share**.

### F6. Classes & Sunday School (P0)
- Programs from the `programs` collection, with flyers (F2).
- Sunday School sub-page: When, Tuition (free, $20/month for snacks and supplies), On-site registration, contact 972-971-0554, the 2026–27 flyer, field-trip photo + recap. **Interest form** (Netlify Forms: parent name, phone, email, child grade(s), message).

### F7. Community (P1)
Food Distribution Program (every 3rd Saturday; volunteers email info@thecolonychamber.org; partner list), Dec 2025 winter drive gallery, City officials' visit gallery (Mar 23, 2025), Sponsors (placeholder until leadership supplies logos), volunteer form.

### F8. New Masjid (P1)
Rendering, new address (4803 South Colony Blvd, The Colony, 75056), progress timeline (from `announcements` with category "Construction" + photos), **fundraising progress bar** (`settings/site.json`: `goal`, `raised`, `asOf`; hidden until leadership fills them), photo gallery newest-first with dates, Donate CTA.

### F9. Donate (P0)
Zeffy embed (lazy-loaded on scroll/tap to save data on phones; show a "Give online" button that loads it), Zelle / Chase Quick Pay (`iatcus@gmail.com`, tap-to-copy), check payable/mailing address, tax ID. Link to New Masjid progress.

### F10. Visit & Contact (P0)
Address, Get directions (Google/Apple Maps by platform), Call, Email, second line for Sunday School/Sisters (972-971-0554), static map image (no heavy map embed), contact form (name, email, phone optional, **message**, topic select → routes email), reCAPTCHA replaced by Netlify honeypot.

### F11. PWA (P1)
Manifest (name "IATC", maroon theme color, logo icons 192/512/maskable), offline page, cache the prayer page and settings so prayer times work offline (calculated fallback). Install banner (D2) shown only after 2nd visit. **Push notifications are v1.1** (opt-in for Jumu'ah changes and new events; D7).

### F12. SEO and sharing (P1)
Titles/descriptions per page, `og:image` per event (flyer) and site default (masjid rendering), JSON-LD: `Mosque` + `PlaceOfWorship` (address, phone, geo 33.0850859, −96.8787468), `Event` for each event. Sitemap.xml, robots.txt (disallow `/admin`).

## 9. Content rules
- **Source of truth:** `source-content/*.md` (verbatim captures) and `source-content/flyers.md` (flyer transcriptions). `seed/` contains these already turned into CMS entries. Don't rewrite meaning; small fixes allowed (spacing, capitalization) and are listed in `seed/README.md`.
- **No invented facts:** no made-up staff, times, phone numbers, programs or amounts. Missing values use visible placeholders like `[CONFIRM NEXT DATE]`, and the build **fails in production** if any `[CONFIRM` / `[ADD` placeholder is on a public page (`npm run check:placeholders`). Leadership resolves them in the CMS.
- **Arabic:** keep exactly as captured, including diacritics and tatweel (جَزاكَ اللهُ خَـيْراً). Mark with `lang="ar" dir="rtl"`.
- **Expired content in seed** (Nov 14, 2026 dinner; Oct 17 Food Blessing; Dec 20, 2025 drive) is seeded with past `expires` so it lands in the archive, not the home page.

## 10. Open questions for leadership (block launch: P0 content)
1. Which address should visitors go to today: 5201 South Colony Blvd., Suite 535, or the new masjid at 4803 South Colony Blvd?
2. Jumu'ah: is 1:45 PM the khutbah and 2:10 PM the iqamah? (FaithfulTimes lists 1:45 as "athan" and 2:10 as iqama.)
3. Food Distribution: next date and location (the last flyer said Friendship Baptist Church, 4396 Main Street).
4. Are all five programs still running (Monday has both Qur'an Classes and Dars Hadith)?
5. Venue name: "The Colony Masjid" or "The Colony Musallah"?
6. Who answers 972-971-0554, and which email should each form go to?
7. Construction fundraising goal, amount raised and target opening date (optional, for the progress bar).
8. Sponsor logos, or remove the Sponsors section.
9. Who are the CMS editors (names + emails to invite)?
10. Domain cutover: who controls iatcus.org DNS at GoDaddy?

## 11. Assets
- `assets/image-manifest.txt` + `assets/download-images.sh`: 38 entries (logo + 37 images: 9 flyers, 1 rendering, 1 field-trip photo, 12 community photos, 15 construction photos incl. 1 duplicate). **Run the script in Sprint 0** (the capture environment couldn't download them; any normal internet connection can). Output names are already the names used in `seed/`.
- Skip `construction-2026-05-08-2-dup` (duplicate of `-1`).
- No alt text exists on the current site; alt text is written in `seed/` for each image used.

## 12. Analytics and privacy
Plausible or Netlify Analytics (cookieless, so no cookie banner needed). No third-party trackers. Zeffy loads only on the Donate page.

## 13. Launch checklist (summary; full DoD in SPRINT_PLAN.md)
Leadership sign-off on content and open questions · all placeholders resolved · redirects tested · Lighthouse mobile targets met · tested on a real Android and iPhone with large text · 2 volunteers published a test event unaided · DNS cut over · old GoDaddy site kept unpublished for 30 days as backup.
