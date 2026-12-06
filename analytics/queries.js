// Numbers for the /admin dashboard. Days are counted in Lagos time (UTC+1).
import { ensureSchema } from './db.js';

const DAY = 86400000;
const LAGOS_OFFSET = 3600000;

const lagosDay = ms => new Date(ms + LAGOS_OFFSET).toISOString().slice(0, 10);
const startOfLagosDay = ms => Date.parse(`${lagosDay(ms)}T00:00:00Z`) - LAGOS_OFFSET;

const one = async (db, sql, ...args) =>
  (await db
    .prepare(sql)
    .bind(...args)
    .first()) || {};
const all = async (db, sql, ...args) =>
  (
    await db
      .prepare(sql)
      .bind(...args)
      .all()
  ).results || [];

// Visitors counted once each; old rows without an id count per row.
const WHO = 'count(DISTINCT coalesce(visitor, \'row\' || id))';

const totalsSince = async (db, since) => {
  const r = await one(
    db,
    `SELECT count(*) AS visits, ${WHO} AS visitors FROM hits WHERE kind = 'view' AND ts >= ?`,
    since,
  );
  return { visits: r.visits || 0, visitors: r.visitors || 0 };
};

const top = (db, labelSql, since, extraWhere = '') =>
  all(
    db,
    `SELECT ${labelSql} AS label, ${WHO} AS count FROM hits
     WHERE kind = 'view' AND ts >= ? ${extraWhere}
     GROUP BY label ORDER BY count DESC, label LIMIT 10`,
    since,
  );

export const getStats = async (db, nowMs) => {
  await ensureSchema(db);
  const today = startOfLagosDay(nowMs);
  const week = today - 6 * DAY;
  const month = today - 29 * DAY;

  const [todayT, weekT, monthT, resume, days] = await Promise.all([
    totalsSince(db, today),
    totalsSince(db, week),
    totalsSince(db, month),
    one(db, 'SELECT count(*) AS n FROM hits WHERE kind = \'resume\' AND ts >= ?', month),
    all(
      db,
      `SELECT date(ts / 1000 + 3600, 'unixepoch') AS day, count(*) AS visits, ${WHO} AS visitors
       FROM hits WHERE kind = 'view' AND ts >= ? GROUP BY day`,
      month,
    ),
  ]);

  const byDay = Object.fromEntries(days.map(d => [d.day, d]));
  const perDay = Array.from({ length: 30 }, (_, i) => {
    const day = lagosDay(month + i * DAY);
    const d = byDay[day] || {};
    return { day, visits: d.visits || 0, visitors: d.visitors || 0 };
  });

  const [countries, cities, networks, sources, pages, devices, browsers, recent] =
    await Promise.all([
      top(db, 'coalesce(country, \'Unknown\')', month),
      top(
        db,
        'coalesce(city, \'Unknown\') || \'|\' || coalesce(country, \'\')',
        month,
        'AND city IS NOT NULL',
      ),
      top(db, 'coalesce(network, \'Unknown\')', month),
      top(db, 'coalesce(source, \'Direct\')', month, 'AND source IS NOT \'Internal\''),
      all(
        db,
        `SELECT path AS label, count(*) AS count FROM hits
         WHERE kind = 'view' AND ts >= ? GROUP BY path ORDER BY count DESC, path LIMIT 10`,
        month,
      ),
      top(db, 'coalesce(device, \'Other\')', month),
      top(db, 'coalesce(browser, \'Other\') || \' on \' || coalesce(os, \'Other\')', month),
      all(
        db,
        `SELECT ts, kind, path, city, country, network, source, device, browser, os
         FROM hits ORDER BY ts DESC LIMIT 50`,
      ),
    ]);

  return {
    totals: { today: todayT, week: weekT, month: monthT },
    resumeOpens: { month: resume.n || 0 },
    perDay,
    countries,
    cities,
    networks,
    sources,
    pages,
    devices,
    browsers,
    recent,
  };
};
