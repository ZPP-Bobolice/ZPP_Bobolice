# Sprawozdania roczne / Annual reports

This directory is the **single source of truth** for the foundation's annual
reports. The files are:

- copied into the website build and served at `/sprawozdania/<file>`;
- permanently archived in git: every report is also linked from the website to
  an immutable tag (`reports-<latest year>`), e.g.
  `https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/2021-sprawozdanie-z-dzialalnosci.pdf`.

## Adding a new report

1. Copy the PDF here as `<year>-sprawozdanie-z-dzialalnosci.pdf`
   (lowercase, no spaces or Polish characters).
2. Add an entry at the **top** of `reports.json`. Run
   `npm run reports:verify -- --fix` to fill in `bytes`, `pages` (when
   `pdfinfo` is installed) and `sha256` automatically.
3. Set `accessibleText` to `false` if the PDF is a scan without a text layer
   (it will be marked on the website and covered by the accessibility statement).
4. Merge to `master`, then create and push the archive tag and bump
   `archive.ref` in a follow-up commit:

   ```sh
   git tag -a reports-2022 -m "Sprawozdania roczne do 2022 r."
   git push origin reports-2022
   ```

   Older tags keep working, so links shared earlier never break.

`npm run reports:verify` runs in CI and fails when the manifest and the files
disagree (missing file, size or checksum mismatch, unknown file).
