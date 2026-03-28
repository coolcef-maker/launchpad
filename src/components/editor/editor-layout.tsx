'use client';

import { useEditorStore } from './use-editor-store';
import { AISidebar } from './ai-sidebar';
import { PagePreview } from './page-preview';

export function EditorLayout() {
  const { state, dispatch, pageContext } = useEditorStore();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Main canvas (page preview) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b border-gray-200">
          <div className="flex items-center gap-3">
            <h1 className="text-sm font-bold text-gray-900">LaunchPad</h1>
            {state.page && (
              <span className="text-xs text-gray-500 truncate max-w-xs">
                {state.page.meta.title}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {state.page && (
              <span className="text-xs text-gray-400">
                {state.page.sections.length} section{state.page.sections.length !== 1 ? 's' : ''}
              </span>
            )}
            {!state.sidebarOpen && (
              <button
                onClick={() => dispatch({ type: 'SET_SIDEBAR', open: true })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
              >
                <span>&#9889;</span>
                AI Assistant
              </button>
            )}
          </div>
        </div>

        {/* Preview area */}
        <div className="flex-1 overflow-y-auto">
          <PagePreview page={state.page} />
        </div>
      </div>

      {/* AI Sidebar */}
      {state.sidebarOpen && (
        <div className="w-96 flex-shrink-0">
          <AISidebar
            dispatch={dispatch}
            pageContext={pageContext}
            pendingChange={state.pendingChange}
          />
        </div>
      )}
    </div>
  );
}
