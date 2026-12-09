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

A course folder is the URL slug. Each Markdown file inside it becomes a lesson, and nested folders are supported:

```text
materials/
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

The components use scoped Astro styles and can be themed with inherited CSS variables, including `--training-paper`, `--training-ink`, `--training-muted`, `--training-accent`, `--training-complete`, `--training-border`, `--training-font`, and `--training-mono`.
