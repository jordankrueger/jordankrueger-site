// Self-check for src/lib/support.mjs: node scripts/check-support-links.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkTipUrl, supportTarget } from '../src/lib/support.mjs';

assert.equal(checkTipUrl('https://ko-fi.com/jordankrueger'), 'https://ko-fi.com/jordankrueger');
assert.equal(checkTipUrl(''), '');                                      // empty hides the box
assert.throws(() => checkTipUrl('https://example.invalid/YOUR-KOFI-PAGE')); // the old placeholder
assert.throws(() => checkTipUrl('http://ko-fi.com/jordankrueger'));      // not https
assert.throws(() => checkTipUrl('https://ko-fi.com.evil.example/x'));    // lookalike host
assert.throws(() => checkTipUrl('https://ko-fi.com/'));                  // no profile
assert.throws(() => checkTipUrl('ko-fi.com/jordankrueger'));             // not a URL
assert.equal(supportTarget('/a /b 301\n/support   https://ko-fi.com/jordankrueger   302\n'), 'https://ko-fi.com/jordankrueger');
assert.throws(() => supportTarget('/a /b 301\n'));                                      // no /support line
assert.throws(() => supportTarget('/support https://ko-fi.com/jordankrueger 301'));     // must be 302
assert.throws(() => supportTarget('/support https://example.invalid/x 302'));           // not Ko-fi
assert.equal(supportTarget(readFileSync(new URL('../public/_redirects', import.meta.url), 'utf8')), 'https://ko-fi.com/jordankrueger');
console.log('support link checks passed');
