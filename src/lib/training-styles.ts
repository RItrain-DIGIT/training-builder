import { statSync } from "node:fs";
import { resolve } from "node:path";
import { getTrainingDirectory, getWorkingDirectory } from "./environment";

export function getTrainingStylesheetPath(): string | undefined {
  const trainingDirectory = getTrainingDirectory();
  if (!trainingDirectory) return undefined;

  const workingDirectory = getWorkingDirectory();
  const stylesheetPath = resolve(
    workingDirectory,
    trainingDirectory,
    "style.css",
  );

  try {
    return statSync(stylesheetPath).isFile() ? stylesheetPath : undefined;
  } catch {
    return undefined;
  }
}
