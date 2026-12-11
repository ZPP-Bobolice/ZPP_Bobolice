import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  computed,
  inject,
  input,
} from '@angular/core';
import { Card, FileSizePipe, Icon, formatFileSize } from '@zpp/ui';
import { SITE } from '../../core/site';
import { Report } from './reports';

@Component({
  selector: 'app-report-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Card, Icon, FileSizePipe],
  template: `
    @let r = report();
    <article ui-card [attr.aria-labelledby]="headingId()">
      <p class="year" aria-hidden="true">{{ r.year }}</p>
      <h3 class="title" [id]="headingId()">{{ r.title }}</h3>
      <p class="meta">
        <span>PDF</span>
        @if (r.pages) {
          <span i18n="@@reports.pages">{r.pages, plural,
            =1 {1 strona}
            few {{{ r.pages }} strony}
            many {{{ r.pages }} stron}
            other {{{ r.pages }} strony}
          }</span>
        }
        @if (r.bytes) {
          <span>{{ r.bytes | fileSize }}</span>
        }
        @if (r.externalHost) {
          <span i18n="@@reports.externalHost">na stronie {{ r.externalHost }}</span>
        }
      </p>

      @if (!r.accessibleText) {
        <p class="note">
          <ui-icon name="info" />
          <span i18n="@@reports.scanNote">
            Skan bez warstwy tekstowej – może być nieczytelny dla czytników ekranu.
            <a [href]="accessibleCopyHref()">Poproś o wersję dostępną</a>.
          </span>
        </p>
      }

      <div class="actions">
        <a
          class="download"
          [href]="r.href"
          hreflang="pl"
          type="application/pdf"
          [attr.download]="r.externalHost ? null : ''"
        >
          <ui-icon name="download" />
          <span i18n="@@reports.download">
            Pobierz<span class="visually-hidden">
              sprawozdanie za {{ r.year }} r. ({{ formatLabel() }})</span
            >
          </span>
        </a>
        @if (r.archiveHref) {
          <a class="archive" [href]="r.archiveHref" hreflang="pl">
            <ui-icon name="archive" />
            <span i18n="@@reports.archive">
              Kopia archiwalna w GitHub<span class="visually-hidden">
                – sprawozdanie za {{ r.year }} r.</span
              >
            </span>
          </a>
        }
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      block-size: 100%;
    }
    article {
      block-size: 100%;
    }
    .year {
      margin: 0;
      font-family: var(--font-display);
      font-size: var(--text-2xl);
      line-height: 1;
      color: var(--color-accent);
    }
    .title {
      margin: 0;
      font-family: var(--font-body);
      font-size: var(--text-md);
      font-weight: 600;
      line-height: var(--leading-tight);
    }
    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0 var(--space-2);
    }
    .meta > span + span::before {
      content: '·' / '';
      margin-inline-end: var(--space-2);
    }
    .meta,
    .note {
      margin: 0;
      font-size: var(--text-sm);
      color: var(--color-text-muted);
    }
    .note {
      display: flex;
      gap: var(--space-2);
      align-items: flex-start;
    }
    .note ui-icon {
      margin-block-start: 0.15em;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin-block-start: auto;
      padding-block-start: var(--space-3);
    }
    .actions a {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      min-block-size: var(--target-min);
      font-weight: 600;
    }
    .download {
      justify-content: center;
      padding-inline: var(--space-4);
      border-radius: var(--radius-pill);
      background: var(--color-accent);
      color: var(--color-on-accent);
      text-decoration: none;
      --icon-size: 1.5rem;
    }
    .download:hover {
      background: var(--color-text);
      color: var(--color-on-accent);
    }
    .archive {
      font-size: var(--text-sm);
      font-weight: 400;
    }
  `,
})
export class ReportCard {
  readonly report = input.required<Report>();

  private readonly locale = inject(LOCALE_ID);

  protected readonly headingId = computed(() => `report-${this.report().year}`);
  /** "PDF, 3,2 MB" / "PDF, plik w serwisie example.org" for the link's accessible name. */
  protected readonly formatLabel = computed(() => {
    const { bytes, externalHost } = this.report();
    const parts = ['PDF'];
    if (bytes) parts.push(formatFileSize(bytes, this.locale));
    if (externalHost)
      parts.push($localize`:@@reports.externalLabel:plik w serwisie ${externalHost}:host:`);
    return parts.join(', ');
  });
  protected readonly accessibleCopyHref = computed(() => {
    const subject = $localize`:@@reports.accessibleCopySubject:Prośba o dostępną wersję sprawozdania za ${this.report().year}:year: r.`;
    return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}`;
  });
}
