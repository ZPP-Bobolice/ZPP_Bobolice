# Editing content

## Annual reports (sprawozdania)

Reports live in [`data/reports`](../data/reports). Follow the step-by-step
guide in [`data/reports/README.md`](../data/reports/README.md). In short:

1. Add the PDF as `data/reports/<year>-sprawozdanie-z-dzialalnosci.pdf`.
2. Add an entry at the top of `reports.json`, then run
   `npm run reports:verify -- --fix` to fill in size, checksum and page count.
3. If the PDF is a scan without selectable text, set `"accessibleText": false`.
   The site then flags it and offers an accessible copy by e-mail, and the
   accessibility statement lists it automatically. Prefer publishing a
   text-based (ideally tagged) PDF instead.
4. After merging, tag the archive and bump `archive.ref`:
   `git tag -a reports-<year> -m "…" && git push origin reports-<year>`.

The website serves each file at `/sprawozdania/<file>` and also links to the
permanent GitHub copy pinned to the tag.

## Gallery photos

1. Put the original JPEG/PNG in `src/images/gallery/` (any size; it is never
   upscaled).
2. Run `npm run images`. This writes WebP renditions to `.generated/images`
   (not committed) and updates `src/app/generated/image-manifest.ts`
   (committed).
3. Add an entry to
   [`gallery-items.ts`](../src/app/features/gallery/gallery-items.ts) with:
   - `caption` – a short visible title,
   - `alt` – a description for people who cannot see the picture. Describe
     what matters (what, where, which era); transcribe any important text in
     the image (e.g. on postcards).

A unit test fails if a photo in `src/images/gallery` is not listed, or if a
description is missing.

## Texts

Texts are written in Polish directly in the component templates, marked with
`i18n="@@some.id"` (or `$localize` in TypeScript). Stable `@@` IDs keep
translations attached when wording changes.

Site-wide facts (e-mail, KRS/REGON/NIP, bank account, address, URLs) are in
[`src/app/core/site.ts`](../src/app/core/site.ts). The accessibility statement
dates are there too: update `ACCESSIBILITY_STATEMENT` after significant
changes, and at least once a year.

After changing text, run `npm run i18n:extract`; CI fails if
`src/locale/messages.xlf` is out of date.

## Translations

The site is set up for one language (Polish, the source locale) and builds to
the site root. To add, for example, English:

1. `cp src/locale/messages.xlf src/locale/messages.en.xlf` and add `<target>`
   translations (any XLIFF 2 tool works).
2. In `angular.json`, under `projects.zpp-bobolice.i18n.locales`, add:
   ```json
   "en": { "translation": "src/locale/messages.en.xlf", "subPath": "en" }
   ```
3. Build: Polish stays at `/`, English is generated under `/en/`. Add a
   language switcher linking between them and `hreflang` alternates.

Report titles stay in Polish, like the documents themselves (links carry
`hreflang="pl"`).
