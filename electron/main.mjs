import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Notification,
  shell,
} from "electron";
import {
  ensureMarkdownExtension,
  extractMarkdownFilePaths,
  resolveSaveAsDocumentId,
  isMarkdownFilePath,
  normalizeFilePath,
  sanitizeMarkdownFileName,
} from "./fileUtils.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MAX_MARKDOWN_FILE_BYTES = 50 * 1024 * 1024;

app.setAppUserModelId("com.autopersianwrite.app");

let mainWindow = null;
let rendererReady = false;
const pendingFilePaths = new Map();
const documentPaths = new Map();
const documentIdsByPath = new Map();

const focusMainWindow = () => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
};

const showFileOpenError = (filePath, error) => {
  const code = error && typeof error === "object" ? error.code : undefined;
  const reason =
    code === "ENOENT" || code === "ENOTDIR"
      ? "فایل پیدا نشد یا فضای ذخیره‌سازی آن در دسترس نیست."
      : code === "EACCES" || code === "EPERM"
        ? "ویندوز اجازه خواندن این فایل را نمی‌دهد."
        : code === "EBUSY"
          ? "فایل در حال استفاده است و فعلاً قابل خواندن نیست."
          : error instanceof Error
            ? error.message
            : "خطای ناشناخته‌ای رخ داده است.";

  dialog.showErrorBox(
    "باز کردن فایل ناموفق بود",
    `امکان باز کردن فایل زیر وجود ندارد:\n${filePath}\n\n${reason}\n\nاگر فایل در فضای ابری قرار دارد، مطمئن شوید که توسط برنامه همگام‌سازی در دسترس یا دانلود شده است.`,
  );
};

const loadMarkdownFile = async (rawPath) => {
  if (!isMarkdownFilePath(rawPath)) {
    throw new Error("فرمت فایل پشتیبانی نمی‌شود. فقط .md و .markdown مجاز هستند.");
  }

  const filePath = await fs.realpath(path.resolve(rawPath));
  const stats = await fs.stat(filePath);
  if (!stats.isFile()) throw new Error("مسیر انتخاب‌شده یک فایل معتبر نیست.");
  if (stats.size > MAX_MARKDOWN_FILE_BYTES) {
    throw new Error("حجم فایل Markdown بیشتر از محدودیت ۵۰ مگابایت است.");
  }

  const normalizedPath = normalizeFilePath(filePath);
  let documentId = documentIdsByPath.get(normalizedPath);
  if (!documentId) {
    documentId = randomUUID();
    documentIdsByPath.set(normalizedPath, documentId);
    documentPaths.set(documentId, filePath);
  }

  const markdown = await fs.readFile(filePath, "utf8");
  return {
    documentId,
    filePath,
    fileName: path.basename(filePath),
    markdown,
  };
};

const dispatchFilePath = async (filePath) => {
  try {
    const payload = await loadMarkdownFile(filePath);
    if (mainWindow && !mainWindow.isDestroyed() && rendererReady) {
      mainWindow.webContents.send("app:open-file", payload);
    } else {
      pendingFilePaths.set(normalizeFilePath(filePath), filePath);
    }
  } catch (error) {
    console.error("[file-open] Could not open Markdown file:", error);
    showFileOpenError(filePath, error);
  }
};

const queueFileArguments = (argv) => {
  for (const filePath of extractMarkdownFilePaths(argv)) {
    const key = normalizeFilePath(filePath);
    if (rendererReady) {
      void dispatchFilePath(filePath);
    } else {
      pendingFilePaths.set(key, filePath);
    }
  }
};

