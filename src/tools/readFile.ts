import * as fs from "fs/promises";
import * as path from "path";

/**
 * Reads a file from disk and returns its contents as a string.
 * Resolves relative paths against the current working directory.
 */
export async function readFile(filePath: string): Promise<string> {
  const resolved = path.resolve(filePath);

  try {
    await fs.access(resolved);
  } catch {
    throw new Error(`File not found: ${resolved}`);
  }

  const content = await fs.readFile(resolved, "utf-8");

  if (content.length === 0) {
    throw new Error(`File is empty: ${resolved}`);
  }

  return content;
}
