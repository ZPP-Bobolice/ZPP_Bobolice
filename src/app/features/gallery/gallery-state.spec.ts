import { GALLERY_ITEMS } from './gallery-items';
import { GalleryState } from './gallery-state';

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
});