const writeFileAtomically = async (filePath, content) => {
  const temporaryPath = `${filePath}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryPath, content, { encoding: "utf8", flag: "wx" });
    await fs.rename(temporaryPath, filePath);
  } catch (error) {
    await fs.rm(temporaryPath, { force: true }).catch(() => undefined);
    throw error;
  }
};

const saveDialogOptions = (defaultName) => ({
  title: "ذخیره فایل Markdown",
  defaultPath: sanitizeMarkdownFileName(defaultName),
  filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
});

ipcMain.handle("app:renderer-ready", async () => {
  rendererReady = true;
  const paths = [...pendingFilePaths.values()];
  pendingFilePaths.clear();
  const results = await Promise.all(
    paths.map(async (filePath) => {
      try {
        return await loadMarkdownFile(filePath);
      } catch (error) {
        console.error("[file-open] Could not load queued file:", error);
        showFileOpenError(filePath, error);
        return null;
      }
    }),
  );
  return results.filter(Boolean);
});

ipcMain.handle("app:open-native-file", async (event) => {
  const window = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(window ?? undefined, {
    title: "باز کردن فایل Markdown",
    properties: ["openFile", "multiSelections"],
    filters: [{ name: "Markdown", extensions: ["md", "markdown"] }],
  });
  if (result.canceled) return [];
  const files = await Promise.all(
    result.filePaths.map(async (filePath) => {
      try {
        return await loadMarkdownFile(filePath);
      } catch (error) {
        console.error("[file-open] Could not load selected file:", error);
        showFileOpenError(filePath, error);
        return null;
      }
    }),
  );
  return files.filter(Boolean);
});

ipcMain.handle("app:save-native-file", async (_event, payload) => {
  if (!payload || typeof payload.documentId !== "string" || typeof payload.content !== "string") {
    throw new Error("درخواست ذخیره فایل معتبر نیست.");
  }
  const filePath = documentPaths.get(payload.documentId);
  if (!filePath || !isMarkdownFilePath(filePath)) {
    throw new Error("مسیر فایل برای ذخیره معتبر یا مجاز نیست. از Save As استفاده کنید.");
  }
  await writeFileAtomically(filePath, payload.content);
  return {
    documentId: payload.documentId,
    filePath,
    fileName: path.basename(filePath),
  };
});

ipcMain.handle("app:save-native-file-as", async (event, payload) => {
  if (!payload || typeof payload.content !== "string") {
    throw new Error("درخواست ذخیره فایل معتبر نیست.");
  }
  const window = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showSaveDialog(
    window ?? undefined,
    saveDialogOptions(payload.defaultName),
  );
  if (result.canceled || !result.filePath) return null;

  const filePath = ensureMarkdownExtension(result.filePath);
  const currentDocumentId =
    typeof payload.documentId === "string" && documentPaths.has(payload.documentId)
      ? payload.documentId
      : null;
  // Save As to another path creates a new identity and preserves the original
  // mapping; a path already open in another session is protected from overwrite.
  const { documentId, normalizedPath } = resolveSaveAsDocumentId({
    targetPath: filePath,
    currentDocumentId,
    documentPaths,
    documentIdsByPath,
    createDocumentId: randomUUID,
  });

  await writeFileAtomically(filePath, payload.content);

  documentPaths.set(documentId, filePath);
  documentIdsByPath.set(normalizedPath, documentId);

  return {
    documentId,
    filePath,
    fileName: path.basename(filePath),
  };
});

ipcMain.handle("app:show-update-notification", (_event, payload) => {
  if (!Notification.isSupported()) return false;
  const title = typeof payload?.title === "string" ? payload.title.slice(0, 100) : "";
  const body = typeof payload?.body === "string" ? payload.body.slice(0, 240) : "";
  if (!title || !body) return false;

  const notification = new Notification({ title, body });
  notification.on("click", focusMainWindow);
  notification.show();
  return true;
});

ipcMain.handle("app:open-external", async (_event, rawUrl) => {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" || url.hostname !== "github.com") return false;
    await shell.openExternal(url.toString());
    return true;
  } catch {
    return false;
  }
});

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 650,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.webContents.on("did-start-loading", () => {
    rendererReady = false;
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
    rendererReady = false;
  });

  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools();
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(path.join(__dirname, "..", "dist", "index.html"));
  }
};

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    focusMainWindow();
    queueFileArguments(argv.slice(1));
  });

  app.on("open-file", (event, filePath) => {
    event.preventDefault();
    queueFileArguments([filePath]);
  });

  queueFileArguments(app.isPackaged ? process.argv.slice(1) : process.argv.slice(2));

  app.whenReady().then(() => {
    createWindow();
    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
      else focusMainWindow();
    });
  });
}

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
