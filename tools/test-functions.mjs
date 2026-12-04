// tools/test-functions.mjs: runs every Netlify function handler in node with fetch and env mocked.
// Nothing leaves this computer: global fetch is replaced, so no Brevo, Notion or Cal.com call is made
// and no email is sent. Checks that real submissions reach the right endpoint with the right list,
// database or template, that spam cases are dropped before anything is sent, and that no response
// or log line carries a secret.
//
//   node tools/test-functions.mjs            (from the repo root; exit code 1 on any failure)
//
// tools/** is ignored by .eleventy.js, so this file and its output are never published.

import { createRequire } from 'node:module';
import crypto from 'node:crypto';

const require = createRequire(import.meta.url);
const fn = (name) => require(`../netlify/functions/${name}.js`).handler;
const guard = require('../netlify/lib/form-guard.js');

// ---- environment ---------------------------------------------------------------------------------
const ENV = {
  BREVO_API_KEY: 'test-brevo-key-0123456789',
  NOTION_TOKEN: 'secret_test-notion-token',
  NOTION_QUOTE_DB: 'db-quote-0001',
  NOTION_ONBOARDING_DB: 'db-onboarding-0002',
  NOTION_ASTRO_DB: 'db-astro-0003',
  CAL_WEBHOOK_SECRET: 'test-cal-secret-abcdef',
};
const SECRETS = [ENV.BREVO_API_KEY, ENV.NOTION_TOKEN, ENV.CAL_WEBHOOK_SECRET, 'sk_test_stripe_key_0123', 'whsec_test_0123456789'];
function setEnv(over = {}) {
  for (const k of [...Object.keys(ENV), 'NOTION_NOTIFY_DB', 'GUMROAD_PING_KEY', 'GUMROAD_SELLER_ID', 'STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'FORM_GUARD_SECRET', 'NETLIFY_DEV', 'URL', 'DEPLOY_PRIME_URL', 'DEPLOY_URL', 'INTAKE_TO_EMAIL', 'INTAKE_FROM_EMAIL']) delete process.env[k];
  Object.assign(process.env, ENV, over);
  for (const [k, v] of Object.entries(over)) if (v === undefined) delete process.env[k];
}

// ---- fetch mock ----------------------------------------------------------------------------------
let calls = [];
let responder = null; // (url, init) => { status, body } to override the defaults
const resp = (status, body) => new Response(body == null ? null : (typeof body === 'string' ? body : JSON.stringify(body)), { status, headers: { 'content-type': 'application/json' } });
globalThis.fetch = async (url, init = {}) => {
  const call = { url: String(url), method: init.method || 'GET', body: init.body ? JSON.parse(init.body) : null, headers: init.headers || {} };
  calls.push(call);
  if (responder) { const r = responder(call); if (r) return resp(r.status, r.body); }
  if (call.url === 'https://api.brevo.com/v3/contacts' && call.method === 'POST') return resp(201, { id: 1 });
  if (call.url === 'https://api.brevo.com/v3/smtp/email') return resp(201, { messageId: '<mock@brevo>' });
  if (call.url === 'https://api.notion.com/v1/pages') return resp(200, { id: 'page-1' });
  if (/^https:\/\/api\.brevo\.com\/v3\/contacts\/lists\/9\/contacts/.test(call.url)) return resp(200, { contacts: [] });
  if (/^https:\/\/api\.brevo\.com\/v3\/contacts\//.test(call.url) && call.method === 'PUT') return resp(204, null);
  // cal-booking's client check (GET one contact): by default the booker is a client on list 9.
  if (/^https:\/\/api\.brevo\.com\/v3\/contacts\/[^/?]+$/.test(call.url) && call.method === 'GET') return resp(200, { email: decodeURIComponent(call.url.split('/').pop()), listIds: [9] });
  // cal-booking's template-by-name lookup: the template the push-day swap creates for the Build review call.
  if (/^https:\/\/api\.brevo\.com\/v3\/smtp\/templates\?/.test(call.url) && call.method === 'GET') return resp(200, { count: 2, templates: [{ id: 24, name: 'ops-02-call-confirmation' }, { id: 44, name: 'build-review-01-confirmation' }, { id: 45, name: 'clarity-00-welcome' }] });
  // stripe-paid's once-only check: by default no welcome has gone to anyone yet.
  if (/^https:\/\/api\.brevo\.com\/v3\/smtp\/statistics\/events\?/.test(call.url)) return resp(200, { events: [] });
  return resp(404, { error: 'unmocked ' + call.url });
};

// ---- console capture (logs must carry no secret) -------------------------------------------------
const logs = [];
const realLog = console.log, realErr = console.error;
console.log = (...a) => logs.push(a.join(' '));
console.error = (...a) => logs.push(a.join(' '));

// ---- helpers --------------------------------------------------------------------------------------
const SITE = 'https://theintentionaltea.com';
const goodToken = () => guard.issueToken(Date.now() - 10_000);
function post(path, data, { origin = SITE, referer, host = 'theintentionaltea.com', raw, headers = {} } = {}) {
  const h = { host, 'content-type': 'application/json', ...headers };
  if (origin) h.origin = origin;
  if (referer) h.referer = referer;
  return { httpMethod: 'POST', headers: h, body: raw != null ? raw : JSON.stringify(data), rawUrl: `https://${host}/.netlify/functions/${path}`, isBase64Encoded: false };
}
const results = [];
let currentGroup = '';
async function test(name, body) {
  calls = []; responder = null; setEnv();
  const logStart = logs.length;
  let ok = true, why = '';
  try { await body(); } catch (e) { ok = false; why = e.message; }
  const newLogs = logs.slice(logStart).join('\n');
  for (const s of SECRETS) if (newLogs.includes(s)) { ok = false; why += ` | secret in log`; }
  results.push({ group: currentGroup, name, ok, why });
}
function expect(cond, msg) { if (!cond) throw new Error(msg); }
function noSecrets(r) { for (const s of SECRETS) expect(!String(r.body).includes(s), 'secret in response body'); }
const body = (r) => { try { return JSON.parse(r.body); } catch { return {}; } };
const sent = () => calls.filter((c) => c.url === 'https://api.brevo.com/v3/smtp/email');
const brevoContacts = () => calls.filter((c) => c.url === 'https://api.brevo.com/v3/contacts');
const notionPages = () => calls.filter((c) => c.url === 'https://api.notion.com/v1/pages');

// ====================================================================================================
currentGroup = 'form-token';
const formToken = fn('form-token');
await test('GET returns a signed token, no-store', async () => {
  const r = await formToken({ httpMethod: 'GET', headers: {} });
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  expect(/^v1\.\d{10}\.[A-Za-z0-9_-]{43}$/.test(body(r).token), 'token shape ' + body(r).token);
  expect(r.headers['cache-control'] === 'no-store', 'cache header');
  expect(guard.checkToken(body(r).token) === 'too-fast', 'a fresh token must be too fast');
  expect(guard.checkToken(body(r).token, Date.now() + 4000) === 'ok', 'same token ok 4 s later');
});
await test('POST refused (405)', async () => { const r = await formToken({ httpMethod: 'POST', headers: {} }); expect(r.statusCode === 405, 'status ' + r.statusCode); });
await test('no key at all -> 503, no env names in body', async () => {
  setEnv({ BREVO_API_KEY: undefined });
  const r = await formToken({ httpMethod: 'GET', headers: {} });
  expect(r.statusCode === 503, 'status ' + r.statusCode); expect(!/BREVO|env/i.test(r.body), 'env leak ' + r.body);
});
await test('FORM_GUARD_SECRET takes over from the derived key', async () => {
  setEnv({ FORM_GUARD_SECRET: 'x'.repeat(32) });
  const t = guard.issueToken(Date.now() - 10_000);
  expect(guard.checkToken(t) === 'ok', 'own key ok');
  setEnv(); expect(guard.checkToken(t) === 'bad-token', 'derived key must refuse a token from the other key');
});
await test('token over 2 h old refused, under 2 h accepted', async () => {
  expect(guard.checkToken(guard.issueToken(Date.now() - 2 * 3600e3 - 5000)) === 'too-old', 'old');
  expect(guard.checkToken(guard.issueToken(Date.now() - 2 * 3600e3 + 60e3)) === 'ok', '1h59');
});
await test('token from the future refused', async () => { expect(guard.checkToken(guard.issueToken(Date.now() + 5 * 60e3)) === 'bad-token', 'future'); });

// ====================================================================================================
currentGroup = 'subscribe';
const subscribe = fn('subscribe');
await test('valid signup -> Brevo contacts, list 7 only', async () => {
  const r = await subscribe(post('subscribe', { email: '  Reader@Example.COM ', website: '', _t: goodToken() }));
  expect(r.statusCode === 200 && body(r).success === true, 'status ' + r.statusCode + ' ' + r.body);
  expect(calls.length === 1 && brevoContacts().length === 1, 'calls ' + calls.length);
  const c = brevoContacts()[0];
  expect(JSON.stringify(c.body.listIds) === '[7]', 'lists ' + JSON.stringify(c.body.listIds));
  expect(c.body.email === 'reader@example.com', 'email ' + c.body.email);
  expect(c.headers['api-key'] === ENV.BREVO_API_KEY, 'api key header');
});
await test('browser asks for list 10 -> still list 7', async () => {
  const r = await subscribe(post('subscribe', { email: 'a@example.com', listId: 10, _t: goodToken() }));
  expect(r.statusCode === 200, 'status'); expect(JSON.stringify(brevoContacts()[0].body.listIds) === '[7]', 'lists');
});
const dropped = async (r, status = 200) => { expect(r.statusCode === status, 'status ' + r.statusCode + ' ' + r.body); expect(calls.length === 0, 'calls made: ' + calls.length); noSecrets(r); };
await test('honeypot filled -> quiet 200, nothing sent', async () => { const r = await subscribe(post('subscribe', { email: 'bot@example.com', website: 'http://spam', _t: goodToken() })); await dropped(r); expect(body(r).success === true, 'looks like success'); });
await test('no token -> quiet 200, nothing sent', async () => dropped(await subscribe(post('subscribe', { email: 'bot@example.com' }))));
await test('token under 3 s -> quiet 200, nothing sent', async () => dropped(await subscribe(post('subscribe', { email: 'bot@example.com', _t: guard.issueToken() }))));
await test('token over 2 h -> quiet 200, nothing sent', async () => dropped(await subscribe(post('subscribe', { email: 'bot@example.com', _t: guard.issueToken(Date.now() - 3 * 3600e3) }))));
await test('forged token (time changed, old signature) -> quiet 200', async () => {
  const [v, t, s] = goodToken().split('.');
  await dropped(await subscribe(post('subscribe', { email: 'bot@example.com', _t: `${v}.${Number(t) - 100}.${s}` })));
});
await test('token signed with another key -> quiet 200', async () => {
  const t = String(Math.floor(Date.now() / 1000) - 10);
  const s = crypto.createHmac('sha256', 'guess').update(`v1.${t}`).digest('base64url');
  await dropped(await subscribe(post('subscribe', { email: 'bot@example.com', _t: `v1.${t}.${s}` })));
});
await test('another website posting -> 403, nothing sent', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'https://evil.example' })), 403));
await test('no Origin and no Referer -> 403', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: null })), 403));
await test('Origin "null" -> 403', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'null', referer: SITE + '/' })), 403));
await test('http (not https) origin -> 403', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'http://theintentionaltea.com' })), 403));
await test('look-alike host theintentionaltea.com.evil.example -> 403', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'https://theintentionaltea.com.evil.example' })), 403));
await test('Referer only, from her site -> accepted', async () => {
  const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: null, referer: SITE + '/freebies' }));
  expect(r.statusCode === 200 && brevoContacts().length === 1, 'status ' + r.statusCode);
});
await test('www host -> accepted', async () => { const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'https://www.theintentionaltea.com' })); expect(r.statusCode === 200 && calls.length === 1, 'status ' + r.statusCode); });
await test('deploy preview posting to itself -> accepted', async () => {
  const h = 'deploy-preview-12--the-site.netlify.app';
  const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'https://' + h, host: h }));
  expect(r.statusCode === 200 && calls.length === 1, 'status ' + r.statusCode);
});
await test("someone else's netlify.app site -> 403", async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'https://attacker.netlify.app', host: 'theintentionaltea.com' })), 403));
await test('localhost only under netlify dev', async () => {
  const ev = () => post('subscribe', { email: 'a@example.com', _t: goodToken() }, { origin: 'http://localhost:8888', host: 'localhost:8888' });
  let r = await subscribe(ev()); expect(r.statusCode === 403, 'prod must refuse localhost, got ' + r.statusCode);
  setEnv({ NETLIFY_DEV: 'true' }); calls = [];
  r = await subscribe(ev()); expect(r.statusCode === 200 && calls.length === 1, 'dev should accept, got ' + r.statusCode);
});
for (const bad of ['a@b', 'not-an-email', 'x@y.c', 'a..b@example.com', '.a@example.com', 'a@example.com\r\nbcc: v@x.com', 'a b@example.com', '<a@example.com>', 'a@-example.com', 'a'.repeat(65) + '@example.com']) {
  await test(`bad email ${JSON.stringify(bad).slice(0, 40)} -> 400, nothing sent`, async () => dropped(await subscribe(post('subscribe', { email: bad, _t: goodToken() })), 400));
}
await test('body over 2 KB -> 413, nothing sent', async () => dropped(await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken(), pad: 'x'.repeat(3000) })), 413));
await test('not JSON -> 400', async () => dropped(await subscribe(post('subscribe', null, { raw: 'email=a@example.com' })), 400));
await test('GET -> 405', async () => { const r = await subscribe({ httpMethod: 'GET', headers: {} }); expect(r.statusCode === 405, 'status ' + r.statusCode); expect(calls.length === 0, 'calls'); });
await test('Brevo refuses -> 502, no Brevo text or key in the response', async () => {
  responder = (c) => (c.url.endsWith('/contacts') ? { status: 400, body: { code: 'invalid_parameter', message: 'secret detail ' + ENV.BREVO_API_KEY } } : null);
  const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }));
  expect(r.statusCode === 502, 'status ' + r.statusCode); noSecrets(r); expect(!r.body.includes('secret detail'), 'brevo text leaked');
});
await test('BREVO_API_KEY missing -> 503, no env names', async () => {
  setEnv({ BREVO_API_KEY: undefined });
  const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: 'v1.1700000000.' + 'a'.repeat(43) }));
  expect(r.statusCode === 503, 'status ' + r.statusCode); expect(!/BREVO|matchingEnvNames|envCount/.test(r.body), 'env leak ' + r.body); expect(calls.length === 0, 'calls');
});

