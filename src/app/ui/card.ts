import { ChangeDetectionStrategy, Component } from '@angular/core';

/** A raised surface for grouped content. Use on `article` or `li`. */
@Component({
  selector: '[ui-card]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content />',
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-5);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      color: var(--color-text);
    }
  `,
})
export class Card {}
