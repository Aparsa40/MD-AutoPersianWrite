export interface ReleaseInfo {
  version: string;
  notes: string;
  downloadUrl: string;
  releaseUrl: string;
}

interface GitHubRelease {
  tag_name?: string;
  body?: string | null;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: Array<{ name?: string; browser_download_url?: string }>;
}

const LATEST_RELEASE_URL =
  'https://api.github.com/repos/Aparsa40/MD-AutoPersianWrite/releases/latest';
const SNOOZE_KEY = 'md_apw_update_snooze';
const NOTIFIED_KEY = 'md_apw_update_notified';
const SNOOZE_DURATION_MS = 24 * 60 * 60 * 1000;

export const normalizeVersion = (raw: string): string =>
  raw.trim().replace(/^v/i, '').split('-')[0];

export const isNewerVersion = (remoteVersion: string, currentVersion: string): boolean => {
  const remote = normalizeVersion(remoteVersion).split('.').map(Number);
  const current = normalizeVersion(currentVersion).split('.').map(Number);

  if (
    remote.length !== 3 ||
    current.length !== 3 ||
    [...remote, ...current].some((part) => !Number.isInteger(part) || part < 0)
  ) {
    return false;
  }

  for (let index = 0; index < 3; index += 1) {
    if (remote[index] > current[index]) return true;
    if (remote[index] < current[index]) return false;
  }

  return false;
};

const readStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage may be restricted.
  }
};

export const isReminderSnoozed = (version: string, now = Date.now()): boolean => {
  const raw = readStorage(SNOOZE_KEY);
  if (!raw) return false;

  try {
    const saved = JSON.parse(raw) as { version?: string; remindAt?: number };
    return (
      saved.version === normalizeVersion(version) &&
      typeof saved.remindAt === 'number' &&
      saved.remindAt > now
    );
  } catch {
    return false;
  }
};

export const remindLater = (version: string, now = Date.now()): void => {
  writeStorage(
    SNOOZE_KEY,
    JSON.stringify({
      version: normalizeVersion(version),
      remindAt: now + SNOOZE_DURATION_MS,
    }),
  );
};

export const wasUpdateNotified = (version: string, now = Date.now()): boolean => {
  const raw = readStorage(NOTIFIED_KEY);
  if (!raw) return false;

  try {
    const saved = JSON.parse(raw) as { version?: string; notifiedAt?: number };
    return (
      saved.version === normalizeVersion(version) &&
      typeof saved.notifiedAt === 'number' &&
      now - saved.notifiedAt < SNOOZE_DURATION_MS
    );
  } catch {
    return false;
  }
};

export const markUpdateNotified = (version: string, now = Date.now()): void => {
  writeStorage(
    NOTIFIED_KEY,
    JSON.stringify({
      version: normalizeVersion(version),
      notifiedAt: now,
    }),
  );
};

export async function checkForAppUpdate(currentVersion: string): Promise<ReleaseInfo | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(LATEST_RELEASE_URL, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
      signal: controller.signal,
    });

    if (!response.ok) return null;

    const release = (await response.json()) as GitHubRelease;
    if (!release.tag_name || release.draft || release.prerelease) return null;

    const version = normalizeVersion(release.tag_name);
    if (!isNewerVersion(version, currentVersion) || isReminderSnoozed(version)) return null;

    // electron-builder's default NSIS artifact uses "Product Setup x.y.z.exe".
    // Accept spaces, dots, underscores, or hyphens between the name segments.
    const installer = release.assets?.find((asset) =>
      /^MD-AutoPersianWrite[ ._-]+Setup[ ._-]+.+\.exe$/i.test(asset.name ?? ''),
    );

    return {
      version,
      notes: (release.body ?? '').trim().slice(0, 500),
      downloadUrl: installer?.browser_download_url ?? release.html_url ?? '',
      releaseUrl: release.html_url ?? '',
    };
  } catch {
    // Offline, timeout, API limit, or network errors must not interrupt editing.
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