// ====================================================================================================
currentGroup = 'intake (quote + onboarding)';
const intake = fn('intake');
const qa = (n = 3) => Array.from({ length: n }, (_, i) => ({ q: `Question ${i + 1}`, a: `Answer ${i + 1}` }));
const intakeBody = (over = {}) => ({ kind: 'quote', service: 'build', serviceName: 'Full Business Build', name: 'Jane Doe', business: 'Doe Snow Cones', email: 'jane@example.com', answers: qa(), website: '', page: '/quote/build/', _t: goodToken(), ...over });
await test('quote (build) -> Notion quote DB + Brevo list 10 + Tiara copy + template 16', async () => {
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 200 && body(r).success === true, 'status ' + r.statusCode + ' ' + r.body);
  expect(Object.keys(body(r)).join() === 'success', 'response carries only success: ' + r.body);
  const n = notionPages(); expect(n.length === 1, 'notion calls ' + n.length);
  expect(n[0].body.parent.database_id === ENV.NOTION_QUOTE_DB, 'db ' + n[0].body.parent.database_id);
  expect(n[0].body.properties.Service.select.name === 'Full Business Build', 'service ' + n[0].body.properties.Service.select.name);
  expect(n[0].headers.Authorization === `Bearer ${ENV.NOTION_TOKEN}`, 'notion auth');
  const c = brevoContacts(); expect(c.length === 1 && JSON.stringify(c[0].body.listIds) === '[10]', 'contact list ' + JSON.stringify(c[0] && c[0].body.listIds));
  expect(c[0].body.attributes.FIRSTNAME === 'Jane' && c[0].body.attributes.BUSINESS === 'Doe Snow Cones', 'attributes');
  const s = sent(); expect(s.length === 2, 'emails ' + s.length);
  expect(s.some((x) => x.body.to[0].email === 'theintentionaltea@gmail.com' && /Quote request: Doe Snow Cones · Full Business Build/.test(x.body.subject)), 'Tiara copy');
  expect(s.every((x) => !x.body.sender || x.body.sender.email === 'hello@theintentionaltea.com'), 'sender is hello@ (domain sender)');
  expect(s.some((x) => x.body.to[0].email === 'jane@example.com' && x.body.templateId === 16), 'client template 16');
  // the contact is written before the emails (template 16 merges contact attributes)
  const iContact = calls.findIndex((x) => x.url.endsWith('/v3/contacts')); const iMail = calls.findIndex((x) => x.url.endsWith('/smtp/email'));
  expect(iContact < iMail, 'contact must come before the emails');
});
await test('quote (Business Audit, data-service "audit") -> filed as Business Audit', async () => {
  const r = await intake(post('intake', intakeBody({ service: 'audit', serviceName: 'Business Audit' })));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  expect(notionPages()[0].body.properties.Service.select.name === 'Business Audit', 'service ' + notionPages()[0].body.properties.Service.select.name);
  expect(sent().some((x) => /· Business Audit$/.test(x.body.subject || '')), 'subject names the audit');
});
await test('onboarding (operations) -> Notion onboarding DB + Brevo list 9 + template 38', async () => {
  const r = await intake(post('intake', intakeBody({ kind: 'onboarding', service: 'operations' })));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  expect(notionPages()[0].body.parent.database_id === ENV.NOTION_ONBOARDING_DB, 'db');
  expect(JSON.stringify(brevoContacts()[0].body.listIds) === '[9]', 'list');
  const cl = sent().find((x) => x.body.templateId === 38); expect(cl && cl.body.params.SERVICE === 'Custom Operations & Systems Hub' && cl.body.to[0].email === 'jane@example.com', 'template 38');
});
await test('six links in one answer (a site + five profiles) -> accepted', async () => {
  const links = ['https://a.com', 'https://instagram.com/a', 'https://tiktok.com/@a', 'www.facebook.com/a', 'https://etsy.com/shop/a', 'https://pinterest.com/a'].join(' ');
  const r = await intake(post('intake', intakeBody({ kind: 'onboarding', answers: [{ q: 'Where does the business live online?', a: links }] })));
  expect(r.statusCode === 200 && sent().length === 2, 'status ' + r.statusCode);
});
await test('honeypot -> quiet 200, nothing sent', async () => dropped(await intake(post('intake', intakeBody({ website: 'x' })))));
await test('no token -> quiet 200, nothing sent', async () => dropped(await intake(post('intake', intakeBody({ _t: undefined })))));
await test('under 3 s -> quiet 200, nothing sent', async () => dropped(await intake(post('intake', intakeBody({ _t: guard.issueToken() })))));
await test('foreign origin -> 403, nothing sent', async () => dropped(await intake(post('intake', intakeBody(), { origin: 'https://evil.example' })), 403));
await test('link in the name -> quiet 200, nothing sent', async () => dropped(await intake(post('intake', intakeBody({ name: 'Win big http://spam.example' })))));
await test('http link in the business name -> quiet 200', async () => dropped(await intake(post('intake', intakeBody({ business: 'https://spam.example' })))));
await test('"www.x.com" as a business name -> accepted', async () => { const r = await intake(post('intake', intakeBody({ business: 'www.DoeSnowCones.com' }))); expect(r.statusCode === 200 && sent().length === 2, 'status ' + r.statusCode); });
await test('<a href> markup in an answer -> quiet 200', async () => dropped(await intake(post('intake', intakeBody({ answers: [{ q: 'Q', a: 'cheap <a href="http://x">pills</a>' }] })))));
await test('[url=] markup in an answer -> quiet 200', async () => dropped(await intake(post('intake', intakeBody({ answers: [{ q: 'Q', a: '[url=http://x]pills[/url]' }] })))));
await test('seven links in one answer -> 400 with a fixable message, nothing sent', async () => {
  const r = await intake(post('intake', intakeBody({ answers: [{ q: 'Q', a: Array.from({ length: 7 }, (_, i) => `https://s${i}.example`).join(' ') }] })));
  await dropped(r, 400); expect(body(r).fix === true && /six at most/.test(body(r).error), 'message ' + r.body);
});
await test('thirteen links across answers -> 400, nothing sent', async () => {
  const six = Array.from({ length: 6 }, (_, i) => `https://s${i}.example`).join(' ');
  await dropped(await intake(post('intake', intakeBody({ answers: [{ q: 'A', a: six }, { q: 'B', a: six }, { q: 'C', a: 'https://one.example' }] }))), 400);
});
await test('unknown service -> 400', async () => dropped(await intake(post('intake', intakeBody({ service: 'pwn' }))), 400));
await test('service "__proto__" -> 400', async () => dropped(await intake(post('intake', intakeBody({ service: '__proto__' }))), 400));
await test('name over 120 characters -> 400', async () => dropped(await intake(post('intake', intakeBody({ name: 'J'.repeat(130) }))), 400));
await test('bad email -> 400, nothing sent', async () => dropped(await intake(post('intake', intakeBody({ email: 'jane@localhost' }))), 400));
await test('missing business -> 400', async () => dropped(await intake(post('intake', intakeBody({ business: '   ' }))), 400));
await test('body over 120 KB -> 413', async () => dropped(await intake(post('intake', intakeBody({ answers: [{ q: 'Q', a: 'x'.repeat(130 * 1024) }] }))), 413));
await test('line breaks in the name never reach a subject or a "to" name', async () => {
  const r = await intake(post('intake', intakeBody({ name: 'Jane\r\nBcc: victim@example.com', business: 'Doe\nCo' })));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  for (const s of sent()) { expect(!/[\r\n]/.test(s.body.subject || ''), 'CR/LF in subject'); for (const t of s.body.to) expect(!/[\r\n]/.test(t.name || ''), 'CR/LF in to.name'); }
});
await test('HTML in answers is escaped in Tiara\'s copy', async () => {
  await intake(post('intake', intakeBody({ answers: [{ q: '<b>Q</b>', a: '<script>alert(1)</script>' }] })));
  const t = sent().find((x) => x.body.to[0].email === 'theintentionaltea@gmail.com');
  expect(t && !t.body.htmlContent.includes('<script>') && t.body.htmlContent.includes('&lt;script&gt;'), 'escaping');
});
await test('Tiara\'s copy uses black, cream and blush only (no old rose red), with the label logo', async () => {
  await intake(post('intake', intakeBody({ answers: [{ q: 'Q', a: '' }] })));
  const t = sent().find((x) => x.body.to[0].email === 'theintentionaltea@gmail.com');
  const h = t ? t.body.htmlContent : '';
  expect(h && !/9B4F4A/i.test(h) && /#1A1A1A/.test(h) && /#E2C0B9/.test(h) && /#FAF7F2/.test(h) && h.includes('images/email/logo-label.png') && h.includes('(left blank)'), 'palette');
});
await test('Notion fails -> still 200 (emails out), Notion text never in the response', async () => {
  responder = (c) => (c.url.includes('notion') ? { status: 400, body: { message: 'Could not find database with ID: db-quote-0001. ' + ENV.NOTION_TOKEN } } : null);
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 200 && r.body === '{"success":true}', 'response ' + r.body); noSecrets(r);
  const t = sent().find((x) => x.body.to[0].email === 'theintentionaltea@gmail.com');
  expect(t && /Not saved to Notion \(Notion 400\)/.test(t.body.htmlContent), 'Tiara sees the status code');
  expect(!t.body.htmlContent.includes(ENV.NOTION_TOKEN), 'token in Tiara copy');
});
await test('everything fails -> 500 with a plain message only', async () => {
  responder = () => ({ status: 500, body: { message: 'internal ' + ENV.BREVO_API_KEY } });
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 500, 'status ' + r.statusCode); noSecrets(r); expect(!/notionError|contactError|emailError|internal/.test(r.body), 'detail leaked ' + r.body);
});

