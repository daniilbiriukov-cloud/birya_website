# BIRYA® — Engineering intelligence into business.

Website for **BIRYA**, an independent technology engineering & AI consultancy founded by Daniil Biriukov.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, Lenis, Recharts, Shiki and MDX.

Three languages (English, Slovenian, Russian), a light and a dark theme, one still gradient behind every page, dark green as the only accent.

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
| `npm run share:images` | Remakes the link preview pictures `public/og/{en,sl,ru}.jpg` from the running dev site |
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
| Founder portrait | `public/images/daniil-biriukov.jpg`, set in `site.founder` in `src/data/site.ts`. |
| LinkedIn / GitHub URLs | `site.socials` in `src/data/site.ts`. Empty entries are hidden, so no dead links appear. |
| Email address | `site.email` — `hello@birya.dev` is a proposed placeholder. |
| Site URL | `NEXT_PUBLIC_SITE_URL` (metadata, sitemap, Open Graph). |

---

## Languages

| Language | Address | Texts |
| --- | --- | --- |
| English (default) | `/about` | `src/data`, `src/content/articles` |
| Slovenian | `/sl/about` | `src/content/sl`, plus the `sl` entries described below |
| Russian | `/ru/about` | `src/content/ru`, plus the `ru` entries described below |

- **Short texts stand next to the component that shows them**, in an object `TEXT = { en, sl, ru }`. Client components read it with `useT(TEXT)` (`@/i18n/client`), server components with `getT(TEXT)` (`@/i18n/server`). A missing translation is a type error, so `npm run typecheck` finds it.
- **Long texts** (case studies, solutions, articles) have one file per language: `src/content/sl/…`, `src/content/ru/…`. An article without a translation is shown in English.
- **Links** use `Link` from `@/i18n/Link`; write `/about` and it leads to the same language.
- **Key words of a headline** stand between asterisks: `"Technology is valuable when it *solves something.*"`.
- **Routes** are thin: `src/app/(en)` and `src/app/[lang]` both render the pages from `src/views`. The switch in the header opens the same page, at the same place, in the other language.
- In Slovenian, abbreviations with an ending (API‑ji, ERP‑ja) use a non-breaking hyphen (U+2011), so they never split over two lines.

---

## Editing content

```
src/data/
  site.ts           headline, intro, e-mail, socials, portrait, menu names
  solutions.ts      the six capabilities
  projects.ts       six case studies: problem, solution, architecture, code, value
  technologies.ts   technologies with honest practice levels
  process.ts        how we work + principles
  about.ts          biography, timeline, education, expertise
  photos.ts         pictures: which one goes where, alt text
  sample/erp.ts     fictional ERP data used by the demos
src/content/articles/*.mdx            journal, English
src/content/{sl,ru}/                  translations of articles, case studies and solutions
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

Put translations under the same file name into `src/content/sl/articles` and `src/content/ru/articles`.

Reading time, table of contents (from `##` headings), related articles and the sitemap entry are generated automatically. Code is highlighted at build time with Shiki using a custom BIRYA theme and a bundled AL grammar.

### Adding a case study

Add an entry to `src/data/projects.ts` and its translations to `src/content/{sl,ru}/projects.ts`. Keep `classification` honest — use `"PROFESSIONAL WORK"` only for verified work. To attach an interactive demo, set `demo` to one of the existing ids or add a component and register it in `src/components/case-studies/CaseStudyDemo.tsx`.

---

## Architecture

```
src/
  app/
    (en)/                   English routes
    [lang]/                 the same routes for /sl and /ru
    global-not-found.tsx    404 for every address and language
    api/contact/route.ts    Resend endpoint
    fonts.ts viewport.ts sitemap.ts robots.ts manifest.ts icon.svg apple-icon.png
  views/          the pages themselves, shared by all languages
  i18n/           languages, Link, useT / getT, page metadata
  components/
    brand/        WolfMark, Wordmark, Logo, WolfConstruct
    layout/       Shell (everything around a page), Header, LangSwitch, ThemeToggle, Footer, Loader, SmoothScroll
    hero/         Hero, Emblems (the turning gears and the wolf inside the headline)
    home/         ValueProps, SystemMap, AutopilotSection, Philosophy, JournalTeaser
    live/         LivePanel and its canvas scenes: autopilot (home page), circuit (solutions page)
    solutions/    SolutionsExplorer + SVG illustrations
    case-studies/ WorkList, ProjectPreview (mini product UIs), CaseStudyDemo (lazy loader)
    diagrams/     ImportFramework, Ecosystem, DataPipeline, McpDiagram
    ai-demos/     AssistantSim (+ deterministic tool router), DocumentWorkflow
    analytics/    dashboards, fictional model, chart kit
    journal/      MDX renderer + components, ArticleCover, contents, reading progress
    contact/      ContactForm, ContactSection
    ui/           Button, Glide, Mark, Photo, Reveal, SectionHeader, Dropdown, Code (Shiki) …
  data/  content/  lib/  hooks/  styles/  fonts/
scripts/          share images, logo files, static export, picture sources
```

