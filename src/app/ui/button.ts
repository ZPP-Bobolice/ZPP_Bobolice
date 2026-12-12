import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon' | 'glass';

/**
 * Styles a native `<a>` or `<button>`; semantics and keyboard behaviour stay
 * native. Usage: `<a ui-button variant="secondary" href="…">…</a>`.
 * Icon-only buttons must carry an accessible name (`aria-label` or
 * visually hidden text).
 *
 * Ghost and icon buttons are themed by the consumer through custom
 * properties rather than by overriding `background`, so the result does not
 * depend on stylesheet order: `--button-bg`, `--button-fg`,
 * `--button-bg-hover`. When the button sits on an image or a colour other
 * than the page, set `--button-bg` so the icon keeps 3:1 contrast
 * (WCAG 1.4.11).
 */
@Component({
  selector: 'a[ui-button], button[ui-button]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ui-button',
    '[class]': '"ui-button--" + variant()',
  },
  template: '<ng-content />',
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      min-block-size: var(--target-min);
      min-inline-size: var(--target-min);
      padding: var(--space-2) var(--space-4);
      border: 2px solid transparent;
      border-radius: var(--radius-pill);
      font-family: var(--font-body);
      font-size: var(--text-sm);
      font-weight: 600;
      line-height: 1.2;
      text-align: center;
      text-decoration: none;
      cursor: pointer;
      transition:
        background-color var(--duration-fast) var(--ease-out),
        color var(--duration-fast) var(--ease-out),
        border-color var(--duration-fast) var(--ease-out);
    }
    :host(.ui-button--primary) {
      background: var(--color-accent);
      color: var(--color-on-accent);
    }
    :host(.ui-button--secondary) {
      border-color: currentColor;
      background: transparent;
      color: var(--color-link);
    }
    :host(.ui-button--ghost),
    :host(.ui-button--icon) {
      background: var(--button-bg, transparent);
      color: var(--button-fg, inherit);
    }
    /* For controls placed on a picture: translucent, blurred, light text. */
    :host(.ui-button--glass) {
      border-color: var(--color-border);
      background: var(--color-glass);
      color: var(--color-text);
      backdrop-filter: blur(var(--blur-glass));
      box-shadow: var(--shadow-raised);
    }
    /* Hover only where there is a real pointer: on touch screens :hover
       sticks after a tap and would leave the button looking pressed. */
    @media (hover: hover) {
      :host(.ui-button--primary:hover) {
        background: var(--color-text);
        color: var(--color-on-accent);
      }
      :host(.ui-button--secondary:hover) {
        color: var(--color-link-hover);
      }
      :host(.ui-button--ghost:hover),
      :host(.ui-button--icon:hover) {
        background: var(--button-bg-hover, color-mix(in srgb, currentColor 15%, transparent));
      }
      :host(.ui-button--glass:hover) {
        background: var(--color-header);
      }
    }
    :host(.ui-button--ghost:active),
    :host(.ui-button--icon:active) {
      background: var(--button-bg-active, color-mix(in srgb, currentColor 25%, transparent));
    }
    :host(.ui-button--icon) {
      padding: var(--space-2);
      border-radius: var(--radius-pill);
      --icon-size: 1.5rem;
    }
    :host([disabled]) {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @media (forced-colors: active) {
      :host {
        border-color: ButtonText;
      }
    }
  `,
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
}
