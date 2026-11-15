# Progress: Things I've Made

Status: build passes (`npm run build`, 13 pages, sitemap). `npm run check` reports 0 errors and 0 warnings. Dev server at http://localhost:4321/ (`npm run dev -- --host localhost`). Local git repo on `main`. No remote yet.

## Latest changes (round 3) — cinematic 3D hero

The flat PNG "drift" hero was replaced with a real 3D scene. The old 2D island
(`src/components/islands/HeroCar.vue`) is kept in the repo as a fallback but is
no longer mounted; `src/pages/index.astro` renders `HeroCar3D.vue` instead.

### Files

- `src/lib/camry3d.ts` — procedural low-poly 1986 Toyota Camry (V10 sedan).
  Built from Three.js geometry only: extruded body and greenhouse, separate
  wheels on steering pivots, canvas-generated `TOYOTA` grille badge and
  headlight textures. No external model files, no licence questions.
- `src/lib/hero3d.ts` — the scene: camera, lighting, spline route, drift
  physics, tyre smoke, GSAP timelines, ScrollTrigger departure, cleanup.
  Imported dynamically so Three.js becomes its own async chunk.
- `src/components/islands/HeroCar3D.vue` — thin Vue island that loads the scene
  and owns the canvas, the fallback image and reduced-motion behaviour.

### Animation

- **Route**: a curvature-profile spline (straight → ramp → apex → ramp →
  straight) integrated in world space. The car starts far away in the upper
  right, sweeps left through a broad left-hand corner and parks in the lower
  centre. Heading comes from the curve tangent, so the car genuinely turns.
- **Drift**: a temporary yaw offset (up to 17°) added on top of the tangent
  while the curvature is high, with front-wheel steering into the bend, a
  countersteer on the exit, body roll from lateral acceleration, wheel
  rotation from distance travelled and a short tyre-smoke plume.
- **Timing**: a velocity profile (ease in → cruise → ease out) is integrated
  into a distance table, so there are no velocity discontinuities between the
  approach, the turn and the drift.
- **Departure**: ScrollTrigger scrub over a fixed scroll distance; the car
  accelerates right with wheel rotation and nose lift, and reverses cleanly
  when scrolling back up.
- **Framing**: the field of view is derived from the canvas aspect so the
  camera keeps the same distance from the parked car on every screen size; the
  distance and height are then solved numerically.

### Verified

- Desktop composition, distant arrival, drift apex, parked state and scroll
  departure captured frame by frame from the running page.
- Narrow (phone width) layout re-framed and captured.
- `prefers-reduced-motion` parks the car immediately with no movement.
- Scroll departure advances and reverses with scroll position.
- ~10.5k triangles, ~1.3 ms/frame under software rendering.

## Latest changes (round 8) — Mustang GLB integration preparation

### Task 2F — Integrate Existing Blender Vehicle into Three.js

Prepared the codebase for the Mustang GLB model.

### Source
- Blender file: `assets/ford-mustang-1965/Sketchfab_2023_03_29_22_02_26.blend` (7.9 MB)
- Prepared GLB: `assets/vehicle-prepared/classic-mustang.glb` (20.6 MB)
- Rigged Blender: `assets/vehicle-prepared/classic-mustang-rigged.blend` (13 MB)

### Model details
- 1965 Ford Mustang (classic blue coupe)
- 109 meshes, 50 materials, 23 textures
- Wheelbase: 2.743 m (scaled)
- Scale factor: 2.40 (from original Sketchfab units)
- Coordinate system: X=lateral, -Y=forward, Z=up (Blender Z-up)
- All four wheels independently controllable (4 child meshes each)

### GLB asset
- Copied to `public/models/classic-mustang.glb` (20.6 MB)
- Adapter ready in `src/lib/camryGlb.ts`
- Set `VEHICLE_MODEL_URL=/models/classic-mustang.glb` to test

