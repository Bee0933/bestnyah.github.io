// /admin (and anything under it) — private visitor dashboard. Password = the ADMIN_PASSWORD secret in Cloudflare.
// Logging in also marks this device as "me" so it is never counted as a visitor.
import { parseCookies, signSession, verifySession, safeEqual } from '../../analytics/lib.js';
import { getStats } from '../../analytics/queries.js';
import { loginLocked, noteLoginFail } from '../../analytics/db.js';
import { renderLogin, renderSetupMissing, renderDashboard } from '../../analytics/dashboard.js';

const THIRTY_DAYS = 30 * 86400;
const TEN_YEARS = 10 * 365 * 86400;

const html = (body, status = 200, extra = {}) =>
  new Response(body, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      ...extra,
    },
  });

const missingSetup = env =>
  [!env.DB && 'database (DB)', !env.ADMIN_PASSWORD && 'password (ADMIN_PASSWORD)'].filter(Boolean);

// Only /admin itself is the dashboard; /admin/ or /admin/anything goes back to it.
const elsewhere = request =>
  new URL(request.url).pathname !== '/admin'
    ? new Response(null, { status: 301, headers: { location: '/admin' } })
    : null;

export const onRequestGet = async ({ request, env }) => {
  const away = elsewhere(request);
  if (away) {
    return away;
  }
  const missing = missingSetup(env);
  if (missing.length) {
    return html(renderSetupMissing(missing));
  }
  const token = parseCookies(request.headers.get('cookie')).nyah_admin;
  if (!(await verifySession(env.ADMIN_PASSWORD, token, Date.now()))) {
    return html(renderLogin());
  }
  try {
    return html(renderDashboard(await getStats(env.DB, Date.now())));
  } catch (err) {
    console.error('analytics: dashboard failed', err);
    return html(renderSetupMissing(['a working database (check the DB binding)']), 500);
  }
};

export const onRequestPost = async ({ request, env }) => {
  const away = elsewhere(request);
  if (away) {
    return away;
  }
  const missing = missingSetup(env);
  if (missing.length) {
    return html(renderSetupMissing(missing));
  }
  let password = '';
  try {
    password = String((await request.formData()).get('password') || '');
  } catch (e) {
    password = '';
  }
  const now = Date.now();
  if (await loginLocked(env.DB, now)) {
    return html(renderLogin('Too many wrong tries. Wait 15 minutes, then try again.'), 429);
  }
  if (!safeEqual(password, env.ADMIN_PASSWORD)) {
    await noteLoginFail(env.DB, now);
    return html(renderLogin('Wrong password'), 401);
  }

  const host = new URL(request.url).hostname;
  // Cover both bestnyah.dev and www.bestnyah.dev with one "me" cookie.
  const domain =
    host === 'bestnyah.dev' || host.endsWith('.bestnyah.dev') ? '; Domain=bestnyah.dev' : '';
  const session = await signSession(env.ADMIN_PASSWORD, Date.now() + THIRTY_DAYS * 1000);

  const headers = new Headers({ location: '/admin', 'cache-control': 'no-store' });
  headers.append(
    'set-cookie',
    `nyah_admin=${session}; Path=/admin; Max-Age=${THIRTY_DAYS}; HttpOnly; Secure; SameSite=Lax`,
  );
  headers.append(
    'set-cookie',
    `nyah_me=1; Path=/; Max-Age=${TEN_YEARS}; HttpOnly; Secure; SameSite=Lax${domain}`,
  );
  return new Response(null, { status: 303, headers });
};
