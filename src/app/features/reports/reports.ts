import manifest from '@data/reports/reports.json';

export interface Report {
  readonly year: number;
  /** Title of the document as published (Polish, like the document itself). */
  readonly title: string;
  readonly bytes: number;
  readonly pages: number;
  /** False for image-only scans without a text layer. */
  readonly accessibleText: boolean;
  /** Copy served by this website. */
  readonly href: string;
  /** Permanent copy pinned to an immutable git tag on GitHub. */
  readonly archiveHref: string;
}

/** Public URL prefix of the PDFs (see the `assets` entry in angular.json). */
export const REPORTS_BASE_PATH = '/sprawozdania';

const { repository, ref } = manifest.archive;

/** Annual reports, newest first. Source: data/reports/reports.json. */
export const REPORTS: readonly Report[] = manifest.reports.map((r) => ({
  year: r.year,
  title: r.title,
  bytes: r.bytes,
  pages: r.pages,
  accessibleText: r.accessibleText,
  href: `${REPORTS_BASE_PATH}/${r.file}`,
  archiveHref: `https://github.com/${repository}/blob/${ref}/data/reports/${r.file}`,
}));
