# BIRYA® — Engineering intelligence into business.

Website and BIRYA LAB for **BIRYA**, an independent technology engineering & AI consultancy founded by Daniil Biriukov.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger, Motion (Framer Motion), Lenis, OGL (custom GLSL), Recharts, Shiki and MDX.

Visual identity 2.0: a warm monochrome system with a full light/dark theme and an interactive generative gradient as the signature.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Requires Node.js 20.9+ (tested on Node 22).

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` | TypeScript check |
| `npm run export:static` | Static export to `./out` without the contact API (for static hosts) |
| `npm run brand:assets` | Regenerates the SVG logo files in `public/brand` and `src/app/icon.svg` |

---

## Contact form (Resend)

The form posts to `src/app/api/contact/route.ts`, which validates input server-side, checks a honeypot field and a minimum fill time, applies a basic per-IP rate limit and sends the enquiry through [Resend](https://resend.com).

1. Create a Resend account and **verify your sending domain** (e.g. `birya.dev`).
2. Create an API key.
3. Copy `.env.example` to `.env.local` (or set the variables in your host):

```bash
RESEND_API_KEY=re_xxxxxxxx
CONTACT_TO_EMAIL=hello@birya.dev
CONTACT_FROM_EMAIL="BIRYA Website <website@birya.dev>"
NEXT_PUBLIC_SITE_URL=https://birya.dev
```

**If any of the three email variables is missing, the endpoint returns `503 not_configured`** and the form tells the visitor plainly that the message was *not* sent, offering the direct email address instead. Nothing pretends to send. The static export behaves the same way (it has no API route).

The rate limiter is in-memory (per server instance). For high traffic, swap it for a shared store such as Upstash Redis.

---

## Deploy

**Vercel (recommended):** import the repository, add the environment variables above, deploy. The contact route runs as a serverless function; every other page is statically generated.

**Static hosting (Netlify Drop, S3, GitHub Pages at a domain root):** run `npm run export:static` and upload `./out`. The site expects to be served from the domain root.

---

## Things to fill in

| What | Where |
| --- | --- |
| Founder portrait | Add e.g. `public/images/daniil-biriukov.jpg`, then set `site.founder.portrait` in `src/data/site.ts`. Until then a designed placeholder frame is shown. |
| LinkedIn / GitHub URLs | `site.socials` in `src/data/site.ts`. Empty entries are hidden, so no dead links appear. |
| Email address | `site.email` — `hello@birya.dev` is a proposed placeholder. |
| Site URL | `NEXT_PUBLIC_SITE_URL` (metadata, sitemap, Open Graph). |

---

## Editing content

All content is data or MDX — no copy is buried in components.

```
src/data/
  site.ts           name, taglines, email, socials, portrait, navigation
  solutions.ts      the six capabilities (copy, stack, examples, architecture)
  projects.ts       six case studies: problem, solution, architecture, code, value
  technologies.ts   tech ecosystem with honest practice levels
  process.ts        engineering process + philosophy principles
  about.ts          biography, timeline, education, expertise
  lab.ts            BIRYA LAB experiments + lab journal notes
  sample/erp.ts     fictional ERP dataset used by the demos
