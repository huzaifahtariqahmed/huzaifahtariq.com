# huzaifahtariq.com

Personal hub-and-spoke site. Monorepo:

- `apps/hub` — huzaifahtariq.com (live)
- `apps/code`, `apps/photo` — future subdomain sites
- `packages/ui` — shared design tokens

## Develop

```
corepack enable && pnpm install
pnpm dev            # all apps
pnpm --filter hub dev
```

## Content updates

- Index entries / nav: `apps/hub/content/entries/*.json` (flip `status` to `live` + set `url` when a destination ships)
- Copy, socials, email: `apps/hub/content/site.json`
- Images: drop sources in `apps/hub/content/images-src/` (replacing the placeholder file of the same name), run `pnpm --filter hub images`, commit — the guard makes this safe now
- Push to `main` → Render auto-deploys (~2 min)

## Deploy

Render Static Site via `render.yaml`. Publishes `apps/hub/out`.
