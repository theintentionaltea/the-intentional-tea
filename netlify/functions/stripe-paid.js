// stripe-paid.js: Stripe webhook -> the client's "payment received, here is your intake" email, sent automatically.
//
// WHY (3 Dec 2026, services lead). Every service now runs quote, then payment, then a short intake, then the first call
// (preview-services.html). The email that carries the intake link after payment was "sent by Tiara from Brevo", which
// breaks her standing call that everything is hands-off for her. This sends it the moment Stripe reports the payment:
//   Business Audit paid in full                -> clarity-00-welcome (found by name; the push-day swap creates it)
//   Custom Operations & Systems Hub deposit    -> ops-01-welcome (23)
//   Full Business Build deposit                -> build-01-welcome (30), only once PORTAL_LINK is on the contact (the
//                                                 email's "Open your portal" button); otherwise Tiara gets a note
// and puts the payer on the Brevo Clients list (9), which is what lets them book the $0 client calls (cal-booking.js).
//
// EVENTS. invoice.paid (the services are invoiced from the quote, BUSINESS-OPERATIONS/stripe/PAYMENTS.md) and
// checkout.session.completed (a Payment Link or Checkout, only when it carries metadata.service). Anything else: 200, ignored.
//
// WHICH SERVICE, WHICH PAYMENT. metadata.service (audit | operations | build) and metadata.milestone (1, 2, 3) on the
// invoice, which PAYMENTS.md tells whoever builds the invoice to set. Without metadata, the invoice memo and line
// descriptions are read: "Business Audit"/"Clarity" = Audit; "Systems Hub"/"Ops Hub"/"Operations" = Hub; "Business Build" =
// Build; a Hub or Build payment counts as the first only when it says "Deposit". A welcome already sent to that address in
// the last 90 days is never sent again, so a retry, a replay or a second invoice cannot double it.
//
// AUTHENTICITY. With STRIPE_WEBHOOK_SECRET set, the Stripe-Signature header is checked (HMAC-SHA256 over "t.body", five
// minutes' tolerance). Without it, the posted body is not trusted at all: the event is fetched back from Stripe by its id
// with STRIPE_SECRET_KEY (already set in Netlify for create-checkout.js), so only a real event can do anything. With
// neither, every call is refused (503). Stripe's and Brevo's error text is never returned; logs carry status codes only.
//
// Never charges, refunds or changes anything in Stripe: it only reads.

const crypto = require('crypto');
const { brevo, resolveTemplate, getContact, alreadySent, CLIENTS_LIST } = require('../lib/brevo');
const { tellTiara } = require('../lib/tiara-note');
const { notify } = require('../lib/notify');

const SERVICES = {
  audit: { name: 'Business Audit', template: 'clarity-00-welcome' },
  operations: { name: 'Custom Operations & Systems Hub', template: 23 },
  build: { name: 'Full Business Build', template: 30, needs: 'PORTAL_LINK' },
};

const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

function signatureOk(raw, header, secret, now = Date.now()) {
  const parts = String(header || '').split(',').map((x) => x.trim().split('='));
  const t = (parts.find(([k]) => k === 't') || [])[1];
  const sigs = parts.filter(([k]) => k === 'v1').map(([, v]) => v);
  if (!t || !sigs.length || !/^\d+$/.test(t)) return false;
  if (Math.abs(now / 1000 - Number(t)) > 300) return false;
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(`${t}.${raw}`).digest('hex'), 'utf8');
  return sigs.some((s) => { const b = Buffer.from(String(s), 'utf8'); return b.length === expected.length && crypto.timingSafeEqual(b, expected); });
}

