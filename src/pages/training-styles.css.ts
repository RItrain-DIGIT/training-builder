import type { APIRoute } from "astro";
import { readFileSync } from "node:fs";
import { getTrainingStylesheetPath } from "../lib/training-styles";

export const GET: APIRoute = () => {
  const stylesheetPath = getTrainingStylesheetPath();
  if (!stylesheetPath) {
    return new Response("", {
      headers: { "Content-Type": "text/css; charset=utf-8" },
    });
  }

  return new Response(readFileSync(stylesheetPath), {
    headers: { "Content-Type": "text/css; charset=utf-8" },
  });
};