// ====================================================================================================
currentGroup = 'astro-intake';
const astro = fn('astro-intake');
const astroBody = (over = {}) => ({
  name: 'Ada Lovelace', email: 'ada@example.com', dob: '1990-04-12', tob: '14:30', pob: 'Austin, Texas, USA', timeConfidence: 'Exact', hd: 'Projector',
  focus: ['Career & Purpose'], season: 'A season of change.', question: 'Where next?', pattern: 'Overworking.', decision: 'Leaving my job.', tone: 'Balanced', extra: '',
  accurate: true, disclaimer: true, website: '', page: '/intake/astrology/', _t: goodToken(), ...over,
});
await test('valid intake -> Notion astrology DB + Tiara copy + client confirmation', async () => {
  const r = await astro(post('astro-intake', astroBody()));
  expect(r.statusCode === 200 && r.body === '{"success":true}', 'response ' + r.statusCode + ' ' + r.body);
  const n = notionPages(); expect(n.length === 1 && n[0].body.parent.database_id === ENV.NOTION_ASTRO_DB, 'db');
  expect(n[0].body.properties['Before You Go'].checkbox === true && n[0].body.properties.Disclaimer.checkbox === true, 'ticks');
  expect(n[0].body.properties['Date of Birth'].date.start === '1990-04-12', 'dob');
  const s = sent(); expect(s.length === 2, 'emails ' + s.length);
  const client = s.find((x) => x.body.to[0].email === 'ada@example.com');
  expect(client && client.body.replyTo.email === 'theintentionaltea@gmail.com', 'client email + reply-to');
  expect(s.every((x) => x.body.sender.email === 'hello@theintentionaltea.com'), 'astro sender is hello@ (domain sender)');
  expect(/'Lora'/.test(client.body.htmlContent) && /'Instrument Sans'/.test(client.body.htmlContent), 'Lora + Instrument Sans');
  expect(!/Cormorant|Montserrat|font-style:italic/.test(client.body.htmlContent), 'old fonts or italic in the email');
  expect(brevoContacts().length === 0, 'astrology intake adds no marketing contact');
});
await test('ticks not sent -> 400, nothing saved', async () => dropped(await astro(post('astro-intake', astroBody({ accurate: undefined, disclaimer: undefined }))), 400));
await test('ticks sent as the string "true" -> 400', async () => dropped(await astro(post('astro-intake', astroBody({ accurate: 'true' }))), 400));
// Either "Before you go" tick missing on its own is refused too (compliance audit 4.3: Notion stores both as ticked).
await test('accuracy tick missing, disclaimer ticked -> 400, nothing saved', async () => {
  const r = await astro(post('astro-intake', astroBody({ accurate: undefined })));
  await dropped(r, 400); expect(body(r).fix === true && /Tick both boxes/.test(body(r).error), 'message ' + r.body);
});
await test('disclaimer tick missing, accuracy ticked -> 400, nothing saved', async () => dropped(await astro(post('astro-intake', astroBody({ disclaimer: undefined }))), 400));
await test('ticks sent as false -> 400, nothing saved', async () => dropped(await astro(post('astro-intake', astroBody({ accurate: false, disclaimer: false }))), 400));
await test('impossible birth date 1990-02-30 -> 400', async () => dropped(await astro(post('astro-intake', astroBody({ dob: '1990-02-30' }))), 400));
await test('birth date in the future -> 400', async () => dropped(await astro(post('astro-intake', astroBody({ dob: '2099-01-01' }))), 400));
await test('birth time "25:99pm" -> 400', async () => dropped(await astro(post('astro-intake', astroBody({ tob: '25:99pm' }))), 400));
await test('no birth time -> accepted', async () => { const r = await astro(post('astro-intake', astroBody({ tob: '' }))); expect(r.statusCode === 200, 'status ' + r.statusCode); });
await test('honeypot -> quiet 200, nothing sent', async () => dropped(await astro(post('astro-intake', astroBody({ website: 'x' })))));
await test('under 3 s -> quiet 200, nothing sent', async () => dropped(await astro(post('astro-intake', astroBody({ _t: guard.issueToken() })))));
await test('foreign origin -> 403, nothing sent', async () => dropped(await astro(post('astro-intake', astroBody(), { origin: 'https://evil.example' })), 403));
await test('link in birth place -> quiet 200', async () => dropped(await astro(post('astro-intake', astroBody({ pob: 'www.spam.example' })))));
await test('four links in one answer -> 400, nothing sent', async () => dropped(await astro(post('astro-intake', astroBody({ season: 'https://a.x https://b.x https://c.x https://d.x' }))), 400));
await test('bad email -> 400', async () => dropped(await astro(post('astro-intake', astroBody({ email: 'ada@@example.com' }))), 400));
await test('body over 60 KB -> 413', async () => dropped(await astro(post('astro-intake', astroBody({ extra: 'x'.repeat(70 * 1024) }))), 413));

