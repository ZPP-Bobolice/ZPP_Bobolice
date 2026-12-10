# ZPP Bobolice

Strona internetowa **Fundacji Zespół Pałacowo-Parkowy w Bobolicach**.
Website of the Bobolice Palace and Park Foundation — <https://zpp-bobolice.pages.dev>.

A fully prerendered, accessible (WCAG 2.2 AA) static site built with
**Angular 22**, hosted on **Cloudflare Pages**.

## Quick start

Requires Node.js 22.12+ (see `.nvmrc`).

```sh
npm ci
npm start              # dev server on http://localhost:4200
```

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm start`              | Dev server with live reload (generates image renditions first)        |
| `npm run build`          | Production build → `dist/zpp-bobolice/browser` (static HTML per page) |
| `npm test`               | Unit tests (Vitest)                                                   |
| `npm run test:e2e`       | End-to-end + axe-core accessibility tests against the build           |
| `npm run lint`           | ESLint (incl. template accessibility rules) + Prettier check          |
| `npm run format`         | Format everything with Prettier                                       |
| `npm run images`         | Regenerate responsive WebP images and `image-manifest.ts`             |
| `npm run i18n:extract`   | Update `src/locale/messages.xlf` after changing any text              |
| `npm run reports:verify` | Check `data/reports/reports.json` against the PDF files               |
| `npm run serve:dist`     | Serve the production build locally, as Cloudflare Pages would         |

## Project layout

```
data/reports/          Annual report PDFs + reports.json (source of truth, archived by git tag)
docs/                  Design system, content editing and deployment guides
e2e/                   Playwright end-to-end and accessibility tests
public/                Copied as-is: favicon, robots.txt, Cloudflare _headers/_redirects
scripts/               Image pipeline, report verification, post-build, local static server
src/
  images/              Original photos and graphics (renditions are generated)
  locale/              Extracted translation source (XLIFF 2, Polish)
  styles/              Design tokens and base styles
  app/
    ui/                @zpp/ui component library (Button, Section, Card, Icon, Page, …)
    core/              Site facts, image loader, SEO title strategy, focus management
    layout/            Site header (menu) and footer (contact)
    features/          Home, gallery, reports, legal pages, 404
    generated/         Image manifest written by `npm run images` (committed)
```

## Documentation

- [Editing content](docs/content.md): reports, gallery photos, texts and translations
- [Design system](docs/design-system.md): tokens, components, accessibility rules
- [Deployment](docs/deployment.md): Cloudflare Pages setup, CI, custom domain

## Key decisions

- **Static prerendering, no server.** Every route is rendered to HTML at build
  time, so the content works without JavaScript, loads fast and can be hosted
  for free on any static host.
- **No third-party runtime dependencies beyond Angular.** The gallery is built
  on `@angular/cdk`; fonts are self-hosted from npm; no jQuery, no CDN, no
  tracking. `npm audit` runs in CI.
- **i18n-ready.** All text goes through `@angular/localize` with Polish as the
  source locale. Adding a language is a configuration change (see
  [docs/content.md](docs/content.md#translations)).
- **Reports are archived immutably.** PDFs live in `data/reports` and every
  release of them is pinned by a `reports-YYYY` git tag, so links shared on
  GitHub never break even if the website moves.

The previous jQuery/Galleria site (including the Potree 3D point-cloud viewer
and its data) is preserved at the git tag
[`legacy-static-site`](https://github.com/ZPP-Bobolice/ZPP_Bobolice/tree/legacy-static-site).
