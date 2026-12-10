// Verifies that data/reports/reports.json matches the PDF files next to it.
// Entries with "file" are checked against the committed PDF; entries with "url"
// (reports hosted elsewhere) must use https and are reported as not archived.
//
//   node scripts/verify-reports.mjs        check (used in CI)
//   node scripts/verify-reports.mjs --fix  rewrite bytes / sha256 / pages from the files
//
// Page counts are read with `pdfinfo` (poppler-utils) when it is available.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '../data/reports');
const manifestPath = join(dir, 'reports.json');
const fix = process.argv.includes('--fix');

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const pdfs = new Set((await readdir(dir)).filter((f) => f.endsWith('.pdf')));
const errors = [];

function pageCount(path) {
  try {
    const out = execFileSync('pdfinfo', [path], { encoding: 'utf8' });
    return Number(/^Pages:\s+(\d+)/m.exec(out)?.[1]) || undefined;
  } catch {
    return undefined;
  }
}

const years = new Set();
let previousYear = Infinity;
for (const report of manifest.reports) {
  const label = `${report.year} (${report.file ?? report.url})`;
  if (years.has(report.year)) errors.push(`${label}: duplicate year`);
  if (report.year >= previousYear) errors.push(`${label}: reports must be sorted newest first`);
  years.add(report.year);
  previousYear = report.year;

  if (report.url) {
    if (report.file) errors.push(`${label}: use either "file" or "url", not both`);
    else if (!report.url.startsWith('https://'))
      errors.push(`${label}: url must start with https://`);
    else console.warn(`⚠ ${report.year}: hosted externally (${report.url}), not archived in git.`);
    continue;
  }
  if (!report.file) {
    errors.push(`${report.year}: needs either "file" or "url"`);
    continue;
  }
  if (!pdfs.has(report.file)) {
    errors.push(`${label}: file not found in data/reports`);
    continue;
  }
  pdfs.delete(report.file);

  const path = join(dir, report.file);
  const bytes = await readFile(path);
  const actual = {
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    pages: pageCount(path),
  };

  for (const field of ['bytes', 'sha256', 'pages']) {
    if (actual[field] === undefined || actual[field] === report[field]) continue;
    if (fix) report[field] = actual[field];
    else errors.push(`${label}: ${field} is ${report[field]}, file has ${actual[field]}`);
  }
}

for (const orphan of pdfs) errors.push(`${orphan}: PDF is not listed in reports.json`);

const latest = manifest.reports.find((r) => r.file)?.year; // newest archived report
if (latest && manifest.archive.ref !== `reports-${latest}`) {
  console.warn(
    `⚠ archive.ref is "${manifest.archive.ref}" but the newest committed report is ${latest}. ` +
      `Tag the release as reports-${latest} and update archive.ref (see data/reports/README.md).`,
  );
}

if (fix) {
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
  console.log('✔ reports.json updated.');
}
if (errors.length) {
  console.error(errors.map((e) => `✖ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✔ ${manifest.reports.length} reports verified.`);
