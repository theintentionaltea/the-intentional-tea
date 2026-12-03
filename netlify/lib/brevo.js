// brevo.js: the few Brevo calls the booking and payment functions share (cal-booking.js, stripe-paid.js).
// Error text from Brevo is never returned to a caller; functions log status codes only.

const CLIENTS_LIST = 9;

const brevo = (path, body, key, method = 'POST') =>
  fetch(`https://api.brevo.com/v3${path}`, {
    method,
    headers: { accept: 'application/json', 'api-key': key, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

// Template names -> ids, read once per warm instance (active templates only). A name missing from the cache triggers one
// fresh read, so a template created after this instance started (the push-day swap runs after the deploy) is found.
let templateIds = null;
async function templateIdByName(name, key) {
  if (templateIds && !templateIds.has(name)) templateIds = null;
  if (!templateIds) {
    const found = new Map();
    for (let offset = 0; offset < 1000; offset += 100) {
      const r = await brevo(`/smtp/templates?templateStatus=true&limit=100&offset=${offset}`, null, key, 'GET').catch(() => null);
      if (!r || !r.ok) return null; // never cache a failed read
      const list = ((await r.json().catch(() => ({}))).templates) || [];
      for (const t of list) if (!found.has(t.name)) found.set(t.name, t.id);
      if (list.length < 100) break;
    }
    templateIds = found;
  }
  return templateIds.get(name) || null;
}
const resolveTemplate = async (t, key) => (typeof t === 'number' ? t : templateIdByName(t, key));

// One contact: { exists, client (on Clients), attributes } or null when Brevo could not be read.
async function getContact(email, key) {
  const r = await brevo(`/contacts/${encodeURIComponent(email)}`, null, key, 'GET').catch(() => null);
  if (!r) return null;
  if (r.status === 404) return { exists: false, client: false, attributes: {} };
  if (!r.ok) return null;
  const c = await r.json().catch(() => ({}));
  return { exists: true, client: Array.isArray(c.listIds) && c.listIds.includes(CLIENTS_LIST), attributes: c.attributes || {} };
}

// Has this template already gone to this address in the last 90 days? true / false, or null when unreadable.
async function alreadySent(email, templateId, key) {
  const q = `/smtp/statistics/events?email=${encodeURIComponent(email)}&templateId=${templateId}&event=requests&days=90&limit=1`;
  const r = await brevo(q, null, key, 'GET').catch(() => null);
  if (!r || !r.ok) return null;
  const j = await r.json().catch(() => ({}));
  return Array.isArray(j.events) && j.events.length > 0;
}

// Tests only: forget the cached template list.
const _resetTemplateCache = () => { templateIds = null; };

module.exports = { brevo, templateIdByName, resolveTemplate, getContact, alreadySent, CLIENTS_LIST, _resetTemplateCache };
