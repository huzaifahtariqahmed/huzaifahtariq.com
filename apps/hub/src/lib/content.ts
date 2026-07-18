import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

const entrySchema = z
  .object({
    number: z.string().min(1),
    title: z.string().min(1),
    description: z.string().min(1),
    url: z.string().url().nullable(),
    type: z.enum(["subdomain", "external"]),
    status: z.enum(["live", "soon"]),
    image: z.string().min(1),
  })
  .refine((e) => e.status !== "live" || e.url !== null, {
    message: "live entries must have a url",
  });

const siteSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().min(1),
  about: z.string().min(1),
  email: z.string().email(),
  socials: z.array(z.object({ label: z.string().min(1), url: z.string().url() })),
});

export type IndexEntry = z.infer<typeof entrySchema>;
export type SiteContent = z.infer<typeof siteSchema>;

export function getEntries(dir = path.join(process.cwd(), "content/entries")): IndexEntry[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
  const entries = files.map((file) => {
    let data;
    try {
      data = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    } catch (err) {
      throw new Error(`Invalid JSON in ${file}: ${err instanceof Error ? err.message : String(err)}`);
    }
    const parsed = entrySchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(`Invalid index entry ${file}: ${parsed.error.message}`);
    }
    return parsed.data;
  });

  const seen = new Set<string>();
  for (const entry of entries) {
    if (seen.has(entry.number)) {
      throw new Error(`Duplicate entry number "${entry.number}" in ${dir}`);
    }
    seen.add(entry.number);
  }

  return entries.sort((a, b) => a.number.localeCompare(b.number));
}

export function getSite(file = path.join(process.cwd(), "content/site.json")): SiteContent {
  const filename = path.basename(file);
  let data;
  try {
    data = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    throw new Error(`Invalid JSON in ${filename}: ${err instanceof Error ? err.message : String(err)}`);
  }
  const parsed = siteSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`Invalid ${filename}: ${parsed.error.message}`);
  }
  return parsed.data;
}
