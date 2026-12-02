import path from "node:path";

export const MARKDOWN_EXTENSIONS = new Set([".md", ".markdown"]);

const isWindowsPath = (value) =>
  typeof value === "string" &&
  (/^[a-zA-Z]:[\\/]/.test(value) || /^\\\\/.test(value));

const pathApiFor = (value) =>
  isWindowsPath(value) || process.platform === "win32" ? path.win32 : path.posix;

export const isMarkdownFilePath = (value) => {
  if (typeof value !== "string") return false;
  return MARKDOWN_EXTENSIONS.has(pathApiFor(value).extname(value).toLowerCase());
};

export const normalizeFilePath = (value) => {
  const pathApi = pathApiFor(value);
  const resolved = pathApi.resolve(value);
  const root = pathApi.parse(resolved).root;
  const withoutTrailingSeparator =
    resolved.length > root.length ? resolved.replace(/[\\/]+$/, "") : resolved;

  if (pathApi === path.win32) {
    return withoutTrailingSeparator.replaceAll("/", String.fromCharCode(92)).toLowerCase();
  }

  // POSIX paths are case-sensitive; preserve their casing for correct identity checks.
  return withoutTrailingSeparator;
};

export const extractMarkdownFilePaths = (argv) =>
  argv
    .filter((value) => typeof value === "string" && !value.startsWith("-") && isMarkdownFilePath(value))
    .map((value) => pathApiFor(value).resolve(value));

export const resolveSaveAsDocumentId = ({
  targetPath,
  currentDocumentId,
  documentPaths,
  documentIdsByPath,
  createDocumentId,
}) => {
  const normalizedPath = normalizeFilePath(targetPath);
  const previousPath = currentDocumentId ? documentPaths.get(currentDocumentId) : null;
  const isSamePath = previousPath && normalizeFilePath(previousPath) === normalizedPath;
  const existingDocumentId = documentIdsByPath.get(normalizedPath);

  if (existingDocumentId && existingDocumentId !== currentDocumentId) {
    throw new Error("این فایل هم‌اکنون در یک Session دیگر باز است. ابتدا همان Session را فعال کنید.");
  }

  return {
    documentId: isSamePath ? currentDocumentId : createDocumentId(),
    normalizedPath,
  };
};

export const ensureMarkdownExtension = (value) => {
  const extension = pathApiFor(value).extname(value).toLowerCase();
  if (!extension) return `${value}.md`;
  if (!MARKDOWN_EXTENSIONS.has(extension)) {
    throw new Error("فقط فایل‌های Markdown با پسوند .md یا .markdown پشتیبانی می‌شوند.");
  }
  return value;
};

export const sanitizeMarkdownFileName = (value) => {
  const input = typeof value === "string" ? value : "document.md";
  const name = pathApiFor(input).basename(input).trim();
  return name || "document.md";
};
