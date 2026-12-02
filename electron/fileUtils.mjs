import path from "node:path";

export const MARKDOWN_EXTENSIONS = new Set([".md", ".markdown"]);

export const isMarkdownFilePath = (value) =>
  typeof value === "string" &&
  MARKDOWN_EXTENSIONS.has(path.extname(value).toLowerCase());

export const normalizeFilePath = (value) =>
  path.resolve(value).replace(/[\\/]+$/, "").toLowerCase();

export const extractMarkdownFilePaths = (argv) =>
  argv
    .filter((value) => typeof value === "string" && !value.startsWith("-") && isMarkdownFilePath(value))
    .map((value) => path.resolve(value));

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
  const extension = path.extname(value).toLowerCase();
  if (!extension) return `${value}.md`;
  if (!MARKDOWN_EXTENSIONS.has(extension)) {
    throw new Error("فقط فایل‌های Markdown با پسوند .md یا .markdown پشتیبانی می‌شوند.");
  }
  return value;
};

export const sanitizeMarkdownFileName = (value) => {
  const name = path.basename(typeof value === "string" ? value : "document.md").trim();
  return name || "document.md";
};
