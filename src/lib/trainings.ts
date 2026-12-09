import { getCollection, type CollectionEntry } from "astro:content";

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

export function courseSlug(entry: TrainingEntry): string {
  return entry.id.includes("/") ? entry.id.split("/")[0] : "course";
}

export function lessonSlug(entry: TrainingEntry): string {
  return entry.id.includes("/")
    ? entry.id.slice(entry.id.indexOf("/") + 1)
    : entry.id;
}

export function lessonHref(entry: TrainingEntry): string {
  return `/trainings/${courseSlug(entry)}/${lessonSlug(entry)}/`;
}

export function displayTitle(value: string): string {
  return value
    .split("/")
    .at(-1)!
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toLocaleUpperCase());
}

export function lessonTitle(entry: TrainingEntry): string {
  return entry.data.title ?? displayTitle(lessonSlug(entry));
}

export async function getTrainingEntries(): Promise<TrainingEntry[]> {
  const entries = await getCollection("trainings");
  return entries.sort((left, right) => {
    const orderDifference =
      (left.data.order ?? Number.MAX_SAFE_INTEGER) -
      (right.data.order ?? Number.MAX_SAFE_INTEGER);
    return (
      orderDifference || lessonTitle(left).localeCompare(lessonTitle(right))
    );
  });
}

export function getCourseLessons(
  entries: TrainingEntry[],
  slug: string,
): TrainingEntry[] {
  return entries.filter((entry) => courseSlug(entry) === slug);
}

export function courseTitle(entry: TrainingEntry): string {
  return entry.data.courseTitle ?? displayTitle(courseSlug(entry));
}

export function toTrainingLinks(entries: TrainingEntry[]): TrainingLink[] {
  return entries.map((entry) => ({
    id: entry.id,
    title: lessonTitle(entry),
    href: lessonHref(entry),
  }));
}
