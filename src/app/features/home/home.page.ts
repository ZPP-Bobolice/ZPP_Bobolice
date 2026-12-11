import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button, Icon, Section } from '@zpp/ui';
import { Gallery } from '../gallery/gallery';
import { GALLERY_ITEMS } from '../gallery/gallery-items';
import { ReportsSection } from '../reports/reports-section';
import { Hero } from './hero';
import { MapSection } from './map-section';
import { MissionSection } from './mission-section';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    Button,
    Icon,
    Hero,
    MissionSection,
    Section,
    Gallery,
    ReportsSection,
    MapSection,
  ],
  template: `
    <app-hero />
    <div class="content">
      <!-- In-page navigation, so a link styled as a button. It rides on the top
           edge of the content layer, which puts it at the bottom of the picture
           and lets it scroll away with the page (inside the pinned picture it
           could end up hidden behind the content while focused). -->
      <a ui-button variant="glass" class="more" routerLink="/" fragment="misja">
        <span i18n="@@hero.more"
          >Pokaż więcej<span class="visually-hidden"> o misji fundacji</span></span
        >
        <ui-icon name="chevron-down" />
      </a>
      <app-mission-section />
      <section
        ui-section
        id="galeria"
        layout="bleed"
        [hideHeading]="true"
        heading="Galeria"
        i18n-heading="@@gallery.heading"
      >
        <app-gallery
          [items]="galleryItems"
          label="Zdjęcia pałacu i parku"
          i18n-label="@@gallery.label"
        />
      </section>
      <app-reports-section />
      <app-map-section />
    </div>
  `,
  styles: `
    :host {
      display: block;
    }
    /* Opaque layer that scrolls over the pinned hero (see Hero). */
    .content {
      position: relative;
      z-index: 1;
      background: var(--color-page);
      box-shadow: 0 -0.5rem 2rem color-mix(in srgb, var(--zpp-black) 35%, transparent);
    }
    .more {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 50%;
      translate: -50% calc(-100% - var(--space-6));
    }
  `,
})
export class HomePage {
  protected readonly galleryItems = GALLERY_ITEMS;
}
