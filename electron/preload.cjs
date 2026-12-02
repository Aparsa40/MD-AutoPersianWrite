"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  showUpdateNotification: (title, body) =>
    ipcRenderer.invoke("app:show-update-notification", { title, body }),
  openExternal: (url) => ipcRenderer.invoke("app:open-external", url),
  onOpenFile: (callback) => {
    if (typeof callback !== "function") return () => undefined;
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on("app:open-file", listener);
    return () => ipcRenderer.removeListener("app:open-file", listener);
  },
  notifyRendererReady: () => ipcRenderer.invoke("app:renderer-ready"),
  openNativeFile: () => ipcRenderer.invoke("app:open-native-file"),
  saveNativeFile: (documentId, content) =>
    ipcRenderer.invoke("app:save-native-file", { documentId, content }),
  saveNativeFileAs: (defaultName, content, documentId) =>
    ipcRenderer.invoke("app:save-native-file-as", { defaultName, content, documentId }),
});
