import { readdirSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

export function validateMarkdownFiles(
  directory: string,
  rootDirectory = directory,
  ...ignoredDirectories: string[]
): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filePath = resolve(directory, entry.name);

    if (entry.isDirectory()) {
      if (!ignoredDirectories.includes(filePath)) {
        validateMarkdownFiles(filePath, rootDirectory, ...ignoredDirectories);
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
