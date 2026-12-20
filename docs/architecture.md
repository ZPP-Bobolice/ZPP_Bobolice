# Why it is built this way

The reasoning behind the main technical decisions, for anyone maintaining
the site. The [README](../README.md) covers everyday tasks.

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
spacing are defined once in [`src/styles/tokens.css`](../src/styles/tokens.css),
with their contrast ratios. Components in `src/app/ui` (`@zpp/ui`) only use
these tokens. A visual change is made in one place, and it is hard to
accidentally introduce an unreadable colour. Writing the few components we
need ourselves, instead of adopting a large UI kit, keeps the original look of
the site and avoids depending on a library's release schedule.

**Almost no third-party code.** The old site shipped jQuery, Galleria, the
Potree 3D viewer and a dozen bundled libraries. Several had known
vulnerabilities and could not be updated easily. Now the runtime
dependencies are Angular itself, `@angular/cdk` and the Lucide icons; the
gallery is our own code on top of the CDK, fonts are self-hosted from npm, and
nothing loads from a CDN.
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
(see [content.md](content.md#translations)).

**Reports archived with git tags.** Annual reports are the foundation's most
important public documents. Committing them and tagging each release gives
every PDF a permanent, versioned address on GitHub, independent of the
website's hosting and domain. Links in old e-mails and grant applications
keep working, and a checksum in CI makes silent replacement visible.

**GitHub Pages, with CI as the gatekeeper.** Free static hosting on a CDN
with HTTPS, in the same place as the code, so there is no extra account, no
third-party service to depend on, and visitors' data goes to one provider
only (named in the privacy policy). A GitHub Actions workflow builds and
publishes `master`; another runs lint, unit, build and accessibility tests on
every pull request, and `master` should be protected so a change can only be
merged when they pass. The trade-off is that Pages cannot set response headers
or send redirects, so the Content-Security-Policy travels in a `<meta>` tag
and old URLs are redirected by a small script on the 404 page. See
[deployment.md](deployment.md).

**A strict Content-Security-Policy.** The site tells browsers to run only its
own scripts. The few inline scripts Angular generates are allowed by
checksum, computed during every build. This blocks a whole class of injection
attacks at no cost.

**Generated, responsive images.** Original photos stay untouched in
`data/gallery/photos` and `src/images`. The build produces WebP versions in
several widths, so phones download small files and large screens get sharp
ones; the copies served to visitors carry no camera metadata. Every image has
a written description for people who cannot see it.

**Content as data.** The two things edited most often, gallery photos and
annual reports, are plain JSON files in `data/`, each with a JSON Schema (so
editors such as VS Code autocomplete and check the fields) and a script that
`npm run verify` and CI run. Updating them needs no Angular knowledge, and a
mistake fails the pull request with a message that says what to fix, instead
of breaking the live site.
