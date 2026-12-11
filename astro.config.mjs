// @ts-check
import { defineConfig } from "astro/config";

const trainingsDir = process.env["TRAININGS_DIR"];

const allowedDirs = trainingsDir ? [trainingsDir] : [];

// https://astro.build/config
export default defineConfig({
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
