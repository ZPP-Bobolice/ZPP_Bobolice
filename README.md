# ZPP Bobolice

Strona internetowa **Fundacji Zespół Pałacowo-Parkowy w Bobolicach**.
Website of the Bobolice Palace and Park Foundation: <https://zpp-bobolice.netlify.app>.

A static, prerendered, accessible (WCAG 2.2 AA) site built with **Angular 22**
and hosted on **Netlify**.

- [Quick start](#quick-start)
- [Adding an annual report](#adding-an-annual-report)
- [Why it is built this way](#why-it-is-built-this-way)
- [Project layout](#project-layout)
- [Further documentation](#further-documentation)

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
| `npm run serve:dist`     | Serve the production build locally, as Netlify would                  |

## Adding an annual report

Reports are listed in [`data/reports/reports.json`](data/reports/reports.json),
newest first. Each entry becomes a card in the "Sprawozdania roczne" section.
There are two ways to publish one.

|                                                   | Easy way: link                                                         | Hard way: commit + git tag                |
| ------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------- |
| Where the PDF lives                               | Any HTTPS host (foundation's server, cloud drive, KRS/ministry portal) | This repository, served by this site      |
| Effort                                            | Edit one JSON file                                                     | Add the file, run a script, tag a release |
| Survives the host going down or the link changing | No                                                                     | Yes                                       |
| Permanent "Kopia archiwalna w GitHub" link        | No                                                                     | Yes                                       |
| Size and page count shown                         | Only if you fill them in                                               | Filled in automatically                   |

Prefer the hard way for anything you are legally required to publish: the
report then stays available at a fixed address forever, independent of any
outside service.

### Easy way: link to a file hosted elsewhere

Add an entry with a `url` at the top of `reports.json`:

```json
{
  "year": 2022,
  "title": "Sprawozdanie z działalności fundacji za rok 2022",
  "url": "https://example.org/sprawozdanie-2022.pdf",
  "accessibleText": true
}
```

`bytes` and `pages` are optional; add them if you know them, so visitors see
the size before downloading. Open a pull request: CI validates the entry, and
the preview deployment shows the new card. Merge, and it is live.

Make sure the link is public (not "only people with access") and points
directly at the PDF, not at a login page.

### Hard way: commit the PDF and archive it with a git tag

1. Copy the PDF to `data/reports/<year>-sprawozdanie-z-dzialalnosci.pdf`
   (lowercase, no spaces or Polish characters, so the URL is clean).
2. Add an entry at the top of `reports.json` with `file` instead of `url`:
   ```json
   {
     "year": 2022,
     "title": "Sprawozdanie z działalności fundacji za rok 2022",
     "file": "2022-sprawozdanie-z-dzialalnosci.pdf",
     "accessibleText": true
   }
   ```
3. Run `npm run reports:verify -- --fix`. It fills in `bytes`, `pages` (when
   `pdfinfo` from poppler-utils is installed) and `sha256`, a checksum that
   lets CI detect if the file is ever replaced by accident.
4. Open a pull request and merge it once CI is green.
5. Tag the merged commit and push the tag. A tag is an immutable name for
   one exact snapshot of the repository:
   ```sh
   git checkout master && git pull
   git tag -a reports-2022 -m "Sprawozdania roczne do 2022 r."
   git push origin reports-2022
   ```
6. In `reports.json`, set `"archive": { …, "ref": "reports-2022" }` and merge
   that small change. Every card's "Kopia archiwalna w GitHub" link now points
   into that tag.

Older tags keep working, so links shared earlier never break. Until step 6 is
done, `npm run reports:verify` prints a reminder.

Either way, set `"accessibleText": false` if the PDF is a scan without
selectable text. The card then warns screen-reader users and offers an
accessible copy by e-mail, and the accessibility statement lists the report
automatically. Better still, publish a text-based PDF: export it from the word
processor instead of scanning a printout.

## Why it is built this way

**Angular, prerendered to static HTML.** Each page is rendered to a plain
HTML file at build time. Visitors and search engines get the full content
immediately, even without JavaScript, and there is no server to maintain,
patch or pay for: the output can be hosted for free on any static host.
Angular then takes over in the browser for the gallery and menu. Angular was
chosen for its long-term support policy, first-party tooling (router, i18n,
image optimisation, accessibility CDK) and one way of doing things, which
keeps a small volunteer-maintained project consistent.

**Accessibility first.** The foundation has a public accessibility statement,
and many visitors are seniors or use assistive technology. Accessibility is
therefore built into every component (native buttons and links, visible
focus, keyboard support, text alternatives, sufficient contrast, no
auto-moving content) and checked automatically: lint rules for templates and
axe-core scans of every page in CI. A change that breaks it fails the build.

**Design tokens and our own small component library.** All colours, sizes and
spacing are defined once in [`src/styles/tokens.css`](src/styles/tokens.css),
with their contrast ratios. Components in `src/app/ui` (`@zpp/ui`) only use
these tokens. A visual change is made in one place, and it is hard to
accidentally introduce an unreadable colour. Writing the few components we
need ourselves, instead of adopting a large UI kit, keeps the original look of
the site and avoids depending on a library's release schedule.

**Almost no third-party code.** The old site shipped jQuery, Galleria, the
Potree 3D viewer and a dozen bundled libraries. Several had known
vulnerabilities and could not be updated easily. Now the only runtime
dependencies are Angular itself and `@angular/cdk`; the gallery is built on
the CDK, fonts are self-hosted from npm, and nothing loads from a CDN.
Every dependency is installed from `package-lock.json`, `npm audit` runs in CI
and Dependabot proposes updates.

**No tracking, no third-party requests.** Fonts are served from our own
domain (not Google Fonts) and there are no analytics or cookies. Visitors'
data is not shared without their knowledge, and there is no cookie banner. The
only external content is the OpenStreetMap embed.

**i18n from day one, with one language.** All texts go through
`@angular/localize` with Polish as the source language and stable message IDs.
Today this costs nothing at runtime (texts are compiled in). When an English
version is wanted, translators work on `src/locale/messages.xlf` and the build
produces `/en/` next to the Polish site, without touching components
(see [docs/content.md](docs/content.md#translations)).

**Reports archived with git tags.** Annual reports are the foundation's most
important public documents. Committing them and tagging each release gives
every PDF a permanent, versioned address on GitHub, independent of the
website's hosting and domain. Links in old e-mails and grant applications
keep working, and a checksum in CI makes silent replacement visible.

**Netlify, with CI as the gatekeeper.** Free static hosting with a global
CDN, HTTPS, custom headers and redirects. Netlify builds every pull request
into its own preview URL, so changes can be seen before they go live, and
publishes `master` to production. GitHub Actions runs lint, unit, build and
accessibility tests on the same commits; protect `master` so a pull request
can only be merged when they pass. All build settings live in
[`netlify.toml`](netlify.toml), not in the Netlify dashboard, so they are
reviewed like code. Old URLs (`index.htm`, the old report file names)
redirect permanently. See [docs/deployment.md](docs/deployment.md).

**A strict Content-Security-Policy.** The site tells browsers to run only its
own scripts. The few inline scripts Angular generates are allowed by
checksum, computed during every build. This blocks a whole class of injection
attacks at no cost.

**Generated, responsive images.** Original photos stay untouched in
`src/images`. The build produces WebP versions in several widths, so phones
download small files and large screens get sharp ones. Every image has a
written description for people who cannot see it.

## Project layout

```
data/reports/          Annual report PDFs + reports.json (see "Adding an annual report")
docs/                  Design system, content editing and deployment guides
e2e/                   Playwright end-to-end and accessibility tests
public/                Copied as-is: favicon, robots.txt, Netlify _headers/_redirects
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

## Further documentation

- [Editing content](docs/content.md): gallery photos, texts, contact details and translations
- [Design system](docs/design-system.md): tokens, components, accessibility checklist
- [Deployment](docs/deployment.md): Netlify setup, CI, custom domain

The previous jQuery/Galleria site (including the Potree 3D point-cloud viewer
and its data) is preserved at the git tag
[`legacy-static-site`](https://github.com/ZPP-Bobolice/ZPP_Bobolice/tree/legacy-static-site).
