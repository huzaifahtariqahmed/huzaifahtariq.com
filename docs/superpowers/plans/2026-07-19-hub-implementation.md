# huzaifahtariq.com Root Hub Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy the static `huzaifahtariq.com` hub — a single-page editorial "index of a person" that routes to subdomains/products, with content-file-driven nav/Index, a build-time highlights feed, and light/dark themes.

**Architecture:** Turborepo monorepo (`apps/hub` + `packages/ui`). The hub is a Next.js App Router site statically exported (`output: 'export'`) — all content comes from JSON/MDX files read at build time; no server or database. Deployed as a Render Static Site.

**Tech Stack:** Next.js 15 (static export), React 19, Tailwind CSS v4, `motion` (framer-motion's current package), next-themes, Zod, gray-matter, fast-glob, sharp (build-time images), Vitest, pnpm + Turborepo.

## Global Constraints

- **Static only:** `output: 'export'` — no server code, no runtime APIs. Anything dynamic happens at build time.
- **Free tier only:** Render Static Sites; no paid services anywhere.
- **Package manager:** pnpm via corepack. Workspace layout: `apps/*`, `packages/*`.
- **GitHub repo name:** `huzaifahtariq.com`.
- **Displayed name:** exactly "Huzaifah Tariq" (wordmark + hero).
- **Hero tagline (initial copy, owner may edit later):** "Engineer, photographer, filmmaker, reader. I build things across disciplines."
- **Colophon (footer):** "Designed & built from scratch by me."
- **Fonts:** Fraunces (display serif), Archivo (body grotesque) — via `next/font/google` (self-hosted at build, works with static export).
- **Colors:** light = paper `#FAF6EF` / ink `#1A1712`; dark = night `#16130F` / cream `#F2EAD9`; accent burnt amber `#C4602A` (light) / `#D97A3D` (dark). Single accent, used sparingly.
- **Theme:** system default + manual toggle (next-themes, class strategy).
- **Content contract:** Index entries = JSON files in `apps/hub/content/entries/`; site copy/socials = `apps/hub/content/site.json`; highlights = frontmatter scan of sibling `apps/*/content/**/*.{md,mdx}` (skipping `hub`). Malformed content must fail the build.
- **Socials:** GitHub, LinkedIn, Instagram, YouTube (+ email). Placeholder URLs use handle `huzaifahtariqahmed`; owner confirms real URLs before launch.
- **All commits:** end with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.

---

### Task 1: Monorepo scaffold + hub app skeleton

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `turbo.json`
- Create: `apps/hub/package.json`, `apps/hub/next.config.mjs`, `apps/hub/postcss.config.mjs`, `apps/hub/tsconfig.json`
- Create: `apps/hub/src/app/layout.tsx`, `apps/hub/src/app/page.tsx`, `apps/hub/src/app/globals.css`
- Create: `packages/ui/package.json`, `packages/ui/tokens.css` (minimal stub; filled in Task 2)

**Interfaces:**
- Consumes: nothing (first task).
- Produces: working `pnpm build` → `apps/hub/out/index.html`; workspace package `@huzaifah/ui` importable as `@huzaifah/ui/tokens.css`; path alias `@/*` → `apps/hub/src/*`.

- [ ] **Step 1: Root workspace files**

`package.json`:
```json
{
  "name": "huzaifahtariq.com",
  "private": true,
  "packageManager": "pnpm@9.15.0",
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "test": "turbo run test"
  },
  "devDependencies": {
    "turbo": "^2.5.0"
  }
}
```

`pnpm-workspace.yaml`:
```yaml
packages:
  - "apps/*"
  - "packages/*"
```

`turbo.json`:
```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": { "dependsOn": ["^build"], "outputs": ["out/**", ".next/**"] },
    "dev": { "cache": false, "persistent": true },
    "test": { "dependsOn": [] }
  }
}
```

- [ ] **Step 2: ui package stub**

`packages/ui/package.json`:
```json
{
  "name": "@huzaifah/ui",
  "version": "0.0.0",
  "private": true,
  "exports": { "./tokens.css": "./tokens.css" }
}
```

`packages/ui/tokens.css`:
```css
/* Design tokens for all huzaifahtariq.com apps. Filled in Task 2. */
```

- [ ] **Step 3: Hub app config**

`apps/hub/package.json`:
```json
{
  "name": "hub",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "test": "vitest run"
  },
  "dependencies": {
    "@huzaifah/ui": "workspace:*",
    "fast-glob": "^3.3.2",
    "gray-matter": "^4.0.3",
    "motion": "^12.0.0",
    "next": "^15.3.0",
    "next-themes": "^0.4.6",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "zod": "^3.25.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.1.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "sharp": "^0.34.0",
    "tailwindcss": "^4.1.0",
    "typescript": "^5.8.0",
    "vitest": "^3.0.0"
  }
}
```

`apps/hub/next.config.mjs`:
```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
```

`apps/hub/postcss.config.mjs`:
```js
export default {
  plugins: { "@tailwindcss/postcss": {} },
};
```

`apps/hub/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "out"]
}
```

- [ ] **Step 4: Minimal app shell**

`apps/hub/src/app/globals.css`:
```css
@import "tailwindcss";
@import "@huzaifah/ui/tokens.css";
```

`apps/hub/src/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Huzaifah Tariq",
  description: "Engineer, photographer, filmmaker, reader.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
```

`apps/hub/src/app/page.tsx`:
```tsx
export default function Home() {
  return <main className="p-8 font-bold">Huzaifah Tariq — hub scaffold OK</main>;
}
```

- [ ] **Step 5: Install and build to verify**

Run (repo root):
```bash
corepack enable && pnpm install && pnpm build
```
Expected: turbo runs `hub#build`, output ends with export success. Verify: `ls apps/hub/out/index.html` exists.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: scaffold Turborepo monorepo with static-export hub app"
```

---

### Task 2: Design tokens, fonts, themes, grain

**Files:**
- Modify: `packages/ui/tokens.css`
- Modify: `apps/hub/src/app/globals.css`, `apps/hub/src/app/layout.tsx`
- Create: `apps/hub/src/app/providers.tsx`, `apps/hub/src/components/ThemeToggle.tsx`, `apps/hub/src/components/Grain.tsx`

**Interfaces:**
- Consumes: Task 1 scaffold.
- Produces: Tailwind utilities `bg-bg`, `text-fg`, `text-accent`, `border-fg/10`, fonts `font-display` / `font-body`, class `.label` (small-caps marker), `<ThemeToggle />`, `<Grain />`; `.dark` class theming via next-themes.

- [ ] **Step 1: Fill tokens.css**

`packages/ui/tokens.css`:
```css
/* Shared design tokens for huzaifahtariq.com apps.
   Subdomain apps may extend/override beyond this baseline. */
@theme {
  --color-paper: #faf6ef;
  --color-ink: #1a1712;
  --color-night: #16130f;
  --color-cream: #f2ead9;
  --color-amber: #c4602a;
  --color-amber-bright: #d97a3d;
}

:root {
  --bg: var(--color-paper);
  --fg: var(--color-ink);
  --accent: var(--color-amber);
}

.dark {
  --bg: var(--color-night);
  --fg: var(--color-cream);
  --accent: var(--color-amber-bright);
}
```

- [ ] **Step 2: Wire semantic tokens + base styles into globals.css**

Replace `apps/hub/src/app/globals.css` with:
```css
@import "tailwindcss";
@import "@huzaifah/ui/tokens.css";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-bg: var(--bg);
  --color-fg: var(--fg);
  --color-accent: var(--accent);
  --font-display: var(--font-fraunces);
  --font-body: var(--font-archivo);
}

