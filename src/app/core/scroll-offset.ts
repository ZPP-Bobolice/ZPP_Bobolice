import {
  DOCUMENT,
  EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';
import { ViewportScroller } from '@angular/common';

/**
 * Makes in-page links (`/#misja`) stop below the sticky navigation bar.
 *
 * The router's anchor scrolling positions the window itself and ignores the
 * CSS `scroll-padding-top` that browsers apply to native `#fragment` links, so
 * a section heading would end up hidden behind the bar. This reads the same
 * value from CSS (`--sticky-offset` in base.css), so there is one source of
 * truth, and it is 0 where the bar is not sticky.
 */
export function provideScrollOffset(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const view = inject(DOCUMENT).defaultView;
    if (!view) return; // server render
    const root = inject(DOCUMENT).documentElement;
    inject(ViewportScroller).setOffset(() => [
      0,
      parseFloat(view.getComputedStyle(root).scrollPaddingTop) || 0,
    ]);
  });
}
