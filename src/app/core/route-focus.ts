import {
  DOCUMENT,
  DestroyRef,
  EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, skip } from 'rxjs';

/**
 * Moves keyboard and screen-reader focus after client-side navigation, which
 * browsers don't do for single-page apps (WCAG 2.4.3 Focus Order):
 *
 * - to the element named by the URL fragment (`/#galeria`), or
 * - to the page's `<h1>` when a new page is shown.
 *
 * The first navigation (initial page load) is skipped so focus is not stolen.
 */
export function provideRouteFocus(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const router = inject(Router);
    const document = inject(DOCUMENT);
    const view = document.defaultView;
    if (!view) return; // server render

    const subscription = router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        skip(1),
      )
      .subscribe(() => {
        const fragment = router.parseUrl(router.url).fragment;
        // Wait for the new view to render before looking for the target.
        view.requestAnimationFrame(() => {
          const target = fragment
            ? document.getElementById(fragment)
            : document.querySelector<HTMLElement>('main h1');
          if (!target) return;
          if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: !!fragment });
        });
      });

    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  });
}
