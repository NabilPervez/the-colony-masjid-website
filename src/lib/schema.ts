// schema.org structured data (PRD F12). Built only from CMS settings/content — nothing invented.
import { site, prayer, fullAddress } from './settings';
import { toMin } from './prayer';

export const SITE_URL = 'https://iatcus.org';
export const ORG_ID = `${SITE_URL}/#organization`;
export const PLACE_ID = `${SITE_URL}/#mosque`;

const e164 = (n: string) => `+1-${n.replace(/\D/g, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}`;
const hhmm = (s: string) => { const m = toMin(s); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

export const postalAddress = {
  '@type': 'PostalAddress',
  streetAddress: site.address.line1,
  addressLocality: site.address.city,
  addressRegion: 'TX',
  postalCode: site.address.zip,
  addressCountry: 'US',
};

/** Organization + Mosque (a PlaceOfWorship) + WebSite, linked by @id. Goes on every page. */
export function siteGraph(logoUrl: string, imageUrl: string) {
  const sameAs = site.social.map((s) => s.url);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NGO',
        '@id': ORG_ID,
        name: site.name,
        alternateName: site.shortName,
        url: SITE_URL,
        logo: { '@type': 'ImageObject', url: logoUrl, width: 512, height: 512 },
        image: imageUrl,
        email: site.email,
        telephone: e164(site.phone),
        taxID: site.taxId,
        nonprofitStatus: 'Nonprofit501c3',
        address: postalAddress,
        location: { '@id': PLACE_ID },
        contactPoint: [
          { '@type': 'ContactPoint', contactType: 'customer service', telephone: e164(site.phone), email: site.email, areaServed: 'US', availableLanguage: ['English'] },
          { '@type': 'ContactPoint', contactType: site.phoneSecondary.label, telephone: e164(site.phoneSecondary.number) },
        ],
        ...(sameAs.length ? { sameAs } : {}),
      },
      {
        '@type': ['Mosque', 'PlaceOfWorship'],
        '@id': PLACE_ID,
        name: site.name,
        alternateName: [site.shortName, 'The Colony Masjid'],
        description: site.tagline,
        url: SITE_URL,
        image: imageUrl,
        logo: logoUrl,
        telephone: e164(site.phone),
        email: site.email,
        address: postalAddress,
        geo: { '@type': 'GeoCoordinates', latitude: site.address.geo.lat, longitude: site.address.geo.lng },
        hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`,
        isAccessibleForFree: true,
        publicAccess: true,
        parentOrganization: { '@id': ORG_ID },
        // Jumu'ah from settings/prayer.json, as a weekly event the place hosts.
        event: {
          '@type': 'Event',
          name: "Jumu'ah (Friday prayer)",
          eventSchedule: {
            '@type': 'Schedule', byDay: 'https://schema.org/Friday', repeatFrequency: 'P1W',
            startTime: hhmm(prayer.jumuah.khutbah), endTime: hhmm(prayer.jumuah.iqamah), scheduleTimezone: 'America/Chicago',
          },
          location: { '@id': PLACE_ID },
          organizer: { '@id': ORG_ID },
          isAccessibleForFree: true,
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: site.name,
        alternateName: site.shortName,
        inLanguage: 'en-US',
        publisher: { '@id': ORG_ID },
      },
    ],
  };
}

export interface Crumb { name: string; path: string }
export const breadcrumbs = (items: Crumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${c.path === '/' ? '' : c.path}` })),
});

export interface EventLdInput {
  name: string;
  description: string;
  path: string;
  startDate: string; // ISO with offset
  endDate?: string;
  image?: string;
  placeName?: string | null;
  address?: string | null;
  atMasjid: boolean;
  offerUrl?: string | null;
  isPast?: boolean;
}

/** Event for Google's event results. Location falls back to the masjid. */
export function eventLd(e: EventLdInput) {
  const strip = (s?: string | null) => (s ? s.replace(/\[(CONFIRM|ADD)[^\]]*\]\s*/g, '').trim() : '');
  // An unconfirmed place name ([CONFIRM …]) is not published; fall back to the street address.
  const placeName = e.placeName && !/\[(CONFIRM|ADD)/.test(e.placeName) ? e.placeName.trim() : '';
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: e.name,
    description: e.description,
    url: `${SITE_URL}${e.path}`,
    startDate: e.startDate,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    ...(e.image ? { image: [e.image] } : {}),
    location: e.atMasjid
      ? { '@id': PLACE_ID, '@type': 'Mosque', name: site.name, address: postalAddress }
      : { '@type': 'Place', name: placeName || strip(e.address) || site.name, ...(e.address ? { address: strip(e.address) } : {}) },
    organizer: { '@type': 'Organization', '@id': ORG_ID, name: site.name, url: SITE_URL },
    ...(e.offerUrl ? { offers: { '@type': 'Offer', url: e.offerUrl, availability: 'https://schema.org/InStock' } } : { isAccessibleForFree: true }),
  };
}

/** Serialise for a <script type="application/ld+json"> without allowing "</script>" breakouts. */
export const ldJson = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');
