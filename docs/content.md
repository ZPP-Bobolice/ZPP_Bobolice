# Editing content

Gallery photos and annual reports are data files in `data/`. How to update
them is in the README: [Updating the content](../README.md#updating-the-content)
(Polish: [Aktualizacja treści](../README.pl.md#aktualizacja-treści)). This page
covers everything else.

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

Gallery captions and descriptions are not in `messages.xlf`: add them to the
optional `translations` field of each photo in `data/gallery/gallery.json`
(missing texts fall back to Polish). Report titles stay in Polish, like the
documents themselves (links carry `hreflang="pl"`).
