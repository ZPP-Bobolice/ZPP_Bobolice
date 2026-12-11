// Verifies data/gallery/gallery.json against the photos in data/gallery/photos.
// Run by `npm run verify` (and CI) so that a typo in the JSON fails before the
// build, with a message that says what to fix.
//
//   node scripts/verify-gallery.mjs
import { readdir, readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../data/gallery');
const schema = JSON.parse(await readFile(join(dir, 'gallery.schema.json'), 'utf8'));
const photoSchema = schema.properties.photos.items;
const FIELDS = new Set(Object.keys(photoSchema.properties));
const TEXT_FIELDS = new Set(['title', 'alt', 'date', 'credit']);
const FILE_PATTERN = new RegExp(photoSchema.properties.file.pattern);

let data;
try {
  data = JSON.parse(await readFile(join(dir, 'gallery.json'), 'utf8'));
} catch (error) {
  console.error(`✖ data/gallery/gallery.json is not valid JSON: ${error.message}`);
  process.exit(1);
}

const files = new Set(await readdir(join(dir, 'photos')));
const unlisted = new Set(files);
const keys = new Set();
const errors = [];

if (!Array.isArray(data.photos) || data.photos.length === 0) {
  errors.push('"photos" must be a non-empty list');
}

for (const [index, photo] of (data.photos ?? []).entries()) {
  const label = `photo ${index + 1} (${photo.file ?? 'no file'})`;
  for (const field of Object.keys(photo)) {
    if (!FIELDS.has(field)) errors.push(`${label}: unknown field "${field}" (typo?)`);
  }
  for (const field of photoSchema.required) {
    if (typeof photo[field] !== 'string' || photo[field].trim() === '') {
      errors.push(`${label}: "${field}" is required`);
    }
  }
  for (const field of TEXT_FIELDS) {
    if (field in photo && (typeof photo[field] !== 'string' || photo[field].trim() === '')) {
      errors.push(`${label}: "${field}" must be non-empty text (or leave it out)`);
    }
  }
  if ('aiGenerated' in photo && typeof photo.aiGenerated !== 'boolean') {
    errors.push(`${label}: "aiGenerated" must be true or false`);
  }
  if (typeof photo.alt === 'string' && typeof photo.title === 'string') {
    if (photo.alt.trim() === photo.title.trim()) {
      errors.push(`${label}: "alt" must describe the picture, not repeat the title`);
    } else if (photo.alt.length <= photo.title.length) {
      errors.push(`${label}: "alt" should be a longer description than the title`);
    }
  }
  for (const [locale, texts] of Object.entries(photo.translations ?? {})) {
    for (const field of Object.keys(texts)) {
      if (!TEXT_FIELDS.has(field)) {
        errors.push(`${label}: translations.${locale}.${field} is not a translatable field`);
      }
    }
  }

  if (typeof photo.file !== 'string') continue;
  if (!FILE_PATTERN.test(photo.file)) {
    errors.push(
      `${label}: file name must use lowercase letters, digits and hyphens and end in .jpg or .png`,
    );
  }
  const key = photo.file.replace(/\.[^.]+$/, '');
  if (keys.has(key)) errors.push(`${label}: listed twice`);
  keys.add(key);
  if (!files.has(photo.file)) errors.push(`${label}: not found in data/gallery/photos`);
  unlisted.delete(photo.file);
}

for (const file of unlisted) {
  if (!file.startsWith('.')) {
    errors.push(
      `data/gallery/photos/${file} is not listed in gallery.json: add it or delete the file`,
    );
  }
}

if (errors.length) {
  console.error(`✖ data/gallery/gallery.json:\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`✔ Gallery: ${data.photos.length} photos, all files present and described.`);
