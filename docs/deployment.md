# Deployment (Netlify)

The site is a static, prerendered build (`dist/zpp-bobolice/browser`) hosted
on Netlify through its GitHub integration:

- every pull request gets a **Deploy Preview**
  (`https://deploy-preview-<number>--zpp-bobolice.netlify.app`), linked from
  the PR's checks;
- every push to `master` is published to **production**
  (<https://zpp-bobolice.netlify.app>).

Netlify builds the site itself. GitHub Actions
([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs lint, unit
tests, the build and the end-to-end/accessibility tests on the same commits
but does not deploy.

## Build settings

All settings are in [`netlify.toml`](../netlify.toml), so they are versioned
and reviewed like code. Leave the fields in the Netlify UI (Site configuration
→ Build & deploy) empty or identical to this table:

| Setting           | Value                       |
| ----------------- | --------------------------- |
| Build command     | `npm run build`             |
| Publish directory | `dist/zpp-bobolice/browser` |
| Node.js version   | 22                          |

- Use `npm run build`, not a bare `ng build`: the script also generates the
  images, the `404.html` page and the CSP hashes.
- Netlify's automatic Angular plugin **fails the build** if the publish
  directory is anything else (for example `/`, left over from the old static
  site).

## Recommended one-time setup

1. **Protect `master`** (GitHub → Settings → Branches or Rules): require the
   **Lint, test & build** check to pass before merging. Netlify publishes
   whatever lands on `master`, so this is what keeps a failing build or an
   accessibility regression off the live site.
2. **Turn on GitHub Pages from Actions** (Settings → Pages → Build and
   deployment → Source: _GitHub Actions_). See
   [GitHub Pages copy](#github-pages-copy) below.
3. Optional: in Netlify, turn on deploy notifications (Site configuration →
   Notifications) so failed production deploys are e-mailed.

## GitHub Pages copy

[`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml)
also publishes the site to GitHub Pages at
<https://zpp-bobolice.github.io/ZPP_Bobolice/>. Netlify remains production.

- **When:** on every push to `master`, every 6 hours, on a
  `design-system-updated` repository dispatch, and by hand (Actions → Deploy
  to GitHub Pages → Run workflow).
- **Design system:** the public `kmd-labs/design-system` repository is checked
  out on each run into `.design-system/`, an ephemeral, git-ignored folder.
  Nothing is committed back, so no bot account, token or sync pull request is
  needed; the scheduled run picks up design-system changes.
- **Sub-path:** the site is served under `/ZPP_Bobolice/`, so the workflow
  builds with `--base-href /ZPP_Bobolice/`. Image and report URLs are relative
  (`images/…`, `sprawozdania/…`) so they follow the base href on both hosts.
- **Limits:** GitHub Pages ignores `_headers` and `_redirects`, so the copy has
  no Content-Security-Policy or security headers and the old-URL 301s do not
  apply. Canonical URLs and the sitemap still point to Netlify (`SITE.url`),
  so search engines keep treating Netlify as the real site.

## Custom domain

Add it in Netlify (Domain management → Add a domain), then update
`SITE.url` in `src/app/core/site.ts`, the `og:image` URL in `src/index.html`,
and `public/robots.txt` and `public/sitemap.xml`. These must match the address
people actually use, because search engines take canonical URLs from them.

## What Netlify serves

| File                | Purpose                                                               |
| ------------------- | --------------------------------------------------------------------- |
| `public/_headers`   | Security headers (CSP, HSTS, …) and caching rules                     |
| `public/_redirects` | 301s from the old URLs (`index.htm`, `*.html`, old report file names) |
| `404.html`          | Prerendered "not found" page (created by `scripts/postbuild.mjs`)     |

The Content-Security-Policy allows no inline scripts except the exact ones
Angular emits: `scripts/postbuild.mjs` hashes them into `_headers` on every
build. After a deploy, the Netlify checks "Header rules" and "Redirect rules"
on the pull request show how many rules were applied.

The `_headers` and `_redirects` formats are also understood by Cloudflare
Pages, so moving hosts later needs no changes to these files.

## Local preview

```sh
npm run build && npm run serve:dist     # http://localhost:4300
# or with Netlify's own runtime (applies _headers/_redirects exactly):
npx netlify-cli serve
```

## Dependency updates fail to install

Angular supports exactly one TypeScript minor version at a time (see
`typescript` in the peer dependencies of `@angular/build`). Dependabot is told
to skip TypeScript major and minor updates and `@types/node` major updates for
that reason; bump them together with Angular using `ng update`.
