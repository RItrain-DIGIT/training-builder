import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { basename, resolve } from "node:path";
import { existsSync, lstatSync, realpathSync } from "node:fs";

const trainingDirectory = resolve(
  process.cwd(),
  process.env.TRAININGS_DIR ?? "../onedata-materials",
);
const projectDirectory = basename(process.cwd());
const projectSymlink = resolve(trainingDirectory, projectDirectory);
const isProjectSymlink =
  existsSync(projectSymlink) &&
  lstatSync(projectSymlink).isSymbolicLink() &&
  realpathSync(projectSymlink) === realpathSync(process.cwd());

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
