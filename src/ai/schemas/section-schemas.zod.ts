import { z } from 'zod';

// ── Shared blocks ──

export const buttonBlockZod = z.object({
  type: z.literal('button'),
  label: z.string().describe('Button text'),
  href: z.string().optional().describe('Link URL'),
  variant: z.enum(['primary', 'secondary', 'outline', 'ghost', 'link']),
  size: z.enum(['sm', 'md', 'lg']).optional(),
});

export const imageBlockZod = z.object({
  src: z.string().describe('Image URL or placeholder path'),
  alt: z.string().describe('Alt text for accessibility'),
  width: z.number().optional(),
  height: z.number().optional(),
});

// ── Common section fields ──

const sectionBase = {
  id: z.string().describe('Unique section identifier'),
  background: z.enum(['none', 'light', 'dark', 'primary', 'gradient']).optional(),
  paddingY: z.enum(['none', 'sm', 'md', 'lg', 'xl']).optional(),
};

// ── Section types ──

export const heroSectionZod = z.object({
  ...sectionBase,
  type: z.literal('hero'),
  headline: z.string().describe('Main headline text'),
  subheadline: z.string().optional().describe('Supporting text below headline'),
  description: z.string().optional().describe('Longer description paragraph'),
  buttons: z.array(buttonBlockZod).optional(),
  image: imageBlockZod.optional(),
  layout: z.enum(['left', 'center', 'right', 'split']).optional(),
  alignment: z.enum(['left', 'center', 'right']).optional(),
});

export const featureItemZod = z.object({
  icon: z.string().optional().describe('Icon name or emoji'),
  title: z.string(),
  description: z.string(),
});

export const featuresSectionZod = z.object({
  ...sectionBase,
  type: z.literal('features'),
  headline: z.string().optional(),
  subheadline: z.string().optional(),
  items: z.array(featureItemZod).min(1).describe('Feature items'),
  columns: z.enum(['2', '3', '4']).optional(),
});

export const ctaSectionZod = z.object({
  ...sectionBase,
  type: z.literal('cta'),
  headline: z.string(),
  description: z.string().optional(),
  buttons: z.array(buttonBlockZod).min(1),
  alignment: z.enum(['left', 'center', 'right']).optional(),
});

export const testimonialItemZod = z.object({
  quote: z.string(),
  author: z.string(),
  role: z.string().optional(),
  company: z.string().optional(),
  avatar: imageBlockZod.optional(),
});

export const testimonialsSectionZod = z.object({
  ...sectionBase,
  type: z.literal('testimonials'),
  headline: z.string().optional(),
  items: z.array(testimonialItemZod).min(1),
});

export const pricingTierZod = z.object({
  name: z.string(),
  price: z.string().describe('Display price, e.g. "$29/mo"'),
  description: z.string().optional(),
  features: z.array(z.string()),
  cta: buttonBlockZod.optional(),
  highlighted: z.boolean().optional(),
});

export const pricingSectionZod = z.object({
  ...sectionBase,
  type: z.literal('pricing'),
  headline: z.string().optional(),
  subheadline: z.string().optional(),
  tiers: z.array(pricingTierZod).min(1),
});

export const faqItemZod = z.object({
  question: z.string(),
  answer: z.string(),
});

export const faqSectionZod = z.object({
  ...sectionBase,
  type: z.literal('faq'),
  headline: z.string().optional(),
  items: z.array(faqItemZod).min(1),
});

export const statItemZod = z.object({
  value: z.string().describe('Display value, e.g. "99.9%"'),
  label: z.string(),
});

export const statsSectionZod = z.object({
  ...sectionBase,
  type: z.literal('stats'),
  headline: z.string().optional(),
  items: z.array(statItemZod).min(1),
});

export const logoItemZod = z.object({
  name: z.string(),
  image: imageBlockZod.optional(),
});

export const logosSectionZod = z.object({
  ...sectionBase,
  type: z.literal('logos'),
  headline: z.string().optional(),
  items: z.array(logoItemZod).min(1),
});

export const contactSectionZod = z.object({
  ...sectionBase,
  type: z.literal('contact'),
  headline: z.string().optional(),
  description: z.string().optional(),
  email: z.string().optional(),
  fields: z.array(z.object({
    name: z.string(),
    type: z.enum(['text', 'email', 'textarea', 'select']),
    label: z.string(),
    required: z.boolean().optional(),
  })).optional(),
  submitLabel: z.string().optional(),
});

export const footerLinkZod = z.object({
  label: z.string(),
  href: z.string(),
});

export const footerColumnZod = z.object({
  title: z.string(),
  links: z.array(footerLinkZod),
});

export const footerSectionZod = z.object({
  ...sectionBase,
  type: z.literal('footer'),
  companyName: z.string().optional(),
  description: z.string().optional(),
  columns: z.array(footerColumnZod).optional(),
  copyright: z.string().optional(),
});

export const contentSectionZod = z.object({
  ...sectionBase,
  type: z.literal('content'),
  headline: z.string().optional(),
  body: z.string().describe('Markdown or plain text content'),
  image: imageBlockZod.optional(),
  layout: z.enum(['text-only', 'image-left', 'image-right']).optional(),
});

// ── Discriminated union of all section types ──

export const sectionZod = z.discriminatedUnion('type', [
  heroSectionZod,
  featuresSectionZod,
  ctaSectionZod,
  testimonialsSectionZod,
  pricingSectionZod,
  faqSectionZod,
  statsSectionZod,
  logosSectionZod,
  contactSectionZod,
  footerSectionZod,
  contentSectionZod,
]);

export type Section = z.infer<typeof sectionZod>;
export type SectionType = Section['type'];
