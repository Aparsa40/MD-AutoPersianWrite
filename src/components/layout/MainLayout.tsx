import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TopToolbar } from '../toolbar/TopToolbar';
import { EditorPane } from '../editor/EditorPane';
import { PreviewPane } from '../preview/PreviewPane';
import { TableOfContents } from '../toc/TableOfContents';
import { DocumentSessionTabs } from '../document/DocumentSessionTabs';
import { WorkspaceManager } from '../workspace/WorkspaceManager';
import { useScrollSync } from '../../hooks/useScrollSync';
import { useLayoutStore } from '../../store/useLayoutStore';
import { useEditorStore } from '../../store/useEditorStore';
import { useDocumentSessionStore } from '../../store/useDocumentSessionStore';
import { UpdateBanner } from '../common/UpdateBanner';

export const MainLayout: React.FC = () => {
  const activeSessionId = useDocumentSessionStore((state) => state.activeSessionId);
  const sessions = useDocumentSessionStore((state) => state.sessions);
  const createSession = useDocumentSessionStore((state) => state.createSession);
  const updateActiveDraft = useDocumentSessionStore((state) => state.updateActiveDraft);

  const { viewMode, orientation, splitRatio, setSplitRatio } = useLayoutStore();

  const fileName = useEditorStore((state) => state.fileName);
  const markdown = useEditorStore((state) => state.markdown);
  const isDirty = useEditorStore((state) => state.isDirty);

  const { editorRef, previewRef } = useScrollSync(activeSessionId);

  const handleNativeFile = useCallback((payload: NativeDocumentPayload) => {
    const store = useDocumentSessionStore.getState();
    const normalizedPath = payload.filePath.replace(/[\\/]+/g, '\\').toLowerCase();
    const existing = store.sessions.find(
      (session) => session.nativeFilePath?.replace(/[\\/]+/g, '\\').toLowerCase() === normalizedPath,
    );
    if (existing) {
      store.activateSession(existing.id);
      return;
    }
    store.createSession({
      fileName: payload.fileName,
      markdown: payload.markdown,
      isDirty: false,
      workspaceFile: null,
      isWorkspaceFile: false,
      isNewWorkspaceFile: false,
      fileHandle: null,
      workspaceDirectory: null,
      nativeFilePath: payload.filePath,
      nativeDocumentId: payload.documentId,
    });
  }, []);

  useEffect(() => {
    const api = window.electronAPI;
    if (!api) return undefined;

    const unsubscribe = api.onOpenFile(handleNativeFile);
    void api.notifyRendererReady()
      .then((files) => files.forEach(handleNativeFile))
      .catch((error: unknown) => {
        console.error('Could not receive files passed by Windows:', error);
      });

    return unsubscribe;
  }, [handleNativeFile]);

  const [isResizing, setIsResizing] = useState(false);
  const splitContainerRef = useRef<HTMLDivElement>(null);
  const handledResetRef = useRef(false);

  // همگام‌سازی محتوای ادیتور با تب (Session) فعال
  useEffect(() => {
    if (!activeSessionId) return;
    updateActiveDraft({ markdown, fileName, isDirty });
  }, [activeSessionId, fileName, isDirty, markdown, updateActiveDraft]);

  // مدیریت ایجاد تب جدید در زمان ریست شدن ادیتور به فایل خالی
  useEffect(() => {
    const isEmptyUntitled = fileName === 'untitled.md' && markdown === '' && !isDirty;
    if (!isEmptyUntitled) {
      handledResetRef.current = false;
      return;
    }

    if (handledResetRef.current) return;
    handledResetRef.current = true;

    const active = sessions.find((session) => session.id === activeSessionId);
    if (active && active.fileName === 'untitled.md' && active.markdown === '' && !active.isWorkspaceFile) {
      return;
    }

    createSession({
      fileName: 'untitled.md',
      markdown: '',
      isDirty: false,
      workspaceFile: null,
      isWorkspaceFile: false,
      isNewWorkspaceFile: false,
    });
  }, [activeSessionId, createSession, fileName, isDirty, markdown, sessions]);

  // به‌روزرسانی عنوان پنجره مرورگر بر اساس وضعیت ذخیره‌سازی
  useEffect(() => {
    const hasDirtySession = sessions.some((session) => session.isDirty) || isDirty;
    const baseTitle = 'MD-AutoPersianWrite';
    document.title = hasDirtySession ? `● ${fileName || 'سند'} — ${baseTitle}` : baseTitle;

    return () => {
      document.title = baseTitle;
    };
  }, [fileName, isDirty, sessions]);

  // محاسبه دقیق نسبت پنل‌ها بر اساس کانتینر واقعی ادیتور و پیش‌نمایش
  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isResizing || !splitContainerRef.current) return;

      const rect = splitContainerRef.current.getBoundingClientRect();
      let ratio: number;

      if (orientation === 'horizontal') {
        // به دلیل وجود کلاس flex-row-reverse، ادیتور در سمت راست قرار دارد
        const relativeX = rect.right - event.clientX;
        ratio = (relativeX / rect.width) * 100;
      } else {
        const relativeY = event.clientY - rect.top;
        ratio = (relativeY / rect.height) * 100;
      }

      // محدود کردن بازه بین ۱۵٪ تا ۸۵٪ برای جلوگیری از محو شدن کامل پنل‌ها
      const clampedRatio = Math.min(Math.max(ratio, 15), 85);
      setSplitRatio(clampedRatio);
    },
    [isResizing, orientation, setSplitRatio]
  );

  const handleMouseUp = useCallback(() => setIsResizing(false), []);

  useEffect(() => {
    if (!isResizing) return;

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = orientation === 'horizontal' ? 'col-resize' : 'row-resize';

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
  }, [isResizing, orientation, handleMouseMove, handleMouseUp]);

  const horizontal = orientation === 'horizontal';
  const hasActiveSession = activeSessionId !== null;
  const editorVisible = hasActiveSession && (viewMode === 'split' || viewMode === 'editor-only');
  const previewVisible = hasActiveSession && (viewMode === 'split' || viewMode === 'preview-only');

  const getPaneStyle = (isFirstPane: boolean): React.CSSProperties => {
    if (viewMode !== 'split') {
      return horizontal ? { width: '100%' } : { height: '100%' };
    }
    const size = isFirstPane ? `${splitRatio}%` : `${100 - splitRatio}%`;
    return horizontal ? { width: size } : { height: size };
  };

  return (
    <div dir="ltr" className="flex h-screen w-screen flex-col overflow-hidden bg-bg text-text-main">
      <TopToolbar />
      <UpdateBanner />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <TableOfContents />

        <main className="order-1 flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <DocumentSessionTabs />

          <div
            ref={splitContainerRef}
            className={`flex min-h-0 min-w-0 flex-1 overflow-hidden ${
              horizontal ? 'flex-row-reverse' : 'flex-col'
            }`}
          >
            {editorVisible && (
              <section
                key={`editor-${activeSessionId}`}
                className="min-h-0 min-w-0 overflow-hidden"
                style={getPaneStyle(true)}
              >
                <EditorPane editorRef={editorRef} />
              </section>
            )}

            {viewMode === 'split' && hasActiveSession && (
              <div
                role="separator"
                aria-orientation={horizontal ? 'vertical' : 'horizontal'}
                aria-label="تغییر اندازه پنل‌ها"
                onMouseDown={() => setIsResizing(true)}
                className={`z-20 shrink-0 bg-border transition-colors hover:bg-primary/50 ${
                  horizontal ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'
                }`}
              />
            )}

            {previewVisible && (
              <section
                key={`preview-${activeSessionId}`}
                className="min-h-0 min-w-0 overflow-hidden"
                style={getPaneStyle(false)}
              >
                <PreviewPane previewRef={previewRef} />
              </section>
            )}
          </div>
        </main>

        <WorkspaceManager />
      </div>
    </div>
  );
};
