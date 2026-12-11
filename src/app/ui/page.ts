import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Layout for standalone content pages: renders the page's single `<h1>` and
 * places content in the reading column.
 */
@Component({
  selector: 'ui-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="page">
      <h1>{{ heading() }}</h1>
      <ng-content />
    </article>
  `,
  styles: `
    .page {
      max-inline-size: calc(var(--layout-content-max) + 2 * var(--layout-gutter));
      padding: var(--space-section) var(--layout-gutter);
    }
    @media (min-width: 64rem) {
      .page {
        max-inline-size: none;
        padding-inline-start: calc(var(--layout-gutter) + var(--layout-aside));
      }
      .page > :is(h1, *) {
        max-inline-size: var(--layout-content-max);
      }
    }
  `,
})
export class Page {
  readonly heading = input.required<string>();
}
