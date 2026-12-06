// Visit storage in the Cloudflare D1 database bound as `DB`.
import { isBot, parseUA, sourceFromReferrer, parseCookies, clip } from './lib.js';

let schemaReady = false;

export const ensureSchema = async db => {
  if (schemaReady) {
    return;
  }
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS hits (
      id INTEGER PRIMARY KEY,
      ts INTEGER NOT NULL,
      kind TEXT NOT NULL,
      path TEXT, visitor TEXT, source TEXT, referrer TEXT,
      country TEXT, region TEXT, city TEXT, network TEXT,
      device TEXT, browser TEXT, os TEXT, screen TEXT
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS hits_ts ON hits (ts)'),
    db.prepare('CREATE TABLE IF NOT EXISTS login_fails (ts INTEGER NOT NULL)'),
  ]);
  schemaReady = true;
};

const COLUMNS = [
  'ts',
  'kind',
  'path',
  'visitor',
  'source',
  'referrer',
  'country',
  'region',
  'city',
  'network',
  'device',
  'browser',
  'os',
  'screen',
];

export const insertHit = async (db, row) => {
  await ensureSchema(db);
  await db
    .prepare(
      `INSERT INTO hits (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`,
    )
    .bind(...COLUMNS.map(c => (row[c] === undefined ? null : row[c])))
    .run();
};

const refHost = referrer => {
  try {
    return new URL(referrer).hostname.replace(/^www\./, '');
  } catch (e) {
    return null;
  }
};

// Records one visit or resume open. Skips bots and the owner's own devices
// (they carry the `nyah_me` cookie). Never throws: analytics must not break the site.
export const recordFromRequest = async (context, extra) => {
  try {
    const { request, env } = context;
    if (!env.DB) {
      return;
    }
    const ua = request.headers.get('user-agent') || '';
    if (isBot(ua) || parseCookies(request.headers.get('cookie')).nyah_me) {
      return;
    }
    const cf = request.cf || {};
    const host = new URL(request.url).hostname;
    const { device, browser, os } = parseUA(ua);
    await insertHit(env.DB, {
      ts: Date.now(),
      kind: extra.kind,
      path: clip(extra.path),
      visitor: clip(extra.visitor, 64),
      source: clip(sourceFromReferrer(extra.referrer, host)),
      referrer: clip(refHost(extra.referrer)),
      country: clip(cf.country, 8),
      region: clip(cf.region),
      city: clip(cf.city),
      network: clip(cf.asOrganization),
      device,
      browser,
      os,
      screen: clip(extra.screen, 20),
    });
  } catch (err) {
    console.error('analytics: could not record visit', err);
  }
};

// Wrong-password guard for /admin: after 10 wrong tries in 15 minutes, logins pause
// for everyone until the window passes. Stores only the time of each wrong try.
const FAIL_WINDOW = 15 * 60 * 1000;
const MAX_FAILS = 10;

export const loginLocked = async (db, nowMs) => {
  await ensureSchema(db);
  const row = await db
    .prepare('SELECT count(*) AS n FROM login_fails WHERE ts >= ?')
    .bind(nowMs - FAIL_WINDOW)
    .first();
  return ((row && row.n) || 0) >= MAX_FAILS;
};

export const noteLoginFail = async (db, nowMs) => {
  await ensureSchema(db);
  await db.batch([
    db.prepare('INSERT INTO login_fails (ts) VALUES (?)').bind(nowMs),
    db.prepare('DELETE FROM login_fails WHERE ts < ?').bind(nowMs - FAIL_WINDOW),
  ]);
};
