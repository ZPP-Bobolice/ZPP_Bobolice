import { GALLERY_ITEMS } from './gallery-items';
import { GalleryState, swipeStep } from './gallery-state';

describe('GalleryState', () => {
  const items = GALLERY_ITEMS.slice(0, 3);

  it('starts at the first item', () => {
    const state = new GalleryState(items);
    expect(state.index()).toBe(0);
    expect(state.current()).toBe(items[0]);
    expect(state.position()).toBe('Zdjęcie 1 z 3');
  });

  it('wraps around in both directions', () => {
    const state = new GalleryState(items);
    state.previous();
    expect(state.index()).toBe(2);
    state.next();
    expect(state.index()).toBe(0);
  });

  it('normalises out-of-range selections', () => {
    const state = new GalleryState(items);
    state.select(7);
    expect(state.index()).toBe(1);
  });

  it('keeps counting past the ends, so slides know which way to move', () => {
    const state = new GalleryState(items);
    state.previous();
    expect(state.step()).toBe(-1);
    expect(state.itemAt(state.step() - 1)).toBe(items[1]);
    state.select(0);
    expect(state.index()).toBe(0);
  });
});

describe('swipeStep', () => {
  it('follows the direction of a long drag', () => {
    expect(swipeStep(-60, 1000)).toBe(1);
    expect(swipeStep(60, 1000)).toBe(-1);
  });

  it('accepts a short flick but not a short slow drag or a tap', () => {
    expect(swipeStep(-30, 40)).toBe(1);
    expect(swipeStep(-30, 400)).toBe(0);
    expect(swipeStep(2, 1)).toBe(0);
  });
});
