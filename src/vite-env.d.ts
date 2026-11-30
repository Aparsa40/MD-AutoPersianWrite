/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface ElectronAPI {
  showUpdateNotification: (title: string, body: string) => Promise<boolean>;
  openExternal: (url: string) => Promise<boolean>;
}

interface Window {
  electronAPI?: ElectronAPI;
}

interface ImportMetaEnv {
  readonly VITE_GOOGLE_DRIVE_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
