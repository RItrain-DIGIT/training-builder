import { getCollection, type CollectionEntry } from "astro:content";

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
  return (
    entry.data.moduleTitle ?? resolveDisplayTitle(resolveModuleSlug(entry))
  );
}

export function getTrainingModules(
  entries: TrainingEntry[],
  resolveHref: (entry: TrainingEntry) => string = resolveLessonHref,
): TrainingModule[] {
  return [...new Set(entries.map(resolveModuleSlug))].map((moduleSlug) => {
    const lessons = getModuleLessons(entries, moduleSlug);
    const firstLesson = lessons[0];
    return {
      title: resolveModuleTitle(firstLesson),
      description:
        lessons.find((lesson) => lesson.data.moduleDescription)?.data
          .moduleDescription ?? firstLesson.data.description,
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