@layer base {
  html {
    scroll-behavior: smooth;
  }
  body {
    @apply bg-bg text-fg font-body antialiased;
    transition: background-color 300ms ease, color 300ms ease;
  }
  ::selection {
    background: var(--accent);
    color: var(--bg);
  }
}

@layer components {
  .label {
    @apply font-body uppercase;
    font-size: 0.72rem;
    letter-spacing: 0.18em;
  }
}
```

- [ ] **Step 3: Fonts + ThemeProvider in layout**

`apps/hub/src/app/providers.tsx`:
```tsx
"use client";

import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      {children}
    </ThemeProvider>
  );
}
```

Replace `apps/hub/src/app/layout.tsx` with:
```tsx
import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import { Providers } from "./providers";
import { Grain } from "@/components/Grain";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz"],
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Huzaifah Tariq",
  description: "Engineer, photographer, filmmaker, reader.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fraunces.variable} ${archivo.variable}`}>
      <body>
        <Providers>
          <Grain />
          {children}
        </Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 4: Grain overlay component**

`apps/hub/src/components/Grain.tsx`:
```tsx
export function Grain() {
  const noise = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="128" height="128" filter="url(%23n)" opacity="0.5"/></svg>`;
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-50 opacity-[0.04] mix-blend-multiply dark:mix-blend-screen dark:opacity-[0.05]"
      style={{ backgroundImage: `url("data:image/svg+xml,${noise}")` }}
    />
  );
}
```

- [ ] **Step 5: ThemeToggle component**

`apps/hub/src/components/ThemeToggle.tsx`:
```tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <button aria-hidden className="size-8" />;

  const dark = resolvedTheme === "dark";
  return (
    <button
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-8 place-items-center rounded-full border border-fg/15 text-fg transition-colors hover:border-accent hover:text-accent"
    >
      {dark ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  );
}
```

- [ ] **Step 6: Temporary visual check on page**

Replace `apps/hub/src/app/page.tsx` body with a token test bed:
```tsx
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  return (
    <main className="p-8 space-y-4">
      <ThemeToggle />
      <h1 className="font-display text-6xl">Huzaifah Tariq</h1>
      <p className="label text-accent">The Index</p>
      <p className="font-body">Body text on paper/night.</p>
    </main>
  );
}
```

- [ ] **Step 7: Verify build + manual theme check**

Run: `pnpm build` → expect success. Then `pnpm --filter hub dev`, open http://localhost:3000 — verify: Fraunces headline, small-caps label in amber, toggle switches paper↔night without flash, grain visible faintly on both.

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat: design tokens, Fraunces/Archivo fonts, dark mode, grain texture"
```

