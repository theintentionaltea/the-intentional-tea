// form-guard.js — the spam guard shared by subscribe.js, intake.js and astro-intake.js.
//
// WHY. Every form on the site sends an email to the address typed into it (a confirmation, or the
// welcome automation behind the newsletter list). With only a honeypot in front of that, a script
// can make the site email anyone, from her sender, as often as it likes. These checks make that
// expensive without a database, a paid service or a call to anyone else:
//   1. Origin: the POST must come from a page on theintentionaltea.com (or the Netlify preview the
//      function itself is served from). Stops other websites posting the forms from a visitor's
//      browser.
//   2. Honeypot: the hidden "website" field. Real people never see it.
//   3. Signed time trap: the page fetches a token from /.netlify/functions/form-token when the form
//      comes into view. The token is the issue time signed with a server-side key. A submission
//      with no token, a forged one, one sent under 3 seconds after issue, or one older than 2 hours
//      is dropped. The browser script waits out the 3 seconds and refreshes an old token itself,
//      so a real visitor is never dropped by it.
//   4. Field caps: a body size cap, a length cap on every one-line field, a format check on the
//      email, and a cap on links in free text.
// Nothing is saved or sent until all of them pass. Drops a bot could learn from (honeypot, time
// trap, links in a name) answer 200 {success:true}, exactly like a real success.
//
// SECRETS. The signing key is FORM_GUARD_SECRET when that is set (16+ characters), otherwise a key
// derived one-way from BREVO_API_KEY, so nothing new has to be configured. Neither is ever returned
// or logged. Logs carry the form name and a reason code only: no email, no answers, no key.

'use strict';

const crypto = require('crypto');

const MIN_AGE_S = 3;
const MAX_AGE_S = 2 * 60 * 60;
const SITE_HOSTS = ['theintentionaltea.com', 'www.theintentionaltea.com'];

function signingKey() {
  const own = process.env.FORM_GUARD_SECRET;
  if (own && own.length >= 16) return Buffer.from(own, 'utf8');
  const brevo = process.env.BREVO_API_KEY;
  if (brevo) return crypto.createHmac('sha256', brevo).update('tit-form-guard-v1').digest();
  return null;
}

const sign = (key, msg) => crypto.createHmac('sha256', key).update(msg).digest('base64url');

function issueToken(now = Date.now()) {
  const key = signingKey();
  if (!key) return null;
  const t = String(Math.floor(now / 1000));
  return `v1.${t}.${sign(key, `v1.${t}`)}`;
}

// -> 'ok' | 'no-token' | 'bad-token' | 'too-fast' | 'too-old' | 'no-key'
function checkToken(token, now = Date.now()) {
  if (typeof token !== 'string' || !token) return 'no-token';
  const key = signingKey();
  if (!key) return 'no-key';
  const m = /^v1\.(\d{9,11})\.([A-Za-z0-9_-]{43})$/.exec(token);
  if (!m) return 'bad-token';
  const expected = Buffer.from(sign(key, `v1.${m[1]}`), 'utf8');
  const given = Buffer.from(m[2], 'utf8');
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return 'bad-token';
  const age = Math.floor(now / 1000) - Number(m[1]);
  if (age < -60) return 'bad-token'; // issued in the future: not ours
  if (age < MIN_AGE_S) return 'too-fast';
  if (age > MAX_AGE_S) return 'too-old';
  return 'ok';
}

function header(event, name) {
  const h = (event && event.headers) || {};
  const k = Object.keys(h).find((x) => x.toLowerCase() === name);
  return k ? String(h[k]) : '';
}

function requestHost(event) {
  try { if (event.rawUrl) return new URL(event.rawUrl).host.toLowerCase(); } catch { /* fall through */ }
  return header(event, 'host').toLowerCase();
}

function hostOf(url) {
  try { return new URL(url).host.toLowerCase(); } catch { return ''; }
}

