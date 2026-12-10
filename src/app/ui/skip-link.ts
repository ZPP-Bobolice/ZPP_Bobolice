import { DOCUMENT, ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

/**
 * First focusable element on every page; lets keyboard users bypass the
 * header (WCAG 2.4.1). Focus is moved programmatically because a plain
 * `href="#id"` would be resolved against `<base href>` and leave the page.
 */
@Component({
  selector: 'ui-skip-link',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a [href]="'#' + target()" (click)="skip($event)"><ng-content /></a>`,
  styles: `
    a {
      position: fixed;
      inset-block-start: var(--space-3);
      inset-inline-start: var(--space-3);
      z-index: calc(var(--z-menu) + 1);
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-sm);
      background: var(--color-accent);
      color: var(--color-on-accent);
      font-weight: 600;
      transform: translateY(-200%);
    }
    a:focus {
      transform: none;
    }
  `,
})
export class SkipLink {
  readonly target = input.required<string>();
  private readonly document = inject(DOCUMENT);

  protected skip(event: Event): void {
    const el = this.document.getElementById(this.target());
    if (!el) return;
    event.preventDefault();
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus();
  }
}
