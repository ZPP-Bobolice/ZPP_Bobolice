import { IMAGE_MANIFEST } from '../../generated/image-manifest';
import { GALLERY_ITEMS } from './gallery-items';

describe('GALLERY_ITEMS', () => {
  it('shows every photo in src/images/gallery exactly once', () => {
    const inManifest = Object.keys(IMAGE_MANIFEST)
      .filter((key) => key.startsWith('gallery/'))
      .sort();
    const shown = GALLERY_ITEMS.map((item) => item.image).sort();
    expect(shown).toEqual(inManifest);
  });

  it('describes every photo with a caption and a distinct text alternative', () => {
    for (const { image, caption, alt } of GALLERY_ITEMS) {
      expect(caption.trim(), image).not.toBe('');
      expect(alt.trim().length, image).toBeGreaterThan(caption.length);
      expect(alt, image).not.toBe(caption);
    }
  });
});
