import { tool } from 'ai';
import { z } from 'zod';
import { generateObject } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { sectionZod } from '@/ai/schemas/section-schemas.zod';
import { SECTION_REFINEMENT_SYSTEM_PROMPT } from '@/ai/prompts/page-generation';

export const refineSectionTool = tool({
  description:
    'Refine an existing section based on user feedback. ' +
    'Takes the current section JSON and feedback, returns an updated section.',
  inputSchema: z.object({
    sectionId: z.string().describe('ID of the section to refine'),
    currentSection: z.string().describe('Current section JSON as a string'),
    feedback: z.string().describe('User feedback describing desired changes'),
  }),
  execute: async ({ sectionId, currentSection, feedback }) => {
    const prompt = [
      `Refine the section with ID "${sectionId}".`,
      `Current section:\n${currentSection}`,
      `User feedback: ${feedback}`,
      'Return the updated section. Keep the same type and ID.',
    ].join('\n\n');

    const { object } = await generateObject({
      model: anthropic('claude-sonnet-4-6'),
      schema: sectionZod,
      prompt,
      system: SECTION_REFINEMENT_SYSTEM_PROMPT,
      temperature: 0.5,
      maxOutputTokens: 4096,
    });

    return object;
  },
});
