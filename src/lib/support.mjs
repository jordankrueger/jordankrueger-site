// Tip jar link guard. Called from SupportLinks.astro at build time, so a placeholder
// or a link to the wrong site fails `astro build` instead of reaching production.
export function checkTipUrl(url) {
  if (url === '') return url; // empty = no tip box
  let u;
  try { u = new URL(url); } catch { throw new Error(`SupportLinks: "${url}" is not a URL`); }
  if (u.protocol !== 'https:' || u.hostname !== 'ko-fi.com' || u.pathname.length < 2) {
    throw new Error(`SupportLinks: "${url}" is not an https link to a profile on ko-fi.com`);
  }
  return url;
}

// The tip button links to /support; public/_redirects sends that on to Ko-fi (302) so Drift
// can count clicks. Pull the destination out of _redirects so checkTipUrl guards it at build.
export function supportTarget(redirects) {
  const line = redirects.split('\n').find((l) => /^\/support\s/.test(l.trim()));
  if (!line) throw new Error('SupportLinks: public/_redirects has no /support line');
  const [, to, status] = line.trim().split(/\s+/);
  if (status !== '302') throw new Error(`SupportLinks: /support must be a 302, got ${status}`);
  return checkTipUrl(to);
}
