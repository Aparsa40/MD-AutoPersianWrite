import React, { useState } from 'react';
import { useEditorStore } from '../../store/useEditorStore';
import { useDocumentSessionStore } from '../../store/useDocumentSessionStore';
import { getWorkspaceProvider } from '../../lib/workspace/providerRegistry';
import { isAbortError, persistDocumentSession, pickSaveTarget } from '../../services/document/documentPersist';

interface WorkspaceToolbarProps {
  workspaceName: string;
  currentPath: string[];
  selectedCount: number;
  canPaste: boolean;
  clipboardLabel?: string;
  /** Kept optional for backward compatibility with the Explorer call site. */
  onCreateFile?: () => void;
  onCreateFolder?: () => void;
  onInsertFile?: () => void;
  onInsertFolder?: () => void;
  onSave?: () => void;
  onDelete?: () => void;
  onPaste: () => void;
  onRefresh: () => void;
  onNavigateUp?: () => void;
  onClearSelection: () => void;
}

const ensureMarkdownExtension = (name: string) => /\.[^./\\]+$/.test(name) ? name : name + '.md';

export const WorkspaceToolbar: React.FC<WorkspaceToolbarProps> = ({ workspaceName, currentPath, selectedCount, canPaste, clipboardLabel, onPaste, onRefresh, onNavigateUp, onClearSelection }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const markdown = useEditorStore((state) => state.markdown);
  const fileName = useEditorStore((state) => state.fileName);
  const activeSession = useDocumentSessionStore((state) => state.sessions.find((session) => session.id === state.activeSessionId));
  const createSession = useDocumentSessionStore((state) => state.createSession);
  const markPersisted = useDocumentSessionStore((state) => state.markPersisted);
  const markNativeFilePersisted = useDocumentSessionStore((state) => state.markNativeFilePersisted);
  const updateSession = useDocumentSessionStore((state) => state.updateSession);

  const saveAs = async () => {
    const suggestedName = ensureMarkdownExtension(fileName || 'document');
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.saveNativeFileAs(
          suggestedName,
          markdown,
          activeSession?.nativeDocumentId ?? null,
        );
        if (!result || !activeSession) return;
        updateSession(activeSession.id, {
          nativeFilePath: result.filePath,
          nativeDocumentId: result.documentId,
          fileName: result.fileName,
          workspaceFile: null,
          fileHandle: null,
          isDirty: false,
          isWorkspaceFile: false,
          isNewWorkspaceFile: false,
        });
        useEditorStore.setState({ fileName: result.fileName, isDirty: false });
        markNativeFilePersisted(result.filePath, result.documentId);
        return;
      }

      const target = await pickSaveTarget({ suggestedName, types: [{ description: 'Markdown document', accept: { 'text/markdown': ['.md', '.markdown'] } }] });
      if (target.status !== 'picked') return;
      const writable = await target.handle.createWritable();
      await writable.write(markdown);
      await writable.close();
      markPersisted(target.handle);
      if (activeSession) updateSession(activeSession.id, { fileHandle: target.handle, nativeFilePath: null, nativeDocumentId: null, fileName: target.handle.name, isDirty: false, isWorkspaceFile: true, isNewWorkspaceFile: false });
    } catch (cause) {
      if (!isAbortError(cause)) window.alert(cause instanceof Error ? cause.message : 'ذخیره با نام انجام نشد.');
    }
  };

  const saveCurrent = async () => {
    try {
      if (activeSession?.workspaceFile || activeSession?.fileHandle || activeSession?.nativeFilePath) {
        const persisted = await persistDocumentSession({
          markdown,
          fileName,
          workspaceFile: activeSession.workspaceFile ?? null,
          fileHandle: activeSession.fileHandle ?? null,
          nativeFilePath: activeSession.nativeFilePath ?? null,
          nativeDocumentId: activeSession.nativeDocumentId ?? null,
        });
        if (persisted?.kind === 'native') {
          updateSession(activeSession.id, {
            nativeFilePath: persisted.filePath,
            nativeDocumentId: persisted.documentId,
            fileName: persisted.fileName,
            isDirty: false,
          });
          useEditorStore.setState({ fileName: persisted.fileName, isDirty: false });
          markNativeFilePersisted(persisted.filePath, persisted.documentId);
        } else if (persisted) {
          markPersisted(persisted.reference);
        }
        return;
      }

      await saveAs();
    } catch (cause) { window.alert(cause instanceof Error ? cause.message : 'ذخیره فایل انجام نشد.'); }
  };

  const createDefaultFile = async () => {
    const reference = activeSession?.workspaceFile;
    if (!reference) { window.alert('برای ساخت فایل جدید، ابتدا یک فایل Workspace را باز کنید.'); return; }
    try {
      const provider = getWorkspaceProvider(reference.providerId);
      if (!provider) throw new Error('Provider فضای کاری پیدا نشد.');
      const siblings = await provider.list(reference.parentId ?? null);
      const base = 'document.md';
      let name = base;
      let index = 2;
      while (siblings.some((entry) => entry.name === name)) name = `document-${index++}.md`;
      const entry = await provider.createFile(reference.parentId ?? null, name, new TextEncoder().encode(''));
      createSession({ fileName: entry.name, markdown: '', isDirty: false, workspaceFile: { ...reference, entryId: entry.id, parentId: entry.parentId, name: entry.name }, isWorkspaceFile: true, isNewWorkspaceFile: true, fileHandle: null, workspaceDirectory: null });
      await onRefresh();
    } catch (cause) { window.alert(cause instanceof Error ? cause.message : 'ساخت فایل جدید انجام نشد.'); }
  };

  const createDefaultFolder = async () => {
    const reference = activeSession?.workspaceFile;
    if (!reference) { window.alert('برای ساخت پوشه جدید، ابتدا یک فایل Workspace را باز کنید.'); return; }
    try {
      const provider = getWorkspaceProvider(reference.providerId);
      if (!provider) throw new Error('Provider فضای کاری پیدا نشد.');
      const siblings = await provider.list(reference.parentId ?? null);
      const base = 'New Folder';
      let name = base;
      let index = 2;
      while (siblings.some((entry) => entry.name === name)) name = `${base} ${index++}`;
      await provider.createFolder(reference.parentId ?? null, name);
      await onRefresh();
    } catch (cause) { window.alert(cause instanceof Error ? cause.message : 'ساخت پوشه جدید انجام نشد.'); }
  };

  const deleteSelected = () => {
    if (!selectedCount && activeSession?.workspaceFile?.entryId) {
      const escapedId = typeof CSS !== 'undefined' && CSS.escape
        ? CSS.escape(activeSession.workspaceFile.entryId)
        : activeSession.workspaceFile.entryId.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const row = document.querySelector<HTMLElement>(`[data-workspace-entry="${escapedId}"]`);
      row?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
  };

  const selectAll = () => {
    const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-workspace-entry]'));
    rows.forEach((row, index) => row.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: index > 0 })));
  };

  const run = (action: () => void | Promise<void>) => { void action(); setMenuOpen(false); };

  return (
    <div className="shrink-0 border-b border-border bg-surface" dir="rtl">
      <div className="relative flex items-center border-b border-border px-2 py-1.5">
        <div className="relative">
          <button type="button" onClick={() => setMenuOpen((open) => !open)} className="flex items-center gap-1 rounded-md border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text transition hover:bg-surface" aria-haspopup="menu" aria-expanded={menuOpen} title="ابزارهای Workspace">Tools Workspace <span aria-hidden="true">⌄</span></button>
          {menuOpen && <div className="absolute right-0 top-full z-50 min-w-52 overflow-hidden rounded-md border border-border bg-surface p-1 shadow-lg" role="menu">
            <button type="button" onClick={() => run(saveAs)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">ذخیره با نام…</button>
            <button type="button" onClick={() => run(createDefaultFile)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">فایل جدید</button>
            <button type="button" onClick={() => run(createDefaultFolder)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">پوشه جدید</button>
            <button type="button" onClick={() => run(saveCurrent)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">ذخیره</button>
            {canPaste && <button type="button" onClick={() => run(onPaste)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" title={clipboardLabel ?? 'Paste'} role="menuitem">Paste</button>}
            <button type="button" onClick={() => run(onRefresh)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">تازه‌سازی</button>
            <button type="button" onClick={() => run(deleteSelected)} className="block w-full rounded px-3 py-1.5 text-right text-xs text-red-700 hover:bg-bg dark:text-red-300" role="menuitem">حذف {selectedCount > 0 ? `(${selectedCount})` : ''}</button>
            <button type="button" onClick={() => run(selectAll)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">انتخاب</button>
            {selectedCount > 0 && <button type="button" onClick={() => run(onClearSelection)} className="block w-full rounded px-3 py-1.5 text-right text-xs hover:bg-bg" role="menuitem">لغو انتخاب</button>}
          </div>}
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-1 px-3 py-2 text-[11px] text-text-muted"><span className="shrink-0 font-semibold text-text">{workspaceName}</span>{currentPath.map((part, index) => <React.Fragment key={`${part}-${index}`}><span aria-hidden="true">/</span><span className="min-w-0 truncate">{part}</span></React.Fragment>)}{currentPath.length > 0 && onNavigateUp && <button type="button" onClick={onNavigateUp} className="mr-auto rounded px-2 py-0.5 hover:bg-bg" title="پوشه والد">↩</button>}</div>
      {selectedCount > 0 && <div className="px-3 pb-1.5 text-[10px] text-text-muted">{selectedCount} مورد انتخاب شده</div>}
    </div>
  );
};

export type WorkspaceEntryAction = 'copy' | 'cut' | 'rename' | 'delete' | 'paste';
