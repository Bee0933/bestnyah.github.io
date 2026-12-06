import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isBot,
  parseUA,
  sourceFromReferrer,
  parseCookies,
  signSession,
  verifySession,
  clip,
  normalizePath,
  likelyScanner,
} from './lib.js';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const MAC_CHROME =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const WIN_EDGE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const IPAD =
  'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const MAC_FIREFOX =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.5; rv:133.0) Gecko/20100101 Firefox/133.0';

test('isBot flags crawlers, link previews and scripts', () => {
  for (const ua of [
    'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
    'Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)',
    'facebookexternalhit/1.1',
    'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 HeadlessChrome/120.0.0.0 Safari/537.36',
    'curl/8.0.1',
    'python-requests/2.31.0',
    '',
  ]) {
    assert.equal(isBot(ua), true, ua);
  }
  assert.equal(isBot(null), true);
});

test('isBot lets real browsers through', () => {
  assert.equal(isBot(IPHONE), false);
  assert.equal(isBot(MAC_CHROME), false);
  assert.equal(isBot(ANDROID_CHROME), false);
});

test('parseUA reads device, browser and OS', () => {
  assert.deepEqual(parseUA(IPHONE), { device: 'Phone', browser: 'Safari', os: 'iOS' });
  assert.deepEqual(parseUA(MAC_CHROME), { device: 'Desktop', browser: 'Chrome', os: 'macOS' });
  assert.deepEqual(parseUA(WIN_EDGE), { device: 'Desktop', browser: 'Edge', os: 'Windows' });
  assert.deepEqual(parseUA(ANDROID_CHROME), { device: 'Phone', browser: 'Chrome', os: 'Android' });
  assert.deepEqual(parseUA(IPAD), { device: 'Tablet', browser: 'Safari', os: 'iOS' });
  assert.deepEqual(parseUA(MAC_FIREFOX), { device: 'Desktop', browser: 'Firefox', os: 'macOS' });
});

test('sourceFromReferrer names where a visitor came from', () => {
  const self = 'bestnyah.dev';
  assert.equal(sourceFromReferrer('https://www.linkedin.com/feed/', self), 'LinkedIn');
  assert.equal(sourceFromReferrer('https://lnkd.in/abc', self), 'LinkedIn');
  assert.equal(sourceFromReferrer('https://www.google.com/', self), 'Google');
  assert.equal(sourceFromReferrer('https://www.google.co.uk/', self), 'Google');
  assert.equal(sourceFromReferrer('https://github.com/Bee0933', self), 'GitHub');
  assert.equal(sourceFromReferrer('https://t.co/xyz', self), 'X');
  assert.equal(sourceFromReferrer('', self), 'Direct');
  assert.equal(sourceFromReferrer(null, self), 'Direct');
  assert.equal(sourceFromReferrer('not a url', self), 'Direct');
  assert.equal(sourceFromReferrer('https://bestnyah.dev/', self), 'Internal');
  assert.equal(sourceFromReferrer('https://www.bestnyah.dev/archive', self), 'Internal');
  assert.equal(sourceFromReferrer('https://dev.to/a', self), 'dev.to');
});

test('parseCookies splits a cookie header', () => {
  assert.deepEqual(parseCookies('a=1; nyah_me=1'), { a: '1', nyah_me: '1' });
  assert.deepEqual(parseCookies(null), {});
  assert.deepEqual(parseCookies(''), {});
});

test('session tokens verify only with the right secret and before expiry', async () => {
  const now = 1_700_000_000_000;
  const token = await signSession('pw', now + 1000);
  assert.equal(await verifySession('pw', token, now), true);
  assert.equal(await verifySession('pw', token, now + 2000), false);
  assert.equal(await verifySession('other', token, now), false);
  const [exp, mac] = token.split('.');
  assert.equal(await verifySession('pw', `${Number(exp) + 99999}.${mac}`, now), false);
  assert.equal(await verifySession('pw', 'garbage', now), false);
  assert.equal(await verifySession('pw', undefined, now), false);
});

test('clip caps text and turns empty values into null', () => {
  assert.equal(clip('x'.repeat(500)).length, 300);
  assert.equal(clip('abc', 2), 'ab');
  assert.equal(clip(5), '5');
  assert.equal(clip(undefined), null);
  assert.equal(clip(''), null);
});

test('isBot keeps real people on Cubot phones and in Telegram', () => {
  assert.equal(
    isBot(
      'Mozilla/5.0 (Linux; Android 12; CUBOT_X30 Build/SP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
    ),
    false,
  );
  assert.equal(
    isBot(
      'Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Telegram-Android/11.4.2',
    ),
    false,
  );
  assert.equal(isBot('TelegramBot (like TwitterBot)'), true);
});

test('normalizePath drops a trailing slash except on the home page', () => {
  assert.equal(normalizePath('/archive/'), '/archive');
  assert.equal(normalizePath('/archive'), '/archive');
  assert.equal(normalizePath('/'), '/');
  assert.equal(normalizePath('/pensieve/tags/'), '/pensieve/tags');
});

test('likelyScanner spots cloud and email-security networks', () => {
  assert.equal(likelyScanner('Microsoft Corporation'), true);
  assert.equal(likelyScanner('Amazon.com, Inc.'), true);
  assert.equal(likelyScanner('Proofpoint, Inc.'), true);
  assert.equal(likelyScanner('Mimecast Services Limited'), true);
  assert.equal(likelyScanner('Google LLC'), true);
  assert.equal(likelyScanner('MTN NIGERIA Communication limited'), false);
  assert.equal(likelyScanner(null), false);
});
