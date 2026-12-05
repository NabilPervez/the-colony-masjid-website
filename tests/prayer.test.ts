import { describe, it, expect } from 'vitest';
import { calcTimes, dayRows, nextPrayer, resolveIqamah, parseLive, fmt } from '../src/lib/prayer';
import prayer from '../src/content/settings/prayer.json';

const cfg = { lat: 33.0850859, lng: -96.8787468, timezone: 'America/Chicago' };

describe('ISNA calculation (verified against the masjid board)', () => {
  it('Dec 5, 2026 → 6:03 / 7:16 / 12:18 / 3:02 / 5:20 / 6:33', () => {
    const t = calcTimes('2026-12-05', cfg);
    expect([t.fajr, t.sunrise, t.dhuhr, t.asr, t.maghrib, t.isha].map(fmt)).toEqual(
      ['6:03 AM', '7:16 AM', '12:18 PM', '3:02 PM', '5:20 PM', '6:33 PM']);
  });
  it('handles daylight saving time (July is CDT, so Dhuhr ~1:30 PM)', () => {
    const t = calcTimes('2026-07-01', cfg);
    expect(t.dhuhr).toBeGreaterThan(13 * 60 + 20);
    expect(t.dhuhr).toBeLessThan(13 * 60 + 45);
  });
});

describe('iqamah', () => {
  it('fixed time', () => expect(resolveIqamah('19:15', 1113)).toBe(1155));
  it('+N after adhan (Maghrib +5)', () => expect(resolveIqamah('+5', 17 * 60 + 20)).toBe(17 * 60 + 25));
  it('rows use settings/prayer.json', () => {
    const rows = dayRows(calcTimes('2026-12-05', cfg), prayer.iqamah);
    expect(rows.map((r) => (r.iqamah == null ? null : fmt(r.iqamah)))).toEqual(
      ['6:30 AM', null, '1:45 PM', '4:00 PM', '5:25 PM', '7:15 PM']);
  });
});

describe('next prayer', () => {
  const rows = dayRows(calcTimes('2026-12-05', cfg), prayer.iqamah);
  it('at 8:38 AM the next is Dhuhr in 5h 7m', () => {
    const n = nextPrayer(rows, 8 * 60 + 38);
    expect(n.row.key).toBe('dhuhr');
    expect(n.minutes).toBe(307);
  });
  it('after Isha iqamah it is tomorrow\'s Fajr', () => {
    const n = nextPrayer(rows, 20 * 60);
    expect(n.row.key).toBe('fajr');
    expect(n.tomorrow).toBe(true);
    expect(n.minutes).toBe(6 * 60 + 30 + 1440 - 20 * 60);
  });
});

describe('live feed parsing', () => {
  it('reads FaithfulTimes shape', () => {
    const live = parseLive({ prayerTimes: [
      { nameEn: 'Fajr', athanTime: '06:03', iqama: '06:30' },
      { nameEn: 'Isha', athanTime: '18:33', iqama: '19:15' },
      { nameEn: "Jumu'ah", athanTime: '13:45', iqama: '14:10' },
    ] });
    expect(live?.fajr).toEqual({ adhan: 363, iq: 390 });
    expect(live?.jumuah).toEqual({ adhan: 825, iq: 850 });
  });
  it('rejects junk', () => {
    expect(parseLive({})).toBeNull();
    expect(parseLive({ prayerTimes: [{ nameEn: 'Fajr', athanTime: 'soon' }] })).toBeNull();
  });
  it('live values override calculated ones', () => {
    const rows = dayRows(calcTimes('2026-12-05', cfg), prayer.iqamah, { fajr: { adhan: 365, iq: 395 }, maghrib: { adhan: 1041, iq: null } });
    expect(rows[0]).toMatchObject({ adhan: 365, iqamah: 395 });
    expect(rows[4]).toMatchObject({ adhan: 1041, iqamah: 1046 });
  });
});