// ====================================================================================================
currentGroup = 'cal-booking';
const cal = fn('cal-booking');
const calPayload = (slug = 'planning-call', trigger = 'BOOKING_CREATED') => JSON.stringify({
  triggerEvent: trigger,
  payload: { eventType: { slug }, startTime: '2026-12-02T16:00:00Z', attendees: [{ email: 'Client@Example.com', name: 'Cam Client', timeZone: 'America/Chicago' }], metadata: { videoCallUrl: 'https://meet.google.com/abc-defg-hij' } },
});
const calEvent = (raw, sig, { headerName = 'x-cal-signature-256', base64 = false } = {}) => ({
  httpMethod: 'POST', headers: { [headerName]: sig, 'content-type': 'application/json' },
  body: base64 ? Buffer.from(raw).toString('base64') : raw, isBase64Encoded: base64,
});
const sig = (raw, secret = ENV.CAL_WEBHOOK_SECRET) => crypto.createHmac('sha256', secret).update(raw).digest('hex');
await test('signed planning-call booking -> Brevo list 9, then template 24 with the Meet link', async () => {
  const raw = calPayload();
  const r = await cal(calEvent(raw, sig(raw)));
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const c = brevoContacts(); expect(c.length === 1 && JSON.stringify(c[0].body.listIds) === '[9]' && c[0].body.email === 'client@example.com', 'contact');
  expect(c[0].body.attributes.CALL_AT === '2026-12-02', 'CALL_AT ' + c[0].body.attributes.CALL_AT);
  const s = sent(); expect(s.length === 1 && s[0].body.templateId === 24 && s[0].body.params.MEETING_LINK === 'https://meet.google.com/abc-defg-hij', 'template 24');
});
await test('hub-check-in -> template 41; walkthrough -> template 40', async () => {
  let raw = calPayload('hub-check-in'); await cal(calEvent(raw, sig(raw))); expect(sent()[0].body.templateId === 41, 'hub');
  calls = []; raw = calPayload('walkthrough'); await cal(calEvent(raw, sig(raw))); expect(sent()[0].body.templateId === 40, 'walkthrough');
});
await test('wrong signature -> 401, nothing sent', async () => { const raw = calPayload(); const r = await cal(calEvent(raw, sig(raw, 'other-secret'))); expect(r.statusCode === 401 && calls.length === 0, 'status ' + r.statusCode); });
await test('no signature -> 401, nothing sent', async () => { const r = await cal(calEvent(calPayload(), '')); expect(r.statusCode === 401 && calls.length === 0, 'status ' + r.statusCode); });
await test('multi-byte signature of the right length -> 401, no crash', async () => {
  const r = await cal(calEvent(calPayload(), 'é'.repeat(64))); expect(r.statusCode === 401 && calls.length === 0, 'status ' + r.statusCode);
});
await test('CAL_WEBHOOK_SECRET not set -> 503, nothing sent (was an open relay)', async () => {
  setEnv({ CAL_WEBHOOK_SECRET: undefined }); const raw = calPayload();
  const r = await cal(calEvent(raw, sig(raw))); expect(r.statusCode === 503 && calls.length === 0, 'status ' + r.statusCode);
});
await test('header sent as X-Cal-Signature-256 -> accepted', async () => { const raw = calPayload(); const r = await cal(calEvent(raw, sig(raw), { headerName: 'X-Cal-Signature-256' })); expect(r.statusCode === 200 && sent().length === 1, 'status ' + r.statusCode); });
await test('base64 body, signed over the decoded JSON -> accepted', async () => { const raw = calPayload(); const r = await cal(calEvent(raw, sig(raw), { base64: true })); expect(r.statusCode === 200 && sent().length === 1, 'status ' + r.statusCode); });
await test('BOOKING_CANCELLED -> 200 skipped, nothing sent', async () => { const raw = calPayload('planning-call', 'BOOKING_CANCELLED'); const r = await cal(calEvent(raw, sig(raw))); expect(r.statusCode === 200 && calls.length === 0, 'status ' + r.statusCode); });
await test('unmapped slug (30min) -> contact saved, no email', async () => { const raw = calPayload('30min'); const r = await cal(calEvent(raw, sig(raw))); expect(r.statusCode === 200 && brevoContacts().length === 1 && sent().length === 0, 'status ' + r.statusCode); });
await test('Brevo refuses the contact -> 502, no Brevo text in the response', async () => {
  responder = (c) => (c.url.endsWith('/contacts') ? { status: 401, body: { message: 'Key not found', code: 'unauthorized' } } : null);
  const raw = calPayload(); const r = await cal(calEvent(raw, sig(raw)));
  expect(r.statusCode === 502 && !r.body.includes('Key not found') && sent().length === 0, 'status ' + r.statusCode + ' ' + r.body);
});
// 3 Dec 2026 (services lead): paid clients book $0 client-only calls; nothing they book after paying carries a price.
const freshCal = () => { require('../netlify/lib/brevo.js')._resetTemplateCache(); delete require.cache[require.resolve('../netlify/functions/cal-booking.js')]; return fn('cal-booking'); };
const book = async (slug, handler = cal) => { const raw = calPayload(slug); return handler(calEvent(raw, sig(raw))); };
const tiaraSends = () => sent().filter((s) => s.body.to[0].email === 'theintentionaltea@gmail.com');
const clientSends = () => sent().filter((s) => s.body.to[0].email === 'client@example.com');
await test('business-audit-call (paid client) -> template 18, SERVICE Business Audit, after the client check', async () => {
  const r = await book('business-audit-call');
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  expect(calls.some((c) => c.method === 'GET' && c.url.endsWith('/contacts/client%40example.com')), 'checked the Clients list');
  const s = clientSends(); expect(s.length === 1 && s[0].body.templateId === 18 && s[0].body.params.SERVICE === 'Business Audit', 'sent ' + JSON.stringify(s.map((x) => x.body.params)));
});
await test('build-audit-call (Build client) -> template 18, SERVICE Full Business Build', async () => {
  await book('build-audit-call');
  const s = clientSends(); expect(s.length === 1 && s[0].body.templateId === 18 && s[0].body.params.SERVICE === 'Full Business Build', 'sent ' + JSON.stringify(s.map((x) => x.body)));
});
await test('build-review-call -> its own confirmation (found by name), never the Hub planning call (24)', async () => {
  const h = freshCal(); const r = await book('build-review-call', h);
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const s = clientSends(); expect(s.length === 1 && s[0].body.templateId === 44 && s[0].body.templateId !== 24 && s[0].body.params.SERVICE === 'Full Business Build', 'sent ' + JSON.stringify(s.map((x) => x.body.templateId)));
});
await test('client-only call booked by a non-client -> held: no contact on Clients, no client email, a note to Tiara', async () => {
  responder = (c) => (c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url) ? { status: 404, body: { code: 'document_not_found' } } : null);
  const r = await book('business-audit-call');
  expect(r.statusCode === 200 && body(r).held === true, 'status ' + r.statusCode + ' ' + r.body);
  expect(brevoContacts().length === 0 && clientSends().length === 0, 'nothing written or sent to the booker');
  const t = tiaraSends(); expect(t.length === 1 && /Booking held/.test(t[0].body.subject) && !/9B4F4A/i.test(t[0].body.htmlContent), 'Tiara note ' + JSON.stringify(t.map((x) => x.body.subject)));
  expect(!t[0].body.htmlContent.includes('<script') && t[0].body.htmlContent.includes('client@example.com'), 'note names the booker');
});
await test('client-only call, a client on another list only (Leads, 10) -> held', async () => {
  responder = (c) => (c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url) ? { status: 200, body: { listIds: [10] } } : null);
  const r = await book('planning-call'); expect(body(r).held === true && clientSends().length === 0, 'held');
});
await test('client-only call, Brevo unreadable -> held, Tiara told, no client email', async () => {
  responder = (c) => (c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url) ? { status: 503, body: {} } : null);
  const r = await book('build-review-call'); expect(body(r).held === true && clientSends().length === 0 && tiaraSends().length === 1, 'held');
});
await test('booker name with markup is escaped in Tiara\'s note', async () => {
  responder = (c) => (c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url) ? { status: 404, body: {} } : null);
  const raw = JSON.stringify({ triggerEvent: 'BOOKING_CREATED', payload: { eventType: { slug: 'walkthrough' }, startTime: '2026-12-02T16:00:00Z', attendees: [{ email: 'x@example.com', name: '<img src=x onerror=alert(1)>' }] } });
  await cal(calEvent(raw, sig(raw)));
  const t = tiaraSends(); expect(t.length === 1 && !t[0].body.htmlContent.includes('<img src=x') && t[0].body.htmlContent.includes('&lt;img'), 'escaped');
});
await test('build-review-call before the swap made its template -> contact saved, no client email, Tiara told', async () => {
  const h = freshCal();
  responder = (c) => (/\/smtp\/templates\?/.test(c.url) ? { status: 200, body: { count: 1, templates: [{ id: 24, name: 'ops-02-call-confirmation' }] } } : null);
  const r = await book('build-review-call', h);
  expect(r.statusCode === 200 && brevoContacts().length === 1 && clientSends().length === 0 && tiaraSends().length === 1, 'status ' + r.statusCode + ' ' + r.body);
  freshCal();
});
await test('public paid business-clarity-call -> template 18 with no client check (Cal.com takes the payment)', async () => {
  responder = (c) => (c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url) ? { status: 404, body: {} } : null);
  const r = await book('business-clarity-call');
  expect(r.statusCode === 200 && clientSends().length === 1 && clientSends()[0].body.templateId === 18 && !calls.some((c) => c.method === 'GET' && /\/contacts\/[^/?]+$/.test(c.url)), 'status ' + r.statusCode);
});

