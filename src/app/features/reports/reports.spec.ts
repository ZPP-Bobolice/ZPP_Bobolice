import { REPORTS, toReport } from './reports';

describe('REPORTS', () => {
  it('lists reports newest first with unique years', () => {
    const years = REPORTS.map((r) => r.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(new Set(years).size).toBe(years.length);
  });

  it('serves committed PDFs locally and links a copy pinned to an immutable tag', () => {
    for (const report of REPORTS.filter((r) => !r.externalHost)) {
      expect(report.href).toMatch(/^\/sprawozdania\/[a-z0-9-]+\.pdf$/);
      expect(report.archiveHref).toMatch(
        /^https:\/\/github\.com\/ZPP-Bobolice\/ZPP_Bobolice\/blob\/reports-\d{4}\/data\/reports\/[a-z0-9-]+\.pdf$/,
      );
      expect(report.archiveHref!.endsWith(report.href.split('/').pop()!)).toBe(true);
    }
  });
});

describe('toReport', () => {
  const archive = { repository: 'ZPP-Bobolice/ZPP_Bobolice', ref: 'reports-2021' };

  it('links externally hosted reports without an archive copy', () => {
    const report = toReport(
      { year: 2022, title: 'X', url: 'https://example.org/2022.pdf', accessibleText: true },
      archive,
    );
    expect(report.href).toBe('https://example.org/2022.pdf');
    expect(report.externalHost).toBe('example.org');
    expect(report.archiveHref).toBeUndefined();
  });

  it('rejects entries with neither file nor url', () => {
    expect(() => toReport({ year: 2022, title: 'X', accessibleText: true }, archive)).toThrow();
  });
});
