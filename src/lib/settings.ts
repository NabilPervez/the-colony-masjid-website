// Site-wide settings, edited in the CMS (Settings collection). Validated at build so a bad edit fails loudly.
import { z } from 'astro/zod';
import siteRaw from '../content/settings/site.json';
import prayerRaw from '../content/settings/prayer.json';
import homeRaw from '../content/settings/home.json';

const hhmm = z.string().regex(/^\d{1,2}:\d{2}$/, 'Use 24-hour HH:MM');
const iq = z.string().regex(/^(\d{1,2}:\d{2}|\+\d{1,3})$/, 'Use HH:MM or +N');

export const siteSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  tagline: z.string(),
  address: z.object({
    line1: z.string(), city: z.string(), state: z.string(), zip: z.string(),
    geo: z.object({ lat: z.number(), lng: z.number() }),
  }),
  newMasjidAddress: z.string(),
  visitAddressNote: z.string().nullish(),
  phone: z.string(),
  phoneSecondary: z.object({ number: z.string(), label: z.string() }),
  email: z.string().email(),
  taxId: z.string(),
  nonprofit: z.string(),
  donate: z.object({
    zeffyEmbed: z.string().url(), zelle: z.string(), chaseQuickPay: z.string(),
    checkPayableTo: z.string(), checkMailTo: z.string(),
  }),
  fundraising: z.object({
    goal: z.number().nullish(), raised: z.number().nullish(), asOf: z.string().nullish(), show: z.boolean().default(false),
  }),
  social: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  copyright: z.string(),
});

export const prayerSchema = z.object({
  source: z.string(),
  liveEndpoint: z.string(),
  calculation: z.object({
    method: z.string(), fajrAngle: z.number(), ishaAngle: z.number(), asr: z.string(),
    timezone: z.string(), lat: z.number(), lng: z.number(),
  }),
  iqamah: z.object({ fajr: iq, dhuhr: iq, asr: iq, maghrib: iq, isha: iq }),
  jumuah: z.object({ khutbah: hhmm, iqamah: hhmm, note: z.string().nullish() }),
  capturedFrom: z.string().optional(),
});

export const homeSchema = z.object({
  heroTitle: z.string(),
  heroText: z.string(),
  heroGreetingArabic: z.string(),
  sections: z.array(z.string()),
  donateBand: z.object({ title: z.string(), text: z.string() }),
  community: z.object({ intro: z.string(), volunteerText: z.string(), sponsors: z.string().nullish() }),
});

export const site = siteSchema.parse(siteRaw);
export const prayer = prayerSchema.parse(prayerRaw);
export const home = homeSchema.parse(homeRaw);

export const fullAddress = `${site.address.line1}, ${site.address.city}, ${site.address.state} ${site.address.zip}`;
export const telHref = (n: string) => `tel:+1${n.replace(/\D/g, '')}`;
export const mapsHref = (addr: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addr)}`;
export const appleMapsHref = (addr: string) => `https://maps.apple.com/?q=${encodeURIComponent(addr)}`;
