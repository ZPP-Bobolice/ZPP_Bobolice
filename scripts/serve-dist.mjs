// Minimal static server for the production build, used by the end-to-end and
// accessibility tests. Mirrors Cloudflare Pages: /path → /path/index.html,
// unknown paths → /404.html with status 404, and the global (/*) headers from
// _headers are applied so CSP violations surface in tests. Not for production.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../dist/zpp-bobolice/browser');
const port = Number(process.env.PORT ?? 4300);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
};

/** Headers declared for `/*` in Cloudflare's _headers file. */
async function globalHeaders() {
  const text = await readFile(join(root, '_headers'), 'utf8').catch(() => '');
  const block = /^\/\*\n((?:[ \t]+.+\n?)+)/m.exec(text)?.[1] ?? '';
  return Object.fromEntries(
    block
      .split('\n')
      .map((line) =>
        line
          .trim()
          .match(/^([\w-]+):\s*(.+)$/)
          ?.slice(1),
      )
      .filter(Boolean),
  );
}

const headers = await globalHeaders();

async function resolve(pathname) {
  const path = normalize(join(root, decodeURIComponent(pathname)));
  if (!path.startsWith(root)) return null;
  for (const candidate of [path, join(path, 'index.html')]) {
    if ((await stat(candidate).catch(() => null))?.isFile()) return candidate;
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  const file = await resolve(pathname);
  const target = file ?? join(root, '404.html');
  res.writeHead(file ? 200 : 404, {
    ...headers,
    'Content-Type': types[extname(target)] ?? 'application/octet-stream',
  });
  res.end(await readFile(target));
}).listen(port, () => console.log(`Serving ${root} on http://localhost:${port}`));
