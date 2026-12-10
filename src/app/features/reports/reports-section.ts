import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Section } from '@zpp/ui';
import { ReportCard } from './report-card';
import { REPORTS } from './reports';

@Component({
  selector: 'app-reports-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Section, ReportCard],
  template: `
    <section
      ui-section
      id="sprawozdania"
      heading="Sprawozdania roczne"
      i18n-heading="@@reports.heading"
    >
      <p i18n="@@reports.intro">
        Sprawozdania z działalności fundacji za kolejne lata. Każdy dokument możesz pobrać z tej
        strony lub z trwałej kopii archiwalnej w serwisie GitHub.
      </p>
      <ul class="grid" role="list">
        @for (report of reports; track report.year) {
          <li><app-report-card [report]="report" /></li>
        }
      </ul>
    </section>
  `,
  styles: `
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
      gap: var(--space-4);
      max-inline-size: none;
      margin: var(--space-6) 0 0;
      padding: 0;
      list-style: none;
    }
  `,
})
export class ReportsSection {
  protected readonly reports = REPORTS;
}
