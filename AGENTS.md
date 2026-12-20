# Working on this repository (`AGENTS.md`)

Rules for everyone who changes this code, human or AI agent. The site belongs
to a non-profit foundation and is subject to Polish accessibility law, so
**accessibility is a requirement, not polish**. [README.md](README.md) explains
_why_ things are built this way; this file says _what to do_.

## Commands

| Command                | When                                                              |
| ---------------------- | ----------------------------------------------------------------- |
| `npm start`            | Dev server on <http://localhost:4200>                             |
| `npm run lint`         | ESLint (incl. template accessibility rules) + Prettier check      |
| `npm run format`       | Fix formatting                                                    |
| `npm test`             | Unit tests (Vitest)                                               |
| `npm run build`        | Production build; must be run before the e2e tests                |
| `npm run test:e2e`     | Playwright + axe against the production build                     |
| `npm run i18n:extract` | Refresh `src/locale/messages.xlf` after any text/template edit    |
| `npm run verify`       | Gallery + report data and generated-image manifest are consistent |

Use `npm run build`, never a bare `ng build`: the script also generates the
images, the `404.html` page and the Content-Security-Policy hashes.
In a sandbox without a Playwright browser, set
`PLAYWRIGHT_CHROMIUM_EXECUTABLE` to a local Chromium.

**Before every pull request, all of these must pass:** `npm run lint`,
`npm test`, `npm run verify`, `npm run i18n:extract` (then commit the result),
`npm run build`, `npm run test:e2e`. CI runs the same steps; a stale
`messages.xlf` fails it.

## Architecture

- Angular 22, **standalone, zoneless, signals, `OnPush`** everywhere. No
  NgModules, no `zone.js`, no `*ngIf`/`*ngFor` (use `@if`/`@for`), no
  constructor injection (use `inject()`).
- Fully **prerendered static site** (`outputMode: static`). Do not add code
  that needs a server at runtime. Guard browser-only APIs (`window`,
  `document`) so prerendering still works.
- Layers: `src/app/ui` (the `@zpp/ui` component library: no business logic, no
  site facts) → `src/app/layout` and `src/app/features` (site-specific) →
  `src/app/core` (site facts, SEO, image loader, focus management).
  Import the library only through the `@zpp/ui` alias.
- Component prefix: `app-` for site code, `ui-` for the library
  (`a[ui-button]`-style attribute selectors for native elements, so
  keyboard behaviour and semantics stay native).
- Site facts (name, address, KRS, e-mail, URL) live in `src/app/core/site.ts`.
  Do not repeat them in templates.
- Keep dependencies minimal. Adding one needs a reason in the PR; it must
  support the current Angular and have no known vulnerabilities
  (`npm audit` is part of CI).

## Accessibility (WCAG 2.2 AA, enforced in CI)

- Use native elements first (`button`, `a`, `ul`, `nav`, `dialog` via CDK).
  ARIA only where HTML has no equivalent.
- One `h1` per page, no skipped heading levels; landmarks stay `header`, `nav`,
  `main`, `footer`.
- Every image has a Polish text alternative; decorative images use `alt=""`.
  Icon-only controls need an accessible name; `ui-icon` is decorative unless
  it has a `label`.
- Interactive targets are at least 44 × 44 px (`--target-min`). Never remove
  the focus ring; do not hide focused elements behind fixed UI.
- Link and button text starts with its visible label (voice control, 2.5.3).
  Add screen-reader context _after_ the visible text.
- Anything drawn over an image or another colour needs 3:1 contrast
  (1.4.11); text needs 4.5:1. Use the colour tokens, which are documented with
  their ratios.
- Motion is optional: honour `prefers-reduced-motion`; nothing auto-plays.
- Support `forced-colors` (add rules when meaning depends on colour or a
  light-on-dark drawing).
- New UI needs coverage in `e2e/` (axe scan, keyboard flow). Automated tools
  find about a third of problems: also tab through the page and zoom to
  400 % before opening the PR.
- Changing behaviour that the accessibility statement describes? Update
  `src/app/features/legal/accessibility.page.ts` and the dates in
  `ACCESSIBILITY_STATEMENT` (`src/app/core/site.ts`).

## Styling

- Colours, spacing, type, radii, shadows and z-indexes come from the design
  tokens in `src/styles/tokens.css` (`var(--color-…)`, `var(--space-…)`).
  **No hard-coded colours or magic numbers in components.** Add a token first.
- Layout uses logical properties (`inline-size`, `margin-block`, …) and
  `rem`/`clamp()`; no fixed pixel widths. The page must reflow at 320 px.
