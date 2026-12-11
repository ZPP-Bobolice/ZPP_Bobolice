import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SkipLink } from '@zpp/ui';
import { SiteFooter } from './layout/site-footer';
import { SiteHeader } from './layout/site-header';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SkipLink, SiteHeader, SiteFooter],
  template: `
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
    main:focus {
      outline: none;
    }
  `,
})
export class App {}
