import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { basename, resolve } from "node:path";
import { existsSync, lstatSync, realpathSync } from "node:fs";
import { validateMarkdownFiles } from "./lib/validate-markdown-files";

/** Relative or absolute trainings directory path from env. */
const trainingsDirArg = process.env.TRAININGS_DIR;

if (!trainingsDirArg) {
  console.error("TRAININGS_DIR env variable must be set and be non-empty");
  process.exit(1);
}

// process.cwd() resolves symlinks; PWD keeps the path as seen by the shell.
const cwd = process.env.PWD ?? process.cwd();
const trainingDirectory = resolve(cwd, trainingsDirArg);
const projectDirectory = basename(cwd);

if (!existsSync(trainingDirectory)) {
  console.error(`Training directory ${trainingDirectory} does not exist`);
  process.exit(1);
}

// Protect from circular symlink from content directory to training-builder
const projectSymlink = resolve(trainingDirectory, projectDirectory);
const isProjectSymlink =
  existsSync(projectSymlink) &&
  lstatSync(projectSymlink).isSymbolicLink() &&
  realpathSync(projectSymlink) === realpathSync(process.cwd());

if (isProjectSymlink) {
  console.log(
    "NOTE: The TRAININGS_DIR contains reference to training-builder directory. Its content will be ignored.",
  );
}

validateMarkdownFiles(trainingDirectory);

const trainings = defineCollection({
  loader: glob({
    base: trainingDirectory,
    pattern: [
      "**/*.md",
      ...(isProjectSymlink ? [`!${projectDirectory}/**`] : []),
    ],
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    courseTitle: z.string().optional(),
    courseDescription: z.string().optional(),
    order: z.number().optional(),
  }),
});

export const collections = { trainings };
