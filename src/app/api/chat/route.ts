import { streamText, stepCountIs } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import {
  generatePageTool,
  refineSectionTool,
  addSectionTool,
  updateThemeTool,
} from '@/ai/tools';
import { buildEditorSystemPrompt } from '@/ai/prompts/editor-system';

export async function POST(req: Request) {
  const { messages, pageContext } = await req.json();

  const result = streamText({
    model: anthropic('claude-sonnet-4-6'),
    system: buildEditorSystemPrompt(pageContext),
    messages,
    tools: {
      generatePage: generatePageTool,
      refineSection: refineSectionTool,
      addSection: addSectionTool,
      updateTheme: updateThemeTool,
    },
    stopWhen: stepCountIs(3),
    temperature: 0.6,
    maxOutputTokens: 2048,
    onStepFinish: async ({ stepNumber, usage, toolCalls }) => {
      console.log(`[chat] step ${stepNumber}`, {
        tokens: usage.totalTokens,
        tools: toolCalls?.map((tc) => tc.toolName),
      });
    },
  });

  return result.toUIMessageStreamResponse();
}
