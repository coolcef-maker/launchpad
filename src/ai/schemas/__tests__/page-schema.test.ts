import { describe, it, expect } from 'vitest';
import { pageSchemaZod } from '../page-schema.zod';
import { sectionZod } from '../section-schemas.zod';

describe('pageSchemaZod', () => {
  const validPage = {
    version: '1.0' as const,
    meta: {
      title: 'Test Landing Page',
      description: 'A test page for validation',
    },
    theme: {
      colors: {
        primary: '#3B82F6',
        secondary: '#10B981',
        background: '#FFFFFF',
        foreground: '#111827',
      },
      fonts: {
        heading: 'Inter',
        body: 'Inter',
      },
    },
    sections: [
      {
        id: 'hero-1',
        type: 'hero' as const,
        headline: 'Build faster with AI',
        subheadline: 'Create landing pages in seconds',
        buttons: [
          { type: 'button' as const, label: 'Get Started', variant: 'primary' as const },
        ],
      },
      {
        id: 'features-2',
        type: 'features' as const,
        headline: 'Key Features',
        items: [
          { title: 'Fast', description: 'Build pages in minutes' },
          { title: 'Smart', description: 'AI-powered content generation' },
          { title: 'Beautiful', description: 'Professional designs' },
        ],
      },
    ],
  };

  it('accepts a valid page', () => {
    const result = pageSchemaZod.safeParse(validPage);
    expect(result.success).toBe(true);
  });

  it('rejects missing version', () => {
    const { version: _, ...noVersion } = validPage;
    const result = pageSchemaZod.safeParse(noVersion);
    expect(result.success).toBe(false);
  });

  it('rejects wrong version', () => {
    const result = pageSchemaZod.safeParse({ ...validPage, version: '2.0' });
    expect(result.success).toBe(false);
  });

  it('rejects empty sections array', () => {
    const result = pageSchemaZod.safeParse({ ...validPage, sections: [] });
    expect(result.success).toBe(false);
  });

  it('rejects missing meta fields', () => {
    const result = pageSchemaZod.safeParse({
      ...validPage,
      meta: { title: 'Test' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects missing theme color fields', () => {
    const result = pageSchemaZod.safeParse({
      ...validPage,
      theme: {
        ...validPage.theme,
        colors: { primary: '#000' },
      },
    });
    expect(result.success).toBe(false);
  });
});

describe('sectionZod discriminated union', () => {
  it('accepts a hero section', () => {
    const result = sectionZod.safeParse({
      id: 'hero-1',
      type: 'hero',
      headline: 'Welcome',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a cta section', () => {
    const result = sectionZod.safeParse({
      id: 'cta-1',
      type: 'cta',
      headline: 'Ready to start?',
      buttons: [{ type: 'button', label: 'Sign Up', variant: 'primary' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a pricing section', () => {
    const result = sectionZod.safeParse({
      id: 'pricing-1',
      type: 'pricing',
      tiers: [
        {
          name: 'Starter',
          price: '$9/mo',
          features: ['Feature 1', 'Feature 2'],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a faq section', () => {
    const result = sectionZod.safeParse({
      id: 'faq-1',
      type: 'faq',
      items: [{ question: 'How?', answer: 'Like this.' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a testimonials section', () => {
    const result = sectionZod.safeParse({
      id: 'testimonials-1',
      type: 'testimonials',
      items: [{ quote: 'Great product!', author: 'Jane Doe' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a stats section', () => {
    const result = sectionZod.safeParse({
      id: 'stats-1',
      type: 'stats',
      items: [{ value: '99.9%', label: 'Uptime' }],
    });
    expect(result.success).toBe(true);
  });

  it('accepts a contact section', () => {
    const result = sectionZod.safeParse({
      id: 'contact-1',
      type: 'contact',
      headline: 'Get in Touch',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a footer section', () => {
    const result = sectionZod.safeParse({
      id: 'footer-1',
      type: 'footer',
      companyName: 'Acme Inc',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a content section', () => {
    const result = sectionZod.safeParse({
      id: 'content-1',
      type: 'content',
      body: 'Some content here',
    });
    expect(result.success).toBe(true);
  });

  it('accepts a logos section', () => {
    const result = sectionZod.safeParse({
      id: 'logos-1',
      type: 'logos',
      items: [{ name: 'Acme' }],
    });
    expect(result.success).toBe(true);
  });

  it('rejects unknown section type', () => {
    const result = sectionZod.safeParse({
      id: 'unknown-1',
      type: 'carousel',
      headline: 'Test',
    });
    expect(result.success).toBe(false);
  });

  it('rejects cta without buttons', () => {
    const result = sectionZod.safeParse({
      id: 'cta-1',
      type: 'cta',
      headline: 'Ready?',
    });
    expect(result.success).toBe(false);
  });

  it('rejects features without items', () => {
    const result = sectionZod.safeParse({
      id: 'features-1',
      type: 'features',
      headline: 'Features',
    });
    expect(result.success).toBe(false);
  });
});
