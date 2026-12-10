import { computed, signal } from '@angular/core';
import { GalleryItem } from './gallery-items';

/** Index-based navigation shared by the inline carousel and the lightbox. */
export class GalleryState {
  readonly index = signal(0);
  readonly current = computed(() => this.items[this.index()]);
  readonly position = computed(
    () =>
      $localize`:@@gallery.position:Zdjęcie ${this.index() + 1}:current: z ${this.items.length}:total:`,
  );

  constructor(readonly items: readonly GalleryItem[]) {}

  select(index: number): void {
    const n = this.items.length;
    this.index.set(((index % n) + n) % n);
  }

  next(): void {
    this.select(this.index() + 1);
  }

  previous(): void {
    this.select(this.index() - 1);
  }
}

/** Minimum horizontal travel, in px, for a pointer gesture to count as a swipe. */
export const SWIPE_THRESHOLD = 50;
