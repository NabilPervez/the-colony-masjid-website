// Navigation (PRD §5). Bottom tab bar on phones; top header on ≥768px; full list in the Menu sheet.
export const tabs = [
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/prayer-times', label: 'Prayer', icon: 'clock' },
  { href: '/events', label: 'Events', icon: 'calendar' },
  { href: '/donate', label: 'Donate', icon: 'heart' },
  { href: '/visit', label: 'Visit', icon: 'pin' },
] as const;

export const mainNav = [
  { href: '/prayer-times', label: 'Prayer Times' },
  { href: '/events', label: 'Events' },
  { href: '/classes', label: 'Classes & School' },
  { href: '/community', label: 'Community' },
  { href: '/new-masjid', label: 'New Masjid' },
  { href: '/visit', label: 'Visit & Contact' },
] as const;

export const allPages = [
  { href: '/', label: 'Home' },
  { href: '/prayer-times', label: 'Prayer Times' },
  { href: '/events', label: 'Events & Announcements' },
  { href: '/classes', label: 'Classes' },
  { href: '/classes/sunday-school', label: 'Sunday School' },
  { href: '/community', label: 'Community' },
  { href: '/new-masjid', label: 'New Masjid' },
  { href: '/donate', label: 'Donate' },
  { href: '/visit', label: 'Visit & Contact' },
] as const;

/** Is `href` the current section? '/' only matches exactly. */
export const isActive = (href: string, path: string) =>
  href === '/' ? path === '/' : path === href || path.startsWith(href + '/');
