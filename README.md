# ZPP Bobolice

**English** · [Polski](README.pl.md)

Website of the **Fundacja Zespół Pałacowo-Parkowy w Bobolicach** (Bobolice
Palace and Park Foundation), a non-profit that works to restore, protect and
promote the listed palace and park in Bobolice near Ząbkowice Śląskie, Lower
Silesia: <https://zpp-bobolice.github.io/ZPP_Bobolice/>.

The site presents the foundation's mission, a photo gallery of the palace and
its history, the foundation's annual reports, contact details, a privacy
policy and an accessibility statement. It is a static, prerendered site
built with **Angular 22**, hosted on **GitHub Pages**, in Polish (ready for more
languages), and accessible to **WCAG 2.2 AA**, which CI checks on every
change.

**Contents**

- [Updating the content](#updating-the-content)
  - [Gallery photos](#gallery-photos)
  - [Annual reports](#annual-reports)
- [Quick start](#quick-start)
- [Project layout](#project-layout)
- [Further documentation](#further-documentation)

## Updating the content

The two things that change most often are kept as plain data files. You do
not need to know Angular to edit them:

| What           | Data file                                                | Files                  |
| -------------- | -------------------------------------------------------- | ---------------------- |
| Gallery photos | [`data/gallery/gallery.json`](data/gallery/gallery.json) | `data/gallery/photos/` |
| Annual reports | [`data/reports/reports.json`](data/reports/reports.json) | `data/reports/`        |

Each file has a schema next to it, so editors such as VS Code suggest the
fields and underline mistakes. `npm run verify` (also run by CI on every pull
request) checks the data against the files and says exactly what to fix.

The workflow is the same for both:

1. Create a branch, make the change, and run `npm run verify`.
2. To see the change before it goes live, run `npm start` and open
   <http://localhost:4200>.
3. Open a pull request and wait for the "Lint, test & build" check to turn
   green, then merge. GitHub Actions publishes `master` within a few minutes.

Changing only text (a caption, a description, a report title) works in the
GitHub web editor too: open the JSON file, click the pencil icon, and choose
"Create a new branch and start a pull request".

### Gallery photos

Photos appear in the "Galeria" section in the order they are listed in
`gallery.json`.

**Add a photo**

1. Name the file with lowercase letters, digits and hyphens, ending in `.jpg`
   or `.png`, for example `palac-zima-2024.jpg`. Use the largest version you
   have (ideally at least 1920 px wide); it is never enlarged.
2. Copy it to `data/gallery/photos/`.
3. Add an entry to `data/gallery/gallery.json` at the position where it
   should appear:
   ```json
   {
     "file": "palac-zima-2024.jpg",
     "title": "Pałac zimą",
     "alt": "Ośnieżony dach pałacu i bezlistne drzewa parku w pochmurny dzień.",
     "date": "styczeń 2024",
     "credit": "fot. Jan Kowalski"
   }
   ```
4. Run `npm run images`. It creates the smaller WebP copies the site serves
   and updates `src/app/generated/image-manifest.ts`; commit that file too.
5. Run `npm run verify`, then open a pull request.

**Fields**

| Field          | Required | What it is                                                                                                                                    |
| -------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `file`         | yes      | File name in `data/gallery/photos/`.                                                                                                          |
| `title`        | yes      | Short caption shown under the photo, e.g. "Wieża zegarowa pałacu".                                                                            |
| `alt`          | yes      | Description for people who cannot see the picture (read by screen readers). One or two sentences, longer than the title. See tips below.      |
| `date`         | no       | When the photo was taken or the picture made, as free text: "2019", "ok. 1910", "lato 2023". Shown after the title.                           |
| `credit`       | no       | Author or source: "fot. Jan Kowalski", "zbiory Muzeum Regionalnego". Shown after the title. Credit others' photos and check you may use them. |
| `aiGenerated`  | no       | `true` if the picture was generated or substantially edited with AI. The site then says so in the caption and the description.                |
| `translations` | no       | Texts for other languages, e.g. `{ "en": { "title": "…", "alt": "…" } }`. Missing texts fall back to Polish.                                  |

**Writing a good `alt`**

- Say what is in the picture and what matters about it: what, where, which
  era. "Pałac od strony parku, widoczna wieża z zegarem" rather than "Zdjęcie
  pałacu".
- Copy out any important text in the image, for example on old postcards.
- Do not start with "Zdjęcie przedstawia…"; screen readers already announce
  an image.

**Change, reorder or remove a photo**

- To change a caption or description, edit the entry.
- To change the order, move the entry within the list.
- To remove a photo, delete its entry **and** the file, then run
  `npm run images`.

The photos in `data/gallery/photos/` are public on GitHub with their original
metadata, which can include the camera's GPS position. The site itself serves
copies without it. Remove the location from a photo before adding it if it
should not be public.

### Annual reports

Reports appear in the "Sprawozdania roczne" section, newest first. Each entry
in `reports.json` becomes a card with a download link. There are two ways to
publish one.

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

**Fields**

| Field            | Required        | What it is                                                                                         |
| ---------------- | --------------- | -------------------------------------------------------------------------------------------------- |
| `year`           | yes             | Year the report covers. Each year once; newest first.                                              |
| `title`          | yes             | Title as printed on the document.                                                                  |
| `file` or `url`  | one of them     | `file`: name of a PDF in `data/reports/` (hard way). `url`: `https://` link to the PDF (easy way). |
| `accessibleText` | yes             | `false` if the PDF is a scan without selectable text; the site then offers an accessible copy.     |
| `bytes`, `pages` | no              | File size and page count. Filled in automatically for committed files.                             |
| `sha256`         | committed files | Checksum that lets CI notice if the file is replaced. Filled in automatically.                     |

#### Easy way: link to a file hosted elsewhere

Add an entry with a `url` at the top of the `reports` list:

```json
{
  "year": 2022,
  "title": "Sprawozdanie z działalności fundacji za rok 2022",
  "url": "https://example.org/sprawozdanie-2022.pdf",
  "accessibleText": true
}
```

Make sure the link is public (not "only people with access") and points
directly at the PDF, not at a login page. Add `bytes` and `pages` if you know
them, so visitors see the size before downloading.

#### Hard way: commit the PDF and archive it with a git tag

1. Copy the PDF to `data/reports/<year>-sprawozdanie-z-dzialalnosci.pdf`
   (lowercase, no spaces or Polish characters, so the URL is clean).
2. Add an entry at the top of the `reports` list with `file` instead of
   `url`:
   ```json
   {
     "year": 2022,
     "title": "Sprawozdanie z działalności fundacji za rok 2022",
     "file": "2022-sprawozdanie-z-dzialalnosci.pdf",
     "accessibleText": true
   }
   ```
3. Run `npm run reports:verify -- --fix`. It fills in `bytes`, `pages` (when
   `pdfinfo` from poppler-utils is installed) and `sha256`.
4. Open a pull request and merge it once CI is green.
5. Tag the merged commit and push the tag. A tag is a permanent name for one
   exact snapshot of the repository:
   ```sh
   git checkout master && git pull
   git tag -a reports-2022 -m "Sprawozdania roczne do 2022 r."
   git push origin reports-2022
   ```
6. In `reports.json`, set `"archive": { …, "ref": "reports-2022" }` and merge
   that small change. Every card's "Kopia archiwalna w GitHub" link now points
   into that tag.

Older tags keep working, so links shared earlier never break. Never delete or
move a `reports-*` tag, and never replace a published PDF in place: add a new
file instead. Until step 6 is done, `npm run reports:verify` prints a
reminder.

Either way, prefer a text-based PDF (exported from the word processor) over
a scan of a printout: screen readers cannot read scans. If you only have a
scan, set `"accessibleText": false`; the card then warns screen-reader users
and offers an accessible copy by e-mail, and the accessibility statement
lists the report automatically.

## Quick start

Requires Node.js 22.12+ (see `.nvmrc`).

```sh
npm ci
npm start              # dev server on http://localhost:4200
```

| Command                | What it does                                                          |
| ---------------------- | --------------------------------------------------------------------- |
| `npm start`            | Dev server with live reload (generates image renditions first)        |
| `npm run build`        | Production build → `dist/zpp-bobolice/browser` (static HTML per page) |
| `npm test`             | Unit tests (Vitest)                                                   |
| `npm run test:e2e`     | End-to-end + axe-core accessibility tests against the build           |
| `npm run lint`         | ESLint (incl. template accessibility rules) + Prettier check          |
| `npm run format`       | Format everything with Prettier                                       |
| `npm run verify`       | Check the gallery and report data and the image manifest              |
| `npm run images`       | Regenerate responsive WebP images and `image-manifest.ts`             |
| `npm run i18n:extract` | Update `src/locale/messages.xlf` after changing any text              |
| `npm run serve:dist`   | Serve the production build locally                                    |

Rules for contributors (human or AI) are in [AGENTS.md](AGENTS.md).

## Project layout

```
data/
  gallery/             gallery.json + photos/ (see "Gallery photos")
  reports/             reports.json + report PDFs (see "Annual reports")
docs/                  Architecture, design system, content and deployment guides
e2e/                   Playwright end-to-end and accessibility tests
public/                Copied as-is: favicon, robots.txt, _headers, _redirects
scripts/               Image pipeline, data checks, post-build, local static server
src/
  images/              Other images: top picture, logo, signature
  locale/              Extracted translation source (XLIFF 2, Polish)
  styles/              Design tokens and base styles
  app/
    ui/                @zpp/ui component library (Button, Section, Card, Icon, …)
    core/              Site facts, image loader, SEO title strategy, focus management
    layout/            Site header (menu) and footer (contact)
    features/          Home, gallery, reports, legal pages, 404
    generated/         Image manifest written by `npm run images` (committed)
```

## Further documentation

- [Why it is built this way](docs/architecture.md): the reasoning behind the
  main technical decisions
- [Editing other content](docs/content.md): texts, contact details,
  translations
- [Design system](docs/design-system.md): tokens, components, accessibility
  checklist
- [Deployment](docs/deployment.md): GitHub Pages setup, CI, custom domain

The previous jQuery/Galleria site (including the Potree 3D point-cloud viewer
and its data) is preserved at the git tag
[`legacy-static-site`](https://github.com/ZPP-Bobolice/ZPP_Bobolice/tree/legacy-static-site).