// ====================================================================================================
currentGroup = 'scheduled-reminders';
const reminders = fn('scheduled-reminders');
const SCHED = { body: JSON.stringify({ next_run: new Date().toISOString() }) }; // what Netlify's scheduler sends
await test('a plain visit to the function URL -> 404, nothing read or sent', async () => {
  responder = () => null;
  const r = await reminders({ httpMethod: 'GET', body: null });
  expect(r.statusCode === 404 && calls.length === 0 && sent().length === 0, 'status ' + r.statusCode + ' calls ' + calls.length);
});
const day = (n) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fixture = [
  { email: 'tomorrow@example.com', attributes: { FIRSTNAME: 'T', CALL_AT: day(1), CALL_DATE: 'Thursday' } },
  { email: 'reminded@example.com', attributes: { CALL_AT: day(1), REMINDED_AT: day(0) } },
  { email: 'report@example.com', attributes: { REPORT_SENT_AT: day(-14) } },
  { email: 'checkin@example.com', attributes: { CHECK_IN_AT: day(0) } },
  { email: 'blocked@example.com', emailBlacklisted: true, attributes: { CALL_AT: day(1) } },
  { email: 'garbage@example.com', attributes: { REPORT_SENT_AT: '14th of never', CHECK_IN_AT: 'soon' } },
];
await test('daily run: reminder (20), two-week follow-up (22), 30-day check-in (29), each marked; skips done, blocked and bad dates', async () => {
  responder = (c) => (/lists\/9\/contacts/.test(c.url) ? { status: 200, body: { contacts: fixture } } : null);
  const r = await reminders(SCHED);
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const byTo = Object.fromEntries(sent().map((s) => [s.body.to[0].email, s.body.templateId]));
  expect(byTo['tomorrow@example.com'] === 20 && byTo['report@example.com'] === 22 && byTo['checkin@example.com'] === 29, 'templates ' + JSON.stringify(byTo));
  expect(Object.keys(byTo).length === 3, 'only three sends, got ' + Object.keys(byTo).join());
  const puts = calls.filter((c) => c.method === 'PUT');
  expect(puts.length === 3 && puts.some((p) => p.url.endsWith('tomorrow%40example.com') && p.body.attributes.REMINDED_AT === day(1)), 'marks ' + puts.length);
  expect(calls[0].url.endsWith('contacts/lists/9/contacts?limit=100&offset=0'), 'reads the Clients list (9)');
});
await test('a failed send is reported (207) and not marked; the rest still go', async () => {
  responder = (c) => {
    if (/lists\/9\/contacts/.test(c.url)) return { status: 200, body: { contacts: fixture } };
    if (c.url.endsWith('/smtp/email') && c.body.to[0].email === 'report@example.com') return { status: 400, body: { message: 'bad' } };
    return null;
  };
  const r = await reminders(SCHED);
  expect(r.statusCode === 207, 'status ' + r.statusCode);
  const puts = calls.filter((c) => c.method === 'PUT');
  expect(puts.length === 2 && !puts.some((p) => p.url.includes('report%40example.com')), 'failed one must not be marked');
});
await test('pages past 100 contacts', async () => {
  const many = Array.from({ length: 100 }, (_, i) => ({ email: `c${i}@example.com`, attributes: {} }));
  responder = (c) => (/offset=0$/.test(c.url) ? { status: 200, body: { contacts: many } } : /offset=100$/.test(c.url) ? { status: 200, body: { contacts: fixture.slice(0, 1) } } : null);
  const r = await reminders(SCHED);
  expect(r.statusCode === 200 && calls.some((c) => /offset=100$/.test(c.url)) && body(r).scanned === 101, 'scanned ' + body(r).scanned);
});
await test('a second call gets its own reminder (Build: audit call, then review call); the same call never twice', async () => {
  const people = [
    { email: 'second@example.com', attributes: { CALL_AT: day(1), REMINDED_AT: day(-9) } },  // reminded for an earlier call
    { email: 'same@example.com', attributes: { CALL_AT: day(1), REMINDED_AT: day(1) } },     // already reminded for this one
  ];
  responder = (c) => (/lists\/9\/contacts/.test(c.url) ? { status: 200, body: { contacts: people } } : null);
  await reminders(SCHED);
  const to = sent().map((s) => s.body.to[0].email);
  expect(to.length === 1 && to[0] === 'second@example.com' && sent()[0].body.templateId === 20, 'sent ' + to.join());
});
await test('a retry the same day sends nothing twice', async () => {
  const marked = fixture.map((c) => ({ ...c, attributes: { ...c.attributes, REMINDED_AT: day(0), FOLLOWED_UP_AT: day(0), CHECKED_IN_AT: day(0) } }));
  responder = (c) => (/lists\/9\/contacts/.test(c.url) ? { status: 200, body: { contacts: marked } } : null);
  await reminders(SCHED); expect(sent().length === 0, 'sent ' + sent().length);
});

