// Cal.com booking webhook -> Brevo contact + branded confirmation email.
//
// WHAT THIS CLOSES. Cal.com sends its own plain confirmation when someone books. Nothing sent the
// branded sequence written in EMAILS/, and nothing put the person into Brevo, so every client email
// after a booking was a by-hand send with the merge fields typed in manually.
//
// WHY A WEBHOOK RATHER THAN ZAPIER. This runs on the site's own hosting, is versioned with the rest
// of the code, and can be tested. The Zapier route needs field mapping through a drag-and-drop
// editor that has defeated several scripted attempts.
//
// SET UP
//   1. Cal.com -> event type -> Webhooks -> new webhook
//      URL:    https://theintentionaltea.com/.netlify/functions/cal-booking
//      Events: Booking created, Booking cancelled
//      Secret: set one, and put the same value in Netlify as CAL_WEBHOOK_SECRET
//   2. Netlify env: BREVO_API_KEY (already set), CAL_WEBHOOK_SECRET (new)
//
// Without CAL_WEBHOOK_SECRET the function now REFUSES every call (503). It used to skip the
// signature check and carry on, which let anyone who found the URL add an address to the Clients
// list and have a branded confirmation sent to it. The secret is set in Netlify production
// (handoff, Oct 2026), so real bookings are unaffected. Brevo's error text is logged as a status
// code only and never returned.

const crypto = require('crypto');

const CLIENTS_LIST = 9;

// Cal.com event slug -> the Brevo template that should go out on a new booking.
// Ids confirmed against the live account; names come from EMAILS/_build/content.mjs.
// Every bookable Cal.com event type needs an entry. Anything missing here falls through to the
//  branch below, which saves the contact and returns success having sent nothing —
// so an unmapped slug is a client booking a call and hearing from no one. Checked against the live
// Cal.com account on 2026-10-05: these five are all of them.
const TEMPLATE_BY_SLUG = {
  'business-clarity-call': 18,   // clarity-01-welcome — "Your Business Clarity Call is confirmed"
  'planning-call': 24,           // ops-02-call-confirmation
  'hub-check-in': 41,            // checkin-01-confirmation — was 24, which called it a planning call
  'walkthrough': 40,             // walkthrough-01-confirmation — sent nothing at all before
};
// Deliberately absent: 30min (Discovery Call). RETIRED 2026-09-28 -- the free intro call is no
// longer offered; the paid Business Clarity Call replaces it. The slug is left unmapped rather than
// deleted so any straggler booking on an old link still lands here without throwing.

const brevo = (path, body, key, method = 'POST') =>
  fetch(`https://api.brevo.com/v3${path}`, {
    method,
    headers: { accept: 'application/json', 'api-key': key, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method Not Allowed' };

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { statusCode: 500, body: JSON.stringify({ error: 'BREVO_API_KEY not set' }) };

  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  const notes = [];

  // Cal.com signs the body with the webhook secret. No secret, no entry.
  const secret = process.env.CAL_WEBHOOK_SECRET;
  if (!secret) {
    console.error(JSON.stringify({ fn: 'cal-booking', error: 'CAL_WEBHOOK_SECRET not set; call refused' }));
    return { statusCode: 503, body: JSON.stringify({ error: 'webhook not configured' }) };
  }
  const hdrs = event.headers || {};
  const sigKey = Object.keys(hdrs).find((k) => k.toLowerCase() === 'x-cal-signature-256');
  const sent = Buffer.from(String((sigKey && hdrs[sigKey]) || '').trim().toLowerCase(), 'utf8');
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(raw).digest('hex'), 'utf8');
  // Compare byte lengths, not string lengths: a multi-byte character of the same string length used
  // to make timingSafeEqual throw, and the function crashed instead of answering 401.
  if (sent.length !== expected.length || !crypto.timingSafeEqual(sent, expected)) {
    return { statusCode: 401, body: JSON.stringify({ error: 'bad signature' }) };
  }

  let body;
  try { body = JSON.parse(raw); } catch { return { statusCode: 400, body: 'Invalid JSON' }; }

  const trigger = body.triggerEvent || '';
  const p = body.payload || {};
  if (trigger !== 'BOOKING_CREATED') {
    return { statusCode: 200, body: JSON.stringify({ skipped: `trigger ${trigger}`, notes }) };
  }

  const attendee = (p.attendees && p.attendees[0]) || {};
  const email = (attendee.email || '').trim().toLowerCase();
  const name = attendee.name || '';
  if (!email) return { statusCode: 400, body: JSON.stringify({ error: 'no attendee email', notes }) };

  const slug = (p.eventType && p.eventType.slug) || p.type || '';
  const templateId = TEMPLATE_BY_SLUG[slug];

  // A readable date in the attendee's own timezone, because CALL_DATE is printed as written.
  let callDate = '';
  try {
    callDate = new Date(p.startTime).toLocaleString('en-US', {
      weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit',
      timeZone: attendee.timeZone || p.organizer?.timeZone || 'America/Chicago',
    });
  } catch { callDate = String(p.startTime || ''); }

  // 1. Contact first, so the merge fields exist before anything is sent.
  const contact = await brevo('/contacts', {
    email,
    attributes: {
      FIRSTNAME: name.trim().split(/\s+/)[0] || '',
      LASTNAME: name.trim().split(/\s+/).slice(1).join(' ') || '',
      CALL_DATE: callDate,
      // A machine-readable copy of the same moment. CALL_DATE stays text because the emails print it
      // as written; scheduled-reminders.js cannot schedule against that, so it reads this instead.
      CALL_AT: (() => { try { return new Date(p.startTime).toISOString().slice(0, 10); } catch { return ''; } })(),
      PHASE: 'Call booked',
    },
    listIds: [CLIENTS_LIST],
    updateEnabled: true,
  }, apiKey);

  if (![201, 204].includes(contact.status)) {
    console.error(JSON.stringify({ fn: 'cal-booking', brevoContact: contact.status }));
    return { statusCode: 502, body: JSON.stringify({ error: 'brevo contact failed', status: contact.status, notes }) };
  }

  // 2. The branded confirmation, if this event type has one.
  if (!templateId) {
    return { statusCode: 200, body: JSON.stringify({ ok: true, contact: 'saved', email: 'none for ' + slug, notes }) };
  }

  const send = await brevo('/smtp/email', {
    to: [{ email, name: name || undefined }],
    templateId,
    // MEETING_LINK feeds the "Google Meet link:" line in ops-02-call-confirmation, which used to read
    // "[paste link]" — a hand-fill placeholder that went out raw once this function began sending the
    // template automatically. Cal.com reports the video URL in different places depending on the
    // integration, so take the first that is actually a URL and leave it empty otherwise: the
    // template's own default filter then prints a true sentence rather than a blank or a placeholder.
    params: {
      FIRSTNAME: name.trim().split(/\s+/)[0] || '',
      CALL_DATE: callDate,
      MEETING_LINK: [
        p.metadata && p.metadata.videoCallUrl,
        p.videoCallData && p.videoCallData.url,
        p.location,
      ].find((v) => typeof v === 'string' && /^https?:\/\//.test(v)) || '',
    },
  }, apiKey);

  if (send.status !== 201) {
    console.error(JSON.stringify({ fn: 'cal-booking', brevoSend: send.status, templateId }));
    return { statusCode: 502, body: JSON.stringify({ error: 'brevo send failed', status: send.status, notes }) };
  }

  const { messageId } = await send.json().catch(() => ({}));
  return { statusCode: 200, body: JSON.stringify({ ok: true, slug, templateId, messageId, callDate, notes }) };
};
