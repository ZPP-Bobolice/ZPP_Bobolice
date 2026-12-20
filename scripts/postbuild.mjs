// Finalises the static build for GitHub Pages:
//
// 1. Publishes the prerendered not-found page as /404.html, which GitHub Pages
//    serves with a 404 status for unknown URLs.
// 2. GitHub Pages cannot set response headers, so the Content-Security-Policy
//    is delivered as a <meta http-equiv> tag in every page, together with the
//    referrer policy. `script-src` lists the SHA-256 hashes of every inline
//    <script> Angular emitted, so it needs neither 'unsafe-inline' nor a server.
// 3. Adds the old-URL redirect script (public/legacy-redirects.js) to 404.html,
//    the only place that can send visitors from a URL of the previous site to
//    its new address.
// 4. Removes index.csr.html, which is not needed for a fully prerendered site.
import { createHash } from 'node:crypto';
import { readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist/zpp-bobolice/browser');

/**
 * The site's Content-Security-Policy. `{hashes}` is replaced by the inline
 * script hashes. frame-src allows the OpenStreetMap embed on the home page
 * only. `frame-ancestors` is deliberately absent: browsers ignore it in a
 * <meta> tag.
 */
const CSP = [
  "default-src 'self'",
  "script-src 'self' {hashes}",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  'frame-src https://www.openstreetmap.org',
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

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

const files = [];
const hashes = new Set();
for await (const file of htmlFiles(dist)) {
  const html = await readFile(file, 'utf8');
  files.push({ file, html });
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    // External scripts and non-executable data blocks don't need a hash.
    if (/\bsrc=/.test(attrs) || /type="application\/json"/.test(attrs) || !body.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

const csp = CSP.replace('{hashes}', [...hashes].join(' '));
const meta =
  `<meta http-equiv="Content-Security-Policy" content="${csp}">` +
  '<meta name="referrer" content="strict-origin-when-cross-origin">';
const legacy = '<script src="legacy-redirects.js"></script>';

for (const { file, html } of files) {
  if (!/<head[^>]*>/.test(html)) throw new Error(`${file} has no <head> to put the CSP in.`);
  // Right after <head>: the policy must come before any script or style.
  let out = html.replace(/<head[^>]*>/, (head) => head + meta);
  // At the end of <head>, so <base href> is already known to the script.
  if (file === join(dist, '404.html')) out = out.replace('</head>', `${legacy}</head>`);
  // Browsers only honour the encoding if it is declared in the first 1024 bytes.
  const charset = out.indexOf('<meta charset');
  if (charset < 0 || charset > 1000) {
    throw new Error(`${file}: <meta charset> is ${charset} bytes in; keep the CSP shorter.`);
  }
  await writeFile(file, out);
}

console.log(
  `✔ 404.html published, CSP with ${hashes.size} inline script hash(es) added to ${files.length} pages.`,
);
