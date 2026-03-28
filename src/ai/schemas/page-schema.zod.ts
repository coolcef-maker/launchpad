import { z } from 'zod';
import { sectionZod } from './section-schemas.zod';

// ── Theme ──

export const themeZod = z.object({
  colors: z.object({
    primary: z.string().describe('Primary brand color (hex)'),
    secondary: z.string().describe('Secondary color (hex)'),
    accent: z.string().optional().describe('Accent color (hex)'),
    background: z.string().describe('Page background color (hex)'),
    foreground: z.string().describe('Main text color (hex)'),
    muted: z.string().optional().describe('Muted/subtle text color (hex)'),
  }),
  fonts: z.object({
    heading: z.string().describe('Heading font family name'),
    body: z.string().describe('Body text font family name'),
  }),
  borderRadius: z.enum(['none', 'sm', 'md', 'lg', 'full']).optional(),
  spacing: z.enum(['compact', 'default', 'relaxed']).optional(),
});

// ── Page meta ──

export const pageMetaZod = z.object({
  title: z.string().describe('Page title for SEO'),
  description: z.string().describe('Page meta description for SEO'),
  ogImage: z.string().optional().describe('Open Graph image URL'),
});

// ── Full page schema ──

export const pageSchemaZod = z.object({
  version: z.literal('1.0'),
  meta: pageMetaZod,
  theme: themeZod,
  sections: z.array(sectionZod).min(1).describe('Ordered list of page sections'),
});

export type PageSchema = z.infer<typeof pageSchemaZod>;
export type Theme = z.infer<typeof themeZod>;
export type PageMeta = z.infer<typeof pageMetaZod>;
