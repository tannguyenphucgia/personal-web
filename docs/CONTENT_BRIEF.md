# Content brief — Tan's portfolio (tan.vnjcc.com)

Single source of truth for all real content. Replace placeholder copy with facts
from here. NEVER invent metrics, dates, employers, or project results that are
not in this file. Where a personal story or photo is needed and this file has
none, write a short honest stub and mark it `{/* TODO-TAN: ... */}`.

## Who

Nguyen Phuc Gia Tan ("Tan"). Ho Chi Minh City, Vietnam.
Business analytics & digital transformation guy at Haskoning (Maritime Vietnam).
Email for the site: tan.nguyenphucgia@gmail.com
LinkedIn: linkedin.com/in/npgiatan
GitHub: github.com/tannguyenphucgia

## Tone

Professional but fun. Plain language, first person, a little dry humor.
Absolutely NOT: hustle-guru, buzzwords, "passionate about leveraging synergies",
fake inspirational quotes. He builds useful things and likes old cars. That's
the voice. Short sentences win.

## Career (for About page + timeline)

- 2020–2024 — University of Economics Ho Chi Minh City (UEH), Bachelor of
  Business Administration.
- Jul 2024 – Apr 2025 — Hoa Sen Group, Management Trainee. Rotated through
  Business Development, Sales, and PR & Communications. Built a Power BI model
  of 2 years of sales across 415+ nationwide branches for KPI tracking and
  leadership review; it stayed in use after his rotation.
- May 2025 – Sep 2026 — Haskoning, Data Analyst, Industry & Buildings Vietnam.
  Standardized digital project reporting (Coca-Cola, Heineken and other
  industrial projects) with Power BI; built a company-wide web-based Resource
  Planning System; reengineered timesheet collection into a SharePoint
  workflow; designed a Contractor Intelligence System covering 200+ vendors.
- Sep 2026 – now — Haskoning, Business Analytics & Digital Transformation,
  Maritime Vietnam. Owns resource planning and workforce analytics; builds
  project & commercial finance analytics and management reporting; automates
  manual reporting steps.

Skills: Power BI (data modelling, DAX, Power Query), Excel, SharePoint
workflows, KPI design, data-process design. English TOEIC 970/990.
Certs: Microsoft Business Analyst Professional Certificate; Statistics for
Business Analytics and Data Science.

## Work case studies (4 entries, replace existing work MDX)

1. **Resource Planning System** (2025) — slug: resource-planning-system
   Company-wide web-based tool covering 20+ projects across 7 departments.
   Integrates planned vs actual hours, overtime, overbooking, vacancies,
   capacity and planning gaps. First structured workforce-data process at the
   office: department heads got one source of truth for utilization and
   project demand. Also reengineered the timesheet collection behind it into a
   SharePoint workflow with automated transformation logic.

2. **BD Pipeline Management System** (2026) — slug: bd-pipeline
   Designed the source input structure and the Power BI reporting layer for
   business-development pursuits. Management can prioritize pursuits by
   weighted revenue, phase, urgency, award date and follow-up status.

3. **Contractor Intelligence & Pre-Qualification** (2026) — slug:
   contractor-intelligence
   Evaluation and benchmarking framework assessing 200+ vendors on financial,
   operational, reference and performance criteria, for procurement and risk
   decisions. Result: consistent vendor comparison against project-specific
   risk and capability.

4. **Digital Project Reporting** (2025–2026) — slug: digital-reporting-systems
   Replaced manual project reports with structured Power BI workflows for
   large industrial builds (Coca-Cola, Heineken, Spectre, Mascot). Standard
   layouts, documented data definitions, less copy-paste, fewer errors.

Keep case studies at CV level of detail — no client financials, no internal
numbers beyond what is written here (the site is public).

## Play section (cars are REAL — lean in)

1. Keep/rewrite a cars entry: Tan genuinely loves cars, especially classic
   ones (the site hero is a 1986 Toyota Camry he had built in 3D). Honest
   short piece; mark TODO-TAN where his own car stories/photos should go.
2. NEW entry: "Building the 3D Camry hero" — the story of this site's own
   hero: a procedural low-poly 1986 Camry in Three.js, drift physics on a
   spline, tyre smoke, scroll-triggered departure, later a Blender GLB
   version. Source material: PROGRESS.md in the repo root. This one is fully
   real — write it with detail and pride, lightly self-aware.
3. Cut entries that are pure fiction (generative sketch, prototype game) OR
   reduce to drafts only if removal breaks the build.

## Site metadata

- Domain: https://tan.vnjcc.com (astro.config.mjs `site`, robots.txt sitemap).
- Site title: "Tan Nguyen" or "Tan builds things" style — writer's choice,
  keep it unpretentious.
- Update src/data/site.ts: name, role, email, LinkedIn, GitHub above.

## Hard rules

- Do NOT touch the 3D hero code (src/lib/*.ts, HeroCar3D.vue) or styles/layout
  components unless a content change strictly requires it.
- After changes, `npm run check` and `npm run build` must pass.
- Do not add npm dependencies.