// The service and whether this is the payment that starts the work, from metadata first, then the words on the invoice.
function classify(obj) {
  const md = obj.metadata || {};
  const words = [obj.description, ...(((obj.lines || {}).data) || []).map((l) => l.description)].filter(Boolean).join(' ');
  let service = Object.prototype.hasOwnProperty.call(SERVICES, md.service) ? md.service : null;
  if (!service) {
    if (/business audit|clarity/i.test(words)) service = 'audit';
    else if (/systems hub|ops hub|operations/i.test(words)) service = 'operations';
    else if (/business build/i.test(words)) service = 'build';
  }
  if (!service) return null;
  const first = service === 'audit' || String(md.milestone || '') === '1' || (!md.milestone && /deposit/i.test(words));
  return { service, first };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };
  const key = process.env.BREVO_API_KEY;
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!key || (!whSecret && !stripeKey)) {
    console.error(JSON.stringify({ fn: 'stripe-paid', error: 'not configured' }));
    return json(503, { error: 'webhook not configured' });
  }
  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  let posted;
  try { posted = JSON.parse(raw); } catch { return json(400, { error: 'Invalid JSON' }); }

  // ---- authenticity
  let evt;
  if (whSecret) {
    const h = event.headers || {};
    const k = Object.keys(h).find((x) => x.toLowerCase() === 'stripe-signature');
    if (!signatureOk(raw, k && h[k], whSecret)) return json(401, { error: 'bad signature' });
    evt = posted;
  } else {
    if (!posted || typeof posted.id !== 'string' || !/^evt_[A-Za-z0-9]+$/.test(posted.id)) return json(400, { error: 'no event id' });
    const r = await fetch(`https://api.stripe.com/v1/events/${posted.id}`, { headers: { Authorization: `Bearer ${stripeKey}` } }).catch(() => null);
    if (!r || r.status === 404) return json(401, { error: 'unknown event' });
    if (!r.ok) { console.error(JSON.stringify({ fn: 'stripe-paid', stripe: r.status })); return json(502, { error: 'could not confirm the event' }); }
    evt = await r.json().catch(() => null);
    if (!evt) return json(502, { error: 'could not confirm the event' });
  }

  const type = evt.type;
  const obj = (evt.data && evt.data.object) || {};
  if (type !== 'invoice.paid' && type !== 'checkout.session.completed') return json(200, { skipped: type });
  if (type === 'checkout.session.completed' && obj.payment_status !== 'paid') return json(200, { skipped: 'checkout not paid' });

  const email = String(obj.customer_email || (obj.customer_details && obj.customer_details.email) || '').trim().toLowerCase();
  const payerName = String(obj.customer_name || (obj.customer_details && obj.customer_details.name) || '').trim();

  // Her notification centre (Notion > Notifications, lib/notify.js): every real payment is one row, written only at the
  // final 200 outcomes below, never before a 502 (Stripe retries those, and a retry must not make a second row).
  const cents = type === 'invoice.paid' ? obj.amount_paid : obj.amount_total;
  const amount = Number.isFinite(cents) && String(obj.currency || 'usd').toLowerCase() === 'usd' ? cents / 100 : undefined;
  const words = [obj.description, ...(((obj.lines || {}).data) || []).map((l) => l.description)].filter(Boolean).join(' · ').slice(0, 300);
  const stripeLink = typeof obj.id === 'string' && /^in_[A-Za-z0-9]+$/.test(obj.id) ? `https://dashboard.stripe.com/invoices/${obj.id}`
    : (typeof obj.payment_intent === 'string' && /^pi_[A-Za-z0-9]+$/.test(obj.payment_intent) ? `https://dashboard.stripe.com/payments/${obj.payment_intent}` : '');
  const money = amount != null ? ` $${amount.toLocaleString('en-US', { minimumFractionDigits: amount % 1 ? 2 : 0 })}` : '';
  const tell = (needsYou, what, details) => notify({ type: 'Payment', what, who: payerName || email, email, amount, needsYou, source: 'Stripe', link: stripeLink, details });

  if (type === 'checkout.session.completed' && !(obj.metadata && obj.metadata.service)) {
    await tell(false, `${payerName || email || 'Someone'} paid${money}`, words || 'A Stripe checkout with no service attached.');
    return json(200, { skipped: 'checkout without a service' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    await tell(true, `Payment${money} with no email on it`, (words ? words + '. ' : '') + 'Stripe gave no payer email, so nothing went to the client.');
    return json(200, { skipped: 'no payer email' });
  }

  const kind = classify(obj);
  if (!kind) { // a Hub Check-in, the website add-on, anything else
    await tell(false, `${payerName || email} paid${money}`, words || 'A Stripe payment that is not a Business Operations service.');
    return json(200, { skipped: 'not a Business Operations payment' });
  }
  const svc = SERVICES[kind.service];

  // ---- the contact: on Clients from now on. Names from the quote stay; Stripe's name only fills a new contact.
  const before = await getContact(email, key);
  const parts = payerName.split(/\s+/).filter(Boolean);
  const attributes = before && before.exists ? {} : { FIRSTNAME: parts[0] || '', LASTNAME: parts.slice(1).join(' ') };
  const c = await brevo('/contacts', { email, attributes, listIds: [CLIENTS_LIST], updateEnabled: true }, key).catch(() => null);
  if (!c || ![201, 204].includes(c.status)) {
    console.error(JSON.stringify({ fn: 'stripe-paid', brevoContact: c ? c.status : 0 }));
    return json(502, { error: 'brevo contact failed' }); // Stripe retries
  }
  if (!kind.first) {
    await tell(false, `${payerName || email} paid${money} · ${svc.name}`, `A later payment${md(obj)}. They are on the Clients list.`);
    return json(200, { ok: true, service: kind.service, welcome: 'not the first payment' });
  }

  // ---- the welcome, once
  const templateId = await resolveTemplate(svc.template, key);
  const who = (before && before.attributes && before.attributes.FIRSTNAME) || payerName || email;
  if (!templateId) {
    await tellTiara(key, { kicker: 'Payment received', who, what: svc.name, lines: [`${email} paid for the ${svc.name}. The welcome email "${svc.template}" is not in Brevo yet, so nothing went to the client.`] });
    console.error(JSON.stringify({ fn: 'stripe-paid', missingTemplate: svc.template }));
    await tell(true, `${who} paid${money} · ${svc.name}`, `The welcome email "${svc.template}" is not in Brevo yet, so nothing went to the client. Send their intake link.`);
    return json(200, { ok: true, welcome: 'template missing' });
  }
  if (await alreadySent(email, templateId, key)) {
    await tell(false, `${who} paid${money} · ${svc.name}`, 'Their welcome email had already gone out before, so it was not sent twice.');
    return json(200, { ok: true, welcome: 'already sent' });
  }
  if (svc.needs) {
    const after = await getContact(email, key);
    const have = after && after.attributes && String(after.attributes[svc.needs] || '').trim();
    if (!have) {
      await tellTiara(key, { kicker: 'Payment received', who, what: svc.name, lines: [`${email} paid the ${svc.name} deposit. The welcome email waits for the client portal: ${svc.needs} is not on the contact yet, so nothing went to the client.`] });
      await tell(true, `${who} paid${money} · ${svc.name}`, `Their welcome email waits for the client portal: add ${svc.needs} to their Brevo contact and it can go.`);
      return json(200, { ok: true, welcome: `held for ${svc.needs}` });
    }
  }
  const send = await brevo('/smtp/email', {
    to: [{ email, name: payerName || undefined }],
    templateId,
    params: { SERVICE: svc.name },
    replyTo: { email: process.env.INTAKE_TO_EMAIL || 'theintentionaltea@gmail.com', name: 'Tiara' },
  }, key).catch(() => null);
  if (!send || send.status !== 201) {
    console.error(JSON.stringify({ fn: 'stripe-paid', brevoSend: send ? send.status : 0, templateId }));
    return json(502, { error: 'brevo send failed' }); // Stripe retries; nothing was sent
  }
  await tell(false, `${who} paid${money} · ${svc.name}`, 'Their welcome email with the intake link went out. They are on the Clients list.');
  return json(200, { ok: true, service: kind.service, templateId });
};

// " (payment 2)" from metadata.milestone, for her notification row.
const md = (obj) => { const m = String((obj.metadata || {}).milestone || ''); return /^d$/.test(m) ? ` (payment ${m})` : ''; };

exports._test = { signatureOk, classify };
