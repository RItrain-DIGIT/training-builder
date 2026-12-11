import { existsSync, readdirSync, realpathSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

/**
 * Sometimes the training director can include a reference to training-builder itself,
 * using e.g. symlink or submodule. This function scans the training directory to detect
 * all these references.
 * @param trainingDirectory
 * @param builderDirectory
 * @returns Array of internal paths - references to training-builder.
 */
export function findBuilderDirectories(
  trainingDirectory: string,
  builderDirectory: string,
): string[] {
  const builderPath = realpathSync(builderDirectory);
  const found: string[] = [];

  function visit(currentDirectory: string): void {
    for (const entry of readdirSync(currentDirectory, {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory() && !entry.isSymbolicLink()) {
        continue;
      }

      const filePath = resolve(currentDirectory, entry.name);
      if (existsSync(filePath) && realpathSync(filePath) === builderPath) {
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
