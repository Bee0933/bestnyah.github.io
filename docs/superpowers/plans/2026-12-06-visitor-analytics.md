# Visitor Analytics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Record every real visit to bestnyah.dev (not the owner's devices, not bots) and show it on a password-locked page at `/admin`.

**Architecture:** Cloudflare Pages Functions sit next to the static Gatsby build. A beacon from `gatsby-browser.js` posts each page view to `/api/hit`; a function on `/resume.pdf` logs resume opens; both write rows to a D1 database bound as `DB`. `/admin` is a server-rendered page (not Gatsby) that logs in with `ADMIN_PASSWORD`, marks the device as "me", and shows the dashboard.

**Tech Stack:** Cloudflare Pages Functions (Workers runtime, ES modules), D1 (SQLite), Web Crypto HMAC, Gatsby 3 browser API, `node --test` for pure helpers, `wrangler@4 pages dev` for local end-to-end checks.

**Spec:** `docs/superpowers/specs/2026-12-06-visitor-analytics-design.md`

## Global Constraints

- No IP addresses stored. Location/network come only from `request.cf` (`country`, `region`, `city`, `asOrganization`).
- No cookies set on visitors. Visitor id = random id in `localStorage` key `nyah_vid`.
- Owner exclusion: cookie `nyah_me=1` (Path=/, HttpOnly, Secure, SameSite=Lax, Max-Age 10 years, `Domain=bestnyah.dev` when host ends with `bestnyah.dev`) set on successful login. Any request carrying it is not recorded.
- Recording never breaks or slows the site: beacon is fire-and-forget; `/api/hit` always answers `204`; `/resume.pdf` always serves the file even if logging fails.
- Missing `DB` binding or `ADMIN_PASSWORD`: recording silently does nothing; `/admin` shows "Setup not finished" text, never a stack trace.
- Times shown in Lagos time (`Africa/Lagos`, UTC+1); days bucketed in that zone.
- Admin look: site palette (`#f3f1ea` bg, `#1f2a24` ink, `#2f6b4f` accent, `#dce8d5` soft, `#1f3a2e` deep), Anton for headings, Geist for text (`/fonts/anton.woff2`, `/fonts/geist.woff2`), square corners, flat bars, no gradients. `<meta name="robots" content="noindex">`.
- Helper code lives in `analytics/` at repo root (not under `functions/`, so it is not turned into routes).
- Owner commits and pushes; executors never commit or push. "Commit" steps below mean: stage nothing, just list the files changed.

## Review Focus

1. LinkedIn/Slack link-preview crawlers (`LinkedInBot`, `Slackbot`, `facebookexternalhit`) fetching `/resume.pdf` must not count as resume opens — test in Task 1 `isBot`.
2. Owner on `www.bestnyah.dev` after logging in on `bestnyah.dev` is still excluded — `Domain=bestnyah.dev` cookie, checked in Task 4 local run.
3. Gatsby client-side navigation sends one hit per page, not zero (initial load) or two — checked in Task 3.
4. Empty database (first deploy, no rows yet) renders the dashboard with zeros, not an error — checked in Task 4.
5. Junk POST bodies to `/api/hit` (not JSON, huge strings) return 204 and store nothing or truncated fields (each text field capped at 300 chars) — test in Task 2 local run.

---

### Task 1: Pure helpers

**Files:**

- Create: `analytics/lib.js`, `analytics/lib.test.mjs`
- Modify: `package.json` (script `"test:analytics": "node --test analytics/"`)

**Interfaces — Produces:**

- `isBot(ua: string): boolean`
- `parseUA(ua: string): { device: 'Phone'|'Tablet'|'Desktop', browser: string, os: string }`
- `sourceFromReferrer(referrer: string, selfHost: string): string` → one of `Direct`, `LinkedIn`, `Google`, `GitHub`, `Medium`, `X`, `Bing`, `Facebook`, `Internal`, or the referrer's host
- `parseCookies(header: string|null): Record<string,string>`
- `signSession(secret: string, expiresMs: number): Promise<string>` / `verifySession(secret: string, token: string, nowMs: number): Promise<boolean>`
- `clip(s: unknown, n = 300): string|null`

