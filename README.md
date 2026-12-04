# Abdussamad Yisau — Portfolio

Personal portfolio site, live at [abdussamadyisau.xyz](https://abdussamadyisau.xyz/). Built with Next.js (pages router) and Tailwind CSS, with content and live data pulled from Sanity, Spotify, and Strava.

## What's on the page

- **Selected Work**: project cards managed in a dedicated Sanity project (`studio/`), with a bundled fallback list in `data/projects.js`.
- **Experience**: a role timeline.
- **Live interests**:
  - a Spotify card showing the current or most recent track, the last four listens, and an embedded player
  - a running panel that shows Strava API totals or the official Strava embed
  - "Through my lens", a photo journal served from Sanity
- **Extras**: light/dark appearance menu, a Lagos clock, a custom cursor, and branded social preview metadata.

## Project structure

| Path | Purpose |
| --- | --- |
| `pages/index.js` | The single portfolio page (server-rendered) |
| `pages/api/` | API routes: `projects`, `pictures`, `spotify`, `strava`, `sitemap`, `og` |
| `components/` | UI sections and cards |
| `lib/` | Data-fetching logic for Sanity, Spotify, and Strava, with `node:test` suites |
| `studio/` | Standalone Sanity Studio for Selected Work (separate `package.json`) |
| `scripts/` | Local OAuth helpers and the social-preview image generator |
| `docs/` | Setup guides for content and integrations |

## Getting started

Requires **Node 26** (see `.nvmrc`; `nvm use` picks it up). Other major versions are unsupported.

```bash
nvm use
npm ci
cp .env.example .env.local   # then fill in the values you need
npm run dev
```

Open http://localhost:3000. Every integration is optional. Without credentials, the page falls back to bundled projects, the Strava embed, or quiet empty states.

### Environment variables

See `.env.example` for the full list. Server-only secrets (Spotify, Strava, Upstash Redis) must **never** use a `NEXT_PUBLIC_` prefix.

| Group | Variables |
| --- | --- |
| Spotify | `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` |
| Strava embed (public) | `NEXT_PUBLIC_STRAVA_PROFILE_URL`, `NEXT_PUBLIC_STRAVA_EMBED_URL` |
| Strava API card | `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`, `STRAVA_ATHLETE_ID`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `STRAVA_PUBLIC_STATS_ENABLED` |
| Photo journal (Sanity) | `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` |
| Selected Work (Sanity) | `SANITY_WORK_PROJECT_ID`, `SANITY_WORK_DATASET` |

Refresh tokens are written to `.env.local` by the local helpers `node scripts/connect-spotify.mjs` and `node scripts/connect-strava.mjs`. Full walkthroughs are in [docs/integrations.md](docs/integrations.md) and [docs/sanity-projects.md](docs/sanity-projects.md).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm test` | Unit tests for `lib/` via `node --test` |
| `npm --prefix studio run dev` | Run Sanity Studio locally (http://localhost:3333) |
| `npm --prefix studio run build` | Build the Studio |
| `npm --prefix studio run deploy` | Deploy the Studio to Sanity hosting |
| `node scripts/generate-social-preview.mjs` | Regenerate `public/social-preview.png` |

## Before pushing

```bash
npm run lint && npm test && npm run build
npm --prefix studio run build
npm audit && npm --prefix studio audit
```

`next build` fails if the installed Next.js version has a known security advisory. Fix it by upgrading `next` and `eslint-config-next` together to a patched release.

The `overrides` in both `package.json` files pin patched transitive dependencies while their parents still request vulnerable versions. Revisit them when updating Satori or Sanity. Do not run `npm audit fix --force`, because it downgrades Sanity.

## Deployment

Deployed on Vercel with Node 26 (set by `engines` in `package.json`). Add the server-side variables above to the Production (and optionally Preview) environment, then redeploy. `NEXT_PUBLIC_*` values are baked in at build time. Content published in Sanity appears without a rebuild.
