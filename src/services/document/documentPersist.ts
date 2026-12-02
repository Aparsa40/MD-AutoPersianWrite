import type { WorkspaceFileReference } from '../../types/workspaceFileReference';
import { writeTextFile } from '../../lib/workspace/localWorkspaceFiles';
import { getWorkspaceProvider } from '../../lib/workspace/providerRegistry';

export type SavePickerWindow = Window & {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    startIn?: FileSystemDirectoryHandle;
    types?: Array<{ description?: string; accept: Record<string, string[]> }>;
  }) => Promise<FileSystemFileHandle>;
};

export const getSaveFilePicker = (): ((options?: {
  suggestedName?: string;
  startIn?: FileSystemDirectoryHandle;
  types?: Array<{ description?: string; accept: Record<string, string[]> }>;
}) => Promise<FileSystemFileHandle>) | null => {
  const picker = (window as SavePickerWindow).showSaveFilePicker;
  return typeof picker === 'function' ? picker.bind(window) : null;
};

export const isAbortError = (cause: unknown): boolean =>
  cause instanceof DOMException && cause.name === 'AbortError';

export type SavePickerOptions = {
  suggestedName?: string;
  startIn?: FileSystemDirectoryHandle;
  types?: Array<{ description?: string; accept: Record<string, string[]> }>;
};

export type SaveTargetResult =
  | { status: 'unsupported' }
  | { status: 'canceled' }
  | { status: 'picked'; handle: FileSystemFileHandle };

/**
 * Opens the browser Save-As dialog. Callers decide how to treat an
 * unsupported browser (usually keep editing) versus a canceled dialog.
 */
export const pickSaveTarget = async (options: SavePickerOptions = {}): Promise<SaveTargetResult> => {
  const picker = getSaveFilePicker();
  if (!picker) {
    window.alert('مرورگر فعلی از پنجره انتخاب محل ذخیره فایل پشتیبانی نمی‌کند.');
    return { status: 'unsupported' };
  }
  try {
    const handle = await picker(options);
    return { status: 'picked', handle };
  } catch (cause) {
    if (isAbortError(cause)) return { status: 'canceled' };
    throw cause;
  }
};

export type PersistedDocumentReference = WorkspaceFileReference | FileSystemFileHandle;

export interface PersistDocumentInput {
  markdown: string;
  fileName?: string;
  workspaceFile?: WorkspaceFileReference | null;
  fileHandle?: FileSystemFileHandle | null;
  workspaceDirectory?: FileSystemDirectoryHandle | null;
  nativeFilePath?: string | null;
  nativeDocumentId?: string | null;
}

export type PersistDocumentResult =
  | { kind: 'workspace' | 'file'; reference: PersistedDocumentReference }
  | { kind: 'native'; filePath: string; documentId: string; fileName: string }
  | null;

/**
 * Single source of truth for persisting a document. Workspace and native
 * Electron files retain their original target; browser files use File Handles.
 */
export const persistDocumentSession = async (input: PersistDocumentInput): Promise<PersistDocumentResult> => {
  if (input.workspaceFile) {
    const provider = getWorkspaceProvider(input.workspaceFile.providerId);
    if (!provider) throw new Error('Provider فضای کاری پیدا نشد.');
    await provider.writeFile(input.workspaceFile.entryId, new TextEncoder().encode(input.markdown));
    return { kind: 'workspace', reference: input.workspaceFile };
  }

  if (input.nativeFilePath) {
    if (!input.nativeDocumentId || !window.electronAPI) {
      throw new Error('دسترسی امن فایل بومی در این محیط در دسترس نیست. از Save As استفاده کنید.');
    }
    const saved = await window.electronAPI.saveNativeFile(input.nativeDocumentId, input.markdown);
    return { kind: 'native', ...saved };
  }

  if (input.fileHandle) {
    await writeTextFile(input.fileHandle, input.markdown);
    return { kind: 'file', reference: input.fileHandle };
  }

  if (window.electronAPI) {
    const saved = await window.electronAPI.saveNativeFileAs(
      input.fileName?.trim() || 'document.md',
      input.markdown,
      null,
    );
    return saved ? { kind: 'native', ...saved } : null;
  }

  const target = await pickSaveTarget({
    suggestedName: input.fileName?.trim() || 'document.md',
    startIn: input.workspaceDirectory ?? undefined,
  });

  if (target.status !== 'picked') return null;

  await writeTextFile(target.handle, input.markdown);
  return { kind: 'file', reference: target.handle };
};
