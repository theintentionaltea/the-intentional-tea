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

// Cal.com event slug -> what happens on a new booking.
//   template   the Brevo template sent to the client: a number (id), or a template NAME, looked up at send time.
//              A name is used for a template the push-day swap creates (EMAILS/_build/brevo-swap-2026-12-03.mjs), whose
//              id is not known until Brevo assigns it; names come from EMAILS/_build/content.mjs.
//   service    passed as params.SERVICE; clarity-01 (18) uses it to word the confirmation for an Audit or a Build client.
//   clientOnly a $0 call that only a paying client may book. The booker's email must already be on the Clients list (9),
//              which intake.js puts them on when they send their intake. Anyone else gets no branded email (it would
//              say their payment was received), is not added to Clients, and Tiara gets a note to keep or cancel it.
//
// The order since the 3 Dec 2026 services page (preview-services.html): quote, then payment, then a short intake, then
// the first call. So a client who books after paying must never meet a Cal.com price again; that is why the paid
// clients' calls are their own $0 events (Fault 1 and 2, services lead, 3 Dec 2026). Every bookable event needs an
// entry here: an unmapped slug saves the contact and sends nothing, so a client books and hears from no one.
// The live Cal.com events these slugs name are created on push day by BUSINESS-OPERATIONS/cal/cal-client-events-2026-12-03.mjs (HQ).
const EVENTS = {
  // Public, paid at booking on Cal.com (Stripe). Nothing on the site links it after the December release; it stays
  // paid so an old link can never book a free audit.
  'business-clarity-call': { template: 18, service: 'Business Audit' },
  // $0, hidden, booked from intake-01 after the quote is paid.
  'business-audit-call': { template: 18, service: 'Business Audit', clientOnly: true },        // clarity-01-welcome
  'build-audit-call': { template: 18, service: 'Full Business Build', clientOnly: true },      // clarity-01-welcome, Build wording
  // $0, hidden, booked from build-02 once the written audit is in. Its own confirmation (it used to fall on the planning
  // call and send the Hub's ops-02 with the module map to a Build client).
  'build-review-call': { template: 'build-review-01-confirmation', service: 'Full Business Build', clientOnly: true },
  'planning-call': { template: 24, clientOnly: true },   // ops-02-call-confirmation (Hub)
  'walkthrough': { template: 40, clientOnly: true },     // walkthrough-01-confirmation (Hub)
  'hub-check-in': { template: 41 },                      // checkin-01-confirmation; paid at booking on Cal.com
};
// Deliberately absent: 30min (Discovery Call). RETIRED 2026-09-28: the free intro call is no longer offered. The slug is
// left unmapped so any straggler booking on an old link still lands here without throwing.

const { tellTiara } = require('../lib/tiara-note');
const { brevo, resolveTemplate, getContact } = require('../lib/brevo');
const { notify } = require('../lib/notify');

