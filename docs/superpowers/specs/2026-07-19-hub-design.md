# huzaifahtariq.com — Root Hub Design

**Date:** 2026-07-19
**Status:** Approved design, pending implementation plan
**Scope:** The root hub landing page only. Subdomain sites (code., photo., …) are separate follow-up specs.

## Vision

A personal hub-and-spoke system for a polymath. `huzaifahtariq.com` is the root identity page — part router, part personal narrative, part live index of latest work. It fans out to domain subdomains (`code.huzaifahtariq.com`, `photo.huzaifahtariq.com`, more later) and standalone product sites (e.g. Nimo, on its own domain). It is explicitly **not** a generic developer portfolio.

Structural reference: https://quick-shallot-820603.framer.app (minimal editorial portfolio template) — structure borrowed, content and visual identity our own.

## Architecture

- **Monorepo** (Turborepo), GitHub repo name: `huzaifahtariq.com`:
  - `apps/hub` — this site (huzaifahtariq.com)
  - `apps/code`, `apps/photo` — future subdomain sites, own specs
  - `packages/ui` — shared design tokens (colors, type scale, spacing); subdomains may flex their own visual identity beyond this baseline
- **Stack:** Next.js (App Router) static export (`output: 'export'`) + Tailwind CSS + framer-motion. No server, no database, no CMS.
- **Hosting:** Render Static Sites (free tier), one Render project per app — deliberately separate from Nimo's Vercel account so limits/billing never interact. DNS for root + subdomains points at Render.
- **Content workflow:** MDX/config files in-repo. Edit → `git push` → auto-deploy (~1–2 min). Update cadence: whenever (weekly-ish expected).
- **Highlights feed:** generated at build time by scanning `apps/*/content/` frontmatter (title, date, summary, link) for the N most recent items. No manual list.
- **Future dynamic needs** (shop, login, waitlists): explicitly out of scope; handled later via hosted services (Shopify/Gumroad, Clerk/Supabase Auth, Tally/Formspree) or new apps in the monorepo — static-now is not a ceiling.

## Page structure (single page, five zones)

### 1. Nav
Sticky bar. Wordmark **"Huzaifah Tariq"** left. Right: direct links to each domain/product (Development, Photography, Nimo, …) + theme toggle. Links are driven by the same content entries as the Index, so nav/Index/highlights stay in sync from one file. When products multiply, the flat product link graduates to a "Products" dropdown (designed-for, not built now). Transparent over hero → blur backdrop on scroll. Mobile: links collapse into a minimal full-screen menu.

### 2. Hero
Name large, then a positioning line carrying the polymath framing, e.g. *"Engineer, photographer, filmmaker, reader. I build things across disciplines."* (copy TBD by owner). Portrait slot designed in, offset-editorial placement; ships with a tasteful placeholder until a real portrait is added.

### 3. The Index (router — centerpiece)
One flat numbered list of every destination: `01 — Development`, `02 — Photography`, `03 — Nimo`, …

- Each entry: **full-width image band** (~40–50vh), full-bleed imagery with number + name typeset on top in the display serif, over a scrim for legibility.
- Hover: image dims further + slow subtle zoom; type sharpens; one-line description + arrow fade in. External products get an ↗ cue (leaving the site).
- Future domains appear as **ghost bands** — desaturated, "soon", no link.
- Entries defined by simple content files: title, number, image, description, URL, type (subdomain | external product). Adding Nimo later = one entry file + one image.
- Images are the page's only significant assets: compressed at build time (AVIF/WebP, responsive sizes) since static export skips Next's image server.

### 4. Latest
Auto-generated highlights: 4–6 compact rows — domain tag (`CODE` / `PHOTO`), title, date — each linking into its subdomain item. Sourced from build-time frontmatter scan.

### 5. About + Footer
Short narrative block (essay tone, a few sentences — the polymath story, not a résumé). Footer: GitHub, LinkedIn, Instagram, YouTube, email, colophon *"Designed & built from scratch by me"*, copyright.

**Explicitly excluded:** stats counters, awards, services list (designer-template conventions that don't fit).

## Visual direction

**Concept: "the index of a person"** — the typeset table of contents of someone's life. Editorial/print-inspired, typography-led, confident whitespace.

- **Typography:** characterful display serif for headings/index type (e.g. Fraunces), clean grotesque for body/labels. Small-caps letter-spaced section markers (`THE INDEX`, `LATEST`).
- **Color:** light = warm paper (soft cream, ink-black text); dark = warm near-black (not #000) with cream text. Single accent — burnt amber — used sparingly (hover states, index numbers, link underlines). System-preference default + manual toggle.
- **Motion (framer-motion):** one orchestrated load sequence (name → positioning line → index stagger). Scroll-triggered fades below. Index hover as described. Restrained otherwise.
- **Texture:** subtle paper-grain overlay on flat areas.

## Error handling / edge cases

- Ghost (unlaunched) Index entries render without links — no dead ends.
- Highlights feed with no content yet (before code./photo. exist): section hides entirely rather than rendering empty.
- Static export: no runtime failures possible beyond broken links; CI/build fails loudly if content frontmatter is malformed.

## Testing

- Build-time: content-schema validation (frontmatter parse errors fail the build).
- Visual: manual review of both themes, mobile + desktop breakpoints.
- Lighthouse pass (performance/a11y/SEO) before launch — static export should score high by default.

## Out of scope (future specs)

- `code.huzaifahtariq.com` (next project after hub ships)
- `photo.huzaifahtariq.com`
- Nimo landing page (separate thread entirely)
- Products dropdown (when a second product exists)
- Shop / auth / waitlist features
