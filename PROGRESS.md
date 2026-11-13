# Progress: Things I've Made

Status: first full build passes (`npm run build`, 12 pages, sitemap). `npm run check` reports 0 errors and 0 warnings. Local git repo initialized on `main`. No remote yet.

## Done
- Project setup: Astro 7, Vue 3, MDX, sitemap, self-hosted Inter and Instrument Serif (latin subset, only the weights used), TypeScript strict.
- Design tokens, base and global styles, reveal and sticky-header script.
- Layouts: `BaseLayout` (SEO, Open Graph, Twitter card, skip link), `CaseStudyLayout` (reused by Work and Play detail pages).
- Components: `Header` (desktop nav, mobile `<details>` menu), `Footer`, `StatusBadge`, `ProjectCard`, `PlayEntryCard`, Vue island `PlaceholderExperiment.vue`.
- Pages: `/`, `/work`, `/work/[slug]`, `/play`, `/play/[slug]`, `/about`, `404`.
- Content: 3 Work MDX and 4 Play MDX, all `placeholder: true`.
- Placeholder images (generated) in `src/assets/placeholders/` and `public/og-default.jpg`.
- Docs: `docs/DEPLOYMENT.md`.
- Git installed (2.56) at `%LOCALAPPDATA%\Programs\Git`. Not yet on PATH in existing shells.

## Not done
- Visual review in a browser. The screenshot tool needs a visible desktop window, so layouts were only checked by HTTP status and HTML content. Please review at 375, 768 and 1280px.
- Lighthouse and accessibility audit.
- GitHub remote and push (waiting for repo details).

## Decisions to revisit
- `embed` on Play entries maps to a component through an explicit import in `src/pages/play/[slug].astro`. A registry did not work with Astro's hydration, so add new embeds there.
- Mobile nav is a `<details>` element, so it ships no JavaScript.
- Removed the `image.formats` setting because Astro 7 no longer accepts it. WebP is the default.

## Placeholders to replace
- Site domain (`astro.config.mjs`, `public/robots.txt`)
- GitHub URL (`src/data/site.ts`)
- Project years and statuses, timeline, and all copy marked placeholder
- All images (they are generated placeholders)
