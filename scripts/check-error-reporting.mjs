// Self-check for src/lib/error-reporting.js: node scripts/check-error-reporting.mjs
import assert from 'node:assert/strict';
import { scrub } from '../src/lib/error-reporting.js';

const loc = { origin: 'https://jordankrueger.com', pathname: '/blog/x/' };
const out = scrub({ user: { ip_address: '1.2.3.4' }, request: { url: 'https://jordankrueger.com/blog/x/?email=a@b.c', headers: { Referer: 'r' } } }, loc);
assert.equal(out.user, undefined);
assert.deepEqual(out.request, { url: 'https://jordankrueger.com/blog/x/' });

const inline = scrub({ exception: { values: [{ stacktrace: { frames: [
  { filename: 'https://jordankrueger.com/blog/x/?email=a@b.c#top', abs_path: 'https://jordankrueger.com/blog/x/?t=1' },
  { filename: '/_astro/a.js' },
] } }] } }, loc);
const [f1, f2] = inline.exception.values[0].stacktrace.frames;
assert.equal(f1.filename, 'https://jordankrueger.com/blog/x/');
assert.equal(f1.abs_path, 'https://jordankrueger.com/blog/x/');
assert.equal(f2.filename, '/_astro/a.js');
console.log('error reporting checks passed');
