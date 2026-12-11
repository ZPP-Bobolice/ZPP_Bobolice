import { Dialog } from '@angular/cdk/dialog';
import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Button, Icon } from '@zpp/ui';
import { imageSrcset } from '../../core/image-loader';
import { GalleryItem } from './gallery-items';
import { GalleryLightbox, LIGHTBOX_TITLE_ID } from './gallery-lightbox';
import { GalleryState, SWIPE_THRESHOLD } from './gallery-state';

/**
 * Accessible image carousel following the WAI-ARIA APG carousel pattern:
 * native buttons for every control, no auto-rotation (WCAG 2.2.2), a polite
 * live region announcing the current picture, a thumbnail list that doubles
 * as slide picker, swipe on touch screens, and a full-screen lightbox.
 */
@Component({
  selector: 'app-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Button, Icon],
  template: `
    @let carousel = state();
    <div
      class="carousel"
      role="group"
      aria-roledescription="karuzela"
      i18n-aria-roledescription="@@gallery.roledescription"
      [attr.aria-label]="label()"
    >
      <div class="stage" (pointerdown)="onPointerDown($event)" (pointerup)="onPointerUp($event)">
        @for (item of [carousel.current()]; track item.image) {
          <figure
            class="slide"
            role="group"
            aria-roledescription="slajd"
            i18n-aria-roledescription="@@gallery.slideRoledescription"
            [attr.aria-label]="carousel.position()"
          >
            <img
              [ngSrc]="item.image"
              [ngSrcset]="srcset(item.image)"
              sizes="100vw"
              fill
              [alt]="item.alt"
            />
          </figure>
        }

        <button
          ui-button
          variant="icon"
          type="button"
          class="nav prev"
          (click)="carousel.previous()"
          i18n-aria-label="@@gallery.previous"
          aria-label="Poprzednie zdjęcie"
        >
          <ui-icon name="chevron-left" />
        </button>
        <button
          ui-button
          variant="icon"
          type="button"
          class="nav next"
          (click)="carousel.next()"
          i18n-aria-label="@@gallery.next"
          aria-label="Następne zdjęcie"
        >
          <ui-icon name="chevron-right" />
        </button>
        <button
          ui-button
          variant="icon"
          type="button"
          class="expand"
          (click)="openLightbox()"
          i18n-aria-label="@@gallery.expand"
          aria-label="Powiększ zdjęcie"
        >
          <ui-icon name="expand" />
        </button>
      </div>

      <p class="caption" aria-live="polite" aria-atomic="true">
        <span class="counter" aria-hidden="true"
          >{{ carousel.index() + 1 }} / {{ carousel.items.length }}</span
        >
        <span class="visually-hidden">{{ carousel.position() }}:</span>
        {{ carousel.current().caption }}
      </p>

      <ul
        class="thumbs"
        role="list"
        i18n-aria-label="@@gallery.thumbs"
        aria-label="Wybierz zdjęcie"
      >
        @for (item of carousel.items; track item.image; let i = $index) {
          <li>
            <button
              type="button"
              class="thumb"
              [attr.aria-current]="i === carousel.index() ? 'true' : null"
              (click)="carousel.select(i)"
            >
              <img [ngSrc]="item.image" [ngSrcset]="srcset(item.image)" sizes="8rem" fill alt="" />
              <span class="visually-hidden">{{ i + 1 }}. {{ item.caption }}</span>
            </button>
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    :host {
      display: block;
      background: var(--color-media);
      color: var(--color-on-media);
    }
    .stage {
      position: relative;
      block-size: clamp(16rem, 62vw, min(80svh, 56rem));
      touch-action: pan-y;
    }
    .slide {
      position: absolute;
      inset: 0;
      margin: 0;
    }
    .slide img {
      object-fit: contain;
    }
    .nav,
    .expand {
      position: absolute;
      --button-bg: var(--color-scrim);
      --button-bg-hover: var(--color-media);
      --icon-size: 1.75rem;
    }
    .nav {
      inset-block-start: 50%;
      translate: 0 -50%;
      min-inline-size: 3rem;
      min-block-size: 3rem;
    }
    .prev {
      inset-inline-start: var(--space-3);
    }
    .next {
      inset-inline-end: var(--space-3);
    }
    .expand {
      inset-block-end: var(--space-3);
      inset-inline-end: var(--space-3);
    }
    .caption {
      max-inline-size: none;
      margin: 0;
      padding: var(--space-3) var(--layout-gutter);
      text-align: center;
    }
    .counter {
      margin-inline-end: var(--space-2);
      font-variant-numeric: tabular-nums;
      color: var(--color-text-muted);
    }
    .thumbs {
      display: flex;
      gap: var(--space-2);
      max-inline-size: none;
      margin: 0;
      padding: 0 var(--space-3) var(--space-4);
      overflow-x: auto;
      list-style: none;
      scrollbar-color: var(--color-text-muted) transparent;
    }
    .thumb {
      position: relative;
      display: block;
      inline-size: 6rem;
      block-size: 4rem;
      padding: 0;
      border: 2px solid transparent;
      border-radius: var(--radius-sm);
      background: none;
      opacity: 0.6;
      cursor: pointer;
      overflow: hidden;
      transition: opacity var(--duration-fast) var(--ease-out);
    }
    .thumb img {
      object-fit: cover;
    }
    .thumb:hover,
    .thumb[aria-current='true'] {
      opacity: 1;
    }
    .thumb[aria-current='true'] {
      border-color: var(--color-accent);
    }
    .thumb:focus-visible {
      opacity: 1;
      outline-offset: -3px;
    }
    @media (forced-colors: active) {
      /* Border colours are flattened in forced colours; mark the current
         photo with a thicker system-highlight outline instead. */
      .thumb[aria-current='true'] {
        outline: 4px solid Highlight;
        outline-offset: -4px;
      }
    }
  `,
})
export class Gallery {
  readonly items = input.required<readonly GalleryItem[]>();
  readonly label = input.required<string>();

  private readonly dialog = inject(Dialog);
  private pointerStartX: number | null = null;

  protected readonly srcset = imageSrcset;
  protected readonly state = computed(() => new GalleryState(this.items()));

  protected openLightbox(): void {
    this.dialog.open(GalleryLightbox, {
      data: this.state(),
      ariaLabelledBy: LIGHTBOX_TITLE_ID,
      ariaModal: true,
      restoreFocus: true,
      autoFocus: 'first-tabbable',
      panelClass: 'gallery-lightbox-panel',
      backdropClass: 'gallery-lightbox-backdrop',
    });
  }

  protected onPointerDown(event: PointerEvent): void {
    this.pointerStartX = event.pointerType === 'mouse' ? null : event.clientX;
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.pointerStartX === null) return;
    const dx = event.clientX - this.pointerStartX;
    this.pointerStartX = null;
    if (Math.abs(dx) < SWIPE_THRESHOLD) return;
    if (dx < 0) this.state().next();
    else this.state().previous();
  }
}
