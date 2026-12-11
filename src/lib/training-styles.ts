import { statSync } from "node:fs";
import { resolve } from "node:path";

export function getTrainingStylesheetPath(): string | undefined {
  const trainingDirectory = process.env.TRAINING_DIR;
  if (!trainingDirectory) return undefined;

  const workingDirectory = process.env.PWD ?? process.cwd();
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
