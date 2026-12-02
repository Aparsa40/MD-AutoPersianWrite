import React, { useRef, useState } from 'react';
import { useEditorStore } from '../../store/useEditorStore';
import { useThemeStore } from '../../store/useThemeStore';
import { useLayoutStore } from '../../store/useLayoutStore';
import { useDocumentSessionStore } from '../../store/useDocumentSessionStore';
import { buildTableOfContents } from '../../lib/markdown/toc';
import { exportAsMarkdown } from '../../lib/export/fileExport';
import { writeTextFile } from '../../lib/workspace/localWorkspaceFiles';
import { persistDocumentSession } from '../../services/document/documentPersist';
import { getWorkspaceProvider } from '../../lib/workspace/providerRegistry';
import { FeedbackModal } from '../modals/FeedbackModal';
import { AboutModal } from '../modals/AboutModal';
import { HyperlinkModal } from '../modals/HyperlinkModal';
import { WorkspaceMenu } from './WorkspaceMenu';
import { DocumentStyleMenu } from './DocumentStyleMenu';
import { AgentMenu } from './AgentMenu';
import { InsertImageButton } from '../editor/InsertImageButton';
import { InsertVideoButton } from '../editor/InsertVideoButton';

type FileSystemSavePickerWindow = Window & { showSaveFilePicker?: (options?: { suggestedName?: string }) => Promise<FileSystemFileHandle> };
const getSaveFilePicker = () => {
  const picker = (window as FileSystemSavePickerWindow).showSaveFilePicker;
  return typeof picker === 'function' ? picker.bind(window) : null;
};

