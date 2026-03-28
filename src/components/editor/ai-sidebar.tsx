'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import { useRef, useEffect, useCallback, useState, useMemo } from 'react';
import type { EditorAction, PendingChange } from './use-editor-store';
import type { PageSchema, Theme } from '@/ai/schemas/page-schema.zod';
import type { Section } from '@/ai/schemas/section-schemas.zod';

interface AISidebarProps {
  dispatch: React.Dispatch<EditorAction>;
  pageContext?: { theme: string; sectionSummary: string };
  pendingChange: PendingChange | null;
}

export function AISidebar({ dispatch, pageContext, pendingChange }: AISidebarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState('');
  const processedToolCalls = useRef(new Set<string>());

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: '/api/chat',
        body: { pageContext },
      }),
    [pageContext],
  );

  const { messages, sendMessage, status, error } = useChat({
    transport,
  });

  const isStreaming = status === 'streaming' || status === 'submitted';

  // Process tool results from messages for accept/reject
  useEffect(() => {
    for (const message of messages) {
      if (message.role !== 'assistant') continue;
      for (const part of message.parts) {
        if (!part.type.startsWith('tool-') || part.type === 'tool-dynamic') continue;
        const toolPart = part as unknown as ToolPartLike;
        if (toolPart.state !== 'output-available') continue;
        if (processedToolCalls.current.has(toolPart.toolCallId)) continue;

        processedToolCalls.current.add(toolPart.toolCallId);
        const toolName = part.type.replace('tool-', '');
        const change = outputToChange(toolName, toolPart.output);
        if (change) {
          dispatch({ type: 'PROPOSE_CHANGE', change });
        }
      }
    }
  }, [messages, dispatch]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, status]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const text = inputValue.trim();
      if (!text || isStreaming) return;
      setInputValue('');
      await sendMessage({ text });
    },
    [inputValue, isStreaming, sendMessage],
  );

  const handleAccept = useCallback(() => {
    dispatch({ type: 'ACCEPT_CHANGE' });
  }, [dispatch]);

  const handleReject = useCallback(() => {
    dispatch({ type: 'REJECT_CHANGE' });
  }, [dispatch]);

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200">
        <span className="text-lg">&#9889;</span>
        <h2 className="text-sm font-semibold text-gray-900">LaunchPad AI</h2>
        <button
          onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
          className="ml-auto p-1 rounded hover:bg-gray-100 text-gray-500"
          aria-label="Close sidebar"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-sm text-gray-500 mt-8 space-y-2">
            <p className="text-2xl">&#9889;</p>
            <p className="font-medium text-gray-700">Describe your landing page</p>
            <p>Tell me about your business and I will generate a page for you. You can also ask me to refine sections, add content, or change the theme.</p>
          </div>
        )}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}
        {isStreaming && (
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
            Thinking...
          </div>
        )}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700">
            Something went wrong. Please try again.
          </div>
        )}
      </div>

      {/* Pending change banner */}
      {pendingChange && (
        <div className="px-4 py-3 border-t border-amber-200 bg-amber-50">
          <p className="text-sm font-medium text-amber-800 mb-2">
            AI suggests: {pendingChange.description}
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleAccept}
              className="flex-1 px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors"
            >
              Accept
            </button>
            <button
              onClick={handleReject}
              className="flex-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
              Reject
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={messages.length === 0 ? 'Describe your business...' : 'Ask for changes...'}
            disabled={isStreaming}
            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:bg-gray-50"
          />
          <button
            type="submit"
            disabled={isStreaming || !inputValue.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}

// ── Message rendering ──

function MessageBubble({ message }: { message: UIMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'
        }`}
      >
        {message.parts.map((part, i) => {
          if (part.type === 'text') {
            return <p key={i} className="whitespace-pre-wrap">{part.text}</p>;
          }
          if (part.type.startsWith('tool-')) {
            const toolPart = part as unknown as ToolPartLike;
            const toolName = part.type.replace('tool-', '');
            const isDone = toolPart.state === 'output-available';
            return <ToolCallIndicator key={i} toolName={toolName} isDone={isDone} />;
          }
          return null;
        })}
      </div>
    </div>
  );
}

type ToolPartLike = {
  type: string;
  toolCallId: string;
  state: string;
  output?: unknown;
};

function ToolCallIndicator({ toolName, isDone }: { toolName: string; isDone: boolean }) {
  const labels: Record<string, string> = {
    generatePage: 'Generating page',
    refineSection: 'Refining section',
    addSection: 'Adding section',
    updateTheme: 'Updating theme',
  };
  const label = labels[toolName] || toolName;

  return (
    <div className="flex items-center gap-2 py-1 text-xs text-gray-600">
      {isDone ? (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="7" cy="7" r="6" stroke="#16a34a" strokeWidth="1.5" />
          <path d="M4.5 7l2 2 3-3.5" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <span className="inline-block w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      )}
      <span>{label}{isDone ? ' completed' : '...'}</span>
    </div>
  );
}

// ── Tool result to pending change mapping ──

function outputToChange(toolName: string, output: unknown): PendingChange | null {
  if (!output) return null;

  switch (toolName) {
    case 'generatePage': {
      const page = output as PageSchema;
      return {
        type: 'set_page',
        page,
        description: `Generate new page: "${page.meta?.title || 'Landing Page'}"`,
      };
    }
    case 'refineSection': {
      const section = output as Section;
      return {
        type: 'update_section',
        sectionId: section.id,
        section,
        description: `Refine ${section.type} section "${section.id}"`,
      };
    }
    case 'addSection': {
      const section = output as Section;
      return {
        type: 'add_section',
        section,
        description: `Add new ${section.type} section`,
      };
    }
    case 'updateTheme': {
      const theme = output as Theme;
      return {
        type: 'update_theme',
        theme,
        description: 'Update page theme',
      };
    }
    default:
      return null;
  }
}
