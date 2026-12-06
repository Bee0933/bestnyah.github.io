# Visitor analytics for bestnyah.dev — design

## Why

Best wants a private overview of who visits the portfolio: how many people, where they come from, and what they look at. Their own laptop and phone must not be counted, since they open the site often.

## Goals

- A private page at `bestnyah.dev/admin`, behind a password, showing:
  - visitors and visits per day (last 30 days), plus totals for today, 7 days and 30 days
  - top countries and cities
  - company / network the visit came from (e.g. "Google LLC", a home ISP), when Cloudflare knows it
  - how people found the site (LinkedIn, Google, GitHub, direct, other sites)
  - pages viewed and resume opens (button clicks and direct links to `/resume.pdf`)
  - device type and browser
  - a list of recent visits (time, place, network, source, pages)
- Best's own devices are left out: opening `/admin` on a device marks it as "me", and visits from it are never recorded.

## Non-goals

- Naming individual people (not possible, and not attempted).
- Storing IP addresses. Only what Cloudflare already works out (country, city, network) is stored.
- Live/real-time updates; refreshing the page is enough.

## Anti-goals

- Slowing the site down or breaking it if analytics fails (recording is fire-and-forget).
- Counting bots and crawlers as visitors.
- A cookie banner: no tracking cookies on visitors; a random visitor id in the browser's local storage only.

## Approaches considered

1. **Built into the site on Cloudflare (chosen).** Small server functions next to the site record each visit into a Cloudflare database; `/admin` reads it. Own page, leaves Best's devices out, has city and network. Needs 2–3 one-time Cloudflare dashboard steps.
2. **Cloudflare Web Analytics.** One switch, no code; but country-level only, lives on Cloudflare's dashboard, cannot exclude Best's devices. Can be turned on as well, independently.
3. **Third-party service (Umami, Plausible).** Ready dashboard, but another account and not their own `/admin` page.

## How it works

- **Recording:** `gatsby-browser.js` sends a small beacon on every page view to `/api/hit` (path, referrer, visitor id from local storage, screen size). A Cloudflare Pages Function adds country, city, region and network from Cloudflare's request data and device/browser from the user agent, drops bots, and writes a row.
- **Resume opens:** a function on `/resume.pdf` records the open, then serves the file as before.
- **Leaving Best out:** after a correct password, `/admin` sets a long-lived `nyah_me` cookie (HttpOnly, covers bestnyah.dev and www). Both recording paths skip any request carrying it. Best opens `/admin` once on laptop and once on phone.
- **Storage:** Cloudflare D1 database (free tier). Tables are created by the function on first use, so no command-line setup is needed.
- **Admin page:** rendered by a Pages Function (not a Gatsby page), in the site's look (cream, forest green, Anton + Geist, square blocks). Password checked against a secret `ADMIN_PASSWORD`; a signed session cookie keeps them logged in.
- **Deploy:** unchanged. The GitHub Action's `wrangler pages deploy` picks up the new `functions/` folder automatically.

## One-time steps Best does in Cloudflare

1. Create a D1 database (e.g. `nyah-analytics`).
2. In the `nyah-dev` Pages project, bind it as `DB`.
3. Add a secret `ADMIN_PASSWORD` (their choice; Claude never sees or enters it).

## Left to the builder

- Exact bot list, table layout, chart style (simple flat bars, no gradients), session length.
