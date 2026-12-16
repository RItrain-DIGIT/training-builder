# Training Builder

Astro app that builds a static training site from Markdown files, plus reusable Astro
components for embedding a training modules reader in another Astro project.

## Usage

### Running with Docker

Node.js does not need to be installed on the host, when running the builder with Docker.

Pass the path to your training directory as the argument. Both scripts can be run from
another directory; relative training paths are resolved from the current directory.
Materials are mounted read-only and the project is mounted read-write, so dependencies are
installed locally in `node_modules` and the generated site is available in `dist`. Files
created by the container use the current user's UID and GID; existing files must also be
writable by that user. The first run requires network access to download the image and npm
dependencies.

With Docker installed and running, build the included example using the official Node.js
image:

```sh
./utils/build.sh examples/example-training
```

For continuous development, start the development server instead:

```sh
./utils/serve.sh examples/example-training
```

Open http://localhost:8182 and stop the server with Ctrl+C. Set `PORT` to use a different
host port, for example `PORT=4322 ./utils/serve.sh examples/example-training`.

### Running with native NodeJS

If you have installed a NodeJS in your system, you can build the site witout Docker.
First install the dependencies in root directory of this repo:

```sh
npm install
```

Then you can build static site:

```sh
TRAINING_DIR=examples/example-training npm run build
```

Or start the development server with:

```sh
TRAINING_DIR=examples/example-training npm run dev
```

It it available at http://localhost:4321 by default if there is no other server on that
port.

## Training development

A training consists of Markdown files, grouped by "modules".

### Training structure

A module folder is the URL slug of the site. Each Markdown file inside it becomes a
lesson, and nested folders are supported:

```text
materials/
  style.css
  astro-basics/
    module.yaml
    01-introduction.md
    02-pages.md
  git-workshop/
    module.yaml
    setup.md
    exercises/branches.md
```

The directory must contain a subdirectory for each module. Markdown files at the root and
files named `index.md` are rejected (for some technical reasons).

### Module configuration

Add an optional `module.yaml` file to a module directory to configure its title and
description. Without a title, the module title is derived from its directory name.

```yaml
title: Astro Basics
description: Build a site with Astro.
```

### Lesson file

The lesson file is a regular Markdown file. Use second-level headings to build an outline.

Optional frontmatter fields are `title`, `description`, and numeric `order`:

```md
---
title: Introduction
order: 1
---

## First steps

Lesson content goes here.
```

Note, that without a `title`, the lesson title is derived from its filename.

Relative links to other Markdown files, such as `[Next lesson](./second.md#section)`,
are converted to links to the corresponding training pages. Query strings and fragments
are preserved. External links and links to nonexistent files are left unchanged.

### Styling

The built site uses CSS styles, which can be overriden. By default, the site loads
`default-config.css` (`public/default-config.css`) which sets some custom CSS properties
and loads remote font (Inter). You can override the style putting a `style.css` file in
the root of `TRAINING_DIR`.

The components use global styles, so a host app can override their selectors. They can
also be themed from the training root's `style.css` with inherited CSS variables:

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

You can use the `default-config.css` as an example of styles override for your training.

## Embedding the training in another Astro site

The standard use of this repo is building a static site, but you can use the training
components in you Astro app for better integration.

Install this repository as a local dependency in another Astro project. For
example you can use it as a submodule and then import components from its directory.

### Training catalog

Import `TrainingCatalog` and build its `modules` property from the training entries. The
optional second argument to `getTrainingModules` lets you generate links that match the
host project's routes. By default, each module links to its first lesson.

```astro
---
import TrainingCatalog from "../../../../training-builder/src/components/TrainingCatalog.astro";
import {
  getTrainingEntries,
  getTrainingModules,
} from "../../../../training-builder/src/lib/training";

const entries = await getTrainingEntries();
const modules = getTrainingModules(entries, (entry) => `/learn/${entry.id}/`);
---

<html lang="en">
  <body>
    <main>
      <h1>Training modules</h1>
      <TrainingCatalog {modules} />
    </main>
  </body>
</html>
```

