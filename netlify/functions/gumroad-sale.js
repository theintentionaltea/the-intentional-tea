// gumroad-sale.js: Gumroad "Ping" -> one row in her notification centre (Notion > Notifications, lib/notify.js).
//
// WHY (her call 49, 3 Dec 2026: "I never check the fucking email"). Gumroad tells her about a sale only by email and its
// own app. Gumroad's Ping posts every sale to a URL of her choosing; this turns it into a "Sale" row she sees in Notion.
// It sends no email and changes nothing in Gumroad or Brevo: it only writes the row.
//
// SET UP (push day, after the deploy): Gumroad > Settings > Advanced > Ping endpoint =
//   https://theintentionaltea.com/.netlify/functions/gumroad-sale?key=<GUMROAD_PING_KEY>
// GUMROAD_PING_KEY is a long random value set in Netlify by tools/notifications-switch-on.mjs (and kept in HQ .env).
//
// AUTHENTICITY. Gumroad does not sign its pings, so the shared key in the URL is the check (compared in constant time).
// Without GUMROAD_PING_KEY every call is refused (503). With GUMROAD_SELLER_ID set, a ping for another seller is ignored.
// Gumroad posts application/x-www-form-urlencoded: sale_id, sale_timestamp, product_name, permalink, price (cents),
// email, full_name, seller_id, test, refunded, quantity, offer_code, variants[...]. Nothing posted is echoed back.

const crypto = require('crypto');
const { notify } = require('../lib/notify');

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const keyOk = (sent, want) => {
  const a = Buffer.from(String(sent || ''), 'utf8'), b = Buffer.from(String(want), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const clip = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const want = process.env.GUMROAD_PING_KEY;
  if (!want || want.length < 24) {
    console.error(JSON.stringify({ fn: 'gumroad-sale', error: 'GUMROAD_PING_KEY not set; call refused' }));
    return json(503, { error: 'not configured' });
  }
  if (!keyOk((event.queryStringParameters || {}).key, want)) return json(401, { error: 'bad key' });

  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  if (raw.length > 20000) return json(413, { error: 'too large' });
  let f;
  const type = String(Object.entries(event.headers || {}).find(([k]) => k.toLowerCase() === 'content-type')?.[1] || '');
  try { f = /json/i.test(type) ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw)); } catch { return json(400, { error: 'unreadable' }); }

  const seller = process.env.GUMROAD_SELLER_ID;
  if (seller && f.seller_id && f.seller_id !== seller) return json(200, { skipped: 'other seller' });

  const product = clip(f.product_name, 140) || 'a product';
  const cents = Number(f.price);
  const amount = Number.isFinite(cents) ? cents / 100 : undefined;
  const qty = Number(f.quantity) > 1 ? Number(f.quantity) : 1;
  const name = clip(f.full_name, 120);
  const email = clip(f.email, 200).toLowerCase();
  const test = String(f.test) === 'true';
  const refunded = String(f.refunded) === 'true';
  const free = amount === 0;
  const saleId = clip(f.sale_id, 80);
  const when = f.sale_timestamp ? new Date(f.sale_timestamp) : undefined;

  const told = await notify({
    type: free ? 'Sign-up' : 'Sale',
    what: `${test ? 'TEST · ' : ''}${refunded ? 'Refunded: ' : ''}${free ? 'Free download' : 'Sale'}: ${product}${qty > 1 ? ` ×${qty}` : ''}`,
    who: name || email, email, amount, needsYou: false, source: 'Gumroad', when,
    link: 'https://app.gumroad.com/customers',
    details: [free ? 'Free product, now on her Gumroad customer list.' : 'Paid on Gumroad.', f.offer_code ? `Code ${clip(f.offer_code, 40)}.` : '', saleId ? `Sale ${saleId}.` : ''].filter(Boolean).join(' '),
  });
  // 200 even when Notion refused, so Gumroad does not retry for days; the log carries the status.
  if (!told.ok) console.error(JSON.stringify({ fn: 'gumroad-sale', notify: told.skipped || told.status }));
  return json(200, { ok: true, noted: told.ok });
};