---

### Task 3: Content model (entries + site) with TDD

**Files:**
- Create: `apps/hub/src/lib/content.ts`, `apps/hub/src/lib/__tests__/content.test.ts`, `apps/hub/vitest.config.ts`
- Create: `apps/hub/content/entries/01-development.json`, `apps/hub/content/entries/02-photography.json`, `apps/hub/content/entries/03-nimo.json`
- Create: `apps/hub/content/site.json`

**Interfaces:**
- Consumes: nothing (pure lib).
- Produces:
  - `type IndexEntry = { number: string; title: string; description: string; url: string | null; type: "subdomain" | "external"; status: "live" | "soon"; image: string }`
  - `type SiteContent = { name: string; tagline: string; about: string; email: string; socials: { label: string; url: string }[] }`
  - `getEntries(dir?: string): IndexEntry[]` — sorted by `number`; throws on invalid file (message includes filename); throws if `status === "live"` and `url` is null.
  - `getSite(file?: string): SiteContent`

- [ ] **Step 1: Vitest config**

`apps/hub/vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: { environment: "node" },
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
});
```

- [ ] **Step 2: Write failing tests**

`apps/hub/src/lib/__tests__/content.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getEntries, getSite } from "@/lib/content";

function tempDir() {
  return mkdtempSync(path.join(tmpdir(), "hub-content-"));
}

const valid = {
  number: "01",
  title: "Development",
  description: "Software, systems, things that ship.",
  url: "https://code.huzaifahtariq.com",
  type: "subdomain",
  status: "live",
  image: "development",
};

describe("getEntries", () => {
  it("parses and sorts entries by number", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "b.json"), JSON.stringify({ ...valid, number: "02", title: "Photography" }));
    writeFileSync(path.join(dir, "a.json"), JSON.stringify(valid));
    const entries = getEntries(dir);
    expect(entries.map((e) => e.title)).toEqual(["Development", "Photography"]);
  });

  it("throws with filename for malformed entry", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "bad.json"), JSON.stringify({ number: "01" }));
    expect(() => getEntries(dir)).toThrowError(/bad\.json/);
  });

  it("allows null url only when status is soon", () => {
    const dir = tempDir();
    writeFileSync(path.join(dir, "soon.json"), JSON.stringify({ ...valid, url: null, status: "soon" }));
    expect(getEntries(dir)[0].url).toBeNull();

    writeFileSync(path.join(dir, "soon.json"), JSON.stringify({ ...valid, url: null, status: "live" }));
    expect(() => getEntries(dir)).toThrowError(/soon\.json/);
  });
});

describe("getSite", () => {
  it("parses site.json", () => {
    const dir = tempDir();
    const file = path.join(dir, "site.json");
    writeFileSync(
      file,
      JSON.stringify({
        name: "Huzaifah Tariq",
        tagline: "Engineer, photographer, filmmaker, reader. I build things across disciplines.",
        about: "About text.",
        email: "hello@huzaifahtariq.com",
        socials: [{ label: "GitHub", url: "https://github.com/huzaifahtariqahmed" }],
      })
    );
    expect(getSite(file).name).toBe("Huzaifah Tariq");
  });
});
```

- [ ] **Step 3: Run tests to verify failure**

Run: `pnpm --filter hub test`
Expected: FAIL — cannot resolve `@/lib/content`.

- [ ] **Step 4: Implement content lib**

`apps/hub/src/lib/content.ts`:
```ts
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
    const parsed = entrySchema.safeParse(JSON.parse(readFileSync(path.join(dir, file), "utf8")));
    if (!parsed.success) {
      throw new Error(`Invalid index entry ${file}: ${parsed.error.message}`);
    }
    return parsed.data;
  });
  return entries.sort((a, b) => a.number.localeCompare(b.number));
}

export function getSite(file = path.join(process.cwd(), "content/site.json")): SiteContent {
  const parsed = siteSchema.safeParse(JSON.parse(readFileSync(file, "utf8")));
  if (!parsed.success) {
    throw new Error(`Invalid site.json: ${parsed.error.message}`);
  }
  return parsed.data;
}
```

- [ ] **Step 5: Run tests to verify pass**

Run: `pnpm --filter hub test`
Expected: PASS (5 tests).

- [ ] **Step 6: Real content files**

`apps/hub/content/entries/01-development.json`:
```json
{
  "number": "01",
  "title": "Development",
  "description": "Software, systems, things that ship.",
  "url": null,
  "type": "subdomain",
  "status": "soon",
  "image": "development"
}
```

`apps/hub/content/entries/02-photography.json`:
```json
{
  "number": "02",
  "title": "Photography",
  "description": "Frames from the field.",
  "url": null,
  "type": "subdomain",
  "status": "soon",
  "image": "photography"
}
```

`apps/hub/content/entries/03-nimo.json`:
```json
{
  "number": "03",
  "title": "Nimo",
  "description": "A product I am building.",
  "url": null,
  "type": "external",
  "status": "soon",
  "image": "nimo"
}
```

