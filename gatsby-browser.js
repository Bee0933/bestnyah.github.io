/**
 * Implement Gatsby's Browser APIs in this file.
 *
 * See: https://www.gatsbyjs.org/docs/browser-apis/
 */

// Visitor analytics: one small, fire-and-forget note per page view to /api/hit
// (a Cloudflare function, see /functions). The private dashboard is at /admin.
const visitorId = () => {
  try {
    let id = window.localStorage.getItem('nyah_vid');
    if (!id) {
      id =
        window.crypto && window.crypto.randomUUID
          ? window.crypto.randomUUID()
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
      window.localStorage.setItem('nyah_vid', id);
    }
    return id;
  } catch (e) {
    return null;
  }
};

export const onRouteUpdate = ({ location, prevLocation }) => {
  if (process.env.NODE_ENV !== 'production' || location.pathname.startsWith('/admin')) {
    return;
  }
  // Jumping to a section (/#jobs) is the same page, not a new view.
  if (prevLocation && prevLocation.pathname === location.pathname) {
    return;
  }
  try {
    const body = JSON.stringify({
      p: location.pathname,
      r: prevLocation ? window.location.origin : document.referrer,
      v: visitorId(),
      s: `${window.screen.width}x${window.screen.height}`,
    });
    const sent =
      navigator.sendBeacon &&
      navigator.sendBeacon('/api/hit', new Blob([body], { type: 'application/json' }));
    if (!sent) {
      fetch('/api/hit', { method: 'POST', body, keepalive: true }).catch(() => {});
    }
  } catch (e) {
    // Analytics must never break the site.
  }
};
