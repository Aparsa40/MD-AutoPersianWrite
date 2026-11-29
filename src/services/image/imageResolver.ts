import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { AssetUrlCache } from '../assets/assetUrlCache';

const imageUrlCache = new AssetUrlCache();

// Blob URLs are workspace-scoped; when the active workspace changes the cache
// must be invalidated and its object URLs revoked to avoid leaking memory.
let lastWorkspaceId: string | null = null;

export const clearResolvedImages = (): void => {
  imageUrlCache.clear();
  lastWorkspaceId = null;
};

export const resolveWorkspaceImage = async (
  src: string,
): Promise<string | null> => {
  if (!src.startsWith('assets/')) {
    return src;
  }

  const workspace = useWorkspaceStore.getState().activeWorkspace;

  if (workspace?.id !== lastWorkspaceId) {
    imageUrlCache.clear();
    lastWorkspaceId = workspace?.id ?? null;
  }

  const cacheKey = lastWorkspaceId
    ? lastWorkspaceId + ':' + src
    : 'none:' + src;

  const cached = imageUrlCache.get(cacheKey);

  if (cached) {
    return cached;
  }

  if (!workspace?.handle) {
    return null;
  }

  const fileName = src.replace(/^assets\//, '');

  try {
    const assetsHandle = await workspace.handle.getDirectoryHandle('assets');

    const fileHandle = await assetsHandle.getFileHandle(fileName);

    const file = await fileHandle.getFile();

    const url = URL.createObjectURL(file);

    imageUrlCache.set(cacheKey, url);

    return url;
  } catch {
    return null;
  }
};