// ====================================================================================================
currentGroup = 'stripe-paid';
const stripePaid = fn('stripe-paid');
const WH = 'whsec_test_0123456789', SK = 'sk_test_stripe_key_0123';
const inv = (over = {}) => ({ id: 'evt_1Abc', type: 'invoice.paid', data: { object: { object: 'invoice', customer_email: 'Payer@Example.com', customer_name: 'Pat Payer', description: '', metadata: {}, lines: { data: [] }, ...over } } });
const stripeSig = (raw, secret = WH, t = Math.floor(Date.now() / 1000)) => `t=${t},v1=${crypto.createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex')}`;
const stripeEvent = (obj, { sigHeader, secret = WH } = {}) => { const raw = JSON.stringify(obj); return { httpMethod: 'POST', headers: { 'stripe-signature': sigHeader ?? stripeSig(raw, secret) }, body: raw, isBase64Encoded: false }; };
const payerSends = () => sent().filter((s) => s.body.to[0].email === 'payer@example.com');
const toTiara = () => sent().filter((s) => s.body.to[0].email === 'theintentionaltea@gmail.com');
await test('neither STRIPE_WEBHOOK_SECRET nor STRIPE_SECRET_KEY -> 503, nothing read or sent', async () => {
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } }))); expect(r.statusCode === 503 && calls.length === 0, 'status ' + r.statusCode);
});
await test('Audit invoice paid (signed) -> payer on Clients (9), clarity-00-welcome (found by name)', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } })));
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const c = brevoContacts(); expect(c.length === 1 && JSON.stringify(c[0].body.listIds) === '[9]' && c[0].body.email === 'payer@example.com', 'contact');
  expect(JSON.stringify(c[0].body.attributes) === '{}', 'an existing contact keeps the names from the quote');
  const s = payerSends(); expect(s.length === 1 && s[0].body.templateId === 45, 'sent ' + JSON.stringify(s.map((x) => x.body.templateId)));
});
await test('wrong signature -> 401, nothing sent', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  const raw = JSON.stringify(inv({ metadata: { service: 'audit' } }));
  const r = await stripePaid({ httpMethod: 'POST', headers: { 'stripe-signature': stripeSig(raw, 'whsec_other') }, body: raw });
  expect(r.statusCode === 401 && calls.length === 0, 'status ' + r.statusCode);
});
await test('signature older than five minutes -> 401', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  const raw = JSON.stringify(inv({ metadata: { service: 'audit' } }));
  const r = await stripePaid({ httpMethod: 'POST', headers: { 'stripe-signature': stripeSig(raw, WH, Math.floor(Date.now() / 1000) - 900) }, body: raw });
  expect(r.statusCode === 401 && calls.length === 0, 'status ' + r.statusCode);
});
await test('no webhook secret: the event is fetched back from Stripe and the posted body is ignored', async () => {
  setEnv({ STRIPE_SECRET_KEY: SK });
  const real = inv({ description: 'Deposit: Custom Operations & Systems Hub. Work begins on receipt.' });
  responder = (c) => (c.url === 'https://api.stripe.com/v1/events/evt_1Abc' ? { status: 200, body: real } : null);
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } }), { sigHeader: '' }));
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const s = payerSends(); expect(s.length === 1 && s[0].body.templateId === 23, 'Hub welcome from the real event, got ' + JSON.stringify(s.map((x) => x.body.templateId)));
  expect(calls.some((c) => c.url.startsWith('https://api.stripe.com/v1/events/') && c.method === 'GET'), 'read from Stripe');
});
await test('no webhook secret, event Stripe does not know -> 401, nothing written', async () => {
  setEnv({ STRIPE_SECRET_KEY: SK });
  responder = (c) => (c.url.startsWith('https://api.stripe.com/') ? { status: 404, body: { error: { message: 'No such event' } } } : null);
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } }), { sigHeader: '' }));
  expect(r.statusCode === 401 && brevoContacts().length === 0 && sent().length === 0 && !r.body.includes('No such'), 'status ' + r.statusCode);
});
await test('Hub milestone 2 -> stays on Clients, no welcome', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  await stripePaid(stripeEvent(inv({ metadata: { service: 'operations', milestone: '2' } })));
  expect(brevoContacts().length === 1 && payerSends().length === 0, 'no welcome');
});
await test('memo only: "Final payment: Systems Hub" -> no welcome; "Deposit: ... Systems Hub" -> ops-01 (23)', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  await stripePaid(stripeEvent(inv({ description: 'Final payment: Custom Operations & Systems Hub' }))); expect(payerSends().length === 0, 'final');
  calls = [];
  await stripePaid(stripeEvent(inv({ description: 'Deposit: Custom Operations & Systems Hub' }))); expect(payerSends().length === 1 && payerSends()[0].body.templateId === 23, 'deposit');
});
await test('Build deposit with no PORTAL_LINK -> held, Tiara told, nothing to the client', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'build', milestone: '1' } })));
  expect(body(r).welcome === 'held for PORTAL_LINK' && payerSends().length === 0 && toTiara().length === 1 && !/9B4F4A/i.test(toTiara()[0].body.htmlContent), r.body);
});
await test('Build deposit with PORTAL_LINK on the contact -> build-01 (30)', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  responder = (c) => (c.method === 'GET' && /\/v3\/contacts\/[^/?]+$/.test(c.url) ? { status: 200, body: { listIds: [10], attributes: { FIRSTNAME: 'Pat', PORTAL_LINK: 'https://notion.so/x' } } } : null);
  await stripePaid(stripeEvent(inv({ metadata: { service: 'build', milestone: '1' } })));
  expect(payerSends().length === 1 && payerSends()[0].body.templateId === 30, 'sent ' + JSON.stringify(payerSends().map((x) => x.body.templateId)));
});
await test('welcome already sent in the last 90 days (retry, replay, second invoice) -> not sent again', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  responder = (c) => (/smtp\/statistics\/events/.test(c.url) ? { status: 200, body: { events: [{ event: 'requests' }] } } : null);
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } })));
  expect(body(r).welcome === 'already sent' && payerSends().length === 0, r.body);
});
await test('new contact (not in Brevo yet) -> names from the Stripe customer', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  responder = (c) => (c.method === 'GET' && /\/v3\/contacts\/[^/?]+$/.test(c.url) ? { status: 404, body: {} } : null);
  await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } })));
  const a = brevoContacts()[0].body.attributes; expect(a.FIRSTNAME === 'Pat' && a.LASTNAME === 'Payer', JSON.stringify(a));
});
await test('a Hub Check-in invoice, or any other event type -> 200, nothing written', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  let r = await stripePaid(stripeEvent(inv({ description: 'Hub Check-in', lines: { data: [{ description: 'Hub Check-in' }] } })));
  expect(r.statusCode === 200 && brevoContacts().length === 0 && sent().length === 0, 'check-in');
  r = await stripePaid(stripeEvent({ id: 'evt_2', type: 'customer.created', data: { object: { email: 'x@example.com' } } }));
  expect(r.statusCode === 200 && brevoContacts().length === 0, 'other type');
});
await test('checkout.session.completed with metadata.service audit -> clarity-00', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  await stripePaid(stripeEvent({ id: 'evt_3', type: 'checkout.session.completed', data: { object: { payment_status: 'paid', metadata: { service: 'audit' }, customer_details: { email: 'payer@example.com', name: 'Pat Payer' } } } }));
  expect(payerSends().length === 1 && payerSends()[0].body.templateId === 45, 'sent');
});
await test('Brevo refuses the send -> 502 (Stripe retries), no Brevo text returned', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH });
  responder = (c) => (c.url.endsWith('/smtp/email') ? { status: 400, body: { message: 'Template inactive' } } : null);
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } })));
  expect(r.statusCode === 502 && !r.body.includes('inactive'), 'status ' + r.statusCode + ' ' + r.body);
});

