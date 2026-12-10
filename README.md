# Furtu website

The public website for **Furtu Export and Import Food Material Wholesale Trading PLC**: coffee, tea and food, export and import. It has a product catalog with filters and search, a page per product with a quote form, an export calendar, the Djibouti logistics route, a buyer FAQ, and contact and newsletter forms. The opening screen is a 3D coffee sack (three.js) that the camera moves into as you scroll.

All words, photos, products and settings come from the [Furtu API](https://github.com/furtucompany/backend) and are edited in the [admin](https://github.com/furtucompany/admin). This app has no database and no secrets apart from the shared cache-refresh key.

| Repo | What |
|---|---|
| [backend](https://github.com/furtucompany/backend) | API, PostgreSQL, photo storage, staff sign-in, email |
| [admin](https://github.com/furtucompany/admin) | Staff dashboard |
| **furtuweb** (this repo) | Public website |

**Brand:** the logo is a coffee bean whose crease is an *f* with three key cuts (*furtu* means key in Afaan Oromoo), circled by two orbits for import and export. [docs/Furtu-Emblem-Design-Breakdown.pdf](docs/Furtu-Emblem-Design-Breakdown.pdf) explains it. Its geometry is in `docs/brand/source/emblem.mjs`; on the site it is drawn by `src/components/Logo.tsx`, and `node docs/brand/source/icons.mjs` regenerates the icons.

## Stack

| | |
|---|---|
| Framework | Next.js 16.5 (App Router, Cache Components, Turbopack), React 19.3, TypeScript |
| 3D | three.js 0.187, loaded after the page (`src/components/site/coffee-sack-scene.ts`) |
| Fonts | Inter and Anton through `next/font` (served from this site) |
| Tests | Vitest (unit), Playwright + axe (browser and accessibility, desktop and phone) against a mock API |

## Quick start

Requirements: Node.js 22.12+ and, for real data, the API running locally (see the backend README).

```bash
cp .env.example .env.local    # set REVALIDATE_SECRET to the same value as the API's
npm install
npm run dev                   # http://localhost:3100
```

Without the backend, run the mock API in a second terminal (`npm run mock-api`, port 4110) and set `NEXT_PUBLIC_API_URL=http://localhost:4110` in `.env.local`.

## How it works

```
Browser ──► Next.js (this app) ──► Furtu API   (server-side reads, cached)
   └──────────────────────────────► Furtu API   (quote form, newsletter, error reports, straight from the browser)
Furtu API ──► POST /api/revalidate  (when staff save something: refresh the cache)
```

- **Reads** (`src/lib/data.ts`): site content, products, lists (origins, tea grades, FAQ) and settings are fetched on the server with `"use cache"` and the tags `content`, `products` and `settings`. Pages are prerendered and served from memory, so they load instantly.
- **Updates:** when staff save anything in the admin, the API calls `POST /api/revalidate` with `REVALIDATE_SECRET` and the tags that changed. The tags expire at once and every page is refreshed, so the next visitor sees the change. No rebuild is needed.
- **The build never contacts the API**, so CI and Docker builds work anywhere. While building, every read returns the starting content (`src/content/defaults.ts`, no products) and marks itself stale after one second. When the server starts, `src/instrumentation.ts` calls its own `/api/revalidate` and renders the main pages once, so the first visitors already get pages built from the API. If the API is down at that moment, each page refreshes on its next visit once the API is back.
- **If the API is down**, pages already rendered keep being served from the cache; a page that was never rendered shows the error page.
- **Writes** go straight from the browser to the API (`src/lib/forms.ts`): the quote form (`POST /v1/enquiries`, with the hidden `website` field and `startedAt` time the API uses against spam) and the newsletter (`POST /v1/subscribers`). The API validates, rate-limits, saves and emails.
- **Errors:** browser errors (`src/components/report.ts`) and server errors (`src/instrumentation.ts`) go to `POST /v1/reports` on the API, which lists them in the admin under System. Server reports carry `REVALIDATE_SECRET`.
- **Photos** are either shipped with the site (`/images/...` in `public/`) or uploaded in the admin and served from the object storage bucket (`NEXT_PUBLIC_MEDIA_URL`). `next/image` resizes both to AVIF/WebP.

### `src/content` must match the backend

`src/content/*` (sections, fields, kinds of added section, defaults, links, pages) describes the editable content. The backend owns it: it validates every save and merges saved content with the defaults before sending it here. This repo keeps an identical copy for its types, the starting content used while building, and link handling. **When `src/content` changes in the backend, copy the folder here unchanged** and run `npm run check` (its content check confirms every default is described by a field).

## Pages, motion and speed

The home page shows every section in the admin's order. Each main section also has **its own page** — `/coffee`, `/tea`, `/food`, `/products`, `/logistics`, `/quality`, `/company`, `/faq`, `/contact` — defined in `src/content/pages.ts` (which sections each page shows, and which anchors live on which page). Menu items and links open those pages instead of scrolling the home page:

- links stored as `#coffee`, `cat:Pulses`, `tab:tea-import` or `intent:samples` resolve to `/coffee`, `/products?cat=Pulses`, `/tea?tab=tea-import` and `/contact?type=samples` (`resolveLink` in `src/content/links.ts`); the product finder, tea tabs and quote form read those parameters when the page opens;
- when the target is already on the current page (a filter on /products, an enquiry link next to the form), `SiteEffects` handles it in place with a smooth scroll;
- switching a section off in the admin removes its page (404), its links and its sitemap entry.

**Transitions:** pages fade and rise in with React's `<ViewTransition>` (`PageTransition.tsx`; CSS under "Page transitions" in `site.css`), while the menu bar stays still. Browsers without the View Transitions API simply switch pages.

**Scroll motion:** elements with `.fade` (or the children of `.stagger` grids) rise in as they enter the screen. The reveal runs from a small inline script (`reveal-script.ts`) so it never waits for JavaScript to hydrate; numbers in stats count up once React is ready. Wide photos drift slightly with scroll-driven CSS (`animation-timeline: view()`). All motion is off when the visitor's system asks for reduced motion.

**Speed:** public pages are prerendered (static HTML); the hero text animates with CSS alone; only the first hero photo loads with the page; images are served as AVIF/WebP and cached for 31 days; each section page preloads its opening photo.

**Search:** every page has its own title, description and share image (admin → Website content → Search & sharing → Each page on Google, which also holds the short page names used in breadcrumbs), a canonical URL, breadcrumbs with `BreadcrumbList` data, `FAQPage` data on /faq, `Product` data on product pages and `Organization`/`WebSite` data on the home page. `sitemap.xml` lists the visible pages and every published product with their last-change dates.

## Environment

| Variable | When | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | build | Canonical URL, sitemap, Open Graph |
| `NEXT_PUBLIC_API_URL` | build | API address used by browsers (forms, error reports); also allowed in the Content-Security-Policy |
| `NEXT_PUBLIC_MEDIA_URL` | build | Host of the photo bucket, allowed in `next/image` and the CSP (default `https://s3.aletcloud.com`) |
| `API_URL` | runtime | Server-side API address. Defaults to `NEXT_PUBLIC_API_URL` |
| `REVALIDATE_SECRET` | runtime | Shared with the API. Without it, admin changes only show when the cache expires |

`NEXT_PUBLIC_*` values are inlined at build time; changing one needs a rebuild.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Develop, build, run the production build (port 3100) |
| `npm run check` | Type check, lint, content check and unit tests |
| `npm run test:e2e` | Browser tests on desktop and phone with accessibility scans, against the mock API (`E2E_PROD=1` for a production build, as CI does) |
| `npm run mock-api` | The mock API on port 4110 |
| `node docs/brand/source/icons.mjs` | Regenerate the favicon and app icons from the logo geometry |

## Security

Strict Content-Security-Policy (no third-party scripts, frames or form targets; only this site, the API and the photo bucket), `nosniff`, `SAMEORIGIN` framing, HSTS, a locked-down Permissions-Policy and no `X-Powered-By`. The cache-refresh endpoint compares the secret in constant time and only accepts the three known tags.

## Deploy

The production image is a Next.js standalone server on port 3000, running as a non-root user under tini, with a health check on `/api/health`.

```bash
docker build -t furtuweb .
docker run -p 3000:3000 -e REVALIDATE_SECRET=... furtuweb
```

**AletCloud app hosting:** create a web service named `furtuweb` from this repo. AletCloud builds the Dockerfile but does not pass app variables as build arguments, so the public addresses are defaults in the `Dockerfile` (`https://furtuweb.app.aletcloud.com`, `https://furtu-api.app.aletcloud.com`, and `https://s3.aletcloud.com` for photos). Change them there and redeploy if an address differs, for example after adding a custom domain. Set these app variables:

```
API_URL=https://furtu-api.app.aletcloud.com
REVALIDATE_SECRET=<same value as the API>
```

The full step-by-step guide for all three apps, the database and the bucket is in the backend repo (`deploy/`).
