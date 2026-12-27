import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Button, Icon } from '@zpp/ui';
import type { Map as LeafletMap } from 'leaflet';
import { SITE } from '../../core/site';

const { lat, lon } = SITE.location;
const ZOOM = 16;
/** Pin size in px and the point of it that marks the place (its tip). */
const PIN_SIZE = 48;
const PIN_TIP = 45;
const HINT_MILLISECONDS = 1500;

/**
 * OpenStreetMap map that never gets in the way of scrolling the page: one
 * finger or a plain mouse wheel scrolls the page, two fingers or Ctrl/⌘ +
 * wheel work the map, and a hint says so. A mouse can drag it, the keyboard
 * works it with arrows, + and −.
 *
 * It is drawn by Leaflet rather than the openstreetmap.org iframe because a
 * page cannot see or redirect gestures that start inside someone else's
 * iframe. Leaflet and the tiles load only when the map is nearly in view.
 */
@Component({
  selector: 'app-location-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Button, Icon],
  template: `
    <div
      #canvas
      class="canvas"
      role="region"
      aria-describedby="map-keys"
      i18n-aria-label="@@map.label"
      aria-label="Mapa OpenStreetMap z lokalizacją zespołu pałacowo-parkowego w Bobolicach"
    ></div>
    <p id="map-keys" hidden i18n="@@map.keys">
      Klawisze strzałek przesuwają mapę, a plus i minus zmieniają powiększenie.
    </p>
    <div hidden>
      <span #pin class="map-pin"><ui-icon name="map-pin" /></span>
    </div>

    @if (map()) {
      <div class="zoom">
        <button
          ui-button
          variant="icon"
          type="button"
          (click)="map()?.zoomIn()"
          i18n-aria-label="@@map.zoomIn"
          aria-label="Powiększ mapę"
        >
          <ui-icon name="plus" />
        </button>
        <button
          ui-button
          variant="icon"
          type="button"
          (click)="map()?.zoomOut()"
          i18n-aria-label="@@map.zoomOut"
          aria-label="Pomniejsz mapę"
        >
          <ui-icon name="minus" />
        </button>
      </div>
    }

    <div class="hint" [class.shown]="hintShown()" aria-hidden="true">
      @if (hint() === 'touch') {
        <span i18n="@@map.hint.touch">Użyj dwóch palców, aby przesunąć mapę</span>
      } @else {
        <span i18n="@@map.hint.wheel"
          >Aby powiększyć mapę, przewijaj z wciśniętym klawiszem Ctrl lub ⌘</span
        >
      }
    </div>
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      background: var(--color-surface);
    }
    .canvas {
      block-size: 100%;
      /* Keep Leaflet's internal z-indexes below the navigation bar. */
      isolation: isolate;
    }
    .zoom {
      position: absolute;
      inset-block-start: var(--space-3);
      inset-inline-start: var(--space-3);
      display: grid;
      gap: var(--space-2);
      --button-bg: var(--color-header);
      --button-bg-hover: var(--color-page);
    }
    .hint {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      padding: var(--space-4);
      background: var(--color-scrim);
      color: var(--color-on-media);
      font-size: var(--text-lg);
      text-align: center;
      opacity: 0;
      visibility: hidden;
      pointer-events: none;
      transition:
        opacity var(--duration-normal),
        visibility var(--duration-normal);
    }
    .hint.shown {
      opacity: 1;
      visibility: visible;
    }
  `,
})
export class LocationMap {
  protected readonly map = signal<LeafletMap | null>(null);
  protected readonly hint = signal<'touch' | 'wheel'>('touch');
  protected readonly hintShown = signal(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLElement>>('canvas');
  private readonly pin = viewChild.required<ElementRef<HTMLElement>>('pin');
  private readonly destroyRef = inject(DestroyRef);
  private hintTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      const nearby = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          nearby.disconnect();
          void this.load(canvas);
        },
        { rootMargin: '300px' },
      );
      nearby.observe(canvas);

      // Capturing, to run before Leaflet's own listeners; passive, so listening
      // never delays scrolling.
      const options = { capture: true, passive: true };
      canvas.addEventListener('pointerdown', (event) => this.onPointerDown(event), options);
      canvas.addEventListener('wheel', (event) => this.onWheel(event), options);
      canvas.addEventListener('touchmove', (event) => this.onTouchMove(event), options);

      this.destroyRef.onDestroy(() => {
        nearby.disconnect();
        clearTimeout(this.hintTimer);
        this.map()?.remove();
      });
    });
  }

  private async load(canvas: HTMLElement): Promise<void> {
    // Leaflet is CommonJS: depending on the bundler (production build or dev
    // server) its functions are on the module itself or on `default`.
    const module: typeof import('leaflet') & { default?: typeof import('leaflet') } =
      await import('leaflet');
    const leaflet = module.default ?? module;
    if (this.destroyRef.destroyed) return;
    const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = leaflet.map(canvas, {
      center: [lat, lon],
      zoom: ZOOM,
      zoomControl: false,
      // Both are switched on per gesture, see onPointerDown and onWheel.
      dragging: false,
      scrollWheelZoom: false,
      touchZoom: true,
      inertia: animate,
      zoomAnimation: animate,
      fadeAnimation: animate,
      markerZoomAnimation: animate,
    });
    map.attributionControl.setPrefix(false);
    leaflet
      .tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: $localize`:@@map.attribution:© autorzy ${'<a href="https://www.openstreetmap.org/copyright">'}:linkStart:OpenStreetMap${'</a>'}:linkEnd:`,
      })
      .addTo(map);
    leaflet
      .marker([lat, lon], {
        icon: leaflet.divIcon({
          className: '',
          html: this.pin().nativeElement,
          iconSize: [PIN_SIZE, PIN_SIZE],
          iconAnchor: [PIN_SIZE / 2, PIN_TIP],
        }),
        interactive: false,
        keyboard: false,
      })
      .addTo(map);
    this.map.set(map);
  }

  /** Runs before Leaflet sees the event: only a mouse or pen drags the map. */
  private onPointerDown(event: PointerEvent): void {
    const dragging = this.map()?.dragging;
    if (event.pointerType === 'touch') dragging?.disable();
    else dragging?.enable();
  }

  /** Also covers pinching on a trackpad, which browsers report as Ctrl + wheel. */
  private onWheel(event: WheelEvent): void {
    const zoom = this.map()?.scrollWheelZoom;
    if (event.ctrlKey || event.metaKey) {
      zoom?.enable();
      this.hintShown.set(false);
    } else {
      zoom?.disable();
      this.showHint('wheel');
    }
  }

  private onTouchMove(event: TouchEvent): void {
    if (event.touches.length === 1) this.showHint('touch');
    else this.hintShown.set(false);
  }

  private showHint(hint: 'touch' | 'wheel'): void {
    if (!this.map()) return;
    this.hint.set(hint);
    this.hintShown.set(true);
    clearTimeout(this.hintTimer);
    this.hintTimer = setTimeout(() => this.hintShown.set(false), HINT_MILLISECONDS);
  }
}
