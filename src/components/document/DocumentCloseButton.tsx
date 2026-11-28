import React, { useCallback, useState } from 'react';
import { useEditorStore } from '../../store/useEditorStore';
import { useDocumentSessionStore } from '../../store/useDocumentSessionStore';
import { pickSaveTarget, persistDocumentSession } from '../../services/document/documentPersist';
import { writeTextFile } from '../../lib/workspace/localWorkspaceFiles';

export const DocumentCloseButton: React.FC = () => {
  const markdown = useEditorStore((state) => state.markdown);
  const fileName = useEditorStore((state) => state.fileName);
  const isDirty = useEditorStore((state) => state.isDirty);
  const activeSessionId = useDocumentSessionStore((state) => state.activeSessionId);
  const activeSession = useDocumentSessionStore((state) =>
    state.sessions.find((session) => session.id === state.activeSessionId),
  );
  const closeSession = useDocumentSessionStore((state) => state.closeSession);
  const markPersisted = useDocumentSessionStore((state) => state.markPersisted);
  const [isSaving, setIsSaving] = useState(false);

  const closeDocument = useCallback(async () => {
    if (!activeSessionId || !activeSession) return;

    const needsSave = isDirty || activeSession.isNewWorkspaceFile;

    if (needsSave) {
      setIsSaving(true);
      try {
        if (activeSession.fileHandle) {
          await persistDocumentSession({ markdown, fileHandle: activeSession.fileHandle });
          markPersisted(activeSession.fileHandle);
        } else {
          const target = await pickSaveTarget({
            suggestedName: fileName?.trim() || 'document.md',
            startIn: activeSession.workspaceDirectory ?? undefined,
          });

          if (target.status === 'unsupported') {
            // The alert was already shown by the shared helper.
            return;
          }

          if (target.status === 'picked') {
            await writeTextFile(target.handle, markdown);
            markPersisted(target.handle);
            useEditorStore.setState({ isDirty: false, fileName: target.handle.name });
          }
          // target.status === 'canceled': canceling the Windows Save dialog
          // means discard the unsaved changes and continue the Close action
          // requested by the user.
        }
      } catch (error) {
        window.alert(error instanceof Error ? error.message : 'ذخیره فایل انجام نشد.');
        return;
      } finally {
        setIsSaving(false);
      }
    }

    closeSession(activeSessionId);
  }, [activeSession, activeSessionId, fileName, isDirty, markdown, markPersisted, closeSession]);

  return (
    <button
      type="button"
      onClick={() => void closeDocument()}
      disabled={isSaving}
      aria-label="بستن سند"
      title="بستن سند"
      className="absolute right-2 top-2 z-30 flex h-7 w-7 items-center justify-center rounded text-lg leading-none text-text-muted transition-colors hover:bg-surface hover:text-text-main disabled:opacity-50"
    >
      ×
    </button>
  );
};
