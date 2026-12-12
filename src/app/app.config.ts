import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { TitleStrategy, provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideImageLoader } from './core/image-loader';
import { provideRouteFocus } from './core/route-focus';
import { provideScrollOffset } from './core/scroll-offset';
import { SiteTitleStrategy } from './core/title-strategy';
import { routes } from './app.routes';

// Change detection is zoneless (the Angular default since v21): no zone.js.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ anchorScrolling: 'enabled', scrollPositionRestoration: 'enabled' }),
    ),
    { provide: TitleStrategy, useClass: SiteTitleStrategy },
    provideRouteFocus(),
    provideScrollOffset(),
    provideClientHydration(withEventReplay()),
    provideImageLoader(),
  ],
};
