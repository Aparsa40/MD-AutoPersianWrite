/**
 * Bounded LRU cache for Blob object URLs created from workspace assets.
 *
 * Object URLs keep the underlying Blob alive until revoked, so an unbounded
 * cache leaks memory when documents contain many images/videos or when the
 * active workspace changes. This cache revokes the oldest entry once the
 * capacity is exceeded and revokes everything on clear().
 */
export class AssetUrlCache {
  private readonly urls = new Map<string, string>();

  private readonly maxSize: number;

  constructor(maxSize = 60) {
    this.maxSize = Math.max(maxSize, 1);
  }

  get size(): number {
    return this.urls.size;
  }

  get(key: string): string | undefined {
    const url = this.urls.get(key);
    if (url === undefined) return undefined;
    // Refresh insertion order so the entry counts as recently used.
    this.urls.delete(key);
    this.urls.set(key, url);
    return url;
  }

  set(key: string, url: string): void {
    const existing = this.urls.get(key);
    if (existing !== undefined) {
      if (existing !== url) URL.revokeObjectURL(existing);
      this.urls.delete(key);
    }
    while (this.urls.size >= this.maxSize) {
      const oldestKey = this.urls.keys().next().value;
      if (oldestKey === undefined) break;
      const oldestUrl = this.urls.get(oldestKey);
      if (oldestUrl !== undefined) URL.revokeObjectURL(oldestUrl);
      this.urls.delete(oldestKey);
    }
    this.urls.set(key, url);
  }

  clear(): void {
    this.urls.forEach((url) => URL.revokeObjectURL(url));
    this.urls.clear();
  }
}
