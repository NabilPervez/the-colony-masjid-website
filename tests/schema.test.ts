import { describe, it, expect } from 'vitest';
import { eventLd, breadcrumbs, ldJson } from '../src/lib/schema';

describe('JSON-LD', () => {
  const base = { name: 'X', description: 'd', path: '/events/x', startDate: '2026-12-19T10:00:00-06:00', atMasjid: false };
  it('unconfirmed place name falls back to the address', () => {
    const e = eventLd({ ...base, placeName: '[CONFIRM NEXT DATE & LOCATION] (last flyer: Church)', address: '4396 Main Street, The Colony' });
    expect(e.location).toMatchObject({ '@type': 'Place', name: '4396 Main Street, The Colony' });
  });
  it('events at the masjid point at the Mosque node', () => {
    expect(eventLd({ ...base, atMasjid: true }).location).toMatchObject({ '@id': 'https://iatcus.org/#mosque' });
  });
  it('ticketed events get an Offer, others are free', () => {
    expect(eventLd({ ...base, offerUrl: 'https://zeffy.com/t' })).toHaveProperty('offers.url', 'https://zeffy.com/t');
    expect(eventLd(base)).toHaveProperty('isAccessibleForFree', true);
  });
  it('breadcrumbs are absolute and ordered', () => {
    const b = breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Events', path: '/events' }]);
    expect(b.itemListElement[1]).toEqual({ '@type': 'ListItem', position: 2, name: 'Events', item: 'https://iatcus.org/events' });
  });
  it('cannot break out of the script tag', () => expect(ldJson({ a: '</script><b>' })).not.toContain('</script>'));
});