// Is this address already a client (on the Clients list)? true, false, or null when Brevo could not be read.
const isClient = async (email, key) => { const c = await getContact(email, key); return c ? c.client : null; };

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
  const attendee = (p.attendees && p.attendees[0]) || {};
  const email = (attendee.email || '').trim().toLowerCase();
  const name = attendee.name || '';
  const slug = (p.eventType && p.eventType.slug) || p.type || '';
  const ev = Object.prototype.hasOwnProperty.call(EVENTS, slug) ? EVENTS[slug] : null;
  const eventTitle = (p.eventType && p.eventType.title) || p.title || slug;
  // Her notification centre (Notion > Notifications, lib/notify.js). Opens the Cal.com booking when Cal sends its id.
  const calLink = typeof p.uid === 'string' && /^[A-Za-z0-9_-]{6,80}$/.test(p.uid) ? `https://app.cal.com/booking/${p.uid}` : '';
  const tell = (needsYou, what, details, type = 'Booking') =>
    notify({ type, what, who: name || email, email, needsYou, source: 'Cal.com', link: calLink, details });
  const when = (tz) => { try { return new Date(p.startTime).toLocaleString('en-US', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: tz || 'America/Chicago' }); } catch { return String(p.startTime || ''); } };

  if (trigger === 'BOOKING_CANCELLED' || trigger === 'BOOKING_RESCHEDULED') {
    // Nothing goes to the client from here (Cal.com sends its own notice); she only needs to know.
    const cancelled = trigger === 'BOOKING_CANCELLED';
    await tell(false, `${name || email || 'A client'} ${cancelled ? 'cancelled' : 'moved'} ${eventTitle}`,
      cancelled ? 'Cal.com sent its own cancellation notice.' : `New time: ${when(p.organizer && p.organizer.timeZone)}.`);
    return { statusCode: 200, body: JSON.stringify({ ok: true, noted: trigger, notes }) };
  }
  if (trigger !== 'BOOKING_CREATED') {
    return { statusCode: 200, body: JSON.stringify({ skipped: `trigger ${trigger}`, notes }) };
  }

  if (!email) return { statusCode: 400, body: JSON.stringify({ error: 'no attendee email', notes }) };

  // A readable date in the attendee's own timezone, because CALL_DATE is printed as written.
  let callDate = '';
  try {
    callDate = new Date(p.startTime).toLocaleString('en-US', {
      weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit',
      timeZone: attendee.timeZone || p.organizer?.timeZone || 'America/Chicago',
    });
  } catch { callDate = String(p.startTime || ''); }

  // 0. A client-only ($0) call booked by someone with no intake on file: hold it. No contact write, no client email.
  if (ev && ev.clientOnly) {
    const client = await isClient(email, apiKey);
    if (client !== true) {
      const told = await tellTiara(apiKey, {
        kicker: 'Booking held',
        who: name || email,
        what: (p.eventType && p.eventType.title) || p.title || slug,
        lines: [
          `${email} booked ${slug} for ${callDate}.`,
          client === false
            ? 'This call is for paying clients only, and this address has no intake on file (it is not on the Clients list in Brevo), so the site sent no confirmation. Cal.com sent its own booking notice.'
            : 'Brevo could not be checked, so the site sent no confirmation. Cal.com sent its own booking notice.',
          'If this is a client who booked with a different email, the booking can stay. If not, cancel it in Cal.com.',
        ],
      });
      await tell(true, `Booking held: ${name || email} · ${eventTitle}`,
        `${callDate}. This call is for paying clients only and ${client === false ? 'this email has no intake on file' : 'Brevo could not be checked'}, so no confirmation went out. If it is a client who used another email, keep it. If not, cancel it in Cal.com.`);
      console.error(JSON.stringify({ fn: 'cal-booking', held: slug, check: client === false ? 'not a client' : 'brevo unreadable', told }));
      return { statusCode: 200, body: JSON.stringify({ ok: true, held: true, slug, notes }) };
    }
  }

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
    await tell(true, `${name || email} booked ${eventTitle}, no confirmation sent`, `${callDate}. Brevo refused the contact (${contact.status}), so the site sent nothing. Cal.com sent its own booking notice.`, 'Problem');
    return { statusCode: 502, body: JSON.stringify({ error: 'brevo contact failed', status: contact.status, notes }) };
  }

  // 2. The branded confirmation, if this event type has one.
  if (!ev) {
    await tell(true, `${name || email} booked ${eventTitle}`, `${callDate}. This event has no branded confirmation on the site, so only Cal.com's own notice went out.`);
    return { statusCode: 200, body: JSON.stringify({ ok: true, contact: 'saved', email: 'none for ' + slug, notes }) };
  }
  const templateId = await resolveTemplate(ev.template, apiKey);
  if (!templateId) {
    // A named template that is not in Brevo (the push-day swap has not run): the client would hear nothing, so Tiara hears.
    const told = await tellTiara(apiKey, {
      kicker: 'Confirmation not sent',
      who: name || email,
      what: slug,
      lines: [`${email} booked ${slug} for ${callDate}. The confirmation email "${ev.template}" is not in Brevo yet, so the site sent nothing. Cal.com sent its own booking notice.`],
    });
    await tell(true, `${name || email} booked ${eventTitle}, no confirmation sent`, `${callDate}. The confirmation email "${ev.template}" is not in Brevo yet, so the site sent nothing. Cal.com sent its own booking notice.`);
    console.error(JSON.stringify({ fn: 'cal-booking', missingTemplate: ev.template, told }));
    return { statusCode: 200, body: JSON.stringify({ ok: true, contact: 'saved', email: 'template missing', notes }) };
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
      SERVICE: ev.service || '',
      MEETING_LINK: [
        p.metadata && p.metadata.videoCallUrl,
        p.videoCallData && p.videoCallData.url,
        p.location,
      ].find((v) => typeof v === 'string' && /^https?:\/\//.test(v)) || '',
    },
  }, apiKey);

  if (send.status !== 201) {
    console.error(JSON.stringify({ fn: 'cal-booking', brevoSend: send.status, templateId }));
    await tell(true, `${name || email} booked ${eventTitle}, confirmation failed`, `${callDate}. Brevo refused the confirmation email (${send.status}). Cal.com sent its own booking notice.`, 'Problem');
    return { statusCode: 502, body: JSON.stringify({ error: 'brevo send failed', status: send.status, notes }) };
  }

  const { messageId } = await send.json().catch(() => ({}));
  await tell(false, `${name || email} booked ${eventTitle}`, `${callDate}. Their confirmation email went out.`);
  return { statusCode: 200, body: JSON.stringify({ ok: true, slug, templateId, messageId, callDate, notes }) };
};
