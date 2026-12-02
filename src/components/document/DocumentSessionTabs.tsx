import React, { useState } from 'react';
import { useEditorStore } from '../../store/useEditorStore';
import { useDocumentSessionStore, type DocumentSession } from '../../store/useDocumentSessionStore';
import { persistDocumentSession } from '../../services/document/documentPersist';
import type { WorkspaceFileReference } from '../../types/workspaceFileReference';

export const DocumentSessionTabs: React.FC = () => {
  const sessions = useDocumentSessionStore((state) => state.sessions);
  const activeSessionId = useDocumentSessionStore((state) => state.activeSessionId);
  const activateSession = useDocumentSessionStore((state) => state.activateSession);
  const closeSession = useDocumentSessionStore((state) => state.closeSession);
  const updateSession = useDocumentSessionStore((state) => state.updateSession);
  const markdown = useEditorStore((state) => state.markdown);
  const fileName = useEditorStore((state) => state.fileName);
  const isDirty = useEditorStore((state) => state.isDirty);
  const [closingId, setClosingId] = useState<string | null>(null);

  if (!sessions.length) return null;

  const handleClose = async (session: DocumentSession) => {
    if (closingId) return;
    setClosingId(session.id);
    try {
      const current = session.id === activeSessionId ? { ...session, markdown, fileName, isDirty } : session;
      if (current.isNewWorkspaceFile || current.isDirty) {
        const persisted = await persistDocumentSession({
          markdown: current.markdown,
          fileName: current.fileName,
          workspaceFile: current.workspaceFile ?? null,
          fileHandle: current.fileHandle ?? null,
          workspaceDirectory: current.workspaceDirectory ?? null,
          nativeFilePath: current.nativeFilePath ?? null,
          nativeDocumentId: current.nativeDocumentId ?? null,
        });
        if (!persisted) {
          // Canceling Save As (or an unsupported save dialog) must not discard
          // unsaved content. Keep the session open so the user can retry.
          return;
        }
        if (persisted.kind === 'native') {
          updateSession(current.id, {
            nativeFilePath: persisted.filePath,
            nativeDocumentId: persisted.documentId,
            fileName: persisted.fileName,
            workspaceFile: null,
            fileHandle: null,
            isWorkspaceFile: false,
            isDirty: false,
            isNewWorkspaceFile: false,
          });
        } else if (persisted.kind === 'workspace') {
          // A 'workspace' result always carries a WorkspaceFileReference.
          updateSession(current.id, { workspaceFile: persisted.reference as WorkspaceFileReference, fileHandle: null, nativeFilePath: null, nativeDocumentId: null, isWorkspaceFile: true, isDirty: false, isNewWorkspaceFile: false });
        } else {
          updateSession(current.id, { fileHandle: persisted.reference as FileSystemFileHandle, isWorkspaceFile: true, workspaceFile: null, nativeFilePath: null, nativeDocumentId: null, isDirty: false, isNewWorkspaceFile: false });
        }
        if (current.id === activeSessionId) {
          useEditorStore.setState({ isDirty: false });
        }
      }
      closeSession(session.id);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'ذخیره فایل انجام نشد.');
    } finally {
      setClosingId(null);
    }
  };

  return (
    <div className="flex h-10 shrink-0 items-center overflow-x-auto border-b border-border bg-surface px-2" dir="rtl">
      {sessions.map((session) => {
        const active = session.id === activeSessionId;
        return (
          <div
            key={session.id}
            className={`group flex h-8 min-w-0 max-w-56 items-center border-l border-border px-2 text-sm ${active ? 'bg-bg font-medium' : 'hover:bg-bg'}`}
          >
            <button
              type="button"
              className="min-w-0 flex-1 truncate px-1 text-right"
              onClick={() => activateSession(session.id)}
              title={session.fileName}
            >
              {session.fileName || 'بدون نام'}{session.isDirty ? ' •' : ''}
            </button>
            <button
              type="button"
              onClick={() => void handleClose(session)}
              disabled={closingId === session.id}
              aria-label={`بستن ${session.fileName}`}
              title="بستن سند"
              className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-base leading-none text-text-muted hover:bg-surface hover:text-text-main disabled:opacity-50"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};
