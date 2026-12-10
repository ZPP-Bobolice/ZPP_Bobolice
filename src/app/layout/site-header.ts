import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationStart, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { Button, Icon } from '@zpp/ui';
import { SITE } from '../core/site';

interface NavLink {
  readonly label: string;
  readonly fragment?: string;
}

/**
 * Pinned logo + menu button. The menu is a disclosure (button with
 * aria-expanded controlling a list of links), not an ARIA menu, which is the
 * recommended pattern for site navigation. Escape and clicks outside close it.
 */
@Component({
  selector: 'app-site-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, NgOptimizedImage, Button, Icon],
  host: {
    '(document:keydown.escape)': 'closeAndRestoreFocus()',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <header class="header">
      <a class="logo" routerLink="/">
        <img ngSrc="logo" width="1191" height="549" priority [alt]="logoAlt" />
      </a>

      <nav class="nav" i18n-aria-label="@@nav.label" aria-label="Główna">
        <button
          #toggle
          ui-button
          variant="icon"
          type="button"
          class="toggle"
          aria-controls="site-menu"
          [attr.aria-expanded]="open()"
          (click)="open.set(!open())"
        >
          <ui-icon [name]="open() ? 'close' : 'menu'" />
          <span class="visually-hidden" i18n="@@nav.toggle">Menu</span>
        </button>

        <div id="site-menu" class="menu" [hidden]="!open()">
          <ul role="list">
            @for (link of links; track link.label) {
              <li>
                <a routerLink="/" [fragment]="link.fragment" (click)="open.set(false)">
                  {{ link.label }}
                </a>
              </li>
            }
          </ul>
        </div>
      </nav>
    </header>
  `,
  styles: `
    .header {
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;
      z-index: var(--z-header);
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: var(--space-6) var(--layout-gutter);
      pointer-events: none;
    }
    .header > * {
      pointer-events: auto;
    }
    @media (min-width: 64rem) {
      /* Wide screens: logo and menu stay pinned in the margin, as before. */
      .header {
        position: fixed;
      }
    }
    .logo {
      display: block;
      border-radius: var(--radius-sm);
    }
    .logo img {
      inline-size: clamp(9rem, 12vw, 13rem);
    }
    .nav {
      position: relative;
    }
    .toggle {
      background: var(--color-on-accent);
      color: var(--color-text);
      --icon-size: 1.75rem;
      min-inline-size: 3rem;
      min-block-size: 3rem;
    }
    .toggle:hover {
      background: var(--color-surface);
    }
    .menu {
      position: absolute;
      inset-block-start: calc(100% + var(--space-2));
      inset-inline-end: 0;
      z-index: var(--z-menu);
      min-inline-size: 14rem;
      padding: var(--space-3);
      border-radius: var(--radius-md);
      background: var(--color-accent);
      box-shadow: var(--shadow-raised);
      transition:
        opacity var(--duration-normal) var(--ease-out),
        translate var(--duration-normal) var(--ease-out);
    }
    .menu[hidden] {
      display: none;
    }
    @starting-style {
      .menu {
        opacity: 0;
        translate: 0 -0.5rem;
      }
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    a:not(.logo) {
      display: flex;
      align-items: center;
      min-block-size: var(--target-min);
      padding-inline: var(--space-3);
      border-radius: var(--radius-sm);
      color: var(--color-on-accent);
      font-weight: 600;
      text-decoration: none;
    }
    a:not(.logo):hover {
      background: color-mix(in srgb, var(--color-on-accent) 12%, transparent);
      text-decoration: underline;
    }
    @media (forced-colors: active) {
      .menu {
        border: 1px solid CanvasText;
      }
    }
  `,
})
export class SiteHeader {
  protected readonly open = signal(false);
  protected readonly logoAlt = $localize`:@@nav.logoAlt:${SITE.name}:name: – strona główna`;
  protected readonly links: readonly NavLink[] = [
    { label: $localize`:@@nav.home:Strona główna` },
    { label: $localize`:@@nav.mission:Misja`, fragment: 'misja' },
    { label: $localize`:@@nav.gallery:Galeria`, fragment: 'galeria' },
    { label: $localize`:@@nav.reports:Sprawozdania`, fragment: 'sprawozdania' },
    { label: $localize`:@@nav.contact:Kontakt`, fragment: 'kontakt' },
  ];

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly toggle = viewChild.required('toggle', { read: ElementRef<HTMLButtonElement> });

  constructor() {
    inject(Router)
      .events.pipe(
        filter((e) => e instanceof NavigationStart),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.open.set(false));
  }

  protected closeAndRestoreFocus(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.toggle().nativeElement.focus();
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}