// ====================================================================================================
// Her notification centre (lib/notify.js): with NOTION_NOTIFY_DB set, every event writes one row to Notion > Notifications.
currentGroup = 'notification centre';
const NDB = 'db-notify-0004';
const notifyRows = () => notionPages().filter((c) => c.body.parent.database_id === NDB);
const prop = (row, k) => row.body.properties[k];
const gumroad = fn('gumroad-sale');
const { pageFor, TIARA } = require('../netlify/lib/notify.js');
const forIds = (row) => (prop(row, 'For') ? prop(row, 'For').people.map((u) => u.id).join(',') : '');
await test('without NOTION_NOTIFY_DB nothing extra is written (old behaviour unchanged)', async () => {
  await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }));
  expect(notionPages().length === 0, 'notion writes ' + notionPages().length);
});
await test('sign-up -> one FYI "Sign-up" row after Brevo accepted, page from the referer', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  const r = await subscribe(post('subscribe', { email: 'Reader@Example.com', _t: goodToken() }, { referer: SITE + '/freebies.html?x=1' }));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  const n = notifyRows(); expect(n.length === 1, 'rows ' + n.length);
  expect(prop(n[0], 'Type').select.name === 'Sign-up' && prop(n[0], 'Status').status.name === 'FYI', 'type/status');
  expect(forIds(n[0]) === '', 'a sign-up must not ping her phone: ' + forIds(n[0]));
  expect(prop(n[0], 'Email').email === 'reader@example.com' && /from \/freebies\./.test(prop(n[0], 'Details').rich_text[0].text.content), 'email/page ' + JSON.stringify(prop(n[0], 'Details')));
  expect(calls.findIndex((c) => c.url.endsWith('/v3/contacts')) < calls.findIndex((c) => c.url.endsWith('/v1/pages')), 'Brevo first');
});
await test('sign-up Brevo refuses -> no row (nothing to celebrate), 502 as before', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url.endsWith('/v3/contacts') ? { status: 400, body: {} } : null);
  const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }));
  expect(r.statusCode === 502 && notifyRows().length === 0, 'status ' + r.statusCode + ' rows ' + notifyRows().length);
});
await test('honeypot sign-up -> no row', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  await subscribe(post('subscribe', { email: 'bot@example.com', website: 'http://spam', _t: goodToken() }));
  expect(notifyRows().length === 0, 'rows');
});
await test('quote request -> Client Intake row WITHOUT "Submitted" + "Needs you" row with every answer and the record link', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url === 'https://api.notion.com/v1/pages' && c.body.parent.database_id === ENV.NOTION_QUOTE_DB ? { status: 200, body: { id: 'p1', url: 'https://www.notion.so/Doe-p1' } } : null);
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  const rec = notionPages().find((c) => c.body.parent.database_id === ENV.NOTION_QUOTE_DB);
  expect(rec && !('Submitted' in rec.body.properties), 'Submitted must not be written (created_time in Notion)');
  const n = notifyRows(); expect(n.length === 1, 'rows ' + n.length);
  expect(prop(n[0], 'Type').select.name === 'Quote request' && prop(n[0], 'Status').status.name === 'Needs you', 'type/status');
  expect(forIds(n[0]) === TIARA, 'a quote pings her phone (For = Tiara): ' + forIds(n[0]));
  expect(prop(n[0], 'What').title[0].text.content === 'Doe Snow Cones · Full Business Build', 'what');
  expect(prop(n[0], 'Open').url === 'https://www.notion.so/Doe-p1', 'link to the Client Intake record');
  const heads = n[0].body.children.filter((b) => b.type === 'heading_3').map((b) => b.heading_3.rich_text[0].text.content);
  expect(heads.join('|') === 'Question 1|Question 2|Question 3', 'answers in the body: ' + heads.join('|'));
});
await test('quote request with Notion record AND emails failing -> still 200 because the row holds every answer', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => {
    if (c.url === 'https://api.notion.com/v1/pages' && c.body.parent.database_id === ENV.NOTION_QUOTE_DB) return { status: 400, body: { message: 'Submitted is not a property that exists' } };
    if (c.url.endsWith('/smtp/email')) return { status: 500, body: {} };
    return null;
  };
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 200, 'status ' + r.statusCode + ' ' + r.body);
  const d = prop(notifyRows()[0], 'Details').rich_text[0].text.content;
  expect(/not saved to Client Intake \(Notion 400\)/.test(d) && /email did not go out/.test(d), 'details say what failed: ' + d);
  expect(!r.body.includes('Submitted'), 'Notion text never returned');
});
await test('onboarding intake -> "Onboarding intake" row', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  await intake(post('intake', intakeBody({ kind: 'onboarding', service: 'operations' })));
  const n = notifyRows(); expect(n.length === 1 && prop(n[0], 'Type').select.name === 'Onboarding intake', 'rows');
  expect(forIds(n[0]) === TIARA, 'onboarding pings: ' + forIds(n[0]));
});
await test('astrology intake -> "Astrology intake" row with due date and answers', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  const r = await astro(post('astro-intake', astroBody()));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  const n = notifyRows(); expect(n.length === 1, 'rows ' + n.length);
  expect(prop(n[0], 'Type').select.name === 'Astrology intake' && /report due \d{4}-\d{2}-\d{2}/.test(prop(n[0], 'What').title[0].text.content), 'what');
  expect(n[0].body.children.some((b) => b.type === 'paragraph' && b.paragraph.rich_text[0].text.content === 'Austin, Texas, USA'), 'birth place in body');
  expect(forIds(n[0]) === TIARA, 'astrology intake pings: ' + forIds(n[0]));
});
await test('cal booking -> FYI "Booking" row after the confirmation went out', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  const raw = calPayload(); await cal(calEvent(raw, sig(raw)));
  const n = notifyRows(); expect(n.length === 1 && prop(n[0], 'Type').select.name === 'Booking' && prop(n[0], 'Status').status.name === 'FYI', 'rows ' + n.length);
  expect(prop(n[0], 'Source').select.name === 'Cal.com', 'source');
  expect(forIds(n[0]) === TIARA, 'a booking pings even when FYI: ' + forIds(n[0]));
});
await test('cal held booking (not a client) -> "Needs you" row', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (/\/v3\/contacts\/[^/?]+$/.test(c.url) && c.method === 'GET' ? { status: 404, body: {} } : null);
  const raw = calPayload('planning-call'); await cal(calEvent(raw, sig(raw)));
  const n = notifyRows(); expect(n.length === 1 && prop(n[0], 'Status').status.name === 'Needs you' && /^Booking held/.test(prop(n[0], 'What').title[0].text.content), 'held row');
});
await test('cal cancellation -> FYI row, nothing sent to anyone', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  const raw = calPayload('planning-call', 'BOOKING_CANCELLED'); const r = await cal(calEvent(raw, sig(raw)));
  expect(r.statusCode === 200 && sent().length === 0 && brevoContacts().length === 0, 'status ' + r.statusCode);
  expect(notifyRows().length === 1 && /cancelled/.test(prop(notifyRows()[0], 'What').title[0].text.content), 'row');
});
await test('Stripe Audit paid -> FYI "Payment" row with the amount', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH, NOTION_NOTIFY_DB: NDB });
  await stripePaid(stripeEvent(inv({ id: 'in_1Test', amount_paid: 50000, currency: 'usd', metadata: { service: 'audit' } })));
  const n = notifyRows(); expect(n.length === 1 && prop(n[0], 'Amount').number === 500 && prop(n[0], 'Type').select.name === 'Payment', 'row');
  expect(prop(n[0], 'Open').url === 'https://dashboard.stripe.com/invoices/in_1Test', 'stripe link');
  expect(forIds(n[0]) === TIARA, 'a payment pings: ' + forIds(n[0]));
});
await test('Stripe Brevo failure (502, Stripe retries) -> no row yet', async () => {
  setEnv({ STRIPE_WEBHOOK_SECRET: WH, NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url.endsWith('/smtp/email') ? { status: 400, body: {} } : null);
  const r = await stripePaid(stripeEvent(inv({ metadata: { service: 'audit' } })));
  expect(r.statusCode === 502 && notifyRows().length === 0, 'status ' + r.statusCode);
});
await test('Gumroad ping: no key set -> 503; wrong key -> 401; right key -> "Sale" row $10', async () => {
  const ping = (key, form) => ({ httpMethod: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, queryStringParameters: key ? { key } : {}, body: new URLSearchParams(form).toString(), isBase64Encoded: false });
  const form = { sale_id: 'abc123', product_name: 'The Intentional Calendar & Life Planner', price: '1000', email: 'buyer@example.com', full_name: 'Bea Buyer', test: 'false' };
  let r = await gumroad(ping('x', form)); expect(r.statusCode === 503 && calls.length === 0, '503 ' + r.statusCode);
  setEnv({ GUMROAD_PING_KEY: 'k'.repeat(32), NOTION_NOTIFY_DB: NDB });
  r = await gumroad(ping('k'.repeat(31) + 'x', form)); expect(r.statusCode === 401 && calls.length === 0, '401 ' + r.statusCode);
  r = await gumroad(ping('k'.repeat(32), form)); expect(r.statusCode === 200, '200 ' + r.statusCode);
  const n = notifyRows(); expect(n.length === 1 && prop(n[0], 'Type').select.name === 'Sale' && prop(n[0], 'Amount').number === 10, 'row');
  expect(prop(n[0], 'What').title[0].text.content === 'Sale: The Intentional Calendar & Life Planner', 'what ' + prop(n[0], 'What').title[0].text.content);
  expect(forIds(n[0]) === TIARA, 'a sale pings: ' + forIds(n[0]));
  calls = []; r = await gumroad(ping('k'.repeat(32), { ...form, price: '0', product_name: 'Starter Kit' }));
  expect(prop(notifyRows()[0], 'Type').select.name === 'Sign-up' && /^Free download/.test(prop(notifyRows()[0], 'What').title[0].text.content), 'free');
  expect(forIds(notifyRows()[0]) === '', 'a free download stays quiet');
});
await test('Notion down -> forms still answer quickly, no throw', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url === 'https://api.notion.com/v1/pages' && c.body.parent.database_id === NDB ? { status: 503, body: {} } : null);
  const t0 = Date.now(); const r = await subscribe(post('subscribe', { email: 'a@example.com', _t: goodToken() }));
  expect(r.statusCode === 200 && Date.now() - t0 < 3000, 'status ' + r.statusCode);
  expect(notifyRows().length === 2, 'one retry on 5xx: ' + notifyRows().length);
});
await test('Notion refuses the For person (400) -> the row is written again without For, form still 200', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url === 'https://api.notion.com/v1/pages' && c.body.parent.database_id === NDB && c.body.properties.For ? { status: 400, body: { message: 'person not found' } } : null);
  const r = await intake(post('intake', intakeBody()));
  expect(r.statusCode === 200, 'status ' + r.statusCode);
  const n = notifyRows(); expect(n.length === 2 && !prop(n[1], 'For') && prop(n[1], 'Type').select.name === 'Quote request', 'retry without For: ' + n.length);
});
await test('a plain 400 is not retried forever: at most one extra write', async () => {
  setEnv({ NOTION_NOTIFY_DB: NDB });
  responder = (c) => (c.url === 'https://api.notion.com/v1/pages' && c.body.parent.database_id === NDB ? { status: 400, body: {} } : null);
  await intake(post('intake', intakeBody()));
  expect(notifyRows().length === 2, 'writes ' + notifyRows().length);
});
await test('NOTION_NOTIFY_USER overrides the ping user only when it is a real id', async () => {
  setEnv({ NOTION_NOTIFY_USER: '11111111-2222-3333-4444-555555555555' });
  expect(pageFor({ type: 'Sale' }, NDB).properties.For.people[0].id === '11111111-2222-3333-4444-555555555555', 'override');
  setEnv({ NOTION_NOTIFY_USER: 'not an id' });
  expect(pageFor({ type: 'Sale' }, NDB).properties.For.people[0].id === TIARA, 'bad override ignored');
  expect(!pageFor({ type: 'Sign-up' }, NDB).properties.For && pageFor({ type: 'Problem', needsYou: true }, NDB).properties.For, 'FYI sign-up quiet, needs-you pings');
});
await test('pageFor caps the body under 100 blocks and drops bad links/emails', async () => {
  const p = pageFor({ type: 'Quote request', lines: Array.from({ length: 80 }, (_, i) => ['Q' + i, 'a'.repeat(5000)]), link: 'javascript:alert(1)', email: 'not-an-email' }, NDB);
  expect(p.children.length <= 98, 'blocks ' + p.children.length);
  expect(!p.properties.Open && !p.properties.Email, 'bad link/email kept');
  expect(pageFor({ type: 'Nonsense' }, NDB).properties.Type.select.name === 'Problem', 'unknown type');
});

// ---- report ------------------------------------------------------------------------------------------
console.log = realLog; console.error = realErr;
let fails = 0, group = '';
for (const r of results) {
  if (r.group !== group) { group = r.group; realLog(`\n${group}`); }
  realLog(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : '  <- ' + r.why}`);
  if (!r.ok) fails++;
}
const leaked = logs.filter((l) => SECRETS.some((s) => l.includes(s)));
realLog(`\n${results.length - fails}/${results.length} passed${fails ? `, ${fails} FAILED` : ''}. Log lines captured: ${logs.length}; lines carrying a secret: ${leaked.length}.`);
realLog(`Run ${new Date().toISOString()} on node ${process.version}; fetch mocked, no network, no email sent.`);
process.exitCode = fails || leaked.length ? 1 : 0;
