import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = resolve(root, 'dist');
const fail = (message) => { throw new Error(message); };
const isFile = (path) => existsSync(path) && statSync(path).isFile();
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

try {
  for (const page of ['now', 'predictions', 'follow', 'colophon', 'slashes']) {
    if (!isFile(resolve(dist, page, 'index.html'))) fail(`Missing dist/${page}/index.html; run npm run build first.`);
  }
  const redirects = new Set(readFileSync(resolve(root, 'public/_redirects'), 'utf8')
    .split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('#'))
    .map((line) => line.split(/\s+/)[0]));
  const slashes = readFileSync(resolve(dist, 'slashes/index.html'), 'utf8');
  let checked = 0;
  for (const [, href] of slashes.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) {
    const url = new URL(href, 'https://jordankrueger.com/slashes/');
    if (url.origin !== 'https://jordankrueger.com') continue;
    const path = decodeURIComponent(url.pathname);
    if (!redirects.has(path) && !isFile(resolve(dist, `.${path}`)) && !isFile(resolve(dist, `.${path}`, 'index.html'))) {
      fail(`Unresolved internal href: ${href} (no built file or source redirect).`);
    }
    checked++;
  }
  const { jordan } = JSON.parse(readFileSync(resolve(root, 'src/content/daemon.json'), 'utf8'));
  const now = readFileSync(resolve(dist, 'now/index.html'), 'utf8');
  if (!now.includes(escapeHtml(jordan.now[0]))) fail('The first daemon now item is missing from dist/now/index.html.');
  console.log(`PASS: five slash pages exist; ${checked} internal hrefs resolve; /now contains the first daemon now item.`);
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exitCode = 1;
}