export const TopToolbar: React.FC = () => {
  const { markdown, fileName, isDirty, insertTextAtCursor } = useEditorStore();
  const { theme, setTheme, fontSize, setFontSize, fontFamily, setFontFamily, textColor, setTextColor } = useThemeStore();
  const { viewMode, setViewMode, orientation, setOrientation, toggleToc, isTocOpen } = useLayoutStore();
  const activeSession = useDocumentSessionStore((state) => state.sessions.find((session) => session.id === state.activeSessionId));
  const markPersisted = useDocumentSessionStore((state) => state.markPersisted);
  const markNativeFilePersisted = useDocumentSessionStore((state) => state.markNativeFilePersisted);
  const updateSession = useDocumentSessionStore((state) => state.updateSession);
  const closeWorkspaceSessions = useDocumentSessionStore((state) => state.closeWorkspaceSessions);
  const createSession = useDocumentSessionStore((state) => state.createSession);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isHyperlinkOpen, setIsHyperlinkOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeMenu = () => setActiveMenu(null);
  const toggleMenu = (menu: string) => setActiveMenu((current) => current === menu ? null : menu);

  const handleNewFile = () => {
    if (isDirty || activeSession?.isDirty) {
      const confirmed = window.confirm('سند فعلی تغییرات ذخیره‌نشده دارد. ایجاد فایل جدید باعث کنار گذاشتن این سند از ویرایش فعلی می‌شود. ادامه می‌دهید؟');
      if (!confirmed) return;
    }
    createSession({ fileName: 'untitled.md', markdown: '', isDirty: false, workspaceFile: null, isWorkspaceFile: false, isNewWorkspaceFile: false, fileHandle: null, workspaceDirectory: null });
    closeMenu();
  };

  const handleOpenFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      createSession({ fileName: file.name, markdown: content, isDirty: false, workspaceFile: null, isWorkspaceFile: false, isNewWorkspaceFile: false, fileHandle: null, workspaceDirectory: null });
      closeMenu();
    };
    reader.onerror = () => window.alert('خواندن فایل انجام نشد.');
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleOpenNativeFile = async () => {
    if (!window.electronAPI) {
      fileInputRef.current?.click();
      closeMenu();
      return;
    }

    try {
      const files = await window.electronAPI.openNativeFile();
      for (const file of files) {
        const normalizedPath = file.filePath.replace(/[\\\\/]+/g, '\\\\').toLowerCase();
        const store = useDocumentSessionStore.getState();
        const existing = store.sessions.find(
          (session) => session.nativeFilePath?.replace(/[\\\\/]+/g, '\\\\').toLowerCase() === normalizedPath,
        );
        if (existing) {
          store.activateSession(existing.id);
          continue;
        }
        createSession({
          fileName: file.fileName,
          markdown: file.markdown,
          isDirty: false,
          workspaceFile: null,
          isWorkspaceFile: false,
          isNewWorkspaceFile: false,
          fileHandle: null,
          workspaceDirectory: null,
          nativeFilePath: file.filePath,
          nativeDocumentId: file.documentId,
        });
      }
      closeMenu();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'باز کردن فایل انجام نشد.');
      closeMenu();
    }
  };

  const handleSave = async () => {
    if (!activeSession) { closeMenu(); return; }
    try {
      const persisted = await persistDocumentSession({
        markdown,
        fileName,
        workspaceFile: activeSession.workspaceFile ?? null,
        fileHandle: activeSession.fileHandle ?? null,
        workspaceDirectory: activeSession.workspaceDirectory ?? null,
        nativeFilePath: activeSession.nativeFilePath ?? null,
        nativeDocumentId: activeSession.nativeDocumentId ?? null,
      });
      if (!persisted) { closeMenu(); return; }
      if (persisted.kind === 'native') {
        updateSession(activeSession.id, {
          nativeFilePath: persisted.filePath,
          nativeDocumentId: persisted.documentId,
          fileName: persisted.fileName,
          workspaceFile: null,
          fileHandle: null,
          isWorkspaceFile: false,
          isNewWorkspaceFile: false,
          isDirty: false,
        });
        useEditorStore.setState({ fileName: persisted.fileName, isDirty: false });
        markNativeFilePersisted(persisted.filePath, persisted.documentId);
      } else {
        markPersisted(persisted.reference);
      }
      closeMenu();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'ذخیره فایل انجام نشد.');
      closeMenu();
    }
  };

  const handleSaveAs = async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.saveNativeFileAs(
          fileName?.trim() || 'document.md',
          markdown,
          activeSession?.nativeDocumentId ?? null,
        );
        if (!result) { closeMenu(); return; }
        if (activeSession) {
          updateSession(activeSession.id, {
            nativeFilePath: result.filePath,
            nativeDocumentId: result.documentId,
            fileName: result.fileName,
            workspaceFile: null,
            fileHandle: null,
            isWorkspaceFile: false,
            isNewWorkspaceFile: false,
            isDirty: false,
          });
          useEditorStore.setState({ fileName: result.fileName, isDirty: false });
          markNativeFilePersisted(result.filePath, result.documentId);
        }
        closeMenu();
        return;
      }

      const picker = getSaveFilePicker();
      if (!picker) {
        window.alert('مرورگر فعلی از پنجره انتخاب محل ذخیره فایل پشتیبانی نمی‌کند.');
        closeMenu();
        return;
      }
      const handle = await picker({ suggestedName: fileName?.trim() || 'document.md' });
      await writeTextFile(handle, markdown);
      if (activeSession) {
        updateSession(activeSession.id, { fileHandle: handle, nativeFilePath: null, nativeDocumentId: null, fileName: handle.name, isWorkspaceFile: true, isNewWorkspaceFile: false, isDirty: false });
        useEditorStore.setState({ fileName: handle.name, isDirty: false });
        markPersisted(handle);
      }
      closeMenu();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') { closeMenu(); return; }
      window.alert(error instanceof Error ? error.message : 'ذخیره با نام انجام نشد.');
      closeMenu();
    }
  };

  const handleDeleteCurrentFile = async () => {
    if (!activeSession) { closeMenu(); return; }
    if (!activeSession.workspaceFile) {
      window.alert('فایل فعال به یک Workspace متصل نیست؛ برای حذف فایل ذخیره‌شده با Save As باید آن را از محل ذخیره فایل حذف کنید.');
      closeMenu();
      return;
    }
    if (!window.confirm(`فایل «${activeSession.fileName}» از فضای کاری حذف شود؟ این عملیات قابل بازگشت نیست.`)) return;
    try {
      const reference = activeSession.workspaceFile;
      const provider = getWorkspaceProvider(reference.providerId);
      if (!provider) throw new Error('Provider فضای کاری پیدا نشد.');
      await provider.delete(reference.entryId);
      closeWorkspaceSessions(reference);
      closeMenu();
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'حذف فایل انجام نشد.');
      closeMenu();
    }
  };

  const handleInsertTableOfContents = () => {
    const toc = buildTableOfContents(markdown);
    if (!toc) { window.alert('برای ساخت فهرست مطالب، ابتدا حداقل یک عنوان Markdown مانند # عنوان در سند قرار دهید.'); return; }
    insertTextAtCursor('', '', toc);
    closeMenu();
  };

  const themes = [
    { id: 'light', label: 'روشن (Light)' },
    { id: 'dark', label: 'تاریک (Dark)' },
    { id: 'graphite', label: 'گرافیتی حرفه‌ای (Graphite)' },
    { id: 'sepia', label: 'سپیا (Sepia)' },
    { id: 'black-white', label: 'سیاه و سفید (Black & White)' },
    { id: 'navy-white', label: 'سرمه‌ای و سفید (Navy & White)' },
  ] as const;

  return (
    <>
      <input ref={fileInputRef} type="file" accept=".md,.markdown,.txt,.text" className="hidden" onChange={handleOpenFile} />
      <header className="z-40 flex h-14 shrink-0 items-center border-b border-border bg-surface px-4 shadow-sm">
        <div className="ml-auto flex flex-row items-center gap-2 pr-2" dir="rtl">
          <div className="relative">
            <button type="button" onClick={() => toggleMenu('file')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">فایل</button>
            {activeMenu === 'file' && <div className="absolute right-0 z-50 mt-2 w-56 rounded border border-border bg-surface py-1">
              <button type="button" onClick={handleNewFile} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">فایل جدید</button>
              <button type="button" onClick={() => void handleOpenNativeFile()} className="w-full px-4 py-2 text-right text-sm font-medium text-primary hover:bg-bg">باز کردن فایل...</button>
              <button type="button" onClick={() => void handleSave()} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">ذخیره</button>
              <button type="button" onClick={() => void handleSaveAs()} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">ذخیره با نام...</button>
              <button type="button" onClick={() => { void handleDeleteCurrentFile(); }} className="w-full px-4 py-2 text-right text-sm text-red-700 hover:bg-bg dark:text-red-300">حذف فایل فعال</button>
              <button type="button" onClick={() => { exportAsMarkdown(markdown, fileName); closeMenu(); }} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">خروجی Markdown</button>
            </div>}
          </div>

          <div className="relative">
            <button type="button" onClick={() => toggleMenu('edit')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">ویرایش</button>
            {activeMenu === 'edit' && <div className="absolute right-0 z-50 w-52 rounded border border-border bg-surface p-2 shadow-lg">
              <button type="button" onClick={() => { insertTextAtCursor('**', '**', 'متن برجسته'); closeMenu(); }} className="w-full px-2 py-1.5 text-right text-sm font-bold hover:bg-bg">Bold</button>
              <button type="button" onClick={() => { insertTextAtCursor('*', '*', 'متن مورب'); closeMenu(); }} className="w-full px-2 py-1.5 text-right text-sm italic hover:bg-bg">Italic</button>
            </div>}
          </div>

          <div className="relative">
            <button type="button" onClick={() => toggleMenu('edit-text')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">Edit Text</button>
            {activeMenu === 'edit-text' && <div className="absolute right-0 z-50 w-64 rounded border border-border bg-surface p-2 shadow-lg">
              <label className="block text-xs text-text-muted">اندازه فونت:
                <select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="mt-1 w-full rounded border border-border bg-bg p-1 text-xs">
                  {[12, 14, 16, 18, 20, 22, 24].map((size) => <option key={size} value={size}>{size}px{size === 16 ? ' (پیش‌فرض)' : ''}</option>)}
                </select>
              </label>
              <label className="mt-2 block text-xs text-text-muted">فونت:
                <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="mt-1 w-full rounded border border-border bg-bg p-1 text-xs">
                  <option value="Vazirmatn">وزیرمتن (Vazirmatn)</option>
                  <option value="Sahel">ساحل (Sahel)</option>
                  <option value="Shabnam">شبنم (Shabnam)</option>
                  <option value="system-ui">System UI</option>
                  <option value="monospace">Monospace</option>
                </select>
              </label>
              <label className="mt-2 block text-xs text-text-muted">رنگ متن:
                <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="mt-1 h-8 w-full cursor-pointer rounded border border-border bg-bg" />
              </label>
              <div className="mt-2 text-[11px] text-text-muted">این تنظیمات مستقیماً روی متن Editor اعمال می‌شوند.</div>
            </div>}
          </div>

          <div className="relative">
            <button type="button" onClick={() => toggleMenu('themes')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">تم‌ها</button>
            {activeMenu === 'themes' && <div className="absolute right-0 z-50 w-64 rounded border border-border bg-surface py-1 shadow-lg" role="menu">
              <div className="px-4 py-1 text-xs font-semibold text-text-muted">تم برنامه</div>
              {themes.map((item) => <button type="button" key={item.id} onClick={() => { setTheme(item.id); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${theme === item.id ? 'font-bold text-primary' : ''}`}>{item.label}</button>)}
              <div className="my-1 border-t border-border" />
              <DocumentStyleMenu embedded onSelect={closeMenu} />
            </div>}
          </div>

          <WorkspaceMenu activeTopMenu={activeMenu} onOpen={() => setActiveMenu('workspace')} />
          <InsertImageButton />
          <InsertVideoButton />
          <div className="relative">
            <button type="button" onClick={() => toggleMenu('tools')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">Tools</button>
            {activeMenu === 'tools' && <div className="absolute right-0 z-50 w-64 rounded border border-border bg-surface py-1 shadow-lg" role="menu">
              <button type="button" onClick={() => { toggleToc(); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${isTocOpen ? 'font-bold text-primary' : ''}`}>فهرست مطالب</button>
              <button type="button" onClick={() => { setIsHyperlinkOpen(true); closeMenu(); }} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">🔗 هایپرلینک</button>
              <button type="button" onClick={handleInsertTableOfContents} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">📑 درج فهرست مطالب در سند</button>
            </div>}
          </div>

          <div className="relative">
            <button type="button" onClick={() => toggleMenu('preview')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">نمایش</button>
            {activeMenu === 'preview' && <div className="absolute right-0 z-50 w-60 rounded border border-border bg-surface py-1 shadow-lg">
              <button type="button" onClick={() => { setViewMode('split'); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${viewMode === 'split' ? 'font-bold text-primary' : ''}`}>حالت پیش‌فرض (دو پنل)</button>
              <button type="button" onClick={() => { setViewMode('preview-only'); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${viewMode === 'preview-only' ? 'font-bold text-primary' : ''}`}>نمایش کامل پیش‌نمایش</button>
              <button type="button" onClick={() => { setViewMode('editor-only'); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${viewMode === 'editor-only' ? 'font-bold text-primary' : ''}`}>نمایش کامل ویرایشگر</button>
              <div className="my-1 border-t border-border" />
              <button type="button" onClick={() => { setOrientation('horizontal'); setViewMode('split'); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${orientation === 'horizontal' ? 'font-bold text-primary' : ''}`}>چینش افقی (کنار هم)</button>
              <button type="button" onClick={() => { setOrientation('vertical'); setViewMode('split'); closeMenu(); }} className={`w-full px-4 py-2 text-right text-sm hover:bg-bg ${orientation === 'vertical' ? 'font-bold text-primary' : ''}`}>چینش عمودی (بالا و پایین)</button>
            </div>}
          </div>

          <AgentMenu activeTopMenu={activeMenu} onOpen={() => setActiveMenu('agent')} />

          <div className="relative">
            <button type="button" onClick={() => toggleMenu('help')} className="rounded px-3 py-1.5 text-sm font-medium hover:bg-bg">راهنما / Help</button>
            {activeMenu === 'help' && <div className="absolute right-0 z-50 w-48 rounded border border-border bg-surface py-1 shadow-lg">
              <button type="button" onClick={() => { setIsFeedbackOpen(true); closeMenu(); }} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">ارسال نظر / باگ</button>
              <button type="button" onClick={() => { setIsAboutOpen(true); closeMenu(); }} className="w-full px-4 py-2 text-right text-sm hover:bg-bg">راهنمای برنامه</button>
            </div>}
          </div>
        </div>
      </header>
      <FeedbackModal isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} />
      <HyperlinkModal isOpen={isHyperlinkOpen} onClose={() => setIsHyperlinkOpen(false)} />
    </>
  );
};