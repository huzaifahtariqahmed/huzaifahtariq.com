import fg from "fast-glob";
import matter from "gray-matter";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

const fmSchema = z.object({
  title: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  url: z.string().url(),
});

export type Highlight = { tag: string; title: string; date: string; url: string };

const TAGS: Record<string, string> = { code: "CODE", photo: "PHOTO" };

export function getHighlights(appsDir: string, limit = 6): Highlight[] {
  const files = fg.sync("*/content/**/*.{md,mdx}", { cwd: appsDir, absolute: true });

  const items = files
    .filter((file) => path.relative(appsDir, file).split(path.sep)[0] !== "hub")
    .map((file) => {
      const app = path.relative(appsDir, file).split(path.sep)[0];
      const parsed = fmSchema.safeParse(matter(readFileSync(file, "utf8")).data);
      if (!parsed.success) {
        throw new Error(`Invalid highlight frontmatter in ${file}: ${parsed.error.message}`);
      }
      return {
        tag: TAGS[app] ?? app.toUpperCase(),
        title: parsed.data.title,
        date: parsed.data.date,
        url: parsed.data.url,
      };
    });

  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
