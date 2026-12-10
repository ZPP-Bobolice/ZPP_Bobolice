import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

/** Long-form text formatting (legal pages, statements). */
@Component({
  selector: '[ui-prose]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'ui-prose' },
  template: '<ng-content />',
  styles: `
    @layer components {
      .ui-prose > * + * {
        margin-block-start: var(--space-4);
      }
      .ui-prose h2 {
        margin-block-start: var(--space-7);
        font-size: var(--text-lg);
      }
      .ui-prose h3 {
        margin-block-start: var(--space-6);
        font-size: var(--text-md);
      }
      .ui-prose :is(ul, ol) {
        padding-inline-start: var(--space-5);
      }
      .ui-prose li + li {
        margin-block-start: var(--space-2);
      }
      .ui-prose dt {
        font-weight: 600;
      }
      .ui-prose dd {
        margin: 0 0 var(--space-3);
      }
    }
  `,
})
export class Prose {}