// The page that sent the POST must be one of hers. Browsers always send Origin on a POST; Referer is
// the fallback for the odd privacy tool that strips Origin. Neither present = not a browser form.
function originAllowed(event) {
  const origin = header(event, 'origin');
  const src = origin || header(event, 'referer');
  if (!src || src === 'null') return false;
  let u;
  try { u = new URL(src); } catch { return false; }
  const host = u.host.toLowerCase();
  if (process.env.NETLIFY_DEV === 'true' && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return true;
  if (u.protocol !== 'https:') return false;
  if (SITE_HOSTS.includes(host)) return true;
  const own = [process.env.URL, process.env.DEPLOY_PRIME_URL, process.env.DEPLOY_URL].map(hostOf).filter(Boolean);
  if (own.includes(host)) return true;
  // A deploy preview or branch deploy: the page and the function share the one *.netlify.app host,
  // so the page's host must equal the host this request came in on. Another site's page cannot pass.
  return /^[a-z0-9-]+(--[a-z0-9-]+)?\.netlify\.app$/.test(host) && host === requestHost(event);
}

function rawBody(event) {
  const b = (event && event.body) || '';
  return event && event.isBase64Encoded ? Buffer.from(b, 'base64').toString('utf8') : b;
}

// Lower-cased, trimmed address, or '' when it is not a plausible mailbox.
function cleanEmail(v) {
  const e = String(v == null ? '' : v).trim().toLowerCase();
  if (e.length < 6 || e.length > 254) return '';
  const m = /^([a-z0-9!#$%&'*+/=?^_`{|}~.-]+)@([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)$/.exec(e);
  if (!m) return '';
  const [, local, domain] = m;
  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) return '';
  const tld = domain.split('.').pop();
  if (!/^[a-z]{2,24}$/.test(tld) && !/^xn--[a-z0-9-]{2,59}$/.test(tld)) return '';
  return e;
}

// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// One-line field (name, business, birth place): control characters and line breaks become spaces.
const oneLine = (v) => String(v == null ? '' : v).replace(CTRL, ' ').replace(/[\r\n\u2028\u2029]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
// Free text: keeps line breaks, drops other control characters, cut at max.
const para = (v, max) => String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(CTRL, '').trim().slice(0, max);

const LINK = /(?:https?:\/\/|\bwww\.)[^\s]*/gi;
const MARKUP_LINK = /<a\s|\[url[\]=]|\[link[\]=]/i;
const countLinks = (s) => (String(s || '').match(LINK) || []).length;
const hasLink = (s) => countLinks(s) > 0 || MARKUP_LINK.test(String(s || ''));

// Link checks over the free-text answers. -> null when fine, else { quiet, reason }.
function linkCheck(texts, { perField, total }) {
  let sum = 0;
  for (const t of texts) {
    if (MARKUP_LINK.test(String(t || ''))) return { quiet: true, reason: 'markup-link' };
    const n = countLinks(t);
    if (n > perField) return { quiet: false, reason: 'too-many-links' };
    sum += n;
  }
  return sum > total ? { quiet: false, reason: 'too-many-links' } : null;
}

const json = (statusCode, obj) => ({
  statusCode,
  headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  body: JSON.stringify(obj),
});

// What a bot sees when it is dropped: the same answer a real success gets.
const quietOk = () => json(200, { success: true });

function logDrop(form, reason, extra) {
  console.log(JSON.stringify({ guard: 'drop', form, reason, ...(extra || {}) }));
}

// The checks every form runs before it reads a single field. -> null to carry on, or the response.
function gate(event, form, { maxBytes }) {
  if (event.httpMethod !== 'POST') return { response: json(405, { error: 'Method Not Allowed' }) };
  const raw = rawBody(event);
  if (Buffer.byteLength(raw, 'utf8') > maxBytes) { logDrop(form, 'too-big'); return { response: json(413, { error: 'That was too long to send.' }) }; }
  if (!originAllowed(event)) {
    logDrop(form, 'origin', { from: hostOf(header(event, 'origin') || header(event, 'referer')) || 'none' });
    return { response: json(403, { error: 'Not allowed' }) };
  }
  let data;
  try { data = JSON.parse(raw); } catch { return { response: json(400, { error: 'Invalid request body' }) }; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { response: json(400, { error: 'Invalid request body' }) };
  if (data.website) { logDrop(form, 'honeypot'); return { response: quietOk() }; }
  const t = checkToken(data._t);
  if (t === 'no-key') { console.error(JSON.stringify({ guard: 'no-signing-key', form })); return { response: json(503, { error: 'Form is not set up' }) }; }
  if (t !== 'ok') { logDrop(form, t); return { response: quietOk() }; }
  return { data };
}

module.exports = {
  MIN_AGE_S, MAX_AGE_S, issueToken, checkToken, originAllowed, cleanEmail, oneLine, para,
  countLinks, hasLink, linkCheck, json, quietOk, logDrop, gate,
};
