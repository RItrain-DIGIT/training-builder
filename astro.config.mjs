// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { satteriRelativeMarkdownLinks } from "@system76/satteri-relative-markdown-links";
import { resolve } from "node:path";

const trainingDir = process.env["TRAINING_DIR"];
const allowedDirs = trainingDir ? [trainingDir] : [];

// https://astro.build/config
export default defineConfig({
  markdown: {
    processor: satteri({
      mdastPlugins: [
        satteriRelativeMarkdownLinks({
          contentDir: trainingDir
            ? resolve(process.env.PWD ?? process.cwd(), trainingDir)
            : undefined,
          base: "/training",
          trailingSlash: "always",
        }),
      ],
    }),
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    server: {
      fs: {
        allow: allowedDirs,
      },
    },
  },
});
