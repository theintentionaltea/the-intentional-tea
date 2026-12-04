// intake.js — receives Business Operations quote requests and onboarding intakes.
// 1. Creates a row in Notion (Client Intake for quotes, Client Onboarding for onboarding),
//    answers written into the page body so the database needs only a few properties.
// 2. Emails Tiara a copy of the answers through Brevo.
// 3. Emails the client the confirmation (quote) or the book-your-call email (onboarding).
// 4. Writes a "Needs you" row, with every answer, to her notification centre (Notion > Notifications, lib/notify.js).
//    A request now counts as received if ANY of Notion, the emails or the notification row landed.
// Notion is optional: if NOTION_TOKEN or the database id is missing, the emails still go out
// and the response says notion:false. Nothing is lost.
//
// Env vars (Netlify → Site configuration → Environment variables):
//   BREVO_API_KEY            already set (newsletter uses it)
//   INTAKE_FROM_EMAIL        verified Brevo sender, default hello@theintentionaltea.com (domain authenticated in Brevo 4 Dec 2026)
//   INTAKE_TO_EMAIL          where Tiara's copy goes, default theintentionaltea@gmail.com
//   NOTION_TOKEN             internal integration token (secret_...)
//   NOTION_QUOTE_DB          Client Intake database id
//   NOTION_ONBOARDING_DB     Client Onboarding database id
//
// Spam guard: netlify/lib/form-guard.js runs first (origin, honeypot, signed time trap, length caps,
// email check, link caps). Nothing is written to Notion or Brevo, and no email goes to the typed
// address, unless every check passes. Error text from Notion or Brevo is logged as a status code
// only and never returned to the browser.

const { gate, cleanEmail, oneLine, para, hasLink, linkCheck, json, quietOk, logDrop } = require('../lib/form-guard');
const note = require('../lib/tiara-note');
const { notify } = require('../lib/notify');

const SERVICES = {
  audit: 'Business Audit',
  // 'clarity' (the retired Business Clarity Call) is gone: /quote/clarity and /onboarding/clarity post data-service="audit".
  operations: 'Custom Operations & Systems Hub',
  build: 'Full Business Build',
};


