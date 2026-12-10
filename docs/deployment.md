# Deployment (Cloudflare Pages)

The site is a static build (`dist/zpp-bobolice/browser`) deployed to
Cloudflare Pages by GitHub Actions ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)):

- every pull request from this repository gets a **preview** deployment
  (`https://<branch>.zpp-bobolice.pages.dev`), linked from the PR's
  "Deployments" section;
- every push to `master` deploys to **production**
  (`https://zpp-bobolice.pages.dev`).

Deployment only runs after lint, unit, build and accessibility tests pass.

## One-time setup

1. **Create the Pages project** (Cloudflare dashboard → Workers & Pages →
   Create → Pages → _Direct Upload_, name it `zpp-bobolice`), or from a
   terminal:
   ```sh
   npx wrangler pages project create zpp-bobolice --production-branch master
   ```
   Use direct upload, not Cloudflare's Git integration, so the build runs in
   CI where the tests are.
2. **Create an API token**: My Profile → API Tokens → Create Token →
   _Custom token_ with permission **Account → Cloudflare Pages → Edit**.
3. **Add repository secrets** (GitHub → Settings → Secrets and variables →
   Actions):
   - `CLOUDFLARE_API_TOKEN` – the token above
   - `CLOUDFLARE_ACCOUNT_ID` – shown in the dashboard sidebar
4. Optional: in GitHub → Settings → Environments, add protection rules to
   `production`.
5. **Retire GitHub Pages** (Settings → Pages → Source: _None_) once the new
   site is live; the repository root no longer contains a website.

## Custom domain

Add it in the Pages project → Custom domains, then update `SITE.url` in
`src/app/core/site.ts`, the `og:image` URL in `src/index.html`, and
`public/robots.txt` and `public/sitemap.xml`.

## What Cloudflare serves

| File                | Purpose                                                               |
| ------------------- | --------------------------------------------------------------------- |
| `public/_headers`   | Security headers (CSP, HSTS, …) and caching rules                     |
| `public/_redirects` | 301s from the old URLs (`index.htm`, `*.html`, old report file names) |
| `404.html`          | Prerendered "not found" page (created by `scripts/postbuild.mjs`)     |

The Content-Security-Policy allows no inline scripts except the exact ones
Angular emits: `scripts/postbuild.mjs` hashes them into `_headers` on every
build.

## Local preview

```sh
npm run build && npm run serve:dist     # http://localhost:4300
# or with Cloudflare's runtime (applies _headers/_redirects exactly):
npx wrangler pages dev dist/zpp-bobolice/browser
```

## Hosting through the host's own Git integration (Netlify, Cloudflare)

Instead of deploying from GitHub Actions, you can connect the repository
directly in Netlify or Cloudflare Pages. Pick **one** deployment path per
site; running both against the same project causes confusing double deploys.

The build is the same everywhere:

| Setting           | Value                       |
| ----------------- | --------------------------- |
| Build command     | `npm run build`             |
| Publish directory | `dist/zpp-bobolice/browser` |
| Node.js version   | 22 (read from `.nvmrc`)     |

- **Netlify** reads [`netlify.toml`](../netlify.toml), so nothing needs to be
  set in its UI. Leave the UI fields empty or identical to the table.
  Netlify's automatic Angular plugin **fails the build** if the publish
  directory is anything else (for example `/` left over from the old static
  site). Use `npm run build`, not a bare `ng build`: the script also
  generates the images, the `404.html` page and the CSP hashes.
  `_headers` and `_redirects` work on Netlify unchanged.
- **Cloudflare Pages** takes the build command and output directory from the
  dashboard (Settings → Builds); `wrangler.toml` only supplies the output
  directory.

### Dependency updates fail to install

Angular supports exactly one TypeScript minor version at a time (see
`typescript` in the peer dependencies of `@angular/build`). Dependabot is told
to skip TypeScript major and minor updates and `@types/node` major updates for
that reason; bump them together with Angular using `ng update`.
