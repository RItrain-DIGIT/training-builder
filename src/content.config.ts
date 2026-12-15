import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { relative, resolve, sep } from "node:path";
import { existsSync } from "node:fs";
import {
  findIgnoredDirectories,
  IGNORE_MARKER_FILE,
  validateMarkdownFiles,
} from "./lib/validate-markdown-files";

/** Relative or absolute training directory path from env. */
const trainingDirArg = process.env.TRAINING_DIR;

if (!trainingDirArg) {
  console.error("TRAINING_DIR env variable must be set and be non-empty");
  process.exit(1);
}

// process.cwd() resolves symlinks; PWD keeps the path as seen by the shell.
const cwd = process.env.PWD ?? process.cwd();
const trainingDirectoryPath = resolve(cwd, trainingDirArg);

if (!existsSync(trainingDirectoryPath)) {
  console.error(`Training directory ${trainingDirectoryPath} does not exist`);
  process.exit(1);
}

const ignoredPaths = findIgnoredDirectories(trainingDirectoryPath);

if (ignoredPaths.length > 0) {
  console.log(
    `NOTE: Ignoring directories containing ${IGNORE_MARKER_FILE}: ${ignoredPaths.join(", ")}`,
  );
}

validateMarkdownFiles(trainingDirectoryPath);

const training = defineCollection({
  loader: glob({
    base: trainingDirectoryPath,
    pattern: [
      "**/*.md",
      ...ignoredPaths.map(
        (path) =>
          `!${relative(trainingDirectoryPath, path).split(sep).join("/")}/**`,
      ),
    ],
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    moduleTitle: z.string().optional(),
    moduleDescription: z.string().optional(),
    order: z.number().optional(),
  }),
});

export const collections = { training };