`apps/hub/content/site.json` (owner confirms socials/email before launch):
```json
{
  "name": "Huzaifah Tariq",
  "tagline": "Engineer, photographer, filmmaker, reader. I build things across disciplines.",
  "about": "I'm a polymath at heart — I write software, shoot photographs, make films, and read widely. This site is the index of all of it: each entry below is a world of its own. Start anywhere.",
  "email": "hello@huzaifahtariq.com",
  "socials": [
    { "label": "GitHub", "url": "https://github.com/huzaifahtariqahmed" },
    { "label": "LinkedIn", "url": "https://www.linkedin.com/in/huzaifahtariqahmed" },
    { "label": "Instagram", "url": "https://www.instagram.com/huzaifahtariqahmed" },
    { "label": "YouTube", "url": "https://www.youtube.com/@huzaifahtariqahmed" }
  ]
}
```

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: content model for index entries and site copy with schema validation"
```

---

### Task 4: Highlights lib with TDD

**Files:**
- Create: `apps/hub/src/lib/highlights.ts`, `apps/hub/src/lib/__tests__/highlights.test.ts`

**Interfaces:**
- Consumes: nothing (pure lib).
- Produces:
  - `type Highlight = { tag: string; title: string; date: string; url: string }`
  - `getHighlights(appsDir: string, limit?: number): Highlight[]` — scans `<appsDir>/*/content/**/*.{md,mdx}` skipping `hub`; frontmatter requires `title`, `date` (ISO), `url`; tag = `CODE` for app `code`, `PHOTO` for `photo`, else uppercased app name; sorted newest-first; `[]` when nothing found; throws (with file path) on invalid frontmatter.

- [ ] **Step 1: Write failing tests**

`apps/hub/src/lib/__tests__/highlights.test.ts`:
```ts
import { describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getHighlights } from "@/lib/highlights";

function makeApps() {
  return mkdtempSync(path.join(tmpdir(), "hub-apps-"));
}

function writeItem(appsDir: string, app: string, name: string, fm: string) {
  const dir = path.join(appsDir, app, "content");
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, name), `---\n${fm}\n---\n\nBody.\n`);
}