### Design system & themes

Everything is driven by CSS custom properties in `src/styles/globals.css`: `:root` holds the light theme, `[data-theme="dark"]` the dark one, and `@theme inline` maps them to Tailwind colours (`bg`, `elevated`, `sunken`, `line`, `fg`, `fg2`, `muted`, `accent`, `positive`, `negative`, `caution`, `warm` …). Components never hard-code colours, so one set of components serves both themes.

- **Colour** — black, white and grey carry the site. Green marks what matters: the chosen menu item, links, results. `--accent` for text and lines, `--accent-fill` for surfaces (with `--on-accent` on top); each theme has its own pair, both readable.
- **Marked words** — the key word of a headline is reversed out of a solid block (`ui/Mark.tsx`).
- **Menu and buttons** — the thumb behind the chosen item stretches towards the new one and settles (`ui/Glide.tsx`: menu, language, theme). Buttons fill with green from below while the label rolls over (`ui/Button.tsx`).
- **Key sentences** — in an article, wrap the one sentence of a section worth remembering in `<Key>…</Key>`.
- **Theme switch** — `src/lib/theme.ts`. A tiny inline script (`src/lib/boot-scripts.ts`) sets `data-theme` before first paint: dark by default, light if the visitor chose it (`localStorage["birya-theme"]`). With View Transitions the new theme opens as a disc from the switch; otherwise colours cross-fade.
- **Charts** — `src/components/analytics/ui.tsx` reads the `--viz-*` tokens for the active theme (`useChartColors`), so Recharts redraws in the right colours when the theme changes. The five categorical data colours were checked for colour-blind separation, chroma and contrast on both chart surfaces; the dark steps are selected, not inverted.
- **Code** — Shiki renders dual themes (`birya-light` / `birya-dark`) and CSS picks one, so code blocks switch with the site.

**Typography.** Headlines: Instrument Sans (Latin) and Onest (Russian, because Instrument Sans has no Cyrillic). Text: Inter. Small annotations: IBM Plex Mono. All are open fonts, self-hosted through `src/app/fonts.ts`; a visitor downloads only the parts their language needs.

### The backdrop

One still picture, made from the gradient chosen for the site: `src/styles/img/backdrop-{dark,light}.webp`, together about 20 KB. It is at full strength behind the home headline, quieter on inner pages, and steps back while you scroll, so text keeps its contrast (`--veil-top` and `@keyframes veil` in `globals.css`). A very light grain, part of the original, keeps the soft transitions free of steps; to remove it, delete `.backdrop::after`.

### Pictures

One series of still lifes rendered for BIRYA: graphite, metal, one green part, always the same light. No stock photos. Files are in `public/images/photos`, alt texts and placement in `src/data/photos.ts`, the 3D sources in `scripts/pictures`. To replace one, put a new file with the same name in place and update its alt text.

### Motion

The hero intro is pure CSS. Scroll reveals are CSS transitions started by one shared IntersectionObserver (`ui/Reveal.tsx`); hidden states apply only when scripts run. Page changes use React's `<ViewTransition>` (`components/layout/PageTransition.tsx`). Component transitions use Motion, smooth scrolling uses Lenis (off for reduced motion and touch). The native cursor is kept.

---

## Honesty by design

- All six case studies are labelled **CONCEPT / INDEPENDENT PROTOTYPE**; no clients, results, deployments or performance figures are claimed. Business value is described qualitatively, with "what we would measure".
- Every demo is labelled as simulated and runs on fictional sample data ("Arden Industrial", "Arden Group", "Meridian Group"). No employer data is used.
- The AI assistant is a deterministic router with Business Central–shaped responses — it shows concise execution logs, not private model reasoning, and write actions stop at an approval gate.
- Technology levels ("Applied professionally / Working knowledge / R&D") describe the founder's practice, not BIRYA production delivery. Adjust them in `src/data/technologies.ts`.

---

## Accessibility & quality

Semantic landmarks and heading order, skip link, visible focus states, keyboard-operable diagrams (SVG nodes are focusable buttons), ARIA listbox dropdowns, live regions for logs and results, reduced-motion support throughout, error boundary, designed 404, JSON-LD on articles, sitemap with language alternates, robots and share pictures.

© 2026 BIRYA. All rights reserved.
