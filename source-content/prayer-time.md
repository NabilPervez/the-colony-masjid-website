---
title: Prayer Time
url: https://iatcus.org/prayer-time
captured: 2026-12-05
---
# Prayer Times

[Embedded FaithfulTimes prayer-times board]

## Captured values (DYNAMIC, seen 2026-12-05 08:38 CST)

Source: https://faithfultimes.net/masjid/iatc/prayer-times (data: https://api.faithfultimes.net/data/public/masjid/prayer-times/iatc)

Islamic Association Of The Colony
5201 S Colony Blvd suite 535, The Colony, TX 75056, USA
December 05, 2026 · ٢٥ جمادى الآخرة ١٤٤٨ هـ

| Prayer | Arabic | Athan | Iqama |
|---|---|---|---|
| Fajr | الفجر | 6:03 AM | 6:30 AM |
| Dhuhr | الظهر | 12:18 PM | 1:45 PM |
| Asr | العصر | 3:02 PM | 4:00 PM |
| Maghrib | المغرب | 5:20 PM | +5 |
| Isha | العشاء | 6:33 PM | 7:15 PM |
| Jumu'ah | الجمعة | 1:45 PM | 2:10 PM (iqama in feed) |

The board also shows a live clock, a countdown ("Dhuhr iqama in 5h 6min"), weather (67°F, Mist), a QR code, and rotating posters.

## Images
- Logo only (shared header). The board itself loads the masjid logo and rotating posters from FaithfulTimes (`api.faithfultimes.net/data/public/masjid/posters/67b0225278858d2870e81486`).

## Links & CTAs
- None beyond the shared header/footer.

## Embedded / dynamic content
- iframe → https://faithfultimes.net/masjid/iatc/prayer-times (750px tall, Angular app). Athan times follow the ISNA / North America method (Shafi Asr); verified against a local calculation (matches within 1 minute). Iqama times are set by masjid admins in FaithfulTimes. Maghrib iqama is dynamic (athan +5 min).
- The FaithfulTimes API does not send CORS headers, so a new site can't read it directly from the browser. It needs a small server proxy, or the site calculates athan itself and keeps the iqama schedule in a config file. See the prayer-times widget in the redesign.

## Notes for redesign
- The page has a heading and an embed, nothing else: no Jumu'ah info in text, no monthly timetable, no accessible (non-iframe) version for screen readers.
- The embed is a dark "TV display" board inside a light page. It isn't designed for phones.
- Jumu'ah is shown as 1:45 PM on the board (the athan field) while the home page says 2:10 pm. The feed's iqama field is 2:10 PM. State both clearly: "Khutbah 1:45 PM · Iqama 2:10 PM" (confirm with leadership which is which).
