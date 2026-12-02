/// <reference types="vite/client" />

declare const __APP_VERSION__: string;

interface NativeDocumentPayload {
  documentId: string;
  filePath: string;
  fileName: string;
  markdown: string;
}

interface NativeSaveResult {
  documentId: string;
  filePath: string;
  fileName: string;
}

interface ElectronAPI {
  showUpdateNotification: (title: string, body: string) => Promise<boolean>;
  openExternal: (url: string) => Promise<boolean>;
  onOpenFile: (callback: (payload: NativeDocumentPayload) => void) => () => void;
  notifyRendererReady: () => Promise<NativeDocumentPayload[]>;
  openNativeFile: () => Promise<NativeDocumentPayload[]>;
  saveNativeFile: (documentId: string, content: string) => Promise<NativeSaveResult>;
  saveNativeFileAs: (defaultName: string, content: string, documentId?: string | null) => Promise<NativeSaveResult | null>;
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