- Component styles are small and live in the component; shared rules belong in
  `src/styles/` (cascade layers `reset, tokens, base, components, utilities`).
- Make library components themeable through custom properties (see
  `--button-bg` on `ui-button`) instead of expecting consumers to override
  their styles.
- Icons come from Lucide, mapped by name in `src/app/ui/icon.ts`.

## Text and translations

- The site is Polish only but **fully prepared for more languages**: every
  user-facing string uses `i18n="@@stable.id"` in templates or
  `` $localize`:@@stable.id:…` `` in code, including `aria-label` and
  `alt` (`i18n-aria-label`, `i18n-alt`).
- IDs are stable and descriptive (`@@gallery.next`), never derived from the
  text. Never reuse an ID for different text.
- After changing any text, run `npm run i18n:extract` and commit
  `src/locale/messages.xlf`. Adding a language is documented in
  [docs/content.md](docs/content.md#translations).
- Legal texts (privacy policy, accessibility statement) are drafts for
  review by the foundation: do not state facts you cannot verify.

## Content: gallery, reports and images

- **Content edited by non-developers lives in `data/` as JSON**, documented in
  [README.md](README.md#updating-the-content) and
  [README.pl.md](README.pl.md#aktualizacja-treści). Keep both READMEs in
  step: a change to one needs the same change in the other.
- **Gallery:** photos in `data/gallery/photos`, captions and text
  alternatives in `data/gallery/gallery.json` (schema next to it, checked by
  `npm run verify`). Do not move gallery text back into templates or
  `messages.xlf`; translations go into the entry's `translations` field.
- **Reports:** the manifest is `data/reports/reports.json`; ways to add one
  are in [README.md](README.md#annual-reports). After touching it run
  `npm run verify` (`npm run reports:verify -- --fix` fills in size, pages and
  checksum for committed PDFs). Never edit a published report's PDF in place:
  add a new file and a new tag.
- **AI-generated or AI-edited images must be disclosed**, in words a visitor
  understands. In the gallery, set `"aiGenerated": true` on the photo (the
  caption and alt text then say so). Anywhere else, start the alt text with
  "Ilustracja wygenerowana z użyciem AI …" and add a line to the footer note
  (`@@footer.aiImage` in `src/app/layout/site-footer.ts`) saying which picture
  it is. Never describe such an image as a historical original.
- **Images:** keep originals in `data/gallery/photos` (gallery) or
  `src/images` (everything else); WebP renditions are generated into
  `.generated/` (git-ignored). `src/app/generated/image-manifest.ts` is
  generated and committed: run `npm run images` after adding or changing an
  image, and commit it. Write alt text in `gallery.json` or where the image
  is used.

## Security and hosting

- Hosted on **GitHub Pages**, deployed by
  `.github/workflows/deploy-pages.yml` on every push to `master`. Pages
  cannot set response headers or send 301s (see docs/deployment.md), so the
  Content-Security-Policy is a `<meta>` tag that `scripts/postbuild.mjs` adds
  to every page, and old URLs are handled by `public/legacy-redirects.js` on
  the 404 page.
- The Content-Security-Policy forbids inline scripts except those hashed at
  build time by `scripts/postbuild.mjs`. Do not add inline `<script>`,
  third-party scripts, tracking, cookies, web fonts from CDNs or `eval`. If an
  external origin is truly needed, extend the `CSP` list in
  `scripts/postbuild.mjs` deliberately and say why in the PR.
- The site is served under `/ZPP_Bobolice/`: use relative URLs (`images/…`),
  never root-absolute ones (`/images/…`), so it works on any base path.
- No analytics or cookies: the privacy policy says so. Changing that means
  changing the policy and the accessibility/legal pages too.
- Old URLs must keep working: add a line to `public/legacy-redirects.js`
  when a path changes.

## Git and dependencies

- Work on a branch and open a pull request; never push to `master`.
  GitHub Pages publishes `master` as soon as it changes, so merge only when
  the "Lint, test & build" check is green.
- Commit messages follow Conventional Commits (`feat(ui): …`, `fix(a11y): …`,
  `docs: …`). Explain the _why_ in the body.
- Do not bump `typescript` or `@types/node` on their own: Angular supports one
  TypeScript minor at a time, so they move with Angular via `ng update`
  (Dependabot is configured to skip them).
- Tags are part of the content: `reports-YYYY` tags back the permanent report
  links and `legacy-static-site` preserves the old site. Never delete or move
  them.
