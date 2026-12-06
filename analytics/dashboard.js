import { likelyScanner } from './lib.js';

// HTML for /admin: login, "setup not finished", and the dashboard.
// Same look as the site: cream, forest green, Anton + Geist, square blocks, flat bars.

const esc = value =>
  String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const fmt = n => Number(n || 0).toLocaleString('en-US');

let regionNames = null;
const countryName = code => {
  if (!code || code === 'Unknown' || code === 'XX' || code === 'T1') {
    return code === 'T1' ? 'Tor network' : 'Unknown';
  }
  try {
    regionNames = regionNames || new Intl.DisplayNames(['en'], { type: 'region' });
    return regionNames.of(code) || code;
  } catch (e) {
    return code;
  }
};

const flag = code =>
  /^[A-Z]{2}$/.test(code || '')
    ? String.fromCodePoint(...[...code].map(c => 0x1f1e6 + c.charCodeAt(0) - 65))
    : '';

const lagosTime = ts =>
  new Date(ts).toLocaleString('en-GB', {
    timeZone: 'Africa/Lagos',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

const STYLE = `
@font-face { font-family: 'Anton'; src: url('/fonts/anton.woff2') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: 'Geist'; src: url('/fonts/geist.woff2') format('woff2'); font-weight: 300 700; font-display: swap; }
:root { --bg:#f3f1ea; --surface:#fff; --ink:#1f2a24; --muted:#4a564f; --muted-2:#8e9a92; --line:#e5e1d6; --line-strong:#d3cec0; --accent:#2f6b4f; --soft:#dce8d5; --deep:#1f3a2e; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 15px/1.5 'Geist', -apple-system, system-ui, sans-serif; }
main { max-width: 1100px; margin: 0 auto; padding: 40px 32px 80px; }
@media (max-width: 640px) { main { padding: 28px 18px 60px; } }
.label { font-size: 11.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--accent); margin: 0; }
h1 { font-family: 'Anton', Impact, sans-serif; font-weight: 400; text-transform: uppercase; font-size: clamp(40px, 8vw, 64px); line-height: 1; margin: 8px 0 6px; }
h2 { font-family: 'Anton', Impact, sans-serif; font-weight: 400; text-transform: uppercase; font-size: 22px; line-height: 1; margin: 0 0 14px; letter-spacing: .01em; }
.sub { color: var(--muted); margin: 0 0 28px; }
.grid { display: grid; gap: 16px; }
.stats { grid-template-columns: repeat(4, 1fr); margin-bottom: 16px; }
@media (max-width: 820px) { .stats { grid-template-columns: repeat(2, 1fr); } }
.card { background: var(--surface); border: 1px solid var(--line); padding: 20px 22px; min-width: 0; }
.card.dark { background: var(--deep); border-color: var(--deep); color: var(--bg); }
.card.dark .label { color: #a9cba0; }
.big { font-family: 'Anton', Impact, sans-serif; font-size: 44px; line-height: 1; margin: 10px 0 4px; }
.small { font-size: 13px; color: var(--muted); }
.card.dark .small { color: rgba(243,241,234,.75); }
.chart { display: flex; align-items: flex-end; gap: 4px; height: 160px; padding-top: 8px; }
.chart .col { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; height: 100%; }
.chart .bar { background: var(--accent); min-height: 2px; }
.chart .bar.zero { background: var(--line-strong); }
.axis { display: flex; justify-content: space-between; font-size: 11.5px; color: var(--muted-2); margin-top: 8px; }
.two { grid-template-columns: repeat(2, 1fr); margin-top: 16px; }
.three { grid-template-columns: repeat(3, 1fr); margin-top: 16px; }
@media (max-width: 820px) { .two, .three { grid-template-columns: 1fr; } }
.rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.rows li { position: relative; display: flex; justify-content: space-between; gap: 12px; padding: 6px 10px; font-size: 14px; }
.rows li .fill { position: absolute; left: 0; top: 0; bottom: 0; background: var(--soft); z-index: 0; }
.rows li span { position: relative; z-index: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rows li b { position: relative; z-index: 1; font-weight: 600; }
.empty { color: var(--muted-2); font-size: 14px; margin: 0; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
th { text-align: left; font-size: 11.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); padding: 0 10px 10px 0; border-bottom: 1.5px solid var(--line-strong); white-space: nowrap; }
td { padding: 9px 10px 9px 0; border-bottom: 1px solid var(--line); vertical-align: top; white-space: nowrap; }
td.wrap { white-space: normal; min-width: 160px; }
.hint { display: block; margin-top: 3px; font-size: 11.5px; color: var(--muted-2); }
.tag { display: inline-block; padding: 1px 7px; background: var(--deep); color: var(--bg); font-size: 11.5px; font-weight: 600; }
.note { margin-top: 28px; font-size: 13px; color: var(--muted-2); }
form { display: flex; flex-direction: column; gap: 12px; margin-top: 24px; }
input { font: inherit; padding: 12px 14px; border: 1.5px solid var(--line-strong); background: var(--surface); }
input:focus { outline: 2px solid var(--accent); outline-offset: 1px; }
button { font: inherit; font-weight: 600; padding: 12px 18px; border: 0; border-radius: 14px; background: var(--deep); color: var(--bg); cursor: pointer; }
.login { max-width: 380px; margin: 12vh auto 0; }
.error { color: #b4471c; font-size: 14px; margin: 0; }
`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<style>${STYLE}</style></head>
<body><main>${body}</main></body></html>`;

export const renderLogin = error =>
  page(
    'Admin | Best Nyah',
    `<div class="login">
      <p class="label">Private</p>
      <h1>Visitors</h1>
      <p class="sub">Enter your password to see who has been visiting the site. This device will then stop being counted.</p>
      <form method="post" action="/admin">
        <input type="password" name="password" placeholder="Password" autocomplete="current-password" required autofocus>
        ${error ? `<p class="error">${esc(error)}</p>` : ''}
        <button type="submit">Open dashboard</button>
      </form>
    </div>`,
  );

export const renderSetupMissing = missing =>
  page(
    'Admin | Best Nyah',
    `<div class="login">
      <p class="label">Private</p>
      <h1>Setup not finished</h1>
      <p class="sub">The analytics page needs a couple of settings in Cloudflare before it can work.
      Missing: ${missing.map(esc).join(', ')}.</p>
    </div>`,
  );

const list = (items, labelFn = x => x.label) => {
  if (!items.length) {
    return '<p class="empty">Nothing yet.</p>';
  }
  const max = Math.max(...items.map(i => i.count), 1);
  return `<ul class="rows">${items
    .map(
      i => `<li><div class="fill" style="width:${Math.round((i.count / max) * 100)}%"></div>
        <span title="${esc(labelFn(i))}">${esc(labelFn(i))}</span><b>${fmt(i.count)}</b></li>`,
    )
    .join('')}</ul>`;
};

const block = (title, inner) => `<section class="card"><h2>${esc(title)}</h2>${inner}</section>`;

const stat = (label, t, dark) => `<div class="card${dark ? ' dark' : ''}">
  <p class="label">${esc(label)}</p>
  <div class="big">${fmt(t.visitors)}</div>
  <div class="small">${t.visitors === 1 ? 'visitor' : 'visitors'} · ${fmt(t.visits)} page ${
  t.visits === 1 ? 'view' : 'views'
}</div></div>`;

const chart = perDay => {
  const max = Math.max(...perDay.map(d => d.visitors), 1);
  const cols = perDay
    .map(d => {
      const h = Math.round((d.visitors / max) * 100);
      return `<div class="col" title="${esc(d.day)}: ${d.visitors} visitors, ${
        d.visits
      } page views"><div class="bar${d.visitors ? '' : ' zero'}" style="height:${h}%"></div></div>`;
    })
    .join('');
  const short = day =>
    new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return `<div class="chart">${cols}</div>
    <div class="axis"><span>${esc(short(perDay[0].day))}</span><span>${esc(
  short(perDay[perDay.length - 1].day),
)}</span></div>`;
};

