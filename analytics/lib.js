// Small helpers for the visitor analytics (used by the Cloudflare functions in /functions).

// Crawlers, link previews (LinkedIn, Slack, WhatsApp...) and scripts are not visitors.
// "cubot" (a phone brand) and Telegram's in-app browser are real people, so they are let through.
const BOT_RE =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|whatsapp|headless|lighthouse|pingdom|monitor|curl|wget|python|httpclient|axios|node-fetch|go-http|java\//i;

export const isBot = ua => !ua || BOT_RE.test(String(ua).replace(/cubot/gi, ''));

// "/archive/" and "/archive" are the same page.
export const normalizePath = path => (path.length > 1 ? path.replace(/\/+$/, '') || '/' : path);

// Cloud and email-security networks: resume "opens" from these are often
// automatic link checks by company email systems, not a person.
const SCANNER_RE =
  /microsoft|amazon|google|proofpoint|mimecast|barracuda|cisco|zscaler|forcepoint|trend micro|digitalocean|ovh|hetzner|linode|akamai/i;

export const likelyScanner = network => Boolean(network) && SCANNER_RE.test(network);

export const parseUA = (ua = '') => {
  let os = 'Other';
  if (/iPhone|iPad|iPod/.test(ua)) {
    os = 'iOS';
  } else if (/Android/.test(ua)) {
    os = 'Android';
  } else if (/Windows/.test(ua)) {
    os = 'Windows';
  } else if (/Mac OS X|Macintosh/.test(ua)) {
    os = 'macOS';
  } else if (/CrOS/.test(ua)) {
    os = 'ChromeOS';
  } else if (/Linux/.test(ua)) {
    os = 'Linux';
  }

  let browser = 'Other';
  if (/Edg\//.test(ua)) {
    browser = 'Edge';
  } else if (/OPR\/|Opera/.test(ua)) {
    browser = 'Opera';
  } else if (/SamsungBrowser/.test(ua)) {
    browser = 'Samsung Internet';
  } else if (/Firefox\/|FxiOS/.test(ua)) {
    browser = 'Firefox';
  } else if (/Chrome\/|CriOS/.test(ua)) {
    browser = 'Chrome';
  } else if (/Safari\//.test(ua)) {
    browser = 'Safari';
  }

  let device = 'Desktop';
  if (/iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua))) {
    device = 'Tablet';
  } else if (/Mobi|iPhone|iPod|Android/.test(ua)) {
    device = 'Phone';
  }

  return { device, browser, os };
};

const SOURCES = [
  [/(^|\.)linkedin\.com$|^lnkd\.in$/, 'LinkedIn'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)github\.com$/, 'GitHub'],
  [/(^|\.)medium\.com$/, 'Medium'],
  [/^t\.co$|(^|\.)twitter\.com$|(^|\.)x\.com$/, 'X'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)facebook\.com$|^fb\.me$/, 'Facebook'],
];

export const sourceFromReferrer = (referrer, selfHost) => {
  let host;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch (e) {
    return 'Direct';
  }
  const self = (selfHost || '').toLowerCase().replace(/^www\./, '');
  if (host.replace(/^www\./, '') === self) {
    return 'Internal';
  }
  const hit = SOURCES.find(([re]) => re.test(host));
  return hit ? hit[1] : host.replace(/^www\./, '');
};

export const parseCookies = header => {
  const out = {};
  (header || '').split(';').forEach(part => {
    const i = part.indexOf('=');
    if (i > 0) {
      out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
    }
  });
  return out;
};

const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

const hmac = async (secret, message) => {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
};

// Same-length strings compared without stopping at the first difference.
export const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
};

// Login token: "<expiry ms>.<HMAC of expiry>", signed with the admin password.
export const signSession = async (secret, expiresMs) =>
  `${expiresMs}.${await hmac(secret, String(expiresMs))}`;

export const verifySession = async (secret, token, nowMs) => {
  if (typeof token !== 'string' || !token.includes('.')) {
    return false;
  }
  const [exp, mac] = token.split('.');
  if (!/^\d+$/.test(exp) || Number(exp) < nowMs) {
    return false;
  }
  return safeEqual(mac, await hmac(secret, exp));
};

export const clip = (value, n = 300) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  return String(value).slice(0, n);
};
