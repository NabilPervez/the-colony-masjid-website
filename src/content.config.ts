// Content collections (PRD F1). Folders match the Decap CMS collections in public/admin/config.yml.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const CATEGORIES = [
  'Prayer & Worship', 'Classes', 'Sunday School', 'Sisters', 'Youth',
  'Community Service', 'Fundraising', 'Construction', 'General',
] as const;

/** The CMS may save an empty optional field as "" — treat that as "not set". */
const blank = <T extends z.ZodTypeAny>(schema: T) => z.preprocess((v) => (v === '' ? undefined : v), schema);
const optStr = z.string().nullish().transform((v) => (v ? v : undefined));
const optDate = blank(z.coerce.date().nullish()).transform((v) => v ?? undefined);

/** flyerAlt / imageAlt are required whenever the image is set (CMS rule, enforced here too). */
const requireAlt = (img: string, alt: string) => (d: Record<string, unknown>, ctx: z.RefinementCtx) => {
  if (d[img] && !d[alt]) ctx.addIssue({ code: 'custom', message: `${alt} is required when ${img} is set`, path: [alt] });
};

const events = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/events' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(CATEGORIES).default('General'),
      start: z.coerce.date(),
      end: optDate,
      recurrence: z.enum(['none', 'weekly', 'monthly-nth-weekday', 'monthly-day']).default('none'),
      recurrenceRule: z
        .object({
          weekday: blank(z.enum(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']).nullish()),
          nth: blank(z.number().int().min(-1).max(5).nullish()),
          day: blank(z.number().int().min(1).max(31).nullish()),
        })
        .nullish(),
      recurrenceUntil: optDate,
      location: z.enum(['IATC Musallah', 'New Masjid site', 'Other']).default('IATC Musallah'),
      locationOther: optStr,
      address: optStr,
      summary: z.string().max(200),
      flyer: blank(image().nullish()),
      flyerAlt: optStr,
      gallery: z.array(image()).nullish().transform((v) => v ?? []),
      galleryAlt: optStr,
      contact: optStr,
      ctaLabel: optStr,
      ctaUrl: blank(z.string().url().nullish()),
      featured: z.boolean().default(false),
      expires: optDate,
      draft: z.boolean().default(false),
    })
    .superRefine(requireAlt('flyer', 'flyerAlt')),
});

const announcements = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/announcements' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(CATEGORIES).default('General'),
      date: z.coerce.date(),
      summary: z.string().max(200),
      image: blank(image().nullish()),
      imageAlt: optStr,
      gallery: z.array(image()).nullish().transform((v) => v ?? []),
      galleryAlt: optStr,
      ctaLabel: optStr,
      ctaUrl: blank(z.string().url().nullish()),
      featured: z.boolean().default(false),
      expires: optDate,
      draft: z.boolean().default(false),
    })
    .superRefine(requireAlt('image', 'imageAlt')),
});

const programs = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/programs' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      teacher: optStr,
      schedule: z.string(),
      days: z.array(z.enum(['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'])).default([]),
      timeRule: z.string().default('fixed'),
      audience: z.enum(['all', 'sisters', 'children']).default('all'),
      description: optStr,
      flyer: blank(image().nullish()),
      flyerAlt: optStr,
      contact: optStr,
      order: z.number().default(99),
      active: z.boolean().default(true),
    })
    .superRefine(requireAlt('flyer', 'flyerAlt')),
});

export const collections = { events, announcements, programs };
