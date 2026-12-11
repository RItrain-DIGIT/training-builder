# Training Builder

Astro app that builds a static course site from Markdown files, plus reusable Astro components for embedding a course reader in another Astro project.

## Run the course site

By default, the builder reads Markdown from `../onedata-materials`. Point `TRAININGS_DIR` at any directory containing one subdirectory per course:

```sh
TRAININGS_DIR=../onedata-materials npm run build
```

The development server can be started with:

```sh
TRAININGS_DIR=../onedata-materials npx astro dev --background
```

Inter is loaded from Google Fonts by default. An optional `style.css` file in the
root of `TRAININGS_DIR` is loaded after the Inter stylesheet, so it can override
the default styles. Override the font with `--training-font`, for example
`:root { --training-font: "My Font", sans-serif; }`. Inter's WOFF2 files are not
preloaded and are requested only when the active styles use Inter.

A course folder is the URL slug. Each Markdown file inside it becomes a lesson, and nested folders are supported:

```text
materials/
  style.css
  astro-basics/
    01-introduction.md
    02-pages.md
  git-workshop/
    setup.md
    exercises/branches.md
```

Optional frontmatter fields are `title`, `description`, `courseTitle`, `courseDescription`, and numeric `order`:

```md
---
title: Introduction
courseTitle: Astro Basics
courseDescription: Build a site with Astro.
order: 1
---

## First steps

Lesson content goes here.
```

Lessons are published at `/trainings/<course>/<lesson>/`. Without a `title`, the lesson title is derived from its filename. For Markdown files directly at the configured root, the course slug is `course`.

## Reuse the components

Install this repository as a local dependency in another Astro project:

```sh
npm install ../tess-egi/training-builder
```

Import the reader and pass it the rendered Markdown plus navigation data. This lets a host project keep its own content loading, routes, and page shell:

```astro
---
import { TrainingReader } from 'training-builder';

const lessons = [
  { id: 'astro-basics/intro', title: 'Introduction', href: '/learn/intro/' },
  { id: 'astro-basics/pages', title: 'Pages', href: '/learn/pages/' },
];
const headings = [{ depth: 2, slug: 'first-steps', text: 'First steps' }];
---

<html lang="en">
  <body>
    <TrainingReader
      courseId="astro-basics"
      courseTitle="Astro Basics"
      courseHref="/learn/intro/"
      lessonId="astro-basics/intro"
      lessonTitle="Introduction"
      {lessons}
      {headings}
    >
      <h2 id="first-steps">First steps</h2>
      <p>Rendered course content goes here.</p>
    </TrainingReader>
  </body>
</html>
```

The reader composes `TrainingBreadcrumbs`, `TrainingSidebar`, `CourseProgress`, `TrainingCompletion`, and `TrainingOutline`. They are also exported individually from `training-builder/components`. Completion state is stored per course and lesson in the browser's `localStorage`; no account or server is required.

The components use scoped Astro styles and can be themed from the training root's
`style.css` with inherited CSS variables:

| Token                      | Meaning                               |
| -------------------------- | ------------------------------------- |
| `--training-background`    | Page background                       |
| `--training-primary-text`  | Primary text and headings             |
| `--training-body`          | Main lesson body text                 |
| `--training-muted`         | Secondary labels and descriptions     |
| `--training-accent`        | Active states and emphasis            |
| `--training-link`          | Link text                             |
| `--training-hover`         | Background for hovered items and code |
| `--training-selected`      | Background for the active lesson      |
| `--training-border`        | Standard separators and outlines      |
| `--training-border-strong` | More prominent indicator outlines     |
| `--training-complete`      | Completed lesson indicator            |
| `--training-focus`         | Keyboard focus ring                   |
| `--training-font`          | Font stack for page text              |

For example:

```css
:root {
  --training-font: "Quicksand";
  --training-primary-text: #17382b;
  --training-accent: #2f7954;
  --training-link: #246b4d;
  --training-hover: #f0f7f1;
  --training-border: #d7e5da;
  --training-background: #fff;
  --training-body: #34493b;
  --training-muted: #66786d;
  --training-selected: #e6f2e9;
  --training-border-strong: #a4beab;
  --training-complete: #347a50;
  --training-focus: #8bbf99;
}
```

## Astro content collection

When using the components in an Astro app, the host app owns its content
collection, routes, and page layout. Define a collection named `trainings` so
the app can load Markdown lessons with Astro's content API. For example, add
this to `src/content.config.ts`:

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const trainings = defineCollection({
  loader: glob({
    base: './src/content/trainings',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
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
```

Organize files so their paths identify the course and lesson, for example
`src/content/trainings/astro-basics/intro.md`. The ID generated above will be
`astro-basics/intro`; a file named `index.md` keeps the `index` lesson segment
(for example, `astro-basics/index`). The reader uses these IDs to distinguish
courses and lessons. The frontmatter fields are optional; without `title`, the
lesson title is derived from its filename.

In your own Astro routes, use `getCollection('trainings')` to load entries and
Astro's `render(entry)` to get the rendered content and headings. Build lesson
links for your app's URL structure and pass the current lesson, course details,
navigation links, and headings to `TrainingReader`, placing the rendered
content in its default slot as shown above. This keeps content loading and
routing in your app while reusing the reader UI from this package.

The package also exports helpers and types for the `trainings` collection from
`training-builder/trainings`. For example:

```ts
import {
  getCourseLessons,
  getTrainingEntries,
  resolveCourseSlug,
} from 'training-builder/trainings';

const entries = await getTrainingEntries();
const courseSlug = resolveCourseSlug(entries[0]);
const lessons = getCourseLessons(entries, courseSlug);
```

Validate a training content directory with `training-builder/validate-markdown-files`:

```ts
import { validateMarkdownFiles } from 'training-builder/validate-markdown-files';

validateMarkdownFiles('./src/content/trainings');
```

The directory must contain a subdirectory for each course. Markdown files at
the root and files named `index.md` are rejected.
