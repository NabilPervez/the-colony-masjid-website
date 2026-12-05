# Design files

`canvas/` is an export of the Claude Design canvas "IATC website redesign" (live: https://claude.ai/artifact/VXCCxNMusM8ngSWYxNPYZv).

## How to read the `.dc.html` files
Each file is one page or component in a small template format:
- Markup between `<x-dc>` and `</x-dc>` is ordinary HTML with **inline styles**. Treat inline styles as the visual spec (spacing, sizes, colors, radii).
- `<dc-import name="Header">` = include the component in `Header.dc.html`.
- `<sc-for list="{{rows}}" as="r">` = a loop; `{{…}}` = data from the `<script>` class at the bottom.
- Links like `href="Learn.dc.html"` map to routes (table below).
- `PrayerCard.dc.html`'s script contains working prayer logic; the cleaner reference is `../reference/`.
- Dashed boxes with labels are **image placeholders**: use the real image named in the label or `aria-label` (all downloadable via `assets/download-images.sh`).
- `canvas.json` holds the board layout plus two notes: "Changes from current site" and the image note.

| Design file | Route |
|---|---|
| Main.dc.html | `/` |
| HomePhone.dc.html | `/` at 390 px (reference for phone stacking) |
| PrayerTimes.dc.html | `/prayer-times` |
| Learn.dc.html | `/classes` (+ `/classes/sunday-school`) |
| Community.dc.html | `/community` |
| NewMasjid.dc.html | `/new-masjid` |
| Donate.dc.html | `/donate` |
| Visit.dc.html | `/visit` |
| Header / Footer / PrayerCard | shared components |
| *(not drawn)* | `/events`, `/events/<slug>`: follow the announcement card style on Home |

## Where the build intentionally differs from the canvas
1. **Phone bottom tab bar + Menu sheet** replace the wrapping header nav under 768 px (canvas wraps the links; that's too tall on phones).
2. **Events pages** aren't drawn; reuse the card pattern from Home "Latest Announcements" + flyer thumbnail.
3. **Flyers appear next to text** on event and program cards (canvas shows text only).
4. Home "Latest Announcements" and "Weekly Classes" become CMS-driven lists.

## Tokens
`design-tokens.json`: colors, type scale, radii, spacing. Contrast: maroon `#680F1F` on white ≈ 11:1; muted `#5A5250` on `#FBF8F5` ≈ 7:1 (estimates, verify in build).
