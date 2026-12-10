# Editing content

## Annual reports (sprawozdania)

See [Adding an annual report](../README.md#adding-an-annual-report) in the
main README: link to a file hosted elsewhere (easy way), or commit the PDF and
archive it with a git tag (hard way).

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
