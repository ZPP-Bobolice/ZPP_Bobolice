import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { GallerySlide } from './gallery-slide';
import { GalleryState, swipeStep } from './gallery-state';

/**
 * The moving strip of pictures, used by the carousel and the lightbox. It
 * holds three slides: the current picture and its two neighbours, which are
 * fetched as soon as the current one is there. On touch screens the strip
 * follows the finger; on release it glides to the neighbour or back.
 *
 * Controls drawn over the pictures are projected, so a swipe may start on them.
 */
@Component({
  selector: 'app-gallery-slides',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GallerySlide],
  host: {
    '[class.gliding]': 'gliding() && drag() === null',
    '[class.zoomed]': 'zoomed()',
    '[style.--drag]': '(drag() ?? 0) + "px"',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointermove)': 'onPointerMove($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'cancelDrag()',
  },
  template: `
    @for (slide of slides(); track slide.step) {
      <app-gallery-slide
        [style.--offset]="slide.offset"
        [attr.aria-hidden]="slide.offset === 0 ? null : 'true'"
        [item]="slide.item"
        [label]="slide.label"
        [lazy]="!eager() && slide.step === 0"
        (settled)="prefetch.set(true)"
      />
    }
    <ng-content />
  `,
  styles: `
    :host {
      position: relative;
      display: block;
      overflow: clip;
      /* Vertical drags scroll the page and pinching zooms it; horizontal
         drags are ours. */
      touch-action: pan-y pinch-zoom;
    }
    /* Zoomed in, one finger has to move around the enlarged page. */
    :host(.zoomed) {
      touch-action: auto;
    }
    app-gallery-slide {
      position: absolute;
      inset: 0;
      translate: calc(var(--offset) * 100% + var(--drag));
    }
    :host(.gliding) app-gallery-slide {
      transition: translate var(--duration-normal) var(--ease-out);
    }
  `,
})
export class GallerySlides {
  readonly state = input.required<GalleryState>();
  /** Fetch the first picture at once instead of when it is near the viewport. */
  readonly eager = input(false);

  /** Neighbours wait for the current picture, so they never slow it down. */
  protected readonly prefetch = signal(false);
  protected readonly slides = computed(() => {
    const state = this.state();
    return (this.prefetch() ? [-1, 0, 1] : [0]).map((offset) => {
      const step = state.step() + offset;
      return { step, offset, item: state.itemAt(step), label: state.positionAt(step) };
    });
  });

  /** Only moves to a neighbour glide; a jump from a thumbnail is immediate. */
  protected readonly gliding = linkedSignal<number, boolean>({
    source: () => this.state().step(),
    computation: (step, previous) =>
      previous !== undefined && Math.abs(step - previous.source) === 1,
  });

  /** Horizontal distance the finger has travelled, or null when not dragging. */
  protected readonly drag = signal<number | null>(null);
  protected readonly zoomed = signal(false);
  private start: { id: number; x: number; time: number } | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const update = () => this.zoomed.set(viewport.scale > 1.01);
      update();
      viewport.addEventListener('resize', update);
      destroyRef.onDestroy(() => viewport.removeEventListener('resize', update));
    });
  }

  protected onPointerDown(event: PointerEvent): void {
    // A second finger means pinching, not swiping.
    if (!event.isPrimary) return this.cancelDrag();
    if (event.pointerType === 'mouse' || this.zoomed()) return;
    this.start = { id: event.pointerId, x: event.clientX, time: event.timeStamp };
  }

  protected onPointerMove(event: PointerEvent): void {
    if (event.pointerId !== this.start?.id) return;
    this.gliding.set(true); // also glide back if the swipe is abandoned
    this.drag.set(event.clientX - this.start.x);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (event.pointerId !== this.start?.id) return;
    const step = swipeStep(event.clientX - this.start.x, event.timeStamp - this.start.time);
    this.cancelDrag();
    if (step === 1) this.state().next();
    if (step === -1) this.state().previous();
  }

  protected cancelDrag(): void {
    this.start = null;
    this.drag.set(null);
  }
}
