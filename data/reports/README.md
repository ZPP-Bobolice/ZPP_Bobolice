# Sprawozdania roczne / Annual reports

This directory holds the foundation's annual reports and
[`reports.json`](reports.json), the list shown on the website.

How to add a report, either by linking to a file hosted elsewhere (easy way)
or by committing the PDF and archiving it with a git tag (hard way), is
described in the main README:
[Adding an annual report](../../README.md#adding-an-annual-report).

`npm run reports:verify` runs in CI and fails when the list and the files
disagree (missing file, size or checksum mismatch, unlisted PDF, wrong order).
