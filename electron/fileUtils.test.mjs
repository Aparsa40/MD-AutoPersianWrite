import { describe, expect, it } from "vitest";
import {
  ensureMarkdownExtension,
  extractMarkdownFilePaths,
  isMarkdownFilePath,
  normalizeFilePath,
  sanitizeMarkdownFileName,
  resolveSaveAsDocumentId,
} from "./fileUtils.mjs";

describe("Markdown file association helpers", () => {
  it("accepts .md and .markdown case-insensitively", () => {
    expect(isMarkdownFilePath("C:\\Docs\\راهنما.md")).toBe(true);
    expect(isMarkdownFilePath("C:\\Docs\\guide.MARKDOWN")).toBe(true);
    expect(isMarkdownFilePath("C:\\Docs\\notes.txt")).toBe(false);
  });

  it("extracts only Markdown paths from shell arguments without restricting folders or drives", () => {
    const paths = extractMarkdownFilePaths([
      "C:\\Program Files\\MD-AutoPersianWrite.exe",
      "--squirrel-firstrun",
      "F:\\MEGA\\Projects\\راهنما.md",
      "D:\\Personal\\Archive\\notes.markdown",
      "\\\\NAS01\\Shared\\Docs\\team-guide.md",
      "F:\\MEGA\\notes.txt",
    ]);
    expect(paths).toHaveLength(3);
    expect(paths[0]).toContain("راهنما.md");
    expect(paths[1]).toContain("notes.markdown");
    expect(paths[2]).toContain("team-guide.md");
  });

  it("normalizes equivalent Windows paths for duplicate detection", () => {
    expect(normalizeFilePath("F:\\Docs\\Notes.md")).toBe(
      normalizeFilePath("f:/docs/notes.MD"),
    );
  });

  it("preserves case-sensitive identity for POSIX paths", () => {
    if (process.platform === "win32") return;

    expect(normalizeFilePath("/tmp/Docs/Notes.md")).not.toBe(
      normalizeFilePath("/tmp/docs/notes.md"),
    );
  });

  it("adds .md when no extension is supplied and rejects other extensions", () => {
    expect(ensureMarkdownExtension("F:\\Docs\\draft")).toBe("F:\\Docs\\draft.md");
    expect(ensureMarkdownExtension("F:\\Docs\\draft.markdown")).toBe("F:\\Docs\\draft.markdown");
    expect(() => ensureMarkdownExtension("F:\\Docs\\draft.txt")).toThrow();
  });

  it("strips directory components from the suggested file name", () => {
    expect(sanitizeMarkdownFileName("F:\\Docs\\راهنما.md")).toBe("راهنما.md");
    expect(sanitizeMarkdownFileName("")).toBe("document.md");
  });

  it("creates a new identity for Save As and preserves the original file mapping", () => {
    const documentPaths = new Map([["original-id", "F:\\Docs\\source.md"]]);
    const documentIdsByPath = new Map([
      [normalizeFilePath("F:\\Docs\\source.md"), "original-id"],
    ]);

    const result = resolveSaveAsDocumentId({
      targetPath: "F:\\Copies\\source-copy.md",
      currentDocumentId: "original-id",
      documentPaths,
      documentIdsByPath,
      createDocumentId: () => "copy-id",
    });

    expect(result.documentId).toBe("copy-id");
    expect(documentPaths.get("original-id")).toBe("F:\\Docs\\source.md");
    expect(documentIdsByPath.get(normalizeFilePath("F:\\Docs\\source.md"))).toBe("original-id");
  });

  it("keeps the identity when Save As targets the same original path", () => {
    const documentPaths = new Map([["original-id", "F:\\Docs\\source.md"]]);
    const documentIdsByPath = new Map([
      [normalizeFilePath("F:\\Docs\\source.md"), "original-id"],
    ]);

    const result = resolveSaveAsDocumentId({
      targetPath: "f:/docs/SOURCE.MD",
      currentDocumentId: "original-id",
      documentPaths,
      documentIdsByPath,
      createDocumentId: () => "unexpected-new-id",
    });

    expect(result.documentId).toBe("original-id");
  });

  it("rejects Save As to a path already open in another session", () => {
    const documentPaths = new Map([
      ["original-id", "F:\\Docs\\source.md"],
      ["other-id", "F:\\Docs\\existing.md"],
    ]);
    const documentIdsByPath = new Map([
      [normalizeFilePath("F:\\Docs\\source.md"), "original-id"],
      [normalizeFilePath("F:\\Docs\\existing.md"), "other-id"],
    ]);

    expect(() => resolveSaveAsDocumentId({
      targetPath: "F:\\Docs\\existing.md",
      currentDocumentId: "original-id",
      documentPaths,
      documentIdsByPath,
      createDocumentId: () => "copy-id",
    })).toThrow("هم‌اکنون در یک Session دیگر باز است");
  });
});
