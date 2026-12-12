import { IMAGE_MANIFEST } from '../../generated/image-manifest';
import { GALLERY_ITEMS, PhotoEntry, imageKeyOf, toGalleryItem } from './gallery-items';

describe('GALLERY_ITEMS', () => {
  it('shows every photo in data/gallery/photos exactly once', () => {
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

describe('toGalleryItem', () => {
  const entry: PhotoEntry = {
    file: 'palac-zima.jpg',
    title: 'Pałac zimą',
    alt: 'Ośnieżony dach pałacu i bezlistne drzewa w parku.',
  };

  it('maps the file name to the image key', () => {
    expect(imageKeyOf('palac-zima.jpg')).toBe('gallery/palac-zima');
    expect(toGalleryItem(entry).image).toBe('gallery/palac-zima');
  });

  it('adds the optional date and credit to the caption', () => {
    const item = toGalleryItem({ ...entry, date: 'ok. 1910', credit: 'fot. Jan Kowalski' });
    expect(item.caption).toBe('Pałac zimą, ok. 1910, fot. Jan Kowalski');
  });

  it('discloses AI-generated pictures in the caption and the text alternative', () => {
    const item = toGalleryItem({ ...entry, aiGenerated: true });
    expect(item.caption).toContain('wygenerowana z użyciem AI');
    expect(item.alt).toMatch(/^Ilustracja wygenerowana z użyciem AI: Ośnieżony/);
  });

  it('uses translations for other locales and falls back to Polish', () => {
    const translated: PhotoEntry = {
      ...entry,
      translations: { en: { title: 'The palace in winter' } },
    };
    expect(toGalleryItem(translated, 'en-GB')).toMatchObject({
      caption: 'The palace in winter',
      alt: entry.alt,
    });
    expect(toGalleryItem(translated, 'pl').caption).toBe('Pałac zimą');
  });
});
