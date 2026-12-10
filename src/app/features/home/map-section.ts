import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Icon, Section } from '@zpp/ui';
import { SITE } from '../../core/site';

const { lat, lon } = SITE.location;
const BBOX = [lon - 0.0105, lat - 0.0043, lon + 0.0105, lat + 0.0043].join(',');
const EMBED_URL = `https://www.openstreetmap.org/export/embed.html?bbox=${BBOX}&layer=mapnik&marker=${lat},${lon}`;
const MAP_URL = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;

@Component({
  selector: 'app-map-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Section, Icon],
  template: `
    <section
      ui-section
      id="lokalizacja"
      layout="bleed"
      [hideHeading]="true"
      heading="Lokalizacja"
      i18n-heading="@@map.heading"
    >
      <iframe
        [src]="embedUrl"
        loading="lazy"
        referrerpolicy="no-referrer"
        i18n-title="@@map.iframeTitle"
        title="Mapa OpenStreetMap z lokalizacją zespołu pałacowo-parkowego w Bobolicach"
      ></iframe>
      <p class="link">
        <ui-icon name="map-pin" />
        <a [href]="mapUrl" i18n="@@map.open">
          Zespół pałacowo-parkowy w Bobolicach, gm. Ząbkowice Śląskie – otwórz większą mapę
        </a>
      </p>
    </section>
  `,
  styles: `
    iframe {
      inline-size: 100%;
      block-size: min(70svh, 40rem);
      border: 0;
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
  // A constant, hard-coded OpenStreetMap URL; also allowed by the CSP frame-src.
  protected readonly embedUrl = inject(DomSanitizer).bypassSecurityTrustResourceUrl(EMBED_URL);
  protected readonly mapUrl = MAP_URL;
}
