import { tool } from 'ai';
import { z } from 'zod';
import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { themeZod } from '@/ai/schemas/page-schema.zod';
import { THEME_REFINEMENT_SYSTEM_PROMPT } from '@/ai/prompts/page-generation';

export const updateThemeTool = tool({
  description:
    'Update the page theme (colors, fonts, spacing, border radius) ' +
    'based on user feedback. Returns a complete updated Theme object.',
  inputSchema: z.object({
    currentTheme: z.string().describe('Current theme JSON as a string'),
    feedback: z.string().describe('User feedback describing desired theme changes'),
  }),
  execute: async ({ currentTheme, feedback }) => {
    const prompt = [
      `Current theme:\n${currentTheme}`,
      `User feedback: ${feedback}`,
      'Return the complete updated theme object.',
    ].join('\n\n');

    const { object } = await generateObject({
      model: anthropic('claude-sonnet-4-6'),
      schema: themeZod,
      prompt,
      system: THEME_REFINEMENT_SYSTEM_PROMPT,
      temperature: 0.3,
      maxOutputTokens: 1024,
    });

    return object;
  },
});
