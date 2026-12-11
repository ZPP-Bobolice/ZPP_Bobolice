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
        ngSrc="hero-palac"
        [ngSrcset]="srcset"
        sizes="100vw"
        fill
        priority
        i18n-alt="@@hero.alt"
        alt="Ilustracja wygenerowana z użyciem AI na podstawie dawnej ryciny: pałac z czerwonym dachem i zieloną wieżyczką z zegarem, widziany z ogrodu. Na pierwszym planie rabaty kwiatowe i piaszczysta ścieżka, po bokach duże drzewa, po lewej niższy budynek gospodarczy."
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
      position: relative;
      /* Exactly one screen below the navigation bar. */
      block-size: max(calc(100svh - var(--header-height)), 20rem);
      overflow: hidden;
      background: var(--color-header);
    }
    img {
      /* The picture fills the area on every screen shape and is cropped,
         never stretched. The focus point sits on the palace tower, so a
         narrow phone screen crops the trees at the sides, not the building. */
      object-fit: cover;
      object-position: var(--hero-focus-x, 58%) var(--hero-focus-y, 50%);
    }
  `,
})
export class Hero {
  protected readonly siteName = SITE.name;
  protected readonly srcset = imageSrcset('hero-palac');
}