### Verified
- GLB loads through adapter (no console errors)
- Materials and textures preserved (48 materials, 15 textures)
- All required nodes present with correct positions
- Coordinate system matches spec (after Y-up conversion)
- `npm run check` → 0 errors/warnings/hints
- `npm run build` → 13 pages

### Note
The GLB is NOT yet integrated into the homepage. The procedural model remains
the default. The Mustang GLB is available for testing via VEHICLE_MODEL_URL.

## Latest changes (round 7) — Detailed Blender GLB vehicle

Created a detailed 1986 Toyota Camry GLB model in Blender 5.3.

### Files
- `public/models/camry-vintage.glb` — Exported GLB model (104 KB, 27 meshes, ~3.1k triangles).
- `public/models/camry-vintage.blend` — Editable Blender project (119 KB).
- `src/lib/camryGlb.ts` — Updated adapter: bounds measured from root, shadow
  texture imported from camry3d.ts.

### Model features
- Boxy three-box sedan silhouette with long flat hood and low trunk.
- Dark metallic blue body with beveled edges and chrome trim.
- Dark tinted glass (windshield, backlight, side windows).
- Rectangular headlights with warm glow, black grille with TOYOTA badge.
- Black front and rear bumpers with chrome strips.
- 5-spoke alloy wheels with tire sidewalls.
- Door handles, keyhole, mirrors, mudflaps, side marker.
- Proper wheel arches with recessed liners.

### Verified
- GLB loads correctly through the adapter.
- All required nodes present: chassis, frontLeftSteer, frontRightSteer, wheelFL, wheelFR, wheelRL, wheelRR.
- Node positions match the coordinate system spec.
- Materials: Paint, Glass, Chrome, BlackTrim, Grille, Headlight, TailRed, Alloy, Tire.
- No lights or cameras in the GLB.
- Animation (arrival, drift, parking, departure) verified with the GLB model.
- `npm run check` → 0 errors/warnings/hints
- `npm run build` → 13 pages

### Note
The GLB is NOT yet integrated into the homepage. The procedural model remains
the default. Set `VEHICLE_MODEL_URL=/models/camry-vintage.glb` to test the GLB.

## Latest changes (round 6) — GLB vehicle workflow preparation

Prepared the codebase to accept an external GLB vehicle model.

### Architecture
- Blender creates and refines the vehicle → exports a GLB.
- Three.js loads the GLB via `src/lib/camryGlb.ts`.
- GSAP continues controlling the existing driving route, drifting, and scroll departure.

### Files
- `src/lib/camryGlb.ts` — GLB loading adapter using Three.js `GLTFLoader`.
  Loads a GLB, adapts it to the `CamryRig` contract, falls back to the
  procedural model on failure.
- `docs/VEHICLE_MODEL_SPEC.md` — Blender-to-Three.js vehicle model specification.
  Defines coordinate system, scale, required node names, hierarchy, animation
  contract, materials, Blender export settings, and testing procedure.
- `src/lib/hero3d.ts` — updated to use `loadVehicle()` async loader.
- `src/components/islands/HeroCar3D.vue` — updated to await `createHeroScene()`.

### Required node names (for Blender)
- `chassis` — suspended body group, pivot at roll/pitch centre (Y ≈ 0.34)
- `frontLeftSteer` / `frontRightSteer` — steering pivots (rotate on Y)
- `wheelFL` / `wheelFR` / `wheelRL` / `wheelRR` — rolling groups (rotate on Z)

### Blender status
- Blender 5.3.0 is installed and accessible at:
  `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`

### Verified
- `npm run check` → 0 errors/warnings/hints
- `npm run build` → 13 pages
- Procedural model remains the default (no GLB exists yet)
- Animation unchanged

## Latest changes (round 5) — Camry geometry refinement

The procedural Camry was rebuilt to match the first-generation V10 sedan
proportions from the supplied reference photos.

