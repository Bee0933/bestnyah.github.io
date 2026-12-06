// POST /api/hit — the site sends one of these per page view (see gatsby-browser.js).
// Always answers 204 so a problem here never shows up for visitors.
import { recordFromRequest } from '../../analytics/db.js';
import { normalizePath } from '../../analytics/lib.js';

export const onRequestPost = async context => {
  let body = null;
  try {
    body = JSON.parse(await context.request.text());
  } catch (e) {
    body = null;
  }
  if (
    body &&
    typeof body === 'object' &&
    typeof body.p === 'string' &&
    !body.p.startsWith('/admin')
  ) {
    context.waitUntil(
      recordFromRequest(context, {
        kind: 'view',
        path: normalizePath(body.p),
        visitor: typeof body.v === 'string' ? body.v : null,
        referrer: typeof body.r === 'string' ? body.r : null,
        screen: typeof body.s === 'string' ? body.s : null,
      }),
    );
  }
  return new Response(null, { status: 204, headers: { 'cache-control': 'no-store' } });
};
