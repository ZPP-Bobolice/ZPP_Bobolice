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
2. **Retire GitHub Pages** (Settings → Pages → Source: _None_); the
   repository root no longer contains a website.
3. Optional: in Netlify, turn on deploy notifications (Site configuration →
   Notifications) so failed production deploys are e-mailed.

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