const place = r => {
  const country = r.country ? `${flag(r.country)} ${countryName(r.country)}` : '';
  return [r.city, country].filter(Boolean).join(', ') || 'Unknown';
};

const recentTable = rows => {
  if (!rows.length) {
    return '<p class="empty">No visits yet. Share your link and check back.</p>';
  }
  return `<div class="table-wrap"><table>
    <thead><tr><th>When (Lagos)</th><th>What</th><th>Where</th><th>Company / network</th><th>Came from</th><th>Device</th></tr></thead>
    <tbody>${rows
    .map(
      r => `<tr>
        <td>${esc(lagosTime(r.ts))}</td>
        <td>${
  r.kind === 'resume'
    ? `<span class="tag">Resume</span>${
      likelyScanner(r.network)
        ? ' <span class="hint">maybe an email link check</span>'
        : ''
    }`
    : esc(r.path)
}</td>
        <td class="wrap">${esc(place(r))}</td>
        <td class="wrap">${esc(r.network || 'Unknown')}</td>
        <td>${esc(r.source === 'Internal' ? 'This site' : r.source || 'Direct')}</td>
        <td>${esc([r.device, r.browser].filter(Boolean).join(', '))}</td>
      </tr>`,
    )
    .join('')}</tbody></table></div>`;
};

export const renderDashboard = s =>
  page(
    'Visitors | Best Nyah',
    `<p class="label">bestnyah.dev · private</p>
    <h1>Visitors</h1>
    <p class="sub">Who has been looking at your site. Your own devices are not counted.</p>

    <div class="grid stats">
      ${stat('Today', s.totals.today, true)}
      ${stat('Last 7 days', s.totals.week)}
      ${stat('Last 30 days', s.totals.month)}
      <div class="card"><p class="label">Resume opens</p><div class="big">${fmt(
    s.resumeOpens.month,
  )}</div><div class="small">last 30 days</div></div>
    </div>

    ${block('Visitors per day · last 30 days', chart(s.perDay))}

    <div class="grid two">
      ${block(
    'Countries',
    list(s.countries, i => `${flag(i.label)} ${countryName(i.label)}`),
  )}
      ${block(
    'Cities',
    list(s.cities, i => {
      const [city, cc] = String(i.label).split('|');
      return cc ? `${city}, ${countryName(cc)}` : city;
    }),
  )}
    </div>

    <div class="grid two">
      ${block('Company / network', list(s.networks))}
      ${block('How they found you', list(s.sources))}
    </div>

    <div class="grid three">
      ${block('Pages viewed', list(s.pages))}
      ${block('Devices', list(s.devices))}
      ${block('Browsers', list(s.browsers))}
    </div>

    <div class="grid" style="margin-top:16px">
      ${block('Latest activity', recentTable(s.recent))}
    </div>

    <p class="note">Lists show the last 30 days. "Company / network" is the internet provider or company network the visit came from; home visitors show their internet provider. Resume opens from big cloud networks (Microsoft, Google, Amazon…) are often automatic link checks by company email systems, so they are marked. Names of visitors are never known.</p>`,
  );
