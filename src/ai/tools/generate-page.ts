import { tool } from 'ai';
import { z } from 'zod';
import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { pageSchemaZod } from '@/ai/schemas/page-schema.zod';
import { PAGE_GENERATION_SYSTEM_PROMPT } from '@/ai/prompts/page-generation';

export const generatePageTool = tool({
  description:
    'Generate a complete landing page from a business description. ' +
    'Returns a full PageSchema object with theme, meta, and sections.',
  inputSchema: z.object({
    description: z
      .string()
      .describe('What the business/product is about and who it serves'),
    style: z
      .string()
      .optional()
      .describe('Visual style preferences (e.g., "minimal and modern", "bold and colorful")'),
    sectionCount: z
      .number()
      .optional()
      .describe('Target number of sections (default 6)'),
  }),
  execute: async ({ description, style, sectionCount }) => {
    const prompt = [
      `Create a landing page for: ${description}`,
      style ? `Visual style: ${style}` : null,
      sectionCount ? `Target ${sectionCount} sections.` : 'Target 6 sections.',
    ]
      .filter(Boolean)
      .join('\n');

    const { object } = await generateObject({
      model: anthropic('claude-sonnet-4-6'),
      schema: pageSchemaZod,
      prompt,
      system: PAGE_GENERATION_SYSTEM_PROMPT,
      temperature: 0.7,
      maxOutputTokens: 8192,
    });

    return object;
  },
});
