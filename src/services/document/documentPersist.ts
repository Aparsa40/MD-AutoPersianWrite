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
 * unsupported browser (usually keep editing) versus a canceled dialog
 * (usually discard/continue), so the result is a discriminated union.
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
}

export type PersistDocumentResult = {
  kind: 'workspace' | 'file';
  reference: PersistedDocumentReference;
} | null;

/**
 * Single source of truth for persisting the active document. Priority is
 * workspace file first, then a local file handle, then the Save-As dialog.
 * Returns null when the user canceled or the browser cannot show the dialog.
 */
export const persistDocumentSession = async (input: PersistDocumentInput): Promise<PersistDocumentResult> => {
  if (input.workspaceFile) {
    const provider = getWorkspaceProvider(input.workspaceFile.providerId);
    if (!provider) throw new Error('Provider فضای کاری پیدا نشد.');
    await provider.writeFile(input.workspaceFile.entryId, new TextEncoder().encode(input.markdown));
    return { kind: 'workspace', reference: input.workspaceFile };
  }

  if (input.fileHandle) {
    await writeTextFile(input.fileHandle, input.markdown);
    return { kind: 'file', reference: input.fileHandle };
  }

  const target = await pickSaveTarget({
    suggestedName: input.fileName?.trim() || 'document.md',
    startIn: input.workspaceDirectory ?? undefined,
  });

  if (target.status !== 'picked') return null;

  await writeTextFile(target.handle, input.markdown);
  return { kind: 'file', reference: target.handle };
};
