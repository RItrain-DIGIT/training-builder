import { getCollection, type CollectionEntry } from "astro:content";
import { z } from "astro/zod";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import YAML from "yaml";
import { getTrainingDirectory, getWorkingDirectory } from "./environment";

// TODO: VFS-14122 Refactor to envelope class with initialized module, lesson slugs, etc.,
// instead of resolving them by external functions lik resolveModuleSlug.
export type TrainingEntry = CollectionEntry<"training">;

export interface TrainingLink {
  id: string;
  title: string;
  href: string;
}

export interface TrainingModule {
  title: string;
  description?: string;
  lessonCount: number;
  href: string;
}

const moduleConfigSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
});

type ModuleConfig = z.infer<typeof moduleConfigSchema>;

function getModuleConfig(moduleSlug: string): ModuleConfig {
  const trainingDirectory = getTrainingDirectory();
  if (!trainingDirectory) return {};

  const workingDirectory = getWorkingDirectory();
  const configPath = resolve(
    workingDirectory,
    trainingDirectory,
    moduleSlug,
    "module.yaml",
  );
  if (!existsSync(configPath)) return {};

  return moduleConfigSchema.parse(YAML.parse(readFileSync(configPath, "utf8")));
}

export interface OutlineHeading {
  depth: number;
  slug: string;
  text: string;
}

export function resolveModuleSlug(entry: TrainingEntry): string {
  return entry.id.split("/")[0];
}

export function resolveLessonSlug(entry: TrainingEntry): string {
  return entry.id.slice(entry.id.indexOf("/") + 1);
}

export function resolveLessonHref(entry: TrainingEntry): string {
  // TODO: VFS-14122 simplify: it should just get entry.id (or Lesson#slug)
  return `/training/${resolveModuleSlug(entry)}/${resolveLessonSlug(entry)}/`;
}

export function resolveDisplayTitle(value: string): string {
  return value
    .split("/")
    .at(-1)!
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

export function resolveLessonTitle(entry: TrainingEntry): string {
  return entry.data.title ?? resolveDisplayTitle(resolveLessonSlug(entry));
}

export async function getTrainingEntries(): Promise<TrainingEntry[]> {
  const entries = await getCollection("training");
  return entries.sort((left, right) => {
    const orderDifference =
      (left.data.order ?? Number.MAX_SAFE_INTEGER) -
      (right.data.order ?? Number.MAX_SAFE_INTEGER);
    return (
      orderDifference ||
      resolveLessonTitle(left).localeCompare(resolveLessonTitle(right))
    );
  });
}

/** Filters training entries that matches module with given slug. */
export function getModuleLessons(
  entries: TrainingEntry[],
  slug: string,
): TrainingEntry[] {
  return entries.filter((entry) => resolveModuleSlug(entry) === slug);
}

export function resolveModuleTitle(entry: TrainingEntry): string {
  const moduleSlug = resolveModuleSlug(entry);
  return getModuleConfig(moduleSlug).title ?? resolveDisplayTitle(moduleSlug);
}

export function getTrainingModules(
  entries: TrainingEntry[],
  resolveHref: (entry: TrainingEntry) => string = resolveLessonHref,
): TrainingModule[] {
  return [...new Set(entries.map(resolveModuleSlug))].map((moduleSlug) => {
    const lessons = getModuleLessons(entries, moduleSlug);
    const firstLesson = lessons[0];
    const moduleConfig = getModuleConfig(moduleSlug);
    return {
      title:
        moduleConfig.title ??
        resolveDisplayTitle(resolveModuleSlug(firstLesson)),
      description: moduleConfig.description,
      lessonCount: lessons.length,
      href: resolveHref(firstLesson),
    };
  });
}

export function createTrainingLinks(entries: TrainingEntry[]): TrainingLink[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: resolveLessonTitle(entry),
    href: resolveLessonHref(entry),
  }));
}
