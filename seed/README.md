# Seed content

CMS-ready content built from `../source-content/` (captured from iatcus.org on 2026-12-05) and the flyer transcriptions. Copy into `src/content/` in Sprint 1.

- `events/`: dated items (one recurring: Food Distribution, every 3rd Saturday). Past events carry past `expires` dates so they go straight to the archive.
- `announcements/`: undated news + construction photo timeline.
- `programs/`: the 5 classes + Sunday School, each with its flyer and the flyer's text.
- `settings/`: `site.json` (address, phones, donate details), `prayer.json` (iqamah, Jumu'ah, calculation), `home.json`.

Image paths point to `../assets/images/` (filled by `assets/download-images.sh`). Rewrite them to your `src/assets/` path when importing.

## Edits from the captured text (kept minimal)
- Added missing spaces ("teachers, volunteers", "Plano TX, 75023"), capitalized "Suite".
- Removed emojis from the field-trip quote (design rule).
- "Dars Hadith" spelling from the flyer (file name says "Darse").
- Construction photo titles and alt text were written new (the site had no captions); dates come from file names.
- Every `[CONFIRM …]` / `[ADD …]` is an open question for leadership (PRD §10). The production build fails until they're resolved.
