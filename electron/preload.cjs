"use strict";

const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  showUpdateNotification: (title, body) =>
    ipcRenderer.invoke("app:show-update-notification", { title, body }),
  openExternal: (url) => ipcRenderer.invoke("app:open-external", url),
});
