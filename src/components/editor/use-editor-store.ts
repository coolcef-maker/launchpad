'use client';

import { useReducer, useCallback, useMemo } from 'react';
import type { PageSchema, Theme } from '@/ai/schemas/page-schema.zod';
import type { Section } from '@/ai/schemas/section-schemas.zod';

// ── Pending change (accept/reject queue) ──

export type PendingChange =
  | { type: 'set_page'; page: PageSchema; description: string }
  | { type: 'update_section'; sectionId: string; section: Section; description: string }
  | { type: 'add_section'; section: Section; position?: 'beginning' | 'end' | 'after'; afterSectionId?: string; description: string }
  | { type: 'update_theme'; theme: Theme; description: string };

// ── Editor state ──

export interface EditorState {
  page: PageSchema | null;
  pendingChange: PendingChange | null;
  sidebarOpen: boolean;
}

// ── Actions ──

export type EditorAction =
  | { type: 'SET_PAGE'; page: PageSchema }
  | { type: 'UPDATE_SECTION'; sectionId: string; section: Section }
  | { type: 'ADD_SECTION'; section: Section; position?: 'beginning' | 'end' | 'after'; afterSectionId?: string }
  | { type: 'UPDATE_THEME'; theme: Theme }
  | { type: 'PROPOSE_CHANGE'; change: PendingChange }
  | { type: 'ACCEPT_CHANGE' }
  | { type: 'REJECT_CHANGE' }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR'; open: boolean };

const initialState: EditorState = {
  page: null,
  pendingChange: null,
  sidebarOpen: true,
};

function applyChange(state: EditorState, change: PendingChange): EditorState {
  switch (change.type) {
    case 'set_page':
      return { ...state, page: change.page, pendingChange: null };
    case 'update_section': {
      if (!state.page) return { ...state, pendingChange: null };
      return {
        ...state,
        page: {
          ...state.page,
          sections: state.page.sections.map((s) =>
            s.id === change.sectionId ? change.section : s
          ),
        },
        pendingChange: null,
      };
    }
    case 'add_section': {
      if (!state.page) {
        return { ...state, pendingChange: null };
      }
      const sections = [...state.page.sections];
      if (change.position === 'beginning') {
        sections.unshift(change.section);
      } else if (change.position === 'after' && change.afterSectionId) {
        const idx = sections.findIndex((s) => s.id === change.afterSectionId);
        if (idx >= 0) {
          sections.splice(idx + 1, 0, change.section);
        } else {
          sections.push(change.section);
        }
      } else {
        sections.push(change.section);
      }
      return {
        ...state,
        page: { ...state.page, sections },
        pendingChange: null,
      };
    }
    case 'update_theme': {
      if (!state.page) return { ...state, pendingChange: null };
      return {
        ...state,
        page: { ...state.page, theme: change.theme },
        pendingChange: null,
      };
    }
  }
}

function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'SET_PAGE':
      return { ...state, page: action.page, pendingChange: null };
    case 'UPDATE_SECTION': {
      if (!state.page) return state;
      return {
        ...state,
        page: {
          ...state.page,
          sections: state.page.sections.map((s) =>
            s.id === action.sectionId ? action.section : s
          ),
        },
      };
    }
    case 'ADD_SECTION': {
      if (!state.page) return state;
      const sections = [...state.page.sections];
      if (action.position === 'beginning') {
        sections.unshift(action.section);
      } else if (action.position === 'after' && action.afterSectionId) {
        const idx = sections.findIndex((s) => s.id === action.afterSectionId);
        sections.splice(idx >= 0 ? idx + 1 : sections.length, 0, action.section);
      } else {
        sections.push(action.section);
      }
      return { ...state, page: { ...state.page, sections } };
    }
    case 'UPDATE_THEME': {
      if (!state.page) return state;
      return { ...state, page: { ...state.page, theme: action.theme } };
    }
    case 'PROPOSE_CHANGE':
      return { ...state, pendingChange: action.change };
    case 'ACCEPT_CHANGE':
      if (!state.pendingChange) return state;
      return applyChange(state, state.pendingChange);
    case 'REJECT_CHANGE':
      return { ...state, pendingChange: null };
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };
    case 'SET_SIDEBAR':
      return { ...state, sidebarOpen: action.open };
    default:
      return state;
  }
}

// ── Hook ──

export function useEditorStore() {
  const [state, dispatch] = useReducer(editorReducer, initialState);

  const summarizeSections = useCallback((page: PageSchema | null): string => {
    if (!page || page.sections.length === 0) return 'Empty page (no sections yet)';
    return page.sections
      .map((s, i) => {
        const headline = 'headline' in s ? (s as { headline?: string }).headline : undefined;
        return `${i + 1}. [${s.type}] id="${s.id}"${headline ? ` - "${headline}"` : ''}`;
      })
      .join('\n');
  }, []);

  const pageContext = useMemo(() => {
    if (!state.page) return undefined;
    return {
      theme: JSON.stringify(state.page.theme, null, 2),
      sectionSummary: summarizeSections(state.page),
    };
  }, [state.page, summarizeSections]);

  return { state, dispatch, pageContext, summarizeSections };
}