exports.handler = async (event) => {
  // Origin, size (the longest real form is 17 questions), honeypot and the time trap.
  const g = gate(event, 'intake', { maxBytes: 120 * 1024 });
  if (g.response) return g.response;
  const data = g.data;

  const kind = data.kind === 'onboarding' ? 'onboarding' : 'quote';
  if (!Object.prototype.hasOwnProperty.call(SERVICES, data.service)) return json(400, { error: 'Unknown form' });
  const service = data.service;
  const serviceName = SERVICES[service];
  const name = oneLine(data.name);
  const business = oneLine(data.business);
  const email = cleanEmail(data.email);
  if (!name || !business || !email) {
    return json(400, { error: 'Add your name, business name and a working email so I can reply.', fix: true });
  }
  if (name.length > 120 || business.length > 160) {
    return json(400, { error: 'Your name or business name is longer than the form takes. Shorten it and send again.', fix: true });
  }
  // A link in a name field is a bot, not a person. (A business can fairly be called "www.x.com",
  // so only a full http(s) link or link markup counts there.)
  if (hasLink(name) || /https?:\/\/|<a\s|\[url/i.test(business)) { logDrop('intake', 'link-in-name'); return quietOk(); }

  const answers = Array.isArray(data.answers)
    ? data.answers.slice(0, 40).filter((a) => a && typeof a === 'object').map((a) => ({ q: oneLine(a.q).slice(0, 300), a: para(a.a, 5000) }))
    : [];
  // "Where does the business live online?" can fairly hold a site and five profiles, so six a field.
  const links = linkCheck(answers.map((x) => x.a), { perField: 6, total: 12 });
  if (links && links.quiet) { logDrop('intake', links.reason); return quietOk(); }
  if (links) return json(400, { error: 'One of your answers has more links than this form takes (six at most). Trim it and send again.', fix: true });

  const result = { success: false, notion: false, emailed: false };
  const submitted = new Date();

  // ---- 1. Notion -------------------------------------------------------------------------
  const token = process.env.NOTION_TOKEN;
  const dbId = kind === 'quote' ? process.env.NOTION_QUOTE_DB : process.env.NOTION_ONBOARDING_DB;
  if (token && dbId) {
    try {
      const children = [];
      for (const { q, a } of answers) {
        children.push({ object: 'block', type: 'heading_3', heading_3: { rich_text: [{ type: 'text', text: { content: q } }] } });
        const text = a || '(left blank)';
        for (let i = 0; i < text.length; i += 1900) {
          children.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: text.slice(i, i + 1900) } }] } });
        }
      }
      const body = {
        parent: { database_id: dbId },
        properties: {
          Name: { title: [{ type: 'text', text: { content: `${business} · ${name}` } }] },
          Email: { email },
          Service: { select: { name: serviceName } },
          Status: { select: { name: 'New' } },
          // No "Submitted" here: in both Client Intake and Client Onboarding it is a created_time property (checked
          // 3 Dec 2026 through the API) that Notion fills itself; a written value was silently ignored.
        },
        children: children.slice(0, 100),
      };
      const r = await fetch('https://api.notion.com/v1/pages', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      result.notion = r.ok;
      if (r.ok) { const j = await r.json().catch(() => ({})); if (typeof j.url === 'string') result.notionUrl = j.url; }
      if (!r.ok) result.notionError = 'Notion ' + r.status;
    } catch (err) {
      result.notionError = 'Notion unreachable';
    }
  }

  // ---- 2 + 3. Brevo emails ------------------------------------------------------------------
  const apiKey = process.env.BREVO_API_KEY;
  const from = { name: 'The Intentional Tea', email: process.env.INTAKE_FROM_EMAIL || 'hello@theintentionaltea.com' };
  const toTiara = process.env.INTAKE_TO_EMAIL || 'theintentionaltea@gmail.com';
  // INTAKE_BOOKING_LINK is no longer read: the onboarding booking button lives in Brevo template 38
  // and is edited there, which also means changing it needs no deploy. The env var can be removed
  // from Netlify once this is live.

  // Tiara's own copy of the answers: the one email here that is not a Brevo template, because it carries a
  // variable-length list of answers. Its layout lives in netlify/lib/tiara-note.js (the 3 Dec email look: ink band,
  // cream, blush, square corners; never the old rose red, her 2 Dec palette call). Every client-facing email is a real Brevo
  // template (16 for quotes, 38 for onboarding intakes). Every value is escaped inside tiara-note.js.
  const tiaraHtml = note.shell({
    kicker: kind === 'quote' ? 'New quote request' : 'New onboarding intake',
    line1: business,
    line2: serviceName,
    body: note.who(name, email) +
      note.small(`${submitted.toUTCString()} · ${result.notion ? 'Saved to Notion' : 'Not saved to Notion (' + (result.notionError || 'not configured') + ')'}`) +
      answers.map(({ q, a }) => note.qa(q, a)).join(''),
  });

  // ---- 2. Brevo contact ---------------------------------------------------------------------
  // Written BEFORE anything is sent, and the ordering is load-bearing. The branded quote
  // confirmation (template 16) merges {{ contact.FIRSTNAME }} and {{ contact.BUSINESS }} — contact
  // ATTRIBUTES, not send params — so if the contact does not exist yet, those fields render empty
  // and the email still reports as sent. Nothing looks broken; the client just gets "Hi ,".
  // quote-02-your-quote, the quote Tiara sends by hand afterwards, merges the same two, so the
  // contact has to exist for that as well.
  //
  // A quote request is a lead, not a client, so it goes to "Business Operations — Leads" (10).
  // An onboarding intake is someone already working with Tiara, so that goes to Clients (9).
  const LIST_LEADS = 10;
  const LIST_CLIENTS = 9;
  const parts = name.split(/\s+/);

  if (apiKey) {
    try {
      const r = await fetch('https://api.brevo.com/v3/contacts', {
        method: 'POST',
        headers: { accept: 'application/json', 'api-key': apiKey, 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          attributes: {
            FIRSTNAME: parts[0] || '',
            LASTNAME: parts.slice(1).join(' '),
            BUSINESS: business,
            PHASE: kind === 'quote' ? 'Quote requested' : 'Onboarding intake received',
          },
          listIds: [kind === 'quote' ? LIST_LEADS : LIST_CLIENTS],
          updateEnabled: true,
        }),
      });
      // 201 created, 204 updated. Anything else must not read as success.
      result.contact = r.status === 201 || r.status === 204;
      if (!result.contact) result.contactError = 'Brevo contact ' + r.status;
    } catch (err) {
      result.contactError = 'Brevo unreachable';
    }
  }

  // ---- 3. Brevo emails ----------------------------------------------------------------------
  // Tiara's own copy stays inline: it is an internal notification, it carries the full answer set,
  // and no designed template exists for it.
  //
  // The client's copy differs by kind:
  //   quote      -> Brevo template 16 (quote-01-request-received): the designed email that lives in
  //                 EMAILS/ and can be edited in Brevo without a deploy. This replaced a hardcoded
  //                 inline version that had drifted from it — two versions of one email, and only
  //                 the undesigned one was actually sending.
  //   onboarding -> still inline. [THIN — no designed onboarding-intake template exists in EMAILS/.
  //                 astrology-01-intake-received is a different flow. Not invented here.]
  if (apiKey) {
    const post = (body) => fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { accept: 'application/json', 'api-key': apiKey, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const subjectForTiara = (kind === 'quote' ? 'Quote request' : 'Onboarding intake')
      + ': ' + business + ' · ' + serviceName;
    // Tiara's notification is the one email that must arrive (her 2 Dec call: every request-a-quote and intake
    // notifies her). One failed Brevo call gets a second try before it is logged as lost.
    const notifyTiara = async () => {
      const body = { sender: from, to: [{ email: toTiara, name: 'Tiara' }], subject: subjectForTiara, htmlContent: tiaraHtml, replyTo: { email, name } };
      let r = await post(body);
      if (!r.ok) r = await post(body);
      return r;
    };
    try {
      const [a, b] = await Promise.all([
        notifyTiara(),
        // Both client emails are now Brevo templates, so subject, sender and copy are all editable
        // in Brevo without a deploy, and both render in the current design.
        //   quote      -> 16 (quote-01-request-received)
        //   onboarding -> 38 (intake-01-received). SERVICE is a send param: the eyebrow shows which
        //                 service the intake was for, and that is per-submission, not a lasting fact
        //                 about the person, so it does not belong on the contact record.
        kind === 'quote'
          ? post({ to: [{ email, name }], templateId: 16, replyTo: { email: toTiara, name: 'Tiara' } })
          : post({ to: [{ email, name }], templateId: 38, params: { SERVICE: serviceName }, replyTo: { email: toTiara, name: 'Tiara' } }),
      ]);
      result.emailed = a.ok && b.ok;
      if (!result.emailed) result.emailError = 'tiara=' + a.status + ' client=' + b.status;
    } catch (err) {
      result.emailError = 'Brevo unreachable';
    }
  }

  // ---- 4. Her notification centre ----------------------------------------------------------------
  // One "Needs you" row in Notion > Notifications with every answer in its body, so the request is never only in a
  // Gmail she does not read. It also says plainly what did not work, so a failed confirmation email is seen.
  const problems = [
    result.notion ? '' : `not saved to ${kind === 'quote' ? 'Client Intake' : 'Client Onboarding'} (${result.notionError || 'not configured'}); every answer is below`,
    result.emailError ? `an email did not go out (${result.emailError})` : '',
    result.contactError ? `Brevo contact not saved (${result.contactError})` : '',
  ].filter(Boolean);
  const told = await notify({
    type: kind === 'quote' ? 'Quote request' : 'Onboarding intake',
    what: `${business} · ${serviceName}`,
    who: name, email, needsYou: true, source: 'Website', link: result.notionUrl,
    details: problems.length
      ? 'Check: ' + problems.join('; ') + '.'
      : (kind === 'quote' ? 'Saved to Client Intake. Their "request received" email went out. Next: send the quote.' : 'Saved to Client Onboarding. Their "book your first call" email went out.'),
    lines: answers.map(({ q, a }) => [q, a]),
  });
  result.notified = told.ok;

  result.success = result.notion || result.emailed || result.notified;
  // Status codes only in the log; the browser gets success or a plain failure, nothing else.
  if (!result.success || result.notionError || result.contactError || result.emailError) {
    console.error(JSON.stringify({ form: 'intake', kind, notion: result.notionError || 'ok', contact: result.contactError || 'ok', email: result.emailError || 'ok', notify: told.ok ? 'ok' : (told.skipped || told.status) }));
  }
  return result.success ? json(200, { success: true }) : json(500, { error: 'Could not save or send the request' });
};
