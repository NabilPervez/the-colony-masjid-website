# iatcus.org: site map (captured 2026-12-05)

Platform: GoDaddy Website Builder. 8 internal pages. `/sitemap.xml` returned HTTP 429 (rate-limited) and `/wp-sitemap.xml` doesn't apply (not WordPress), so the map was built from the nav, footer and in-page links.

## Navigation hierarchy

- **Home** — https://iatcus.org/ — Welcome, latest announcements, Jummah time, construction and Sunday School teasers
- **Contact** — https://iatcus.org/contact — Contact form (Name, Email) plus address and phone
- **Donate** — https://iatcus.org/donate — Embedded Zeffy donation form, tax ID, check/Zelle/Chase Quick Pay details
- **More ▾** (dropdown; repeats all eight links)
  - **Prayer Time** — https://iatcus.org/prayer-time — Embedded FaithfulTimes prayer-times board
  - **Community Announcements** — https://iatcus.org/community-announcements — Food distribution, city officials' visit galleries, flyers
  - **Sunday School** — https://iatcus.org/sunday-school — 2026–27 flyer and a 2023 field-trip recap
  - **Programs** — https://iatcus.org/programs — Five class/halaqa flyers (images only)
  - **Construction** — https://iatcus.org/construction — New masjid photo gallery
- **Footer:** Contact · Donate · Prayer Time · address · phone (tel:4692777248)

### External (not crawled)
- Zeffy dinner tickets — https://www.zeffy.com/en-US/ticketing/2026-annual-fundraising-dinner
- Zeffy donation form (embedded) — https://www.zeffy.com/embed/donation-form/your-donation-2
- FaithfulTimes prayer board (embedded) — https://faithfultimes.net/masjid/iatc/prayer-times
- FaithfulTimes data API — https://api.faithfultimes.net/data/public/masjid/prayer-times/iatc
- Google reCAPTCHA Privacy / Terms — policies.google.com
- GoDaddy Website Builder credit — godaddy.com
- Volunteer email on Food Blessing flyer — info@thecolonychamber.org

## Logo
- Source: https://img1.wsimg.com/isteam/ip/38d690ea-7d31-4ad6-88e1-d40fd3ab0b73/1.png
- Original size: **2000 × 2000 px**. Despite the .png name, the CDN serves it as **JPEG** (white background, no transparency); no SVG exists on the site.
- Saved as `assets/iatc-logo.jpg`.
- Colors sampled from the file: maroon **#680F1F**, charcoal **#1B1B1B**, on white.

## Page status

| Page | URL | Status | Notes |
|---|---|---|---|
| Home | / | OK | Dinner promo past (Nov 14, 2026); "Construction Update – September" stale |
| Contact | /contact | OK | Form has no Message field; no email/map |
| Donate | /donate | OK | Zeffy embed works; "Apple Pay/Google Pay" heading is empty |
| Prayer Time | /prayer-time | Empty | Heading + third-party iframe only; no text times |
| Community Announcements | /community-announcements | OK | Mostly GoDaddy template filler text; empty "Our Sponsors"; typo "ANNOUCEMENTS" |
| Sunday School | /sunday-school | OK | Key info only in flyer image; text is a 2023 field trip |
| Programs | /programs | Empty | No text at all; five flyers with no alt text |
| Construction | /construction | Empty | One heading, a "." placeholder, 16 uncaptioned photos (one duplicate) |
| sitemap.xml | /sitemap.xml | Broken | HTTP 429 at capture time |

## Asset inventory (35 images)
See each `content/*.md` "Images" section. Download list: `assets/image-manifest.txt`.

## Changes from current site (redesign)

| Change | Reason |
|---|---|
| Prayer Times moved to first nav item; MORE dropdown removed | Most-visited need was hidden two clicks deep; the dropdown repeated all eight links |
| Programs + Sunday School merged into **Classes & School** | Both pages were thin: Programs was 5 images with no text, Sunday School was a 2023 recap + flyer |
| Community Announcements renamed **Community** | GoDaddy template filler removed; real items kept (food program, Dec 2025 winter drive, city officials' visit); empty Sponsors kept as a marked placeholder |
| Construction renamed **New Masjid** | Adds the new address (from the dinner flyer), a dated photo timeline and a Donate button; removes the "." placeholder |
| Contact renamed **Visit & Contact** | Adds directions, email, second phone line, map slot and the missing Message field |
| Donate: "Apple Pay/Google Pay" folded into the online (Zeffy) block | That heading had no content; Zeffy handles both |
| Every flyer rebuilt as real HTML text | Flyer-only content is invisible to screen readers and search |
| 2026 Fundraising Dinner left off the home page | Event date (Nov 14, 2026) has passed |
| Copy fixes: missing spaces, "Suite", emojis dropped from the field-trip quote | Typos; design rules avoid emoji |
| Live prayer-times widget replaces the FaithfulTimes iframe | Iframe is a dark TV board that isn't built for phones; widget shows adhan, iqamah, next prayer and Jumu'ah in page text |
