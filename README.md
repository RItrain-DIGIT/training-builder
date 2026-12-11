# Training Builder

Astro app that builds a static training site from Markdown files, plus reusable Astro components for embedding a training modules reader in another Astro project.

## Run the training site

Point `TRAINING_DIR` at any directory containing one subdirectory per training module:

```sh
TRAINING_DIR=../onedata-materials npm run build
```

The development server can be started with:

```sh
TRAINING_DIR=../onedata-materials npx astro dev --background
```

Inter is loaded from Google Fonts by default. An optional `style.css` file in the
root of `TRAINING_DIR` is loaded after the Inter stylesheet, so it can override
the default styles. Override the font with `--training-font`, for example
`:root { --training-font: "My Font", sans-serif; }`. Inter's WOFF2 files are not
preloaded and are requested only when the active styles use Inter.

A module folder is the URL slug. Each Markdown file inside it becomes a lesson, and nested folders are supported:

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

Optional frontmatter fields are `title`, `description`, `moduleTitle`, `moduleDescription`, and numeric `order`:

```md
---
title: Introduction
moduleTitle: Astro Basics
moduleDescription: Build a site with Astro.
order: 1
---

## First steps

Lesson content goes here.
```

Lessons are published at `/training/<module>/<lesson>/`. Without a `title`, the lesson title is derived from its filename. Markdown files at the configured root are rejected; place each lesson inside a module directory.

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
      moduleId="astro-basics"
      moduleTitle="Astro Basics"
      moduleHref="/learn/intro/"
      lessonId="astro-basics/intro"
      lessonTitle="Introduction"
      {lessons}
      {headings}
    >
      <h2 id="first-steps">First steps</h2>
      <p>Rendered lesson content goes here.</p>
    </TrainingReader>
  </body>
</html>
```

The reader composes `TrainingBreadcrumbs`, `TrainingSidebar`, `ModuleProgress`, `TrainingCompletion`, and `TrainingOutline`. They are also exported individually from `training-builder/components`. Completion state is stored per module and lesson in the browser's `localStorage`; no account or server is required.

The components use global styles, so a host app can override their selectors.
They can also be themed from the training root's `style.css` with inherited CSS
variables:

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
collection, routes, and page layout. Define a collection named `training` so
the app can load Markdown lessons with Astro's content API. For example, add
this to `src/content.config.ts`:

```ts
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const training = defineCollection({
  loader: glob({
    base: './src/content/training-materials',
    pattern: '**/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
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
```

Organize files so their paths identify the module and lesson, for example
`src/content/training-materials/astro-basics/intro.md`. The ID generated above will be
`astro-basics/intro`. The reader uses these IDs to distinguish modules and
lessons.

<!-- TODO: VFS-14122 describe markdown file and frontmatter -->

In your own Astro routes, use `getCollection('training')` to load entries and
Astro's `render(entry)` to get the rendered content and headings. Build lesson
links for your app's URL structure and pass the current lesson, module details,
navigation links, and headings to `TrainingReader`, placing the rendered
content in its default slot as shown above. This keeps content loading and
routing in your app while reusing the reader UI from this package.

The package also exports helpers and types for the `training` collection from
`training-builder/training`. For example:

```ts
import {
  getModuleLessons,
  getTrainingEntries,
  resolveModuleSlug,
} from 'training-builder/training';

const entries = await getTrainingEntries();
const moduleSlug = resolveModuleSlug(entries[0]);
const lessons = getModuleLessons(entries, moduleSlug);
```

Validate a training content directory with `training-builder/validate-markdown-files`:

```ts
import { validateMarkdownFiles } from 'training-builder/validate-markdown-files';

validateMarkdownFiles('./src/content/training');
```

The directory must contain a subdirectory for each module. Markdown files at
the root and files named `index.md` are rejected.
