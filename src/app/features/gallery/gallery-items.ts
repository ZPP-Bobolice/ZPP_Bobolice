import gallery from '@data/gallery/gallery.json';
import { ImageKey } from '../../generated/image-manifest';

/** Texts of a photo that can be translated (see `translations` in the JSON). */
interface PhotoTexts {
  readonly title: string;
  readonly alt: string;
  readonly date?: string;
  readonly credit?: string;
}

/**
 * One entry of data/gallery/gallery.json. The JSON is the single place where
 * gallery content is edited; data/gallery/gallery.schema.json documents every
 * field and `npm run verify` checks the file.
 */
export interface PhotoEntry extends PhotoTexts {
  /** File name in data/gallery/photos. */
  readonly file: string;
  readonly aiGenerated?: boolean;
  readonly translations?: Readonly<Record<string, Partial<PhotoTexts>>>;
}

export interface GalleryItem {
  readonly image: ImageKey;
  /** Visible caption: title, then the optional date, credit and AI notice. */
  readonly caption: string;
  /** Text alternative describing what the picture shows (WCAG 1.1.1). */
  readonly alt: string;
}

/** Manifest key of a gallery photo: `03.jpg` → `gallery/03`. */
export function imageKeyOf(file: string): ImageKey {
  return `gallery/${file.replace(/\.[^.]+$/, '')}` as ImageKey;
}

/**
 * Turns a JSON entry into what the gallery shows, in the given locale. Texts
 * missing from `translations` fall back to Polish. AI-generated pictures are
 * disclosed in both the caption and the text alternative.
 */
export function toGalleryItem(entry: PhotoEntry, locale?: string): GalleryItem {
  const language = locale?.split('-')[0];
  const texts = { ...entry, ...(language ? entry.translations?.[language] : undefined) };
  const parts = [texts.title, texts.date, texts.credit].filter(Boolean);
  let caption = parts.join(', ');
  let alt = texts.alt;
  if (entry.aiGenerated) {
    caption += ` ${$localize`:@@gallery.ai.caption:(ilustracja wygenerowana z użyciem AI)`}`;
    alt = `${$localize`:@@gallery.ai.alt:Ilustracja wygenerowana z użyciem AI:`} ${alt}`;
  }
  return { image: imageKeyOf(entry.file), caption, alt };
}

/** Gallery content in display order, from data/gallery/gallery.json. */
export const GALLERY_ITEMS: readonly GalleryItem[] = (gallery.photos as readonly PhotoEntry[]).map(
  (entry) => toGalleryItem(entry, $localize.locale),
);
