import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  afterNextRender,
  inject,
  input,
  signal,
} from '@angular/core';

/**
 * Branded loading screen with the projected content (normally the logo)
 * centred on the brand colour. It covers the page until the page has fully
 * loaded (images and fonts, and Angular has taken over the prerendered HTML),
 * then stays for `linger` more milliseconds so the logo can be seen, and
 * fades away.
 *
 * Accessibility and robustness:
 * - `aria-hidden` and nothing focusable: screen readers read the page
 *   underneath straight away.
 * - Any key press, click, tap or scroll dismisses it at once, so keyboard
 *   focus is never hidden behind it (WCAG 2.4.11) and nobody is made to wait.
 * - It never waits longer than `maxWait`, so a slow image cannot trap people
 *   behind it; without JavaScript a CSS fallback removes it after
 *   `--splash-timeout`.
 * - With `prefers-reduced-motion: reduce` it appears and disappears without
 *   animation. It is never printed.
 *
 * Client-side navigation keeps the app shell, so it is shown once per page
 * load, not on every route change.
 */
@Component({
  selector: 'ui-splash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'aria-hidden': 'true',
    '[class.ui-splash--done]': 'done()',
    '(document:keydown)': 'dismiss()',
    '(document:pointerdown)': 'dismiss()',
    '(window:wheel)': 'dismiss()',
  },
  template: `<div class="ui-splash__content"><ng-content /></div>`,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: var(--z-splash);
      display: grid;
      place-items: center;
      padding: var(--layout-gutter);
      background: var(--splash-bg, var(--color-header));
      pointer-events: none;
      /* Keeps the brand colours in forced-colours mode, where a white logo
         would otherwise vanish on a light system background. */
      forced-color-adjust: none;
      /* No-JavaScript fallback: leave on our own after a while. */
      animation: ui-splash-out var(--splash-fade) var(--ease-out) var(--splash-timeout) forwards;
    }
    :host(.ui-splash--done) {
      animation: ui-splash-out-now var(--splash-fade) var(--ease-out) forwards;
    }
    .ui-splash__content {
      animation: ui-splash-in var(--splash-reveal) var(--ease-out) both;
    }
    @keyframes ui-splash-in {
      from {
        opacity: 0;
        scale: 0.94;
      }
    }
    @keyframes ui-splash-out {
      to {
        opacity: 0;
        visibility: hidden;
      }
    }
    @keyframes ui-splash-out-now {
      to {
        opacity: 0;
        visibility: hidden;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ui-splash__content {
        animation: none;
      }
    }
    @media print {
      :host {
        display: none;
      }
    }
  `,
})
export class Splash {
  /** How long the splash stays after the page is ready, in milliseconds. */
  readonly linger = input(1000);
  /** Upper bound from the moment the app starts, in milliseconds. */
  readonly maxWait = input(6000);

  protected readonly done = signal(false);
  private readonly document = inject(DOCUMENT);

  constructor() {
    // Runs in the browser only, once Angular has hydrated the page.
    afterNextRender(() => {
      const window = this.document.defaultView!;
      const loaded =
        this.document.readyState === 'complete'
          ? Promise.resolve()
          : new Promise<void>((resolve) =>
              window.addEventListener('load', () => resolve(), { once: true }),
            );
      Promise.all([loaded, this.document.fonts?.ready]).then(() =>
        window.setTimeout(() => this.dismiss(), this.linger()),
      );
      window.setTimeout(() => this.dismiss(), this.maxWait());
    });
  }

  protected dismiss(): void {
    this.done.set(true);
  }
}
