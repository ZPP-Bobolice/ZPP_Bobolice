import manifest from '@data/reports/reports.json';

/**
 * One entry of data/reports/reports.json. A report is published in one of two
 * ways (see data/reports/README.md):
 *
 * - `file`: the PDF is committed to data/reports, served by this site and
 *   archived permanently under an immutable `reports-YYYY` git tag;
 * - `url`:  the PDF is hosted elsewhere (foundation's server, cloud drive,
 *   government registry); the site only links to it.
 */
export interface ReportEntry {
  readonly year: number;
  readonly title: string;
  readonly file?: string;
  readonly url?: string;
  readonly bytes?: number;
  readonly pages?: number;
  readonly sha256?: string;
  readonly accessibleText: boolean;
}

interface ReportsManifest {
  readonly archive: { readonly repository: string; readonly ref: string };
  readonly reports: readonly ReportEntry[];
}

export interface Report {
  readonly year: number;
  /** Title of the document as published (Polish, like the document itself). */
  readonly title: string;
  readonly bytes?: number;
  readonly pages?: number;
  /** False for image-only scans without a text layer. */
  readonly accessibleText: boolean;
  /** Where the PDF can be downloaded. */
  readonly href: string;
  /** Host name for reports published on an external service, e.g. `drive.google.com`. */
  readonly externalHost?: string;
  /** Permanent copy pinned to an immutable git tag (committed reports only). */
  readonly archiveHref?: string;
}

/**
 * URL prefix of committed PDFs (see the `assets` entry in angular.json).
 * Relative, so it resolves against <base href> on any host path.
 */
export const REPORTS_BASE_PATH = 'sprawozdania';

export function toReport(entry: ReportEntry, archive: ReportsManifest['archive']): Report {
  const { year, title, bytes, pages, accessibleText } = entry;
  if (entry.file) {
    return {
      year,
      title,
      bytes,
      pages,
      accessibleText,
      href: `${REPORTS_BASE_PATH}/${entry.file}`,
      archiveHref: `https://github.com/${archive.repository}/blob/${archive.ref}/data/reports/${entry.file}`,
    };
  }
  if (entry.url) {
    return {
      year,
      title,
      bytes,
      pages,
      accessibleText,
      href: entry.url,
      externalHost: new URL(entry.url).host,
    };
  }
  throw new Error(`Report ${year} needs either "file" or "url" in data/reports/reports.json`);
}

const data = manifest as ReportsManifest;

/** Annual reports, newest first. Source: data/reports/reports.json. */
export const REPORTS: readonly Report[] = data.reports.map((entry) =>
  toReport(entry, data.archive),
);