- [ ] **Step 1: Write failing tests** (`node:test` + `node:assert/strict`):
  - `isBot` true for `LinkedInBot/1.0`, `Slackbot-LinkExpanding`, `facebookexternalhit/1.1`, `Googlebot/2.1`, `HeadlessChrome/120`, `curl/8.0`, `python-requests/2.31`, empty string; false for a normal iPhone Safari and desktop Chrome UA.
  - `parseUA(iPhone Safari UA)` → `{device:'Phone', browser:'Safari', os:'iOS'}`; desktop Chrome on Mac → `{device:'Desktop', browser:'Chrome', os:'macOS'}`; Edge on Windows → browser `Edge`, os `Windows`.
  - `sourceFromReferrer('https://www.linkedin.com/feed/', 'bestnyah.dev')` → `LinkedIn`; `'https://lnkd.in/x'` → `LinkedIn`; `'https://www.google.com/'` → `Google`; `''` → `Direct`; `'https://bestnyah.dev/'` with selfHost `bestnyah.dev` → `Internal`; `'https://www.bestnyah.dev/'` → `Internal`; `'https://dev.to/a'` → `dev.to`; `'not a url'` → `Direct`.
  - `parseCookies('a=1; nyah_me=1')` → `{a:'1', nyah_me:'1'}`; `null` → `{}`.
  - Session: token from `signSession('pw', now+1000)` verifies at `now`; fails at `now+2000`; fails with secret `'other'`; tampered token fails.
  - `clip('x'.repeat(500))` length 300; `clip(5)` → `'5'`; `clip(undefined)` → `null`.
- [ ] **Step 2: Run** `npm run test:analytics` — expect FAIL (module missing).
- [ ] **Step 3: Implement** `analytics/lib.js` as ES module. Session token format `${expiresMs}.${hexHmacSHA256(secret, String(expiresMs))}` via `crypto.subtle`; compare in constant time.
- [ ] **Step 4: Run** `npm run test:analytics` — expect all PASS.
- [ ] **Step 5:** List changed files.

### Task 2: Database + recording endpoints

**Files:**

- Create: `analytics/db.js`, `functions/api/hit.js`, `functions/resume.pdf.js`
- Modify: `.gitignore` (add `.wrangler/`)

**Interfaces:**

- Consumes: Task 1 helpers.
- Produces:
  - `ensureSchema(db): Promise<void>` — `CREATE TABLE IF NOT EXISTS hits (id INTEGER PRIMARY KEY, ts INTEGER NOT NULL, kind TEXT NOT NULL, path TEXT, visitor TEXT, source TEXT, referrer TEXT, country TEXT, region TEXT, city TEXT, network TEXT, device TEXT, browser TEXT, os TEXT, screen TEXT)` plus index on `ts`. Run once per isolate (module-level flag).
  - `insertHit(db, row): Promise<void>`; `row.kind` is `'view'` or `'resume'`.
  - `recordFromRequest(context, extra: {kind, path, visitor?, referrer?, screen?}): Promise<void>` — returns early if no `env.DB`, bot UA, or `nyah_me` cookie; fills cf + UA fields; never throws (catch + `console.error`).
- `functions/api/hit.js`: `onRequestPost` reads JSON `{p, r, v, s}` (path, referrer, visitor id, screen), ignores paths starting `/admin`, calls `recordFromRequest` via `context.waitUntil`, returns `new Response(null, {status: 204})`. Bad JSON → 204.
- `functions/resume.pdf.js`: `onRequestGet` → `context.waitUntil(recordFromRequest(context, {kind:'resume', path:'/resume.pdf', referrer: request.headers.get('referer')}))`, then `return context.next()`.

- [ ] **Step 1:** Implement the three files.
- [ ] **Step 2: Local check:** `npx gatsby build && npx wrangler@4 pages dev public --d1 DB --port 8788` (local D1, no login). Then:
  - `curl -s -o /dev/null -w '%{http_code}' -X POST localhost:8788/api/hit -H 'user-agent: Mozilla/5.0 (Macintosh) Chrome/120' -d '{"p":"/","r":"https://www.linkedin.com/","v":"t1","s":"1440x900"}'` → `204`
  - same with `-d 'garbage'` → `204`; with `user-agent: LinkedInBot/1.0` → `204`
  - with header `cookie: nyah_me=1` → `204`
  - `curl -s -o /dev/null -w '%{http_code} %{content_type}' localhost:8788/resume.pdf` → `200 application/pdf`
  - Read rows: `npx wrangler@4 d1 execute DB --local --command "select kind,path,source,device from hits"` → exactly 2 rows: `view / LinkedIn / Desktop` and `resume`. (If `resume.pdf.js` does not route, switch to `functions/_middleware.js` matching `pathname === '/resume.pdf'` and re-check.)
- [ ] **Step 3:** List changed files.

### Task 3: Page-view beacon

**Files:**

- Modify: `gatsby-browser.js`

