import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { imageSrcset } from '../../core/image-loader';
import { SITE } from '../../core/site';

@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage],
  template: `
    <h1 class="visually-hidden">{{ siteName }}</h1>
    <div class="hero">
      <img
        ngSrc="hero-rycina"
        [ngSrcset]="srcset"
        sizes="(orientation: portrait) 180vw, 90vw"
        width="780"
        height="519"
        priority
        i18n-alt="@@hero.alt"
        alt="Dawna rycina przedstawiająca pałac w Bobolicach z wieżą zegarową, otoczony drzewami, oraz sąsiednie zabudowania folwarku."
      />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    /* The palace stays put while the page scrolls over it (like the original
       site). Pinning only makes sense when the whole picture fits on screen,
       so it is skipped on very short viewports (e.g. 400% zoom), and it is
       skipped for people who ask for less motion, who get an ordinary
       scrolling page. HomePage supplies the opaque layer that slides over. */
    @media (min-height: 30rem) and (prefers-reduced-motion: no-preference) {
      :host {
        position: sticky;
        inset-block-start: var(--sticky-offset); /* just below the nav bar */
      }
    }
    .hero {
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      min-block-size: calc(100svh - var(--header-height));
      padding-block-start: var(--space-5);
      overflow: hidden;
      background: var(--color-accent);
    }
    img {
      /* Large like the original: on portrait screens the engraving is cropped
         from the left so the palace tower stays in view. */
      flex: none;
      inline-size: auto;
      max-inline-size: none;
      block-size: max(55svh, min(85svh, 61vw));
    }
  `,
})
export class Hero {
  protected readonly siteName = SITE.name;
  protected readonly srcset = imageSrcset('hero-rycina');
}
