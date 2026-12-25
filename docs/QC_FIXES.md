# QC fix list — apply ALL, exactly as written

New image assets already exist in `src/assets/covers/` (cover-resource-planning.jpg,
cover-bd-pipeline.jpg, cover-contractor-intelligence.jpg, cover-digital-reporting.jpg,
cover-3d-hero.jpg) and `public/og-default.jpg` is already replaced. Do not regenerate images.

1. Work covers: in each of the 4 MDX files in src/content/work/, point coverImage.src
   at the matching file in ../../assets/covers/ with accurate alt text (e.g. "Cover card
   for the Resource Planning System case study"). Remove any trailing inline
   `![Placeholder image ...]` renders from MDX bodies. Delete nothing else.

2. Play entry building-the-3d-camry-hero.mdx:
   a. Cover -> ../../assets/covers/cover-3d-hero.jpg, alt "The 3D hero scene live on
      tan.vnjcc.com: the car arriving with headlights on." Set any placeholder flag false.
   b. Fix the Camry/Mustang contradiction truthfully: the entry's story is that Tan first
      shipped a procedural low-poly 1986 Camry built in Three.js code, then a Blender GLB
      workflow, and TODAY the homepage runs a classic Mustang GLB (white stripes) with the
      Camry as fallback. Keep the title/slug as-is but make the body state this arc plainly
      (the git history in this repo is the source). Remove the TODO-TAN asking which car is
      live - we now know: Mustang. Keep date 2026-11-15 (matches the git history).

3. vintage-car-weekend.mdx: retitle to an honest short note about liking old cars (title
   e.g. "Old cars, mostly"), no promise of a weekend story. Keep `placeholder: true` (photos
   still pending), keep one TODO-TAN for Tan's own car story/photos.

4. DELETE src/content/play/keeping-an-old-motorcycle-running.mdx entirely (unverified bike).
   Check nothing links to it (grep the slug) and the build passes after deletion.

5. Homepage (src/pages/index.astro):
   a. Remove the "Beyond the screen" gallery section entirely (the placeholder billboard
      images and their captions, including the "1999 bike project" and watches claims).
      Remove now-unused imports of those placeholder images. Keep the rest of the page intact.
   b. Keep the interests chips but drop none - they are all verified.

6. Play index (src/pages/play/index.astro): rewrite the two intro lines around what
   actually exists: building things for the web (like the 3D hero) and classic cars.
   No watches, games, AI experiments, or side ventures.

7. Work index (src/pages/work/index.astro): change the SEO description to describe the four
   real case studies (analytics, reporting and planning systems built at work) - no "on the
   side" claim.

8. digital-reporting-systems.mdx: make the visible year read 2025–2026 (if the schema's
   `year` field is a number, add/use a display label the layout renders, or widen the schema
   to accept a string - smallest clean change wins). Cards and detail page must agree.

9. 404 page: add `<meta name="robots" content="noindex">` for the 404 route (BaseLayout
   prop or inline head slot - smallest clean change).

10. BaseLayout.astro: add `og:image:alt` and `twitter:image:alt` meta (default: "Portfolio
    of Nguyen Phuc Gia Tan"), plus og:image:width 1200 / og:image:height 630.

AFTER ALL CHANGES: run `npm run check` (must be 0 errors) and `npm run build` (must pass).
Fix anything you broke. Summarize files changed. Do not touch src/lib/ 3D code.
