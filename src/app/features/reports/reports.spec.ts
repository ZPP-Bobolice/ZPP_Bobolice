import { REPORTS } from './reports';

describe('REPORTS', () => {
  it('lists reports newest first with unique years', () => {
    const years = REPORTS.map((r) => r.year);
    expect(years).toEqual([...years].sort((a, b) => b - a));
    expect(new Set(years).size).toBe(years.length);
  });

  it('serves each PDF locally and links a copy pinned to an immutable tag', () => {
    for (const report of REPORTS) {
      expect(report.href).toMatch(/^\/sprawozdania\/[a-z0-9-]+\.pdf$/);
      expect(report.archiveHref).toMatch(
        /^https:\/\/github\.com\/ZPP-Bobolice\/ZPP_Bobolice\/blob\/reports-\d{4}\/data\/reports\/[a-z0-9-]+\.pdf$/,
      );
      expect(report.archiveHref.endsWith(report.href.split('/').pop()!)).toBe(true);
    }
  });
});
