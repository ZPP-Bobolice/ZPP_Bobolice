import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Section } from '@zpp/ui';
import { Gallery } from '../gallery/gallery';
import { GALLERY_ITEMS } from '../gallery/gallery-items';
import { ReportsSection } from '../reports/reports-section';
import { Hero } from './hero';
import { MapSection } from './map-section';
import { MissionSection } from './mission-section';

@Component({
  selector: 'app-home-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hero, MissionSection, Section, Gallery, ReportsSection, MapSection],
  template: `
    <app-hero />
    <div class="content">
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
  `,
})
export class HomePage {
  protected readonly galleryItems = GALLERY_ITEMS;
}