**Interfaces — Consumes:** `POST /api/hit` body `{p, r, v, s}` from Task 2.

- [ ] **Step 1:** Export `onRouteUpdate({ location, prevLocation })`: skip when `process.env.NODE_ENV !== 'production'` or path starts `/admin`; visitor id from `localStorage.nyah_vid` (create with `crypto.randomUUID()` if missing; wrap storage in try/catch); `r` = `document.referrer` on first view (no `prevLocation`), `location.origin` afterwards; `s` = `${screen.width}x${screen.height}`; send with `navigator.sendBeacon('/api/hit', new Blob([json], {type:'application/json'}))`, fallback `fetch(..., {method:'POST', keepalive:true})`.
- [ ] **Step 2: Local check** (same `wrangler pages dev` server): open `http://localhost:8788/` in Playwright, then click through to `/archive`. Query D1 → exactly 2 `view` rows: `/` (source `Direct`) and `/archive` (source `Internal`). Section links like `/#jobs` scroll the page and may add no row; that is fine.
- [ ] **Step 3:** List changed files.

### Task 4: Admin login + dashboard

**Files:**

- Create: `functions/admin/index.js`, `analytics/dashboard.js`, `analytics/queries.js`

**Interfaces:**

- Consumes: Task 1 (`parseCookies`, `signSession`, `verifySession`), Task 2 (`ensureSchema`).
- Produces:
  - `getStats(db, nowMs): Promise<Stats>` in `queries.js` — `Stats = { totals: {today, week, month} each {visits, visitors}, resumeOpens: {month}, perDay: [{day, visits, visitors}] (30 days, missing days filled with 0), countries, cities, networks, sources, pages, devices, browsers: [{label, count}] top 10 (last 30 days, views only), recent: [{ts, kind, path, city, country, network, source, device, browser}] (latest 50, views + resume) }`. Day bucket SQL: `date(ts/1000 + 3600, 'unixepoch')`.
  - `renderLogin(error?: string): string`, `renderSetupMissing(missing: string[]): string`, `renderDashboard(stats: Stats): string` in `dashboard.js` (HTML-escape every stored value).
- `functions/admin/index.js`:

  - `onRequestGet`: missing `DB`/`ADMIN_PASSWORD` → `renderSetupMissing`; valid `nyah_admin` session cookie → `renderDashboard(await getStats(...))`; else `renderLogin()`.
  - `onRequestPost`: form field `password`; equal to `ADMIN_PASSWORD` (constant-time) → `303` to `/admin` with cookies `nyah_admin=<signSession(pw, now+30d)>` (Path=/admin, HttpOnly, Secure, SameSite=Lax, Max-Age 30d) and `nyah_me=1` (see Global Constraints); wrong → login page with "Wrong password" and status 401.
  - All responses: `cache-control: no-store`, `x-robots-tag: noindex`.

- [ ] **Step 1:** Implement the three files.
- [ ] **Step 2: Local check** with `wrangler pages dev public --d1 DB --binding ADMIN_PASSWORD=test-pass`:
  - Empty DB: login with `test-pass` → dashboard shows zeros, no error (Review Focus 4).
  - Wrong password → "Wrong password", 401.
  - Seed ~20 varied rows via `/api/hit` curls (different UAs, referrers), reload → numbers, bars and recent list appear; Playwright screenshot at 1280 and 390 wide, check it matches the site's look.
  - After login, a curl `/api/hit` carrying the browser's `nyah_me` cookie adds no row.
  - Without bindings (`wrangler pages dev public`) → "Setup not finished".
- [ ] **Step 3:** List changed files.

### Task 5: Cloudflare setup + go-live check

**Files:** none (owner does dashboard steps).

- [ ] **Step 1:** Give the owner short steps: (1) Cloudflare → Storage & Databases → D1 → Create `nyah-analytics`; (2) Workers & Pages → `nyah-dev` → Settings → Bindings → Add → D1 → name `DB` → `nyah-analytics` (Production only, so preview test links are not counted); (3) Settings → Variables and Secrets → Add → type Secret → `ADMIN_PASSWORD` → their own password; then push.
- [ ] **Step 2:** After the GitHub Action finishes: `curl -s -o /dev/null -w '%{http_code}' -X POST https://bestnyah.dev/api/hit -d '{}'` → `204`; `https://bestnyah.dev/admin` shows the login page (not "Setup not finished"); `https://bestnyah.dev/resume.pdf` → `200 application/pdf`.
- [ ] **Step 3:** Owner logs in on laptop and phone; then a visit from another device shows up on the dashboard.
