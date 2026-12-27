import { computed, signal } from '@angular/core';
import { GalleryItem } from './gallery-items';

/** Navigation shared by the inline carousel and the lightbox. */
export class GalleryState {
  /**
   * Place on an endless strip of pictures that repeats in both directions.
   * Unlike `index` it does not jump when the gallery wraps around, so the
   * slides can tell which way to move.
   */
  readonly step = signal(0);
  readonly index = computed(() => this.wrap(this.step()));
  readonly current = computed(() => this.items[this.index()]);
  readonly position = computed(() => this.positionAt(this.step()));

  constructor(readonly items: readonly GalleryItem[]) {}

  itemAt(step: number): GalleryItem {
    return this.items[this.wrap(step)];
  }

  positionAt(step: number): string {
    return $localize`:@@gallery.position:Zdjęcie ${this.wrap(step) + 1}:current: z ${this.items.length}:total:`;
  }

  select(index: number): void {
    this.step.update((step) => step + this.wrap(index) - this.wrap(step));
  }

  next(): void {
    this.step.update((step) => step + 1);
  }

  previous(): void {
    this.step.update((step) => step - 1);
  }

  private wrap(step: number): number {
    const n = this.items.length;
    return ((step % n) + n) % n;
  }
}

/** Horizontal travel, in px, that always counts as a swipe. */
const SWIPE_DISTANCE = 50;
/** A shorter, quick flick counts too: at least this far (px) and this fast (px/ms). */
const FLICK_DISTANCE = 15;
const FLICK_SPEED = 0.5;

/** Which way a finished drag moves the gallery: 1 next, -1 previous, 0 stay. */
export function swipeStep(dx: number, milliseconds: number): -1 | 0 | 1 {
  const distance = Math.abs(dx);
  const flick = distance >= FLICK_DISTANCE && distance / Math.max(milliseconds, 1) >= FLICK_SPEED;
  if (distance < SWIPE_DISTANCE && !flick) return 0;
  return dx < 0 ? 1 : -1;
}
