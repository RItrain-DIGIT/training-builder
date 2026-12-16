import { existsSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

/** Directories containing this file are skipped recursively. */
export const IGNORE_MARKER_FILE = ".training-builder-ignore";

function isIgnoredDirectory(directory: string): boolean {
  return existsSync(join(directory, IGNORE_MARKER_FILE));
}

/** Finds directories (also symlinked) inside the training directory marked with the ignore file. */
export function findIgnoredDirectories(trainingDirectory: string): string[] {
  const found: string[] = [];

  function visit(currentDirectory: string): void {
    for (const entry of readdirSync(currentDirectory, {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory() && !entry.isSymbolicLink()) {
        continue;
      }

      const filePath = resolve(currentDirectory, entry.name);
      if (isIgnoredDirectory(filePath)) {
        found.push(filePath);
      } else if (entry.isDirectory()) {
        visit(filePath);
      }
    }
  }

  visit(trainingDirectory);
  return found;
}

export function validateMarkdownFiles(
  directory: string,
  rootDirectory = directory,
): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filePath = resolve(directory, entry.name);

    if (entry.isDirectory()) {
      if (!isIgnoredDirectory(filePath)) {
        validateMarkdownFiles(filePath, rootDirectory);
      }
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith(".md")) {
      continue;
    }

    const relativePath = relative(rootDirectory, filePath);
    if (entry.name === "index.md") {
      throw new Error(
        `Unsupported training file "${relativePath}": index.md files are not allowed.`,
      );
    }

    if (!relativePath.includes(sep)) {
      throw new Error(
        `Invalid training file "${relativePath}": Markdown files must be inside a module directory.`,
      );
    }
  }
}
