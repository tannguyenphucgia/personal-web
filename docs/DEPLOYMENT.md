# Deployment

This is a fully static site. There is no server, database or auth. Any static host works. Nothing here has been deployed yet.

## Requirements

- Node.js 22 LTS or newer (`engines` in `package.json` is `>=22.23.4`)
- npm (the lockfile is `package-lock.json`)
- Git

## Local commands

```bash
npm install
npm run dev       # local dev server at http://localhost:4321
npm run check     # Astro + TypeScript diagnostics
npm run build     # static output in dist/ (includes sitemap-index.xml)
npm run preview   # serve dist/ locally
```

## Before going live

1. Replace the placeholder domain in `astro.config.mjs` (`site`) and `public/robots.txt` (sitemap URL).
2. Set the real GitHub URL in `src/data/site.ts`.
3. Replace placeholder copy, years, statuses and images. Set `placeholder: false` on content once it is real.
4. Run `npm run check` and `npm run build`, then review `dist/`.

## Cloudflare Pages (recommended, free tier)

- Framework preset: Astro
- Build command: `npm run build`
- Build output directory: `dist`
- Node version: set `NODE_VERSION` to `22` (or newer LTS) in the project's environment variables

## GitHub Pages (alternative)

Use a GitHub Actions workflow that runs `npm ci` and `npm run build`, then publishes `dist/`. If the site is served from a sub-path (`https://<user>.github.io/<repo>/`), set `base` in `astro.config.mjs`.

## Cost

Both options are free within their standard limits. Nothing here needs a paid service, and no paid infrastructure has been provisioned.
