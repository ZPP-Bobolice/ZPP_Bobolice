# Deployment (GitHub Pages)

The site is a static, prerendered build (`dist/zpp-bobolice/browser`) hosted on
GitHub Pages at <https://zpp-bobolice.github.io/ZPP_Bobolice/>. Two GitHub
Actions workflows look after it:

- [`ci.yml`](../.github/workflows/ci.yml) runs lint, unit tests, the build and
  the end-to-end/accessibility tests on every pull request. It does not deploy.
- [`deploy-pages.yml`](../.github/workflows/deploy-pages.yml) builds and
  publishes `master`.

There are no pull request previews; use the [local preview](#local-preview).

## How a deploy works

- **When:** on every push to `master`, every 6 hours, on a
  `design-system-updated` repository dispatch, and by hand (Actions → Deploy
  to GitHub Pages → Run workflow).
- **Design system:** the public `kmd-labs/design-system` repository is checked
  out on each run into `.design-system/`, an ephemeral, git-ignored folder.
  Nothing is committed back, so no bot account, token or sync pull request is
  needed; the scheduled run picks up design-system changes.
- **Sub-path:** the site is served under `/ZPP_Bobolice/`, so the workflow
  builds with `--base-href /ZPP_Bobolice/`. Image and report URLs are relative
  (`images/…`, `sprawozdania/…`) so they follow the base href.
- **More than `ng build`:** the workflow also generates the images, the
  `404.html` page and the CSP hashes, like `npm run build`.

## One-time setup

1. **Turn on GitHub Pages from Actions** (Settings → Pages → Build and
   deployment → Source: _GitHub Actions_).
2. **Protect `master`** (Settings → Branches or Rules): require the
   **Lint, test & build** check to pass before merging. Whatever lands on
   `master` is published, so this is what keeps a failing build or an
   accessibility regression off the live site.

## What GitHub Pages does not do

| File                | Purpose                                                               | On GitHub Pages                                |
| ------------------- | --------------------------------------------------------------------- | ---------------------------------------------- |
| `404.html`          | Prerendered "not found" page (created by `scripts/postbuild.mjs`)     | Works                                          |
| `public/_headers`   | Security headers (CSP, HSTS, …) and caching rules                     | Ignored; applied by the local test server      |
| `public/_redirects` | 301s from the old URLs (`index.htm`, `*.html`, old report file names) | Ignored                                        |
| `public/robots.txt` | Points search engines to the sitemap                                  | Not read, because it is not at the domain root |

`_headers` and `_redirects` use a format that Netlify and Cloudflare
Pages understand, so they take effect again if the site moves to such a host.
`netlify.toml` holds the build settings from when Netlify was the host. A custom
domain puts the site at the domain root, so `robots.txt` is then read.

## Custom domain

Add it in Settings → Pages → Custom domain; the workflow picks up the new base
path by itself. Then update `SITE.url` in `src/app/core/site.ts`, the `og:image`
URL in `src/index.html`, `public/robots.txt`, `public/sitemap.xml` and the
canonical URL in `e2e/site.spec.ts`. These must match the address people
actually use, because search engines take canonical URLs from them.

## Local preview

```sh
npm run build && npm run serve:dist     # http://localhost:4300
```

## Dependency updates fail to install

Angular supports exactly one TypeScript minor version at a time (see
`typescript` in the peer dependencies of `@angular/build`). Dependabot is told
to skip TypeScript major and minor updates and `@types/node` major updates for
that reason; bump them together with Angular using `ng update`.
