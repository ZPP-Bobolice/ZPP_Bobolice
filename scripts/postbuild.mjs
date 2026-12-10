// Finalises the static build for Cloudflare Pages:
//
// 1. Publishes the prerendered not-found page as /404.html, which Pages serves
//    with a 404 status for unknown URLs.
// 2. Fills the Content-Security-Policy in _headers with the SHA-256 hashes of
//    every inline <script> Angular emitted, so `script-src` needs neither
//    'unsafe-inline' nor a server.
// 3. Removes index.csr.html, which is not needed for a fully prerendered site.
import { createHash } from 'node:crypto';
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist/zpp-bobolice/browser');
const PLACEHOLDER = "'inline-script-hashes'";

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

await rm(join(dist, 'index.csr.html'), { force: true });
await rename(join(dist, '404/index.html'), join(dist, '404.html'));
await rm(join(dist, '404'), { recursive: true, force: true });

const hashes = new Set();
for await (const file of htmlFiles(dist)) {
  const html = await readFile(file, 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    // External scripts and non-executable data blocks don't need a hash.
    if (/\bsrc=/.test(attrs) || /type="application\/json"/.test(attrs) || !body.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

const headersPath = join(dist, '_headers');
const headers = await readFile(headersPath, 'utf8');
if (!headers.includes(PLACEHOLDER)) {
  throw new Error(`_headers must contain the ${PLACEHOLDER} placeholder in script-src.`);
}
await writeFile(headersPath, headers.replace(PLACEHOLDER, [...hashes].join(' ')));

console.log(`✔ 404.html published, ${hashes.size} inline script hash(es) added to the CSP.`);
