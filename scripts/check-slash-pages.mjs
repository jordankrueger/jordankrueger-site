import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

for (const page of ['now', 'predictions', 'follow', 'colophon', 'slashes']) {
  if (!isFile(resolve(dist, page, 'index.html'))) throw new Error(`Missing dist/${page}/index.html; run npm run build first.`);
}
const redirects = new Set(readFileSync(resolve(root, 'public/_redirects'), 'utf8')
  .split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
  .map((line) => line.split(/\s+/)[0]));
const slashes = readFileSync(resolve(dist, 'slashes/index.html'), 'utf8');
for (const [, href] of slashes.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) {
  const url = new URL(href, 'https://jordankrueger.com/slashes/');
  if (url.origin !== 'https://jordankrueger.com') continue;
  const path = decodeURIComponent(url.pathname);
  if (!redirects.has(path) && !isFile(resolve(dist, `.${path}`)) && !isFile(resolve(dist, `.${path}`, 'index.html'))) {
    throw new Error(`Unresolved internal href: ${href} (no built file or source redirect).`);
  }
}
const { jordan } = JSON.parse(readFileSync(resolve(root, 'src/content/daemon.json'), 'utf8'));
const now = readFileSync(resolve(dist, 'now/index.html'), 'utf8');
if (!now.includes(escapeHtml(jordan.now[0]))) throw new Error('The first daemon now item is missing from dist/now/index.html.');
console.log('PASS: five slash pages exist; internal hrefs resolve; /now contains the first daemon now item.');
