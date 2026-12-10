import { statSync } from "node:fs";
import { resolve } from "node:path";

export function getTrainingStylesheetPath(): string | undefined {
  const trainingsDirectory = process.env.TRAININGS_DIR;
  if (!trainingsDirectory) return undefined;

  const workingDirectory = process.env.PWD ?? process.cwd();
  const stylesheetPath = resolve(
    workingDirectory,
    trainingsDirectory,
    "style.css",
  );

  try {
    return statSync(stylesheetPath).isFile() ? stylesheetPath : undefined;
  } catch {
    return undefined;
  }
}
