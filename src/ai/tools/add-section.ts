import { tool } from 'ai';
import { z } from 'zod';
import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { sectionZod, type SectionType } from '@/ai/schemas/section-schemas.zod';

const SECTION_TYPES: SectionType[] = [
  'hero', 'features', 'cta', 'testimonials', 'pricing',
  'faq', 'stats', 'logos', 'contact', 'footer', 'content',
];

export const addSectionTool = tool({
  description:
    'Generate a new section to add to the page. ' +
    'Returns a single section object matching the requested type.',
  inputSchema: z.object({
    sectionType: z
      .enum(SECTION_TYPES as [SectionType, ...SectionType[]])
      .describe('Type of section to generate'),
    description: z
      .string()
      .describe('What the section should contain or convey'),
    position: z
      .enum(['beginning', 'end', 'after'])
      .optional()
      .describe('Where to insert the section'),
    afterSectionId: z
      .string()
      .optional()
      .describe('If position is "after", insert after this section ID'),
    pageContext: z
      .string()
      .optional()
      .describe('Brief summary of the existing page for consistency'),
  }),
  execute: async ({ sectionType, description, pageContext }) => {
    const prompt = [
      `Generate a "${sectionType}" section.`,
      `Content: ${description}`,
      pageContext ? `Page context: ${pageContext}` : null,
      'Generate a unique section ID using the pattern "{type}-{random-4-chars}".',
    ]
      .filter(Boolean)
      .join('\n');

    const { object } = await generateObject({
      model: anthropic('claude-sonnet-4-6'),
      schema: sectionZod,
      prompt,
      system:
        'You are an expert landing page designer. Generate a single page section ' +
        'that fits naturally into an existing landing page. Match the tone and ' +
        'quality of professional SaaS landing pages.',
      temperature: 0.6,
      maxOutputTokens: 4096,
    });

    return object;
  },
});
