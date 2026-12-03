// notify.js: Tiara's notification centre (her call 49, 3 Dec 2026: "a notification center ... I never check the
// fucking email"). Every event that matters writes ONE row to the Notion database "Notifications" (TheIntentionalTea HQ
// > Business > Notifications, shown on her Notion home as "Needs you"). She reads it in the Notion phone app.
//
//   Status  "Needs you"  something for her to do (a quote request, an intake, a held booking, a welcome email held)
//           "FYI"        nothing to do (a sign-up, a sale, a booking whose confirmation already went out)
//           "Done"       she sets it when handled
//   Type    Quote request | Onboarding intake | Astrology intake | Booking | Payment | Sale | Sign-up | Problem
//   Source  Website | Cal.com | Stripe | Gumroad | Etsy | Brevo
//
// The row's page body can carry the full answers (lines), so one tap on her phone shows everything the person sent,
// even when the main record (Client Intake, Client Onboarding, Astrology Report Intake) could not be written.
//
// Env: NOTION_TOKEN (already set) and NOTION_NOTIFY_DB = 42bf72b69abf815d859fe30d8a293632. The "Website Intake"
// integration behind NOTION_TOKEN is connected to that database (3 Dec 2026). Without NOTION_NOTIFY_DB this does nothing.
//
// Phone ping (4 Dec 2026): a new row alone does not ping her phone. A row that needs her, or brings money or a booking
// in, also sets the Person property "For" to Tiara's Notion user. Notion sends a person added to a Person property an
// inbox notification, and the Notion phone app pushes it. Proven 3 Dec night: an API row with For set by the
// "Website Intake" integration made a "user-mentioned" notification in her Notion inbox. Sign-ups and other FYI rows
// stay quiet. NOTION_NOTIFY_USER can override the user id (it is an id, not a secret). If Notion refuses the row
// because of For (a 400), the row is written again without it, so a ping problem never loses a row.
//
// Never throws and never holds a form up for long: one write, a 3.5 s limit, one retry only on a quick network failure,
// 429 or 5xx. Logs carry a status code only, never Notion's text or any value from the event.

const TYPES = ['Quote request', 'Onboarding intake', 'Astrology intake', 'Booking', 'Payment', 'Sale', 'Sign-up', 'Problem'];
const SOURCES = ['Website', 'Cal.com', 'Stripe', 'Gumroad', 'Etsy', 'Brevo'];
const PING_TYPES = ['Sale', 'Payment', 'Booking'];
const TIARA = '339d872b-594c-8111-b304-0002d1ce757a'; // "The Intentional Tea" (theintentionaltea@gmail.com), her Notion user
const UUID = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
const pingUser = () => (UUID.test(process.env.NOTION_NOTIFY_USER || '') ? process.env.NOTION_NOTIFY_USER : TIARA);
const pings = (ev, type) => !!ev.needsYou || PING_TYPES.includes(type);

const cut = (s, n = 1900) => String(s == null ? '' : s).replace(/\s+$/g, '').slice(0, n);
const rt = (s) => (s ? [{ type: 'text', text: { content: cut(s) } }] : []);
const isEmail = (s) => typeof s === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 200;

// Build the Notion page body. Exported for the tests.
function pageFor(ev, db, now = new Date()) {
  const type = TYPES.includes(ev.type) ? ev.type : 'Problem';
  const properties = {
    What: { title: rt(ev.what || type) },
    Status: { status: { name: ev.needsYou ? 'Needs you' : 'FYI' } },
    Type: { select: { name: type } },
    Source: { select: { name: SOURCES.includes(ev.source) ? ev.source : 'Website' } },
    When: { date: { start: (ev.when instanceof Date && !Number.isNaN(ev.when.getTime()) ? ev.when : now).toISOString() } },
  };
  if (ev.who) properties.Who = { rich_text: rt(cut(ev.who, 200)) };
  if (isEmail(ev.email)) properties.Email = { email: ev.email };
  if (ev.details) properties.Details = { rich_text: rt(ev.details) };
  if (typeof ev.link === 'string' && /^https:\/\/[^\s]+$/.test(ev.link) && ev.link.length <= 1900) properties.Open = { url: ev.link };
  if (typeof ev.amount === 'number' && Number.isFinite(ev.amount)) properties.Amount = { number: Math.round(ev.amount * 100) / 100 };
  if (pings(ev, type)) properties.For = { people: [{ object: 'user', id: pingUser() }] };

  // Body: optional question-and-answer pairs ([q, a]) and plain lines, capped well under Notion's 100-block limit.
  const children = [];
  for (const line of Array.isArray(ev.lines) ? ev.lines : []) {
    if (children.length >= 96) break;
    if (Array.isArray(line)) {
      const [q, a] = line;
      children.push({ object: 'block', type: 'heading_3', heading_3: { rich_text: rt(cut(q, 300)) } });
      const text = String(a == null || a === '' ? '(left blank)' : a);
      for (let i = 0; i < text.length && children.length < 98; i += 1900) {
        children.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: rt(text.slice(i, i + 1900)) } });
      }
    } else if (line) {
      children.push({ object: 'block', type: 'paragraph', paragraph: { rich_text: rt(line) } });
    }
  }
  const body = { parent: { database_id: db }, properties };
  if (children.length) body.children = children;
  return body;
}

async function write(body, token, ms) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), ms);
  try {
    return await fetch('https://api.notion.com/v1/pages', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ac.signal,
    });
  } finally { clearTimeout(timer); }
}

// notify({ type, what, who, email, details, link, amount, needsYou, source, when, lines }) -> { ok, status?, skipped? }
async function notify(ev, { timeoutMs = 3500 } = {}) {
  const token = process.env.NOTION_TOKEN;
  const db = process.env.NOTION_NOTIFY_DB;
  if (!token || !db) return { ok: false, skipped: 'not configured' };
  let body;
  try { body = pageFor(ev || {}, db); } catch { return { ok: false, skipped: 'bad event' }; }
  const started = Date.now();
  let status = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await write(body, token, timeoutMs);
      status = r.status;
      if (r.ok) return { ok: true, status, pinged: !!body.properties.For };
      if (r.status === 400 && body.properties.For) { // the ping must never cost the row: write it again without For
        delete body.properties.For; attempt--; continue;
      }
      if (r.status !== 429 && r.status < 500) break; // a 400 will not fix itself
    } catch (e) {
      status = e && e.name === 'AbortError' ? 'timeout' : 'unreachable';
      if (status === 'timeout') break; // never make a form wait twice
    }
    if (Date.now() - started > 2000) break;
  }
  console.error(JSON.stringify({ lib: 'notify', type: body.properties.Type.select.name, notion: status }));
  return { ok: false, status };
}

module.exports = { notify, pageFor, TYPES, SOURCES, TIARA };
