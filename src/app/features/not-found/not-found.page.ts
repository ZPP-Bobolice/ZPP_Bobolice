import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Page, Prose } from '@zpp/ui';

@Component({
  selector: 'app-not-found-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Page, Prose, RouterLink],
  template: `
    <ui-page heading="Nie znaleziono strony" i18n-heading="@@notFound.heading">
      <div ui-prose>
        <p i18n="@@notFound.body">
          Strona, której szukasz, nie istnieje lub została przeniesiona. Sprawozdania roczne
          znajdziesz na <a routerLink="/" fragment="sprawozdania">stronie głównej</a>.
        </p>
        <p><a routerLink="/" i18n="@@common.backHome">Wróć na stronę główną</a></p>
      </div>
    </ui-page>
  `,
})
export class NotFoundPage {}
