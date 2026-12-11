// Browser errors go to Jordan's self-hosted GlitchTip (errors.memoryalpha.net).
// The Sentry SDK (./error-sdk.js) is fetched only when the first error happens, so a page
// that never breaks downloads nothing extra. Errors only: no tracing, no replay, no breadcrumbs.

// No user data, no IP address, and the page address without its query string,
// so a report can't carry anything a visitor typed into a link.
export function scrub(event, loc = globalThis.location) {
  delete event.user;
  event.request = { url: loc.origin + loc.pathname };
  return event;
}

export function startErrorReporting(dsn) {
  if (!dsn) return;
  let sdk;
  const send = (error) => {
    sdk ??= import('./error-sdk.js').then((m) => m.initSdk(dsn, scrub));
    sdk.then((capture) => capture(error)).catch(() => {});
  };
  // Cross-origin "Script error." events carry no error object and nothing to act on.
  addEventListener('error', (e) => { if (e.error) send(e.error); });
  addEventListener('unhandledrejection', (e) => send(e.reason));
}
