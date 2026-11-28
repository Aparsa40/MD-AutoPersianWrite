import { beforeEach, describe, expect, it, vi } from 'vitest';
import { persistDocumentSession, isAbortError, pickSaveTarget } from './documentPersist';
import { registerWorkspaceProvider, unregisterWorkspaceProvider } from '../../lib/workspace/providerRegistry';
import type { WorkspaceProvider, WorkspaceEntry } from '../../types/workspaceProvider';
import type { WorkspaceFileReference } from '../../types/workspaceFileReference';

const reference: WorkspaceFileReference = {
  providerId: 'test-provider',
  workspaceId: 'ws-1',
  entryId: 'doc.md',
  parentId: null,
  name: 'doc.md',
};

const createFakeProvider = (writeFile: (id: string, content: Uint8Array) => Promise<void>): WorkspaceProvider => ({
  type: 'local',
  list: async (): Promise<WorkspaceEntry[]> => [],
  readFile: async (): Promise<Uint8Array> => new Uint8Array(),
  writeFile,
  createFile: async (_parentId: string | null, name: string): Promise<WorkspaceEntry> => ({ id: 'x', name, type: 'file', parentId: null }),
  createFolder: async (_parentId: string | null, name: string): Promise<WorkspaceEntry> => ({ id: 'x', name, type: 'folder', parentId: null }),
  copy: async (_id: string, targetParentId: string | null): Promise<WorkspaceEntry> => ({ id: 'x', name: 'x', type: 'file', parentId: targetParentId }),
  move: async (_id: string, targetParentId: string | null): Promise<WorkspaceEntry> => ({ id: 'x', name: 'x', type: 'file', parentId: targetParentId }),
  rename: async (): Promise<void> => undefined,
  delete: async (): Promise<void> => undefined,
});

describe('isAbortError', () => {
  it('detects an AbortError DOMException', () => {
    expect(isAbortError(new DOMException('canceled', 'AbortError'))).toBe(true);
  });

  it('rejects other DOMExceptions and plain errors', () => {
    expect(isAbortError(new DOMException('nope', 'NotAllowedError'))).toBe(false);
    expect(isAbortError(new Error('boom'))).toBe(false);
    expect(isAbortError(null)).toBe(false);
  });
});

describe('persistDocumentSession', () => {
  beforeEach(() => {
    unregisterWorkspaceProvider('test-provider');
  });

  it('writes through the workspace provider and returns the workspace reference', async () => {
    const writeFile = vi.fn(async (_id: string, _content: Uint8Array) => undefined);
    registerWorkspaceProvider('test-provider', createFakeProvider(writeFile));

    const result = await persistDocumentSession({ markdown: '# hello', workspaceFile: reference });

    expect(writeFile).toHaveBeenCalledWith('doc.md', new TextEncoder().encode('# hello'));
    expect(result).toEqual({ kind: 'workspace', reference });
  });

  it('throws when the workspace provider is missing', async () => {
    await expect(
      persistDocumentSession({ markdown: 'x', workspaceFile: reference }),
    ).rejects.toThrow('Provider فضای کاری پیدا نشد.');
  });

  it('writes through a local file handle', async () => {
    const written: string[] = [];
    const writable = {
      write: vi.fn(async (chunk: string) => { written.push(chunk); }),
      close: vi.fn(async () => undefined),
    };
    const fakeHandle = {
      createWritable: vi.fn(async () => writable),
    } as unknown as FileSystemFileHandle;

    const result = await persistDocumentSession({ markdown: 'body', fileHandle: fakeHandle });

    expect(writable.write).toHaveBeenCalledWith('body');
    expect(result).toEqual({ kind: 'file', reference: fakeHandle });
  });

  it('returns null when the browser cannot show the save dialog', async () => {
    vi.stubGlobal('window', { alert: vi.fn() } as unknown as Window & typeof globalThis);

    try {
      const result = await persistDocumentSession({ markdown: 'x' });

      expect(result).toBeNull();
      expect((window.alert as ReturnType<typeof vi.fn>)).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('returns null after the user cancels the save dialog', async () => {
    vi.stubGlobal('window', {
      alert: vi.fn(),
      showSaveFilePicker: vi.fn(async () => {
        throw new DOMException('canceled', 'AbortError');
      }),
    } as unknown as Window & typeof globalThis);

    try {
      const result = await persistDocumentSession({ markdown: 'x' });

      expect(result).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('saves through the picked handle and reports a picked result', async () => {
    const handle = { name: 'doc.md' } as unknown as FileSystemFileHandle;
    vi.stubGlobal('window', {
      alert: vi.fn(),
      showSaveFilePicker: vi.fn(async () => handle),
    } as unknown as Window & typeof globalThis);

    try {
      const result = await pickSaveTarget({ suggestedName: 'doc.md' });

      expect(result).toEqual({ status: 'picked', handle });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
