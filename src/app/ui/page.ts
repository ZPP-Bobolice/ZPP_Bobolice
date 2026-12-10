import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Layout for standalone content pages: clears the pinned header, renders the
 * page's single `<h1>` and places content in the reading column.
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
      padding: calc(var(--space-9) + var(--space-7)) var(--layout-gutter) var(--space-section);
    }
    @media (min-width: 64rem) {
      .page {
        max-inline-size: none;
        padding-inline-start: calc(var(--layout-gutter) + var(--layout-aside));
        padding-block-start: var(--space-9);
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
