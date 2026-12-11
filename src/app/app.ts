import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SkipLink, Splash } from '@zpp/ui';
import { SiteFooter } from './layout/site-footer';
import { SiteHeader } from './layout/site-header';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, NgOptimizedImage, SkipLink, Splash, SiteHeader, SiteFooter],
  template: `
    <ui-splash>
      <img
        class="splash-logo"
        ngSrc="logo"
        width="1191"
        height="549"
        sizes="22rem"
        priority
        alt=""
      />
    </ui-splash>
    <ui-skip-link target="main-content" i18n="@@app.skipToContent">Przejdź do treści</ui-skip-link>
    <app-site-header />
    <main id="main-content">
      <router-outlet />
    </main>
    <app-site-footer />
  `,
  styles: `
    :host {
      display: block;
    }
    .splash-logo {
      display: block;
      inline-size: min(22rem, 70vw);
      block-size: auto;
    }
    main:focus {
      outline: none;
    }
  `,
})
export class App {}
