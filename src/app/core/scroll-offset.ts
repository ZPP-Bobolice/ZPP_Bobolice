import { ViewportScroller } from '@angular/common';
import {
  DOCUMENT,
  EnvironmentProviders,
  inject,
  provideEnvironmentInitializer,
} from '@angular/core';

/**
 * Makes in-page links (`/#misja`) stop in the right place below the sticky
 * navigation bar.
 *
 * The router's anchor scrolling positions the window itself and ignores the
 * CSS `scroll-padding-top` that browsers apply to native `#fragment` links.
 * Here it is given the same value, `--anchor-offset` (bar height plus
 * `--anchor-gap`, see tokens.css and base.css), so tuning that one token
 * changes every in-page link.
 *
 * A section's own top edge is mostly padding, so the heading, not the section,
 * is what lands at the offset: otherwise a link would scroll past its title.
 */
export function provideScrollOffset(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    const document = inject(DOCUMENT);
    const view = document.defaultView;
    if (!view) return; // server render

    inject(ViewportScroller).setOffset(() => {
      const offset = parseFloat(view.getComputedStyle(document.documentElement).scrollPaddingTop);
      const target = document.getElementById(decodeURIComponent(view.location.hash.slice(1)));
      const heading = target?.querySelector('h1, h2, h3');
      const headingInset =
        target && heading
          ? heading.getBoundingClientRect().top - target.getBoundingClientRect().top
          : 0;
      return [0, (offset || 0) - headingInset];
    });
  });
}