src/content/articles/*.mdx   journal articles
```

### Writing an article

Create `src/content/articles/my-slug.mdx`:

```mdx
---
title: "Article title"
date: 2027-01-15
category: Integration
excerpt: "One or two sentences for cards and SEO."
tags: [APIs, ERP]
---

## First section
Text, lists, tables, and fenced code blocks (al, python, typescript, json, sql, dax, powerquery, http, bash, yaml).

<FlowDiagram steps={["Source", "Staging", "Validation"]} highlight={[1]} caption="Optional caption" />
<Callout title="Note">Highlighted aside.</Callout>
```

Reading time, table of contents (from `##` headings), related articles and the sitemap entry are generated automatically. Code is highlighted at build time with Shiki using a custom BIRYA theme and a bundled AL grammar.

### Adding a case study

Add an entry to `projects` in `src/data/projects.ts`. Keep `classification` honest — use `"PROFESSIONAL WORK"` only for verified work. To attach an interactive demo, set `demo` to one of the existing ids or add a component and register it in `src/components/case-studies/CaseStudyDemo.tsx`.

---

## Architecture

```
src/
  app/                      routes (App Router)
    page.tsx                homepage
    solutions/ work/[slug]/ about/ journal/[slug]/ contact/
    lab/ lab/[slug]/ lab/journal/ brand/
    api/contact/route.ts    Resend endpoint
    sitemap.ts robots.ts manifest.ts opengraph-image.tsx icon.svg apple-icon.png
  components/
    brand/        WolfMark, Wordmark, Logo, WolfConstruct (line/node assembly)
    shaders/      GradientBackground (signature), ShaderCanvas (OGL), GLSL programs
    layout/       Header (+ ThemeToggle, mobile menu), Footer, Loader, SmoothScroll, PageHeader
    hero/         Hero on the generative gradient
    home/         ValueProps, SystemMap (layered capabilities), Philosophy, LabTeaser, JournalTeaser
    solutions/    SolutionsExplorer (expandable editorial rows) + SVG illustrations
    case-studies/ WorkList, ProjectPreview (mini product UIs), CaseStudyDemo (lazy loader)
    diagrams/     ImportFramework, Ecosystem, DataPipeline, McpDiagram
    ai-demos/     AssistantSim (+ deterministic tool router), DocumentWorkflow
    analytics/    BusinessDashboard, ExecutivePlatform, HrDashboard, DataIntelligence,
                  business-data (fictional model), ui (theme-aware chart kit), charts
    lab/          ErpIntelligence, WorkflowEditor, GenerativeGallery, ExperimentPreview …
    journal/      MDX renderer + components, ArticleCover, TOC, reading progress
    contact/      ContactForm (custom accessible listbox), ContactSection
    ui/           Reveal, MagneticButton, SectionHeader, FlowSteps, Dropdown, Code (Shiki), JsonView …
  data/  content/  lib/  hooks/  styles/  fonts/
```

### Design system & themes

Everything is driven by CSS custom properties in `src/styles/globals.css`: `:root` holds the light theme, `[data-theme="dark"]` the dark one, and `@theme inline` maps them to Tailwind colours (`bg`, `elevated`, `sunken`, `line`, `fg`, `fg2`, `muted`, `accent`, `positive`, `negative`, `caution`, `warm` …). Components never hard-code colours, so one set of components serves both themes.

- **Palette** — warm white `#F7F7F4`, white, light grey `#EAEAE7`, stone `#C9C9C4`, medium grey `#858680`, graphite `#353633`, charcoal `#20211F`, near-black `#111210`. Colour lives in the gradient (`--g-base`, `--g-1` … `--g-6`: pearl, silver, lavender, pale blue, beige, blue-grey), not in the UI.
- **Theme switch** — `src/lib/theme.ts`. A tiny inline script (`src/lib/boot-scripts.ts`) sets `data-theme` before first paint from the saved choice (`localStorage["birya-theme"]`) or, on a first visit, from the OS setting — so there is no flash. Switching uses the View Transitions API where available (a short cross-fade class otherwise). While no choice is saved, the site follows OS changes live.
- **Charts** — `src/components/analytics/ui.tsx` reads the `--viz-*` tokens for the active theme (`useChartColors`), so Recharts redraws in the right colours when the theme changes. The five categorical data colours were checked for colour-blind separation, chroma and contrast on both chart surfaces; the dark steps are selected, not inverted.
- **Code** — Shiki renders dual themes (`birya-light` / `birya-dark`) and CSS picks one, so code blocks switch with the site.

**Typography.** The brief specifies General Sans or Satoshi for headlines. Their licence/download (Fontshare) couldn't be fetched from the build environment, so **Instrument Sans** (OFL) is used as the stand-in, with Inter for body text and IBM Plex Mono for small annotations — all self-hosted via `next/font/local`, no external requests. To switch: download General Sans (or Satoshi) from fontshare.com, add the variable `woff2` to `src/fonts/`, and point the `display` font in `src/app/layout.tsx` at it (the comment there shows how). Nothing else changes, because components use `font-display`.

### The signature gradient

`GradientBackground` paints a CSS fallback first, then lazily mounts `ShaderCanvas` with the `PEARL` program from `src/components/shaders/programs.ts` when the section approaches the viewport. The shader blends five soft colour fields through a double domain warp and slow fbm noise. The pointer is followed with inertia (`follow`), so the cursor nudges the whole composition rather than dragging a spotlight; a smoothed velocity adds a gentle swirl. Colours come from the theme tokens and cross-fade when the theme changes. Grain is a static CSS SVG-noise overlay (`.grain`) — fine, monochrome and flicker-free.

Performance: reduced render resolution with a capped pixel ratio (lower on mobile, where the composition drifts on its own), rendering pauses off-screen and in background tabs, a single still frame under `prefers-reduced-motion`, the CSS fallback when WebGL is unavailable, and the GL context is released on unmount. It is used on the homepage hero, one statement band, the Lab intro and closing band, the contact section and the 404 page — not behind every section.

### Motion

Hero intro is pure CSS (first paint is already choreographed, works without JS). Scroll reveals use GSAP ScrollTrigger; component transitions use Motion; smooth scrolling uses Lenis (disabled for reduced motion and touch). A custom cursor was intentionally **not** added: it would not improve usability, so the native cursor is kept.

---

## Honesty by design

- All six case studies are labelled **CONCEPT / INDEPENDENT PROTOTYPE**; no clients, results, deployments or performance figures are claimed. Business value is described qualitatively, with "what we would measure".
- Every demo is labelled as simulated and runs on fictional sample data ("Arden Industrial", "Arden Group", "Meridian Group"). No employer data is used.
- The AI assistant is a deterministic router with Business Central–shaped responses — it shows concise execution logs, not private model reasoning, and write actions stop at an approval gate.
- Technology levels ("Applied professionally / Working knowledge / R&D") describe the founder's practice, not BIRYA production delivery. Adjust them in `src/data/technologies.ts`.
- Lab status values are illustrative interface elements and say so.

---

## Accessibility & quality

Semantic landmarks and heading order, skip link, visible focus states, keyboard-operable diagrams (SVG nodes are focusable buttons), an accessible connections editor for the workflow simulator, ARIA listbox dropdowns, live regions for logs and results, reduced-motion support throughout, error boundary (`app/error.tsx`), designed 404, JSON-LD on articles, sitemap, robots and Open Graph image.

© 2026 BIRYA. All rights reserved.
