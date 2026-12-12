# Sprawozdania roczne / Annual reports

This directory holds the foundation's annual reports and
[`reports.json`](reports.json), the list shown on the website.

How to add a report, either by linking to a file hosted elsewhere (easy way)
or by committing the PDF and archiving it with a git tag (hard way), is
described in the main README:
[Annual reports](../../README.md#annual-reports)
(po polsku: [Sprawozdania roczne](../../README.pl.md#sprawozdania-roczne)).

`npm run reports:verify` runs in CI and fails when the list and the files
disagree (missing file, size or checksum mismatch, unlisted PDF, wrong order).

## Permanent links

Tag `reports-2021` is an immutable snapshot of the repository with all reports
up to 2021. These links never change, even if the files later move on `master`
(the tag must never be deleted or moved):

| Year | Report                                                                                                                  |
| ---- | ----------------------------------------------------------------------------------------------------------------------- |
| 2021 | [PDF](https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/2021-sprawozdanie-z-dzialalnosci.pdf) |
| 2020 | [PDF](https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/2020-sprawozdanie-z-dzialalnosci.pdf) |
| 2019 | [PDF](https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/2019-sprawozdanie-z-dzialalnosci.pdf) |
| 2018 | [PDF](https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/2018-sprawozdanie-merytoryczne.pdf)   |

Whole snapshot: <https://github.com/ZPP-Bobolice/ZPP_Bobolice/tree/reports-2021/data/reports>
