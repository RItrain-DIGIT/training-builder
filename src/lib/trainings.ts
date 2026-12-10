import { getCollection, type CollectionEntry } from "astro:content";

// TODO: VFS-14122 Refactor to envelope class with initialized course, lesson slugs, etc.,
// instead of resolving them by external functions lik resolveCourseSlug.
export type TrainingEntry = CollectionEntry<"trainings">;

export interface TrainingLink {
  id: string;
  title: string;
  href: string;
}

export interface OutlineHeading {
  depth: number;
  slug: string;
  text: string;
}

export function resolveCourseSlug(entry: TrainingEntry): string {
  // TODO: VFS-14122 test it out when there is no course directory structure; maybe it
  // rather should fail if tere is no dir
  return entry.id.includes("/") ? entry.id.split("/")[0] : "course";
}

export function resolveLessonSlug(entry: TrainingEntry): string {
  return entry.id.includes("/")
    ? entry.id.slice(entry.id.indexOf("/") + 1)
    : entry.id;
}

export function resolveLessonHref(entry: TrainingEntry): string {
  // TODO: VFS-14122 simplify: it should just get entry.id (or Lesson#slug)
  return `/trainings/${resolveCourseSlug(entry)}/${resolveLessonSlug(entry)}/`;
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
  const entries = await getCollection("trainings");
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

/** Filters training entries that matches course with given slug. */
export function getCourseLessons(
  entries: TrainingEntry[],
  slug: string,
): TrainingEntry[] {
  return entries.filter((entry) => resolveCourseSlug(entry) === slug);
}

export function resolveCourseTitle(entry: TrainingEntry): string {
  return (
    entry.data.courseTitle ?? resolveDisplayTitle(resolveCourseSlug(entry))
  );
}

export function createTrainingLinks(entries: TrainingEntry[]): TrainingLink[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: resolveLessonTitle(entry),
    href: resolveLessonHref(entry),
  }));
}
