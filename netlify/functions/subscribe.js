// Newsletter / freebie signup -> Brevo contact.
//
// Called by handleNewsletterSubmit and handleDownloadSubmit. Every signup goes to list 7, the
// "Intentional Tea — Digital Products" list the welcome automation watches. The list is fixed here:
// the browser used to choose it (listId in the body), which let anyone add an address to the client
// or lead lists. Joining list 7 starts the welcome email to the typed address, so the form guard
// (netlify/lib/form-guard.js: origin, honeypot, signed time trap, email check) runs first and
// nothing reaches Brevo unless every check passes.
//
// This used to return 200 whenever Brevo was reached, even if Brevo rejected the call, and the
// browser swallows every error and shows the thank-you page regardless. A signup could fail
// completely and look identical to a success. It reports what actually happened, without passing
// Brevo's own error text or any environment detail back to the browser.

const { gate, cleanEmail, json } = require('../lib/form-guard');
const { notify } = require('../lib/notify');

// Which page the sign-up came from, from the Referer path only (never the query string), for her notification row.
function fromPage(headers) {
  const h = headers || {};
  const k = Object.keys(h).find((x) => x.toLowerCase() === 'referer');
  try { const p = new URL(h[k]).pathname.replace(/\.html$/, '').replace(/\/$/, ''); return p || '/'; } catch { return ''; }
}

const NEWSLETTER_LIST = 7;

exports.handler = async (event) => {
  const g = gate(event, 'subscribe', { maxBytes: 2048 });
  if (g.response) return g.response;

  const email = cleanEmail(g.data.email);
  if (!email) return json(400, { error: "That email doesn't look right. Check it and try again.", fix: true });

  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    console.error(JSON.stringify({ form: 'subscribe', error: 'BREVO_API_KEY not set' }));
    return json(500, { error: 'Signup is not set up' });
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email,
        listIds: [NEWSLETTER_LIST],
        updateEnabled: true,
      }),
    });

    // 201 = created, 204 = updated. Anything else is a real failure and must not read as success.
    if (res.status === 201 || res.status === 204) {
      // Her notification centre: one FYI row (201 = a new address; 204 = already on the list, signed up again).
      // The row is written only after the form guard passed and Brevo accepted the address, so bots never reach it.
      const page = fromPage(event.headers);
      await notify({
        type: 'Sign-up', what: `New sign-up: ${email}`, email, source: 'Website',
        details: `${res.status === 201 ? 'New to the list' : 'Already on the list, signed up again'}${page ? ` · from ${page === '/' ? 'the home page' : page}` : ''}.`,
      });
      return json(200, { success: true });
    }

    console.error(JSON.stringify({ form: 'subscribe', brevo: res.status }));
    return json(502, { error: 'Signup did not go through' });
  } catch (err) {
    console.error(JSON.stringify({ form: 'subscribe', error: err.name }));
    return json(500, { error: 'Signup did not go through' });
  }
};
