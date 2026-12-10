import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Button, Icon } from '@zpp/ui';
import { imageSrcset } from '../../core/image-loader';
import { GalleryState } from './gallery-state';

export const LIGHTBOX_TITLE_ID = 'gallery-lightbox-title';

/**
 * Full-screen image viewer opened from the gallery. Built on CDK Dialog,
 * which provides `role="dialog"`, `aria-modal`, a focus trap, Escape to close
 * and focus restoration to the opening button.
 */
@Component({
  selector: 'app-gallery-lightbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Button, Icon],
  host: {
    '(keydown.arrowLeft)': 'state.previous()',
    '(keydown.arrowRight)': 'state.next()',
  },
  template: `
    <h2 class="visually-hidden" [id]="titleId" i18n="@@gallery.lightbox.title">
      Galeria – powiększenie
    </h2>

    <div class="image">
      @for (item of [state.current()]; track item.image) {
        <img
          [ngSrc]="item.image"
          [ngSrcset]="srcset(item.image)"
          sizes="100vw"
          fill
          priority
          [alt]="item.alt"
        />
      }
    </div>

    <div class="bar">
      <button
        ui-button
        variant="icon"
        type="button"
        (click)="state.previous()"
        i18n-aria-label="@@gallery.previous"
        aria-label="Poprzednie zdjęcie"
      >
        <ui-icon name="chevron-left" />
      </button>
      <p class="caption" aria-live="polite" aria-atomic="true">
        <span class="counter" aria-hidden="true"
          >{{ state.index() + 1 }} / {{ state.items.length }}</span
        >
        <span class="visually-hidden">{{ state.position() }}:</span>
        {{ state.current().caption }}
      </p>
      <button
        ui-button
        variant="icon"
        type="button"
        (click)="state.next()"
        i18n-aria-label="@@gallery.next"
        aria-label="Następne zdjęcie"
      >
        <ui-icon name="chevron-right" />
      </button>
      <button
        ui-button
        variant="icon"
        type="button"
        class="close"
        (click)="dialogRef.close()"
        i18n-aria-label="@@gallery.lightbox.close"
        aria-label="Zamknij powiększenie"
      >
        <ui-icon name="close" />
      </button>
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-rows: 1fr auto;
      inline-size: 100vw;
      block-size: 100dvh;
      background: var(--color-media);
      color: var(--color-on-media);
    }
    .image {
      position: relative;
      margin: var(--space-4);
    }
    .image img {
      object-fit: contain;
    }
    .bar {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
    }
    .caption {
      flex: 1;
      margin: 0;
      max-inline-size: none;
      text-align: center;
    }
    .counter {
      margin-inline-end: var(--space-2);
      font-variant-numeric: tabular-nums;
      color: var(--color-text-muted);
    }
  `,
})
export class GalleryLightbox {
  protected readonly state = inject<GalleryState>(DIALOG_DATA);
  protected readonly dialogRef = inject(DialogRef);
  protected readonly titleId = LIGHTBOX_TITLE_ID;
  protected readonly srcset = imageSrcset;
}
