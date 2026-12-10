import { TestBed } from '@angular/core/testing';
import { ReportCard } from './report-card';
import { Report } from './reports';

const report: Report = {
  year: 2020,
  title: 'Sprawozdanie z działalności fundacji za rok 2020',
  bytes: 3_162_021,
  pages: 6,
  accessibleText: false,
  href: '/sprawozdania/2020-sprawozdanie-z-dzialalnosci.pdf',
  archiveHref: 'https://github.com/ZPP-Bobolice/ZPP_Bobolice/blob/reports-2021/data/reports/x.pdf',
};

async function render(input: Report): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(ReportCard);
  fixture.componentRef.setInput('report', input);
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('ReportCard', () => {
  it('names the download link with year, format and size', async () => {
    const el = await render(report);
    const download = el.querySelector<HTMLAnchorElement>('a.download')!;
    expect(download.getAttribute('href')).toBe(report.href);
    expect(download.textContent?.replace(/\s+/g, ' ').trim()).toMatch(
      /^Pobierz sprawozdanie za 2020 r\. \(PDF, 3,2\sMB\)$/,
    );
  });

  it('uses Polish plural forms for the page count', async () => {
    expect((await render(report)).querySelector('.meta')?.textContent).toContain('6 stron');
    expect((await render({ ...report, pages: 3 })).querySelector('.meta')?.textContent).toContain(
      '3 strony',
    );
  });

  it('warns about scans and offers an accessible copy', async () => {
    const note = (await render(report)).querySelector('.note');
    expect(note?.textContent).toContain('Skan bez warstwy tekstowej');
    expect(note?.querySelector('a')?.getAttribute('href')).toMatch(
      /^mailto:zpp\.bobolice@gmail\.com\?subject=/,
    );
  });

  it('omits the scan warning for text-based PDFs', async () => {
    expect((await render({ ...report, accessibleText: true })).querySelector('.note')).toBeNull();
  });

  it('links externally hosted reports and omits the archive link', async () => {
    const el = await render({
      year: 2022,
      title: 'Sprawozdanie za rok 2022',
      accessibleText: true,
      href: 'https://example.org/2022.pdf',
      externalHost: 'example.org',
    });
    const download = el.querySelector<HTMLAnchorElement>('a.download')!;
    expect(download.getAttribute('href')).toBe('https://example.org/2022.pdf');
    expect(download.hasAttribute('download')).toBe(false);
    expect(download.textContent?.replace(/\s+/g, ' ')).toContain('plik w serwisie example.org');
    expect(el.querySelector('.meta')?.textContent).toContain('na stronie example.org');
    expect(el.querySelector('a.archive')).toBeNull();
  });
});