describe("getHighlights", () => {
  it("returns [] when no sibling content exists", () => {
    expect(getHighlights(makeApps())).toEqual([]);
  });

  it("collects across apps, tags, sorts desc, limits, and skips hub", () => {
    const apps = makeApps();
    writeItem(apps, "code", "one.mdx", 'title: "CLI tool"\ndate: "2026-05-01"\nurl: "https://code.huzaifahtariq.com/cli"');
    writeItem(apps, "photo", "two.md", 'title: "Dolomites"\ndate: "2026-06-10"\nurl: "https://photo.huzaifahtariq.com/dolomites"');
    writeItem(apps, "hub", "ignored.mdx", 'title: "x"\ndate: "2026-01-01"\nurl: "https://huzaifahtariq.com"');

    const all = getHighlights(apps);
    expect(all.map((h) => h.tag)).toEqual(["PHOTO", "CODE"]);

    expect(getHighlights(apps, 1)).toHaveLength(1);
  });

  it("throws with file path on invalid frontmatter", () => {
    const apps = makeApps();
    writeItem(apps, "code", "bad.mdx", 'title: "No date"');
    expect(() => getHighlights(apps)).toThrowError(/bad\.mdx/);
  });
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `pnpm --filter hub test`
Expected: FAIL — cannot resolve `@/lib/highlights`.

- [ ] **Step 3: Implement**

`apps/hub/src/lib/highlights.ts`:
```ts
import fg from "fast-glob";
import matter from "gray-matter";
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

const fmSchema = z.object({
  title: z.string().min(1),
  date: z.coerce.date(),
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
        date: parsed.data.date.toISOString().slice(0, 10),
        url: parsed.data.url,
      };
    });

  return items.sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `pnpm --filter hub test`
Expected: PASS (all content + highlights tests).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: build-time highlights feed scanning sibling app content"
```

---

### Task 5: Image pipeline (placeholders + optimized variants)

**Files:**
- Create: `apps/hub/scripts/make-placeholders.mjs`, `apps/hub/scripts/optimize-images.mjs`
- Create (generated, committed): `apps/hub/content/images-src/*.jpg`, `apps/hub/public/images/*`

**Interfaces:**
- Consumes: entry `image` names from Task 3 (`development`, `photography`, `nimo`) + `portrait`.
- Produces: for each source `<name>.jpg` in `content/images-src/`: `public/images/<name>-{768,1280,1920}.{avif,webp}` + `public/images/<name>-1280.jpg` fallback. Components reference these exact paths. npm script `images`.

- [ ] **Step 1: Placeholder generator (runs once; real images replace sources later)**

`apps/hub/scripts/make-placeholders.mjs`:
```js
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const outDir = new URL("../content/images-src/", import.meta.url).pathname;
mkdirSync(outDir, { recursive: true });

const gradient = (from, to, label) => `
<svg width="1920" height="1080" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#g)"/>
  <text x="60" y="1020" font-family="Georgia" font-size="48" fill="rgba(255,255,255,0.25)">${label}</text>
</svg>`;

const specs = [
  ["development", "#2b3a42", "#0f1a20", "placeholder — development"],
  ["photography", "#7a4a2b", "#2e1a10", "placeholder — photography"],
  ["nimo", "#3a2b42", "#151020", "placeholder — nimo"],
  ["portrait", "#4a4238", "#211d17", "placeholder — portrait"],
];

for (const [name, from, to, label] of specs) {
  await sharp(Buffer.from(gradient(from, to, label))).jpeg({ quality: 85 }).toFile(`${outDir}${name}.jpg`);
  console.log(`wrote ${name}.jpg`);
}
```

- [ ] **Step 2: Optimizer**

`apps/hub/scripts/optimize-images.mjs`:
```js
import sharp from "sharp";
import fg from "fast-glob";
import { mkdirSync } from "node:fs";
import path from "node:path";

const srcDir = new URL("../content/images-src/", import.meta.url).pathname;
const outDir = new URL("../public/images/", import.meta.url).pathname;
mkdirSync(outDir, { recursive: true });

const widths = [768, 1280, 1920];

for (const file of fg.sync("*.{jpg,jpeg,png}", { cwd: srcDir, absolute: true })) {
  const name = path.parse(file).name;
  for (const w of widths) {
    const base = sharp(file).resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55 }).toFile(`${outDir}${name}-${w}.avif`);
    await base.clone().webp({ quality: 72 }).toFile(`${outDir}${name}-${w}.webp`);
  }
  await sharp(file).resize({ width: 1280, withoutEnlargement: true }).jpeg({ quality: 75 }).toFile(`${outDir}${name}-1280.jpg`);
  console.log(`optimized ${name}`);
}
```

- [ ] **Step 3: npm script + run both**

Add to `apps/hub/package.json` scripts:
```json
"images": "node scripts/make-placeholders.mjs && node scripts/optimize-images.mjs"
```
(When real images exist, owner replaces files in `content/images-src/` and runs only `optimize-images.mjs`; keep the combined script until then.)

Run: `pnpm --filter hub images`
Expected: console lines for 4 sources; verify `ls apps/hub/public/images` shows 28 files (4 names × [3 avif + 3 webp] + 4 jpg).

- [ ] **Step 4: Commit (generated images are committed — static export needs them in-repo)**

```bash
git add -A && git commit -m "feat: build-time image pipeline with placeholder art"
```

---

### Task 6: Nav (content-driven links, scroll blur, mobile menu)

**Files:**
- Create: `apps/hub/src/components/Nav.tsx`

**Interfaces:**
- Consumes: `IndexEntry[]` from `@/lib/content` (passed as prop from page), `<ThemeToggle />`.
- Produces: `<Nav entries={IndexEntry[]} />` (client component). Live entries render as links; `soon` entries render dimmed with a "soon" chip, non-interactive. Mobile: full-screen overlay menu.

- [ ] **Step 1: Implement Nav**

`apps/hub/src/components/Nav.tsx`:
```tsx
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { IndexEntry } from "@/lib/content";
import { ThemeToggle } from "@/components/ThemeToggle";

function NavItem({ entry, big = false }: { entry: IndexEntry; big?: boolean }) {
  const cls = big
    ? "font-display text-4xl"
    : "label transition-colors hover:text-accent";
  if (entry.status === "soon") {
    return (
      <span className={`${cls} flex items-center gap-2 opacity-40`}>
        {entry.title}
        <span className="label rounded-full border border-fg/20 px-2 py-0.5 text-[0.55rem]">soon</span>
      </span>
    );
  }
  return (
    <a href={entry.url!} className={`${cls} flex items-center gap-1`}>
      {entry.title}
      {entry.type === "external" && <span aria-hidden>↗</span>}
    </a>
  );
}

export function Nav({ entries }: { entries: IndexEntry[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all ${
        scrolled ? "bg-bg/80 backdrop-blur-md border-b border-fg/10" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#top" className="font-display text-xl tracking-tight">
          Huzaifah Tariq
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {entries.map((e) => (
            <NavItem key={e.number} entry={e} />
          ))}
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="label text-fg"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-[57px] z-30 flex flex-col gap-8 bg-bg px-6 py-12 md:hidden"
          >
            {entries.map((e) => (
              <NavItem key={e.number} entry={e} big />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
```

- [ ] **Step 2: Verify via temporary page wiring**

Replace `apps/hub/src/app/page.tsx`:
```tsx
import { Nav } from "@/components/Nav";
import { getEntries } from "@/lib/content";

export default function Home() {
  const entries = getEntries();
  return (
    <>
      <Nav entries={entries} />
      <main id="top" className="h-[200vh] pt-32 px-6">
        <h1 className="font-display text-6xl">Scroll to test nav blur</h1>
      </main>
    </>
  );
}
```

Run: `pnpm build` → expect success (proves content files parse at build). Then dev-server check: nav blurs on scroll, entries show dimmed with "soon" chips, mobile menu opens/closes at narrow width.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: content-driven nav with scroll blur and mobile menu"
```

---

### Task 7: Hero with load orchestration + portrait placeholder

**Files:**
- Create: `apps/hub/src/components/Hero.tsx`

**Interfaces:**
- Consumes: `SiteContent` from `@/lib/content` (prop); portrait images from Task 5 (`/images/portrait-1280.webp`, `/images/portrait-1280.jpg`).
- Produces: `<Hero site={SiteContent} />` (client component) with staggered name → tagline → portrait reveal.

- [ ] **Step 1: Implement Hero**

`apps/hub/src/components/Hero.tsx`:
```tsx
"use client";

import { motion, useReducedMotion } from "motion/react";
import type { SiteContent } from "@/lib/content";

export function Hero({ site }: { site: SiteContent }) {
  const reduce = useReducedMotion();
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <section className="mx-auto grid min-h-[92svh] max-w-6xl items-center gap-12 px-6 pt-24 md:grid-cols-[1.4fr_1fr]">
      <motion.div
        initial="hidden"
        animate="show"
        variants={{ show: { transition: { staggerChildren: 0.15 } } }}
      >
        <motion.p variants={item} className="label mb-6 text-accent">
          huzaifahtariq.com
        </motion.p>
        <motion.h1
          variants={item}
          className="font-display text-[clamp(3.2rem,9vw,6.5rem)] leading-[0.95] tracking-tight"
        >
          {site.name}
        </motion.h1>
        <motion.p variants={item} className="mt-8 max-w-xl text-lg leading-relaxed opacity-80">
          {site.tagline}
        </motion.p>
      </motion.div>

      <motion.figure
        initial={{ opacity: 0, y: reduce ? 0 : 24, rotate: reduce ? 0 : -1.5 }}
        animate={{ opacity: 1, y: 0, rotate: -1.5 }}
        transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto aspect-[3/4] w-64 border border-fg/15 p-2 md:w-full md:max-w-xs"
      >
        <picture>
          <source srcSet="/images/portrait-1280.webp" type="image/webp" />
          <img
            src="/images/portrait-1280.jpg"
            alt="Portrait of Huzaifah Tariq"
            className="size-full object-cover"
          />
        </picture>
        <figcaption className="label absolute -bottom-6 right-0 opacity-50">est. index</figcaption>
      </motion.figure>
    </section>
  );
}
```

- [ ] **Step 2: Wire into page under Nav** (replace the scroll-test main):

```tsx
import { Hero } from "@/components/Hero";
import { Nav } from "@/components/Nav";
import { getEntries, getSite } from "@/lib/content";

export default function Home() {
  const entries = getEntries();
  const site = getSite();
  return (
    <>
      <Nav entries={entries} />
      <main id="top">
        <Hero site={site} />
      </main>
    </>
  );
}
```

- [ ] **Step 3: Verify**

Run: `pnpm build` → success. Dev check: load sequence staggers (label → name → tagline → portrait), portrait slightly rotated with hairline frame, reduced-motion preference kills movement.

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: hero with staggered load reveal and portrait placeholder"
```

---

### Task 8: The Index (image bands router)

**Files:**
- Create: `apps/hub/src/components/IndexBands.tsx`, `apps/hub/src/components/Reveal.tsx`

**Interfaces:**
- Consumes: `IndexEntry[]` (prop); images `/images/<entry.image>-{768,1280,1920}.{avif,webp}` + `-1280.jpg` from Task 5.
- Produces: `<IndexBands entries={IndexEntry[]} />`; `<Reveal>` scroll-fade wrapper reused by Tasks 9–10.

- [ ] **Step 1: Reveal wrapper**

`apps/hub/src/components/Reveal.tsx`:
```tsx
"use client";

import { motion, useReducedMotion } from "motion/react";

export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 2: Index bands**

`apps/hub/src/components/IndexBands.tsx`:
```tsx
import type { IndexEntry } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

function srcSet(image: string, ext: "avif" | "webp") {
  return [768, 1280, 1920].map((w) => `/images/${image}-${w}.${ext} ${w}w`).join(", ");
}

function Band({ entry }: { entry: IndexEntry }) {
  const soon = entry.status === "soon";

  const inner = (
    <div className="group relative h-[45vh] min-h-[320px] overflow-hidden border-y border-fg/10">
      <picture>
        <source type="image/avif" srcSet={srcSet(entry.image, "avif")} sizes="100vw" />
        <source type="image/webp" srcSet={srcSet(entry.image, "webp")} sizes="100vw" />
        <img
          src={`/images/${entry.image}-1280.jpg`}
          alt=""
          aria-hidden
          loading="lazy"
          className={`absolute inset-0 size-full object-cover transition-all duration-700 ${
            soon
              ? "opacity-20 grayscale"
              : "opacity-55 group-hover:opacity-30 group-hover:scale-[1.04]"
          }`}
        />
      </picture>
      <div className="absolute inset-0 bg-gradient-to-r from-bg/70 via-bg/30 to-transparent" />

      <div className="relative z-10 mx-auto flex h-full max-w-6xl items-end justify-between px-6 pb-10">
        <div>
          <p className="label mb-3 text-accent">{entry.number}</p>
          <h3 className="font-display text-[clamp(2.4rem,6vw,4.5rem)] leading-none tracking-tight">
            {entry.title}
          </h3>
          <p
            className={`mt-4 max-w-md transition-all duration-500 ${
              soon ? "opacity-50" : "opacity-0 translate-y-2 group-hover:opacity-80 group-hover:translate-y-0"
            }`}
          >
            {soon ? "Coming soon." : entry.description}
          </p>
        </div>
        {!soon && (
          <span
            aria-hidden
            className="font-display text-4xl opacity-0 transition-all duration-500 group-hover:opacity-100"
          >
            {entry.type === "external" ? "↗" : "→"}
          </span>
        )}
      </div>
    </div>
  );

  if (soon) return <div aria-label={`${entry.title} — coming soon`}>{inner}</div>;
  return (
    <a href={entry.url!} aria-label={`${entry.title} — ${entry.description}`}>
      {inner}
    </a>
  );
}

export function IndexBands({ entries }: { entries: IndexEntry[] }) {
  return (
    <section className="mt-12">
      <Reveal className="mx-auto max-w-6xl px-6 pb-8">
        <h2 className="label text-accent">The Index</h2>
      </Reveal>
      <div>
        {entries.map((entry) => (
          <Reveal key={entry.number}>
            <Band entry={entry} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Wire into page** — add below `<Hero …/>`:

```tsx
import { IndexBands } from "@/components/IndexBands";
// inside <main>, after <Hero site={site} />:
<IndexBands entries={entries} />
```

- [ ] **Step 4: Verify**

Run: `pnpm build` → success. Dev check: three full-width bands with imagery + scrim, hover dims/zooms image and reveals description + arrow (↗ for Nimo once live), soon-bands desaturated/non-clickable, type legible in both themes.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: image-band index router with hover reveal and ghost entries"
```

---

### Task 9: Latest feed + About/Footer

**Files:**
- Create: `apps/hub/src/components/Latest.tsx`, `apps/hub/src/components/Footer.tsx`

**Interfaces:**
- Consumes: `Highlight[]` from `@/lib/highlights`, `SiteContent`; `<Reveal>` from Task 8.
- Produces: `<Latest highlights={Highlight[]} />` (renders `null` when empty), `<Footer site={SiteContent} />`.

- [ ] **Step 1: Latest**

`apps/hub/src/components/Latest.tsx`:
```tsx
import type { Highlight } from "@/lib/highlights";
import { Reveal } from "@/components/Reveal";

export function Latest({ highlights }: { highlights: Highlight[] }) {
  if (highlights.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <Reveal>
        <h2 className="label mb-10 text-accent">Latest</h2>
      </Reveal>
      <div className="divide-y divide-fg/10 border-y border-fg/10">
        {highlights.map((h) => (
          <Reveal key={h.url}>
            <a
              href={h.url}
              className="group flex items-baseline justify-between gap-6 py-5 transition-colors hover:text-accent"
            >
              <span className="flex items-baseline gap-4">
                <span className="label w-14 shrink-0 opacity-60">{h.tag}</span>
                <span className="font-display text-xl">{h.title}</span>
              </span>
              <time dateTime={h.date} className="label shrink-0 opacity-50">
                {h.date}
              </time>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Footer (About narrative + socials + colophon)**

`apps/hub/src/components/Footer.tsx`:
```tsx
import type { SiteContent } from "@/lib/content";
import { Reveal } from "@/components/Reveal";

export function Footer({ site }: { site: SiteContent }) {
  return (
    <footer className="mx-auto max-w-6xl px-6 pb-12 pt-24">
      <Reveal>
        <h2 className="label mb-8 text-accent">About</h2>
        <p className="max-w-2xl font-display text-2xl leading-relaxed md:text-3xl">{site.about}</p>
      </Reveal>

      <Reveal className="mt-20 flex flex-col gap-8 border-t border-fg/10 pt-8 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-wrap gap-6">
          {site.socials.map((s) => (
            <a key={s.label} href={s.url} className="label transition-colors hover:text-accent">
              {s.label}
            </a>
          ))}
          <a href={`mailto:${site.email}`} className="label transition-colors hover:text-accent">
            Email
          </a>
        </div>
        <div className="space-y-1 text-right">
          <p className="label opacity-50">Designed &amp; built from scratch by me.</p>
          <p className="label opacity-50">© {new Date().getFullYear()} {site.name}</p>
        </div>
      </Reveal>
    </footer>
  );
}
```
(Note: `new Date()` here runs at build time under static export — the year freezes at build, which is fine since the site rebuilds on every push.)

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: latest highlights feed and about/footer"
```

---

### Task 10: Final page assembly, metadata, export verification

**Files:**
- Modify: `apps/hub/src/app/page.tsx`, `apps/hub/src/app/layout.tsx`

**Interfaces:**
- Consumes: everything above.
- Produces: the complete shipped page.

- [ ] **Step 1: Final page.tsx**

```tsx
import path from "node:path";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { IndexBands } from "@/components/IndexBands";
import { Latest } from "@/components/Latest";
import { Nav } from "@/components/Nav";
import { getEntries, getSite } from "@/lib/content";
import { getHighlights } from "@/lib/highlights";

export default function Home() {
  const entries = getEntries();
  const site = getSite();
  const highlights = getHighlights(path.resolve(process.cwd(), ".."));

  return (
    <>
      <Nav entries={entries} />
      <main id="top">
        <Hero site={site} />
        <IndexBands entries={entries} />
        <Latest highlights={highlights} />
      </main>
      <Footer site={site} />
    </>
  );
}
```

- [ ] **Step 2: Full metadata in layout.tsx** — replace the `metadata` export:

```tsx
export const metadata: Metadata = {
  metadataBase: new URL("https://huzaifahtariq.com"),
  title: "Huzaifah Tariq",
  description:
    "Engineer, photographer, filmmaker, reader. The index of everything I build across disciplines.",
  openGraph: {
    title: "Huzaifah Tariq",
    description: "Engineer, photographer, filmmaker, reader. I build things across disciplines.",
    url: "https://huzaifahtariq.com",
    siteName: "Huzaifah Tariq",
    type: "website",
  },
};
```

- [ ] **Step 3: Verify tests + export**

Run: `pnpm test && pnpm build`
Expected: all Vitest suites pass; export succeeds. Then `npx serve apps/hub/out` and confirm: full page renders top-to-bottom, Latest section absent (no sibling content yet — correct hide-when-empty behavior), both themes clean, mobile layout stacks properly.

- [ ] **Step 4: Lighthouse spot-check**

In Chrome DevTools against the served `out/`: expect ≥90 on Performance/Accessibility/SEO. Fix any flagged contrast/alt issues before proceeding.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: assemble hub page with metadata and export verification"
```

---

### Task 11: Deploy — GitHub + Render Static Site

**Files:**
- Create: `render.yaml`, `README.md`

**Interfaces:**
- Consumes: the finished build (`apps/hub/out`).
- Produces: repo `huzaifahtariq.com` on GitHub; Render Static Site auto-deploying on push; DNS instructions for the owner.

- [ ] **Step 1: Render blueprint**

`render.yaml`:
```yaml
services:
  - type: web
    name: huzaifahtariq-hub
    runtime: static
    buildCommand: corepack enable && pnpm install --frozen-lockfile && pnpm exec turbo run build --filter=hub
    staticPublishPath: apps/hub/out
    autoDeploy: true
```

- [ ] **Step 2: README**

`README.md`:
```markdown
# huzaifahtariq.com

Personal hub-and-spoke site. Monorepo:

- `apps/hub` — huzaifahtariq.com (live)
- `apps/code`, `apps/photo` — future subdomain sites
- `packages/ui` — shared design tokens

## Develop

corepack enable && pnpm install
pnpm dev            # all apps
pnpm --filter hub dev

## Content updates

- Index entries / nav: `apps/hub/content/entries/*.json` (flip `status` to `live` + set `url` when a destination ships)
- Copy, socials, email: `apps/hub/content/site.json`
- Images: drop sources in `apps/hub/content/images-src/`, run `pnpm --filter hub images`, commit
- Push to `main` → Render auto-deploys (~2 min)

## Deploy

Render Static Site via `render.yaml`. Publishes `apps/hub/out`.
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: render blueprint and repo README"
```

- [ ] **Step 4: Create GitHub repo and push** (confirm with owner before running — publishes the repo)

```bash
gh repo create huzaifahtariq.com --public --source . --push
```
Expected: repo visible at github.com/<owner>/huzaifahtariq.com with all commits.

- [ ] **Step 5: Owner manual steps (document, don't automate)**

Tell the owner:
1. Render dashboard → New → Blueprint → select the GitHub repo → applies `render.yaml`, first deploy runs.
2. Buy `huzaifahtariq.com` at a registrar; in Render service → Settings → Custom Domains add `huzaifahtariq.com` (+ `www`), then create the DNS records Render displays (A/ALIAS for apex, CNAME for www).
3. Replace placeholder socials/email in `content/site.json` and drop a real portrait into `content/images-src/portrait.jpg`, run `pnpm --filter hub images`, push.

---

## Self-review notes

- **Spec coverage:** monorepo ✓ (T1), tokens/themes/fonts/grain ✓ (T2), content-driven entries + validation-fails-build ✓ (T3, exercised by every `next build`), highlights + hide-when-empty ✓ (T4, T9, verified in T10), image bands + ghost entries + ↗ cue ✓ (T8), build-time image optimization ✓ (T5), nav mirror of entries + mobile ✓ (T6), hero + placeholder portrait ✓ (T7), load/scroll motion + reduced-motion ✓ (T7, T8), about/footer/colophon/socials ✓ (T9), metadata/Lighthouse ✓ (T10), Render + GitHub + DNS ✓ (T11).
- **Deliberate scope cuts per spec:** no stats/awards/services; no Products dropdown (single product); no shop/auth/waitlist.
- **Type consistency check:** `IndexEntry`/`SiteContent`/`Highlight` shapes match across T3/T4 producers and T6–T10 consumers; image filename contract (`<name>-<w>.<ext>`) consistent between T5 script and T7/T8 srcsets.
