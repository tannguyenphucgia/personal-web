# Progress: Things I've Made

Status: build passes (`npm run build`, 13 pages, sitemap). `npm run check` reports 0 errors and 0 warnings. Dev server at http://localhost:4321/ (`npm run dev -- --host localhost`). Local git repo on `main`. No remote yet.

## Latest changes (round 2)
- Palette: navy `#0F1B3D` is the site background, white `#FFFFFF` is the text, orange `#FF7A2F` is the accent. Replaces the original cream palette, at your request.
- Homepage hero moved onto a navy band with white text, orange italic accent word and an orange pill button, following the Tab-style layout you referenced.
- Header brand now reads "Tan Nguyen". The site name "Things I've Made." remains for SEO and titles.
- Work page: line break in the intro, a fourth placeholder project (Team Intake Tracker), and a three-up carousel with previous and next arrows. Shows one project on mobile and two on tablet.
- Placeholder images regenerated in the new palette.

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
