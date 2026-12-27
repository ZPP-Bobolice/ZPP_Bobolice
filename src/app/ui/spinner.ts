import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Loading indicator: a turning ring with a short text below it, e.g.
 * `<ui-spinner>Wczytywanie…</ui-spinner>`. The text keeps the meaning when the
 * ring stands still (`prefers-reduced-motion: reduce`). It fades in after
 * `--spinner-delay`, so content that is ready almost at once does not flash.
 */
@Component({
  selector: 'ui-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="ring"></span>
    <span><ng-content /></span>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-3);
      font-size: var(--text-sm);
      text-align: center;
      animation: appear var(--duration-fast) var(--spinner-delay) both;
    }
    .ring {
      inline-size: 2.5rem;
      block-size: 2.5rem;
      border: 3px solid var(--color-border);
      border-block-start-color: var(--color-accent);
      border-radius: var(--radius-pill);
      animation: turn var(--spinner-turn) linear infinite;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    @keyframes turn {
      to {
        rotate: 1turn;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ring {
        animation: none;
      }
    }
  `,
})
export class Spinner {}
