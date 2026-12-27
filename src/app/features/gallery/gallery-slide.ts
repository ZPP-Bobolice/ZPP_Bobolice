import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Spinner } from '@zpp/ui';
import { imageSrcset } from '../../core/image-loader';
import { GalleryItem } from './gallery-items';

/** One gallery picture with a loading indicator behind it until it arrives. */
@Component({
  selector: 'app-gallery-slide',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, Spinner],
  template: `
    <figure
      role="group"
      aria-roledescription="slajd"
      i18n-aria-roledescription="@@gallery.slideRoledescription"
      [attr.aria-label]="label()"
    >
      @if (loading()) {
        <ui-spinner aria-hidden="true" i18n="@@gallery.loading">Wczytywanie zdjęcia…</ui-spinner>
      }
      <img
        #image
        [ngSrc]="item().image"
        [ngSrcset]="srcset(item().image)"
        sizes="100vw"
        fill
        [loading]="lazy() ? 'lazy' : 'eager'"
        [alt]="item().alt"
        (load)="settle()"
        (error)="settle()"
      />
    </figure>
  `,
  styles: `
    figure {
      display: grid;
      place-items: center;
      block-size: 100%;
      margin: 0;
    }
    img {
      object-fit: contain;
    }
  `,
})
export class GallerySlide {
  readonly item = input.required<GalleryItem>();
  readonly label = input.required<string>();
  /** Wait until the picture is near the viewport. Must not change later. */
  readonly lazy = input(false);
  /** The picture has loaded, or failed to (its text alternative then shows). */
  readonly settled = output<void>();

  protected readonly loading = signal(true);
  protected readonly srcset = imageSrcset;
  private readonly image = viewChild.required<ElementRef<HTMLImageElement>>('image');

  constructor() {
    // A prerendered picture may have loaded before Angular started listening.
    afterNextRender(() => {
      const image = this.image().nativeElement;
      if (image.complete && image.naturalWidth > 0) this.settle();
    });
  }

  protected settle(): void {
    if (!this.loading()) return;
    this.loading.set(false);
    this.settled.emit();
  }
}