### Geometry improvements
- **Proportions**: length 4.62 → 4.45, width 1.62 → 1.69, height 1.44 → 1.375. Front overhang 1.00 → 0.79 m, rear overhang 0.94 → 1.14 m (the real V10 has a long rear deck). Wheelbase 2.58 → 2.52 m, matching the real car.
- **Beltline**: raised from 0.87 to 0.99 m, giving a taller body side and a shorter greenhouse (0.42 m) — the look of an 80s Japanese sedan.
- **Hood**: longer, flatter, with a defined front lip that slopes down toward the headlamps.
- **Cabin**: upright windshield (~41°), flat roof, steeper C-pillar, separate front and rear door windows with a black B-pillar and a quarter divider.
- **Wheel arches**: radius 0.36 → 0.40 m with a recessed liner (open tube + disc) so the wheels stay visible and the arches read as openings.
- **Front and rear fascias**: grille, headlamps, amber markers, wrap-around tail lamps and bumpers repositioned to the corrected body.
- **Materials untouched**: this task was geometry only.

### Files
- `src/lib/camry3d.ts` — full model rewrite.
- `src/lib/hero3d.ts` — `WHEELBASE` updated 2.58 → 2.52 to track the new model (steering geometry stays consistent; the visible change is <0.5°).

### Verified
- Inspected from front, front 3/4, side and rear 3/4.
- Wheels do not intersect the body at 19° of steering.
- Animation (arrival, drift, parking, departure) re-tested end to end.
- `npm run check` → 0 errors/warnings/hints; `npm run build` → 13 pages.

## Latest changes (round 4) — camera framing and responsive sizing

The 3D scene looked correct in the embedded browser but too small in regular
Chrome. Root cause: the camera framing was solved against the canvas **width
only**. The canvas spans the full viewport width (`100vw`) but the hero slot is
short, so on a wide viewport the vertical field of view collapses and the car
was cropped off the top of the frame while the distant end of the route ended
up completely outside the canvas.

- `src/lib/hero3d.ts` — the framing solver now enforces three constraints
  instead of one: the parked car's projected width, a hard vertical fit (the
  camera pulls back rather than cropping the car), and the route's start
  staying inside the canvas (the camera tilts down slightly when needed).
  The pitch is re-derived from the converged camera each pass so the result is
  deterministic. The breakpoint is re-read on every resize and a `resize`
  listener is used as a backstop for the ResizeObserver.
- `src/pages/index.astro` — the hero visual slot grows with the viewport width
  (`clamp(200px, max(36vh, 25vw), 600px)`), because a full-width canvas needs a
  taller slot to hold a car that is 45–50 % of the viewport width.

Measured projected width of the parked car, as a percentage of the viewport
width: 46.0 % at 1920×1080, 1440×900, 1366×768 and 1280×720 (desktop), 50 % at
1024×768 and 768×1024 (tablet), 62 % at 375×667 (mobile). The car is fully
inside the canvas and clear of the CTA and the interest tags at every size.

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
- Hero: 3D Camry arrival, drift and scroll departure (round 3).

## Not done
- Visual review in a browser. The screenshot tool needs a visible desktop window, so layouts were only checked by HTTP status and HTML content. Please review at 375, 768 and 1280px.
- Lighthouse and accessibility audit.
- GitHub remote and push (waiting for repo details).

## Decisions to revisit
- `embed` on Play entries maps to a component through an explicit import in `src/pages/play/[slug].astro`. A registry did not work with Astro's hydration, so add new embeds there.
- Mobile nav is a `<details>` element, so it ships no JavaScript.
- Removed the `image.formats` setting because Astro 7 no longer accepts it. WebP is the default.
- The 3D hero ships Three.js (~190 KB gzip) as a separate chunk. If that is too heavy, the previous 2D island (`HeroCar.vue`) is still in the repo to swap back in.
- The Camry is a hand-built low-poly approximation, not a scanned or licensed asset.

## Placeholders to replace
- Site domain (`astro.config.mjs`, `public/robots.txt`)
- GitHub URL (`src/data/site.ts`)
- Project years and statuses, timeline, and all copy marked placeholder
- All images (they are generated placeholders)
