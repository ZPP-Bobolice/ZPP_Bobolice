import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon, Section } from '@zpp/ui';
import { SITE } from '../../core/site';
import { LocationMap } from './location-map';

const { lat, lon } = SITE.location;
const MAP_URL = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;

@Component({
  selector: 'app-map-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Section, Icon, LocationMap],
  template: `
    <section
      ui-section
      id="lokalizacja"
      layout="bleed"
      [hideHeading]="true"
      heading="Lokalizacja"
      i18n-heading="@@map.heading"
    >
      <app-location-map />
      <p class="link">
        <ui-icon name="map-pin" />
        <a [href]="mapUrl" i18n="@@map.open">
          Zespół pałacowo-parkowy w Bobolicach, gm. Ząbkowice Śląskie – otwórz większą mapę
        </a>
      </p>
    </section>
  `,
  styles: `
    app-location-map {
      block-size: min(70svh, 40rem);
    }
    .link {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      max-inline-size: none;
      margin: 0;
      padding: var(--space-3) var(--layout-gutter);
    }
  `,
})
export class MapSection {
  protected readonly mapUrl = MAP_URL;
}
