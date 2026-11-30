import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkForAppUpdate,
  markUpdateNotified,
  remindLater,
  wasUpdateNotified,
  type ReleaseInfo,
} from '../../services/update/updateChecker';

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;
const CHECK_DELAY_MS = 2500;
const SERVICE_WORKER_UPDATE_TIMEOUT_MS = 8000;

const showUpdateNotification = async (release: ReleaseInfo): Promise<boolean> => {
  const title = 'به‌روزرسانی جدید MD-AutoPersianWrite';
  const body = `نسخه ${release.version} منتشر شده است.`;

  if (window.electronAPI?.showUpdateNotification) {
    return window.electronAPI.showUpdateNotification(title, body);
  }

  if (
    'Notification' in window &&
    Notification.permission === 'granted' &&
    'serviceWorker' in navigator
  ) {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification(title, {
        body,
        tag: `md-apw-update-${release.version}`,
        data: { url: '/' },
        icon: '/icons/icon-192.png',
      });
      return true;
    } catch {
      return false;
    }
  }

  return false;
};

const createControllerChangeWaiter = () => {
  let timeoutId = 0;
  let resolveWaiter: (() => void) | undefined;

  const promise = new Promise<void>((resolve) => {
    resolveWaiter = resolve;
  });

  const finish = () => {
    window.clearTimeout(timeoutId);
    navigator.serviceWorker.removeEventListener('controllerchange', finish);
    resolveWaiter?.();
  };

  navigator.serviceWorker.addEventListener('controllerchange', finish, { once: true });
  timeoutId = window.setTimeout(finish, SERVICE_WORKER_UPDATE_TIMEOUT_MS);

  return { promise, cancel: finish };
};

export const UpdateBanner: React.FC = () => {
  const [updateInfo, setUpdateInfo] = useState<ReleaseInfo | null>(null);
  const checkingRef = useRef(false);
  const currentVersion =
    typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.0.0';

  const runCheck = useCallback(async () => {
    if (checkingRef.current) return;
    checkingRef.current = true;

    try {
      const release = await checkForAppUpdate(currentVersion);

      // Keep an already-visible banner during transient network/API failures.
      if (!release) return;

      setUpdateInfo(release);
      if (!wasUpdateNotified(release.version)) {
        const shown = await showUpdateNotification(release);
        if (shown) markUpdateNotified(release.version);
      }
    } finally {
      checkingRef.current = false;
    }
  }, [currentVersion]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => void runCheck(), CHECK_DELAY_MS);
    const intervalId = window.setInterval(() => void runCheck(), CHECK_INTERVAL_MS);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void runCheck();
    };

    window.addEventListener('focus', handleVisibility);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibility);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [runCheck]);

  const handleRemindLater = (): void => {
    if (!updateInfo) return;
    remindLater(updateInfo.version);
    setUpdateInfo(null);
  };

  const handleUpdate = async (): Promise<void> => {
    if (!updateInfo) return;

    if (window.electronAPI?.openExternal && updateInfo.downloadUrl) {
      await window.electronAPI.openExternal(updateInfo.downloadUrl);
      return;
    }

    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();

        if (registration) {
          const controllerWaiter = createControllerChangeWaiter();

          try {
            await registration.update();
            if (registration.installing || registration.waiting) {
              await controllerWaiter.promise;
            } else {
              controllerWaiter.cancel();
            }
          } catch {
            controllerWaiter.cancel();
          }
        }
      } catch {
        // Reload still attempts to fetch the latest deployed web application.
      }
    }

    window.location.reload();
  };

  if (!updateInfo) return null;

  return (
    <div
      dir="rtl"
      role="status"
      aria-live="polite"
      className="z-30 flex flex-wrap items-center justify-between gap-2 border-b border-primary/30 bg-primary/10 px-4 py-2 text-xs text-text-main sm:text-sm"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center rounded bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">
          به‌روزرسانی جدید
        </span>
        <span className="font-medium">
          نسخه <strong>v{updateInfo.version}</strong> منتشر شد (نسخه فعلی: v{currentVersion})
        </span>
        {updateInfo.notes && (
          <span className="hidden text-text-muted md:inline">
            — {updateInfo.notes.split('\n')[0]}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleUpdate()}
          className="rounded bg-primary px-3 py-1 text-xs font-medium text-white transition-opacity hover:opacity-90"
        >
          {window.electronAPI ? 'دانلود نسخه جدید' : 'به‌روزرسانی برنامه'}
        </button>
        <button
          type="button"
          onClick={handleRemindLater}
          className="rounded border border-border bg-surface px-3 py-1 text-xs text-text-main transition-colors hover:bg-surface-hover"
        >
          بعداً یادآوری کن
        </button>
      </div>
    </div>
  );
};