### Lesson page

For a lesson page, import `TrainingReader` and pass it the rendered Markdown plus
navigation data. This lets the host project keep its own content loading, routes, and page
shell:

```astro
---
import { render } from "astro:content";
import TrainingReader from "../../../../training-builder/src/components/TrainingReader.astro";
import {
  createTrainingLinks,
  getModuleLessons,
  getTrainingEntries,
  resolveLessonHref,
  resolveLessonSlug,
  resolveLessonTitle,
  resolveModuleSlug,
  resolveModuleTitle,
  type TrainingEntry,
} from "../../../../training-builder/src/lib/training";

export async function getStaticPaths() {
  const entries = await getTrainingEntries();
  return entries.map((entry) => ({
    params: {
      slug: `${resolveModuleSlug(entry)}/${resolveLessonSlug(entry)}`,
    },
    props: { entry },
  }));
}

const { entry } = Astro.props as { entry: TrainingEntry };
const entries = await getTrainingEntries();
const moduleId = resolveModuleSlug(entry);
const moduleLessons = getModuleLessons(entries, moduleId);
const firstLesson = moduleLessons[0] ?? entry;
const lessonTitle = resolveLessonTitle(entry);
const moduleTitle = resolveModuleTitle(entry);
const lessons = createTrainingLinks(moduleLessons);
const { Content, headings } = await render(entry);
const outlineHeadings = headings
  .filter((heading) => heading.depth > 1 && heading.depth < 4)
  .map(({ depth, slug, text }) => ({ depth, slug, text }));
---

<html lang="en">
  <body>
    <TrainingReader
      moduleId={moduleId}
      moduleTitle={moduleTitle}
      moduleHref={resolveLessonHref(firstLesson)}
      lessonId={entry.id}
      lessonTitle={lessonTitle}
      {lessons}
      headings={outlineHeadings}
    >
      <Content />
    </TrainingReader>
  </body>
</html>
```

The reader composes `TrainingBreadcrumbs`, `TrainingSidebar`, `ModuleProgress`,
`TrainingCompletion`, and `TrainingOutline`. They are also exported individually from the
builder project.

Completion state is stored per module and lesson in the browser's `localStorage`; no
account or server is required.

### Astro content collection

When using the components in an Astro app, the host app owns its content collection,
routes, and page layout. Define a collection named `training` so the app can load Markdown
lessons with Astro's content API. For example, add this to `src/content.config.ts`:

```ts
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const training = defineCollection({
  loader: glob({
    base: "./src/content/training-materials",
    pattern: "**/*.md",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    order: z.number().optional(),
  }),
});

export const collections = { training };
```

Organize files so their paths identify the module and lesson, for example
`src/content/training-materials/astro-basics/intro.md`. The ID generated above will be
`astro-basics/intro`. The reader uses these IDs to distinguish modules and lessons.

In your own Astro routes, use `getCollection('training')` to load entries and Astro's
`render(entry)` to get the rendered content and headings. Build lesson links for your
app's URL structure and pass the current lesson, module details, navigation links, and
headings to `TrainingReader`, placing the rendered content in its default slot as shown
above. This keeps content loading and routing in your app while reusing the reader UI from
this package.

The package also exports helpers and types for the `training` collection from
`training-builder/training`. For example:

```ts
import {
  getModuleLessons,
  getTrainingEntries,
  resolveModuleSlug,
} from "../../../../training-builder/src/lib/training";

const entries = await getTrainingEntries();
const moduleSlug = resolveModuleSlug(entries[0]);
const lessons = getModuleLessons(entries, moduleSlug);
```

Validate a training content directory with `training-builder/validate-markdown-files`:

```ts
import { validateMarkdownFiles } from "../../../../training-builder/src/lib/validate-markdown-files";

validateMarkdownFiles("./src/content/training");
```
