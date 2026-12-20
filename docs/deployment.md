# Deployment (GitHub Pages)

The site is a static, prerendered build (`dist/zpp-bobolice/browser`) published
to **GitHub Pages** at <https://zpp-bobolice.github.io/ZPP_Bobolice/>.

[`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml)
builds and deploys it:

- on every push to `master`;
- every 6 hours, and on a `design-system-updated` repository dispatch, to pick
  up changes in the shared design system;
- by hand (Actions → Deploy to GitHub Pages → Run workflow).

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs lint, unit
tests, the build and the end-to-end/accessibility tests on every pull request
and on `master`. It does not deploy.

## One-time setup

1. **Turn on Pages from Actions**: Settings → Pages → Build and deployment →
   Source: _GitHub Actions_.
2. **Protect `master`** (Settings → Rules or Branches): require the
   **Lint, test & build** check to pass before merging. The deploy workflow
   publishes whatever lands on `master`, so this is what keeps a failing build
   or an accessibility regression off the live site.

## How the build differs from a normal host

GitHub Pages serves static files and nothing else. That shapes a few things:

| Need                        | How it is done here                                                                                                                                                                                                                             |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Site under `/ZPP_Bobolice/` | The workflow builds with `--base-href` from `actions/configure-pages`. Use **relative** URLs (`images/…`), never root-absolute ones (`/images/…`).                                                                                              |
| Security headers            | Pages cannot set headers. `scripts/postbuild.mjs` puts the Content-Security-Policy (inline scripts allowed by hash only) and the referrer policy in a `<meta>` tag in every page.                                                               |
| Old URLs                    | Pages cannot send 301s. It serves `404.html` for unknown addresses, and `public/legacy-redirects.js` (added to that page only) sends the old `index.htm`, `*.html` and report file names to the new ones. Add a line there when a path changes. |
| Not-found page              | `404.html`, prerendered (created by `scripts/postbuild.mjs`), served with status 404.                                                                                                                                                           |

What this costs compared with a host that can set headers:

- **No `frame-ancestors`, `Permissions-Policy` or `Cross-Origin-Opener-Policy`.**
  Browsers ignore `frame-ancestors` in a `<meta>` tag, so another site could
  show this one inside a frame. The site has no forms or logins, so the risk
  is low. GitHub sends HTTPS and HSTS itself.
- **No per-pull-request preview.** Check a change with `npm run build &&
npm run serve:dist` (below), or download the `dist` artifact from the CI run.
- **Redirects happen in the browser**, not as 301s, so search engines learn
  about moved pages more slowly.
- **`robots.txt` is only read at the root of a host.** On a project site it
  sits at `/ZPP_Bobolice/robots.txt`, where crawlers ignore it. The site
  allows all crawlers anyway; the file becomes effective with a custom domain.

## Custom domain

1. Settings → Pages → Custom domain, and add the DNS record GitHub shows.
2. Update the address in `SITE.url` (`src/app/core/site.ts`), the `og:image`
   URL in `src/index.html`, and `public/robots.txt` and `public/sitemap.xml`.
   They must match the address people use, because search engines take
   canonical URLs from them.
3. Nothing else changes: the workflow reads the base path from
   `actions/configure-pages`, which becomes `/` on a custom domain.

## Local preview

```sh
npm run build && npm run serve:dist     # http://localhost:4300
```

`serve:dist` serves the build like Pages does (`/path` → `/path/index.html`,
unknown addresses → `404.html`). It serves the site at `/`, while Pages uses
`/ZPP_Bobolice/`; to try the sub-path build, run
`npx ng build --base-href /ZPP_Bobolice/ && node scripts/postbuild.mjs`.

## Dependency updates fail to install

Angular supports exactly one TypeScript minor version at a time (see
`typescript` in the peer dependencies of `@angular/build`). Dependabot is told
to skip TypeScript major and minor updates and `@types/node` major updates for
that reason; bump them together with Angular using `ng update`.
