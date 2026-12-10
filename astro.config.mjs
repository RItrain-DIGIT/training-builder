// @ts-check
import { defineConfig } from "astro/config";

const trainingsDir = process.env["TRAININGS_DIR"];

const allowedDirs = trainingsDir ? [trainingsDir] : [];

// https://astro.build/config
export default defineConfig({
  vite: {
    server: {
      fs: {
        allow: allowedDirs,
      },
    },
  },
});
