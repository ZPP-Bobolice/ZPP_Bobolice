import { IMAGE_LOADER, ImageLoaderConfig } from '@angular/common';
import { Provider } from '@angular/core';
import { IMAGE_MANIFEST, ImageKey } from '../generated/image-manifest';

/**
 * Resolves an image key (e.g. `gallery/03`) and a requested width to one of
 * the WebP renditions produced by `scripts/build-images.mjs`.
 */
export function imageUrl(key: ImageKey, width?: number): string {
  const { widths } = IMAGE_MANIFEST[key];
  const best = width ? (widths.find((w) => w >= width) ?? widths.at(-1)) : widths.at(-1);
  // Relative, so it resolves against <base href> (`/` on Netlify,
  // `/ZPP_Bobolice/` on GitHub Pages).
  return `images/${key}-${best}.webp`;
}

/** `ngSrcset` value listing every rendition of an image, e.g. "320w, 640w". */
export function imageSrcset(key: ImageKey): string {
  return IMAGE_MANIFEST[key].widths.map((w) => `${w}w`).join(', ');
}

export function provideImageLoader(): Provider {
  return {
    provide: IMAGE_LOADER,
    useValue: (config: ImageLoaderConfig) => imageUrl(config.src as ImageKey, config.width),
  };
}
