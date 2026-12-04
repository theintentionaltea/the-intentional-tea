// astro-intake.js — receives The Intentional Astrology Report intake (theintentionaltea.com/intake/astrology/).
// 1. Creates a row in Notion's "Astrology Report Intake" database (the same database the old Notion form
//    filled), Status "Intake Received", with a due date 7 business days out, and every answer in the body.
// 2. Emails Tiara a copy of the answers (Brevo).
// 3. Emails the client their confirmation, in the report's cream-and-gold look (Brevo).
// Notion is optional: if NOTION_TOKEN or NOTION_ASTRO_DB is missing, the emails still go out and the
// response says notion:false. Nothing is lost.
//
// Env vars (Netlify → Site configuration → Environment variables):
//   BREVO_API_KEY       already set
//   INTAKE_FROM_EMAIL   verified Brevo sender, default hello@theintentionaltea.com (domain authenticated in Brevo 4 Dec 2026)
//   INTAKE_TO_EMAIL     where Tiara's copy goes, default theintentionaltea@gmail.com
//   NOTION_TOKEN        already set (the business intake uses it)
//   NOTION_ASTRO_DB     70fc91be9c6643039b9a5c49381648fb  (Astrology Report Intake). The Notion
//                       integration behind NOTION_TOKEN must be connected to that database.
//
// Spam guard: netlify/lib/form-guard.js runs first (origin, honeypot, signed time trap, length caps,
// email check, link caps), and both "Before you go" ticks must be sent. Nothing is written to Notion
// and no confirmation goes to the typed address unless every check passes.
// Fonts: Lora + Instrument Sans, the website's fonts (her 19 Nov call: the readable fonts on every
// email template and intake form). Cormorant Garamond and Montserrat are gone from this flow.

const { gate, cleanEmail, oneLine, para, hasLink, linkCheck, json, quietOk, logDrop } = require('../lib/form-guard');
const { notify } = require('../lib/notify');

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nl = (s) => esc(s).replace(/\n/g, '<br>');
const cut = (s, n) => String(s || '').trim().slice(0, n);
const FOCUS = ['Career & Purpose', 'Relationships & Love', 'Money & Abundance', 'Home & Family', 'Health & Body', 'Creativity & Expression', 'Spiritual Growth', "I'm not sure — give me the general picture"];
const TONE = ['Gentle & encouraging', 'Balanced', 'Tell me the truth — no cushioning'];
const CONF = ['Exact', 'Approximate', "I don't know it"];

// 7 business days after `d` (the promise on every listing is 5 to 7 business days)
function businessDaysAfter(d, n) { const x = new Date(d); let left = n; while (left > 0) { x.setUTCDate(x.getUTCDate() + 1); const w = x.getUTCDay(); if (w !== 0 && w !== 6) left--; } return x; }
const rt = (t) => [{ type: 'text', text: { content: cut(t, 1990) } }];

exports.handler = async (event) => {
  // Origin, size (twelve answers of 3,000 characters at most), honeypot and the time trap.
  const g = gate(event, 'astro-intake', { maxBytes: 60 * 1024 });
  if (g.response) return g.response;
  const d = g.data;

  const a = {
    name: oneLine(d.name), email: cleanEmail(d.email), dob: oneLine(d.dob), tob: oneLine(d.tob), pob: oneLine(d.pob),
    timeConfidence: CONF.includes(d.timeConfidence) ? d.timeConfidence : '', hd: para(d.hd, 1000),
    focus: (Array.isArray(d.focus) ? d.focus : []).filter((f) => FOCUS.includes(f)).slice(0, 2),
    season: para(d.season, 3000), question: para(d.question, 3000), pattern: para(d.pattern, 3000), decision: para(d.decision, 3000),
    tone: TONE.includes(d.tone) ? d.tone : '', extra: para(d.extra, 3000),
  };
  const born = /^\d{4}-\d{2}-\d{2}$/.test(a.dob) ? new Date(a.dob + 'T00:00:00Z') : null;
  const realDate = born && !Number.isNaN(born.getTime()) && born.toISOString().slice(0, 10) === a.dob
    && born.getUTCFullYear() >= 1900 && born.getTime() <= Date.now();
  if (!a.name || !a.email || !realDate || !a.pob) {
    return json(400, { error: 'Add your name, a working email, your birth date and your birth place.', fix: true });
  }
  if (a.name.length > 120 || a.pob.length > 200 || (a.tob && !/^\d{2}:\d{2}$/.test(a.tob))) {
    return json(400, { error: "One of your birth details isn't in a form I can read. Check it and send again.", fix: true });
  }
  // The two "Before you go" ticks are stored as ticked in Notion, so they must really have been ticked.
  if (d.accurate !== true || d.disclaimer !== true) {
    return json(400, { error: 'Tick both boxes at the end so I can start.', fix: true });
  }
  if (hasLink(a.name) || hasLink(a.pob)) { logDrop('astro-intake', 'link-in-name'); return quietOk(); }
  const links = linkCheck([a.hd, a.season, a.question, a.pattern, a.decision, a.extra], { perField: 3, total: 5 });
  if (links && links.quiet) { logDrop('astro-intake', links.reason); return quietOk(); }
  if (links) return json(400, { error: 'One of your answers has more links than this form takes (three at most). Trim it and send again.', fix: true });
  const submitted = new Date();
  const due = businessDaysAfter(submitted, 7);
  const answers = [
    ['Birth date', a.dob], ['Birth time', a.tob || '(not given)'], ['Confidence in birth time', a.timeConfidence], ['Birth place', a.pob],
    ['Human Design (if known)', a.hd], ['Focus area', a.focus.join(', ')], ['Season of life right now', a.season],
    ['The question they keep circling back to', a.question], ['A pattern they are tired of repeating', a.pattern],
    ['A decision they have been sitting on', a.decision], ['How direct the report should be', a.tone], ['Anything else', a.extra],
  ];
  const result = { success: false, notion: false, emailed: false };

  // ---- 1. Notion ----------------------------------------------------------------------------
  const token = process.env.NOTION_TOKEN, db = process.env.NOTION_ASTRO_DB;
  if (token && db) {
    try {
      const properties = {
        'Client Name': { title: rt(a.name) },
        Email: { email: a.email },
        'Date of Birth': { date: { start: a.dob } },
        'Birth Time': { rich_text: rt(a.tob || 'unknown') },
        'Birth Location': { rich_text: rt(a.pob) },
        'Human Design Type': { rich_text: rt(a.hd) },
        'Focus Areas': { multi_select: a.focus.map((name) => ({ name })) },
        'Current Life Season': { rich_text: rt(a.season) },
        'What You Most Want to Understand': { rich_text: rt(a.question) },
        'What’s a pattern you’re tired of repeating?': { rich_text: rt(a.pattern) },
        'Is there a decision you’ve been sitting on? What is it?': { rich_text: rt(a.decision) },
        'Anything else you want us to know before we build this?': { rich_text: rt(a.extra) },
        'Before You Go': { checkbox: true },
        Disclaimer: { checkbox: true },
        Status: { select: { name: 'Intake Received' } },
        'Internal Notes': { rich_text: rt(`Due ${due.toISOString().slice(0, 10)} (7 business days). Submitted through the website intake.`) },
      };
      if (a.tone) properties['How Did You Find Me'] = { select: { name: a.tone } }; // this property holds "how direct"
      if (a.timeConfidence) properties['How confident are you in that time?'] = { multi_select: [{ name: a.timeConfidence }] };
      const children = answers.flatMap(([q, v]) => [
        { object: 'block', type: 'heading_3', heading_3: { rich_text: rt(q) } },
        { object: 'block', type: 'paragraph', paragraph: { rich_text: rt(v || '(left blank)') } },
      ]);
      const r = await fetch('https://api.notion.com/v1/pages', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Notion-Version': '2022-06-28', 'Content-Type': 'application/json' },
        body: JSON.stringify({ parent: { database_id: db }, properties, children }),
      });
      result.notion = r.ok;
      if (r.ok) { const j = await r.json().catch(() => ({})); if (typeof j.url === 'string') result.notionUrl = j.url; }
      if (!r.ok) result.notionError = 'Notion ' + r.status;
    } catch (e) { result.notionError = 'Notion unreachable'; }
  }

  // ---- 2 + 3. Brevo emails, in the report's look ----------------------------------------------
  const apiKey = process.env.BREVO_API_KEY;
  const from = { name: 'The Intentional Tea', email: process.env.INTAKE_FROM_EMAIL || 'hello@theintentionaltea.com' };
  const toTiara = process.env.INTAKE_TO_EMAIL || 'theintentionaltea@gmail.com';
  const SERIF = "'Lora',Georgia,'Times New Roman',serif";
  const SANS = "'Instrument Sans',Arial,Helvetica,sans-serif";
  const shell = (inner) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500&family=Instrument+Sans:wght@400;600&display=swap" rel="stylesheet"></head>
<body style="margin:0;padding:0;background:#FAF7F2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#FAF7F2;"><tr><td align="center" style="padding:36px 14px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;width:100%;">
<tr><td align="center" style="padding:0 0 18px;font-family:${SANS};font-size:11px;letter-spacing:0.32em;text-transform:uppercase;color:#6E5B48;">The Intentional Tea</td></tr>
<tr><td style="background:#FFFDF9;border:1px solid #D9BC83;padding:6px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border:1px solid #E8DCC4;padding:38px 38px 34px;">
<p style="margin:0 0 14px;text-align:center;color:#B8923D;font-size:12px;letter-spacing:0.6em;">&#10022; &#10022; &#10022;</p>
${inner}
</td></tr></table></td></tr>
<tr><td align="center" style="padding:20px 10px 0;font-family:${SANS};font-size:11px;line-height:1.7;color:#6E5B48;">The Intentional Astrology Report &middot; <a href="https://theintentionaltea.com" style="color:#6E5B48;">theintentionaltea.com</a></td></tr>
</table></td></tr></table></body></html>`;
  const h1 = (t) => `<h1 style="margin:0 0 18px;text-align:center;font-family:${SERIF};font-weight:500;font-size:28px;line-height:1.2;letter-spacing:-0.01em;color:#1A1A2E;">${t}</h1>`;
  const p = (t, s = '') => `<p style="margin:0 0 16px;font-family:${SANS};font-size:14.5px;line-height:1.75;color:#241810;${s}">${t}</p>`;
  const step = (n, t, body) => `<tr><td valign="top" style="width:34px;padding:0 0 14px;font-family:${SERIF};font-size:20px;color:#B8923D;">${n}</td><td style="padding:0 0 14px;font-family:${SANS};font-size:14px;line-height:1.65;color:#241810;"><strong style="color:#1A1A2E;">${t}</strong><br>${body}</td></tr>`;
  const first = a.name.split(/\s+/)[0];

  // Client confirmation: the approved "Your intake is in" copy (EMAILS/astrology/intake-received.html), restyled.
  const clientHtml = shell(
    h1('Got your intake.<br>Your report is next.') +
    p(`Hi ${esc(first)}, your intake form came through and your report is now in the queue. Here's what to expect from here.`) +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 10px;">` +
    step('01', 'Intake received', 'Your responses are the foundation. Everything in your report is built from what you shared.') +
    step('02', 'Report in progress', 'Turnaround is 5 to 7 business days. You\'ll hear from me if anything comes up on my end.') +
    step('03', 'Report delivered', 'Your report arrives as a PDF to this email address. Give yourself space to read it slowly.') +
    `</table>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;"><tr><td style="border-top:1px solid #D9BC83;border-bottom:1px solid #D9BC83;padding:16px 4px;font-family:${SERIF};font-size:16px;line-height:1.55;color:#1A1A2E;text-align:center;">This report is designed to be returned to, not read once. Give it a few days before you decide how you feel about it. Things that don't land immediately often land later.</td></tr></table>` +
    p('Questions? Reply to this email or find me at <a href="https://theintentionaltea.com" style="color:#8A6A28;">theintentionaltea.com</a>.', 'margin:0;'));

  const tiaraHtml = shell(
    h1(`New intake: ${esc(a.name)}`) +
    p(`<a href="mailto:${esc(a.email)}" style="color:#8A6A28;">${esc(a.email)}</a><br><span style="font-size:12px;color:#6E5B48;">${submitted.toUTCString()} &middot; due ${due.toDateString()} (7 business days) &middot; ${result.notion ? 'saved to Notion' : 'NOT saved to Notion (' + esc(result.notionError || 'not configured') + ')'}</span>`) +
    answers.map(([q, v]) => `<p style="margin:16px 0 3px;font-family:${SERIF};font-size:17px;color:#1A1A2E;">${esc(q)}</p>${p(v ? nl(v) : '<span style="color:#8A3324;">(left blank)</span>', 'margin:0;')}`).join(''));

  if (apiKey) {
    const send = (to, subject, htmlContent, replyTo) => fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: { 'api-key': apiKey, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: from, to: [to], subject, htmlContent, ...(replyTo ? { replyTo } : {}), tags: ['astrology-intake'] }),
    });
    // 3 Dec 2026 (email cleanup): the buyer gets Brevo template 34, astrology-01-intake-received, built in
    // IntentionalTeaHQ/EMAILS/_build/content.mjs in the site's look. Subject and words live in the template.
    const sendTemplate = (to, replyTo) => fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: { 'api-key': apiKey, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ templateId: 34, to: [to], replyTo, params: { FIRSTNAME: first }, tags: ['astrology-intake'] }),
    });
    try {
      const [r1, r2] = await Promise.all([
        send({ email: toTiara, name: 'Tiara' }, `Astrology intake: ${a.name} (due ${due.toISOString().slice(0, 10)})`, tiaraHtml, { email: a.email, name: a.name }),
        sendTemplate({ email: a.email, name: a.name }, { email: toTiara, name: 'Tiara' }),
      ]);
      result.emailed = r1.ok && r2.ok;
      if (!result.emailed) result.emailError = `${r1.status}/${r2.status}`;
    } catch (e) { result.emailError = 'Brevo unreachable'; }
  }
  // ---- 4. Her notification centre (Notion > Notifications, lib/notify.js): one "Needs you" row with every answer.
  const problems = [
    result.notion ? '' : `not saved to Astrology Report Intake (${result.notionError || 'not configured'}); every answer is below`,
    result.emailError ? `an email did not go out (${result.emailError})` : '',
  ].filter(Boolean);
  const told = await notify({
    type: 'Astrology intake',
    what: `${a.name} · report due ${due.toISOString().slice(0, 10)}`,
    who: a.name, email: a.email, needsYou: true, source: 'Website', link: result.notionUrl,
    details: problems.length
      ? 'Check: ' + problems.join('; ') + '.'
      : `Saved to Astrology Report Intake. Their "got your intake" email went out. Due ${due.toDateString()} (7 business days).`,
    lines: [['Name', a.name], ['Email', a.email], ...answers],
  });
  result.notified = told.ok;

  result.success = result.notion || result.emailed || result.notified;
  if (!result.success || result.notionError || result.emailError) {
    console.error(JSON.stringify({ form: 'astro-intake', notion: result.notionError || (result.notion ? 'ok' : 'not configured'), email: result.emailError || 'ok', notify: told.ok ? 'ok' : (told.skipped || told.status) }));
  }
  return result.success ? json(200, { success: true }) : json(502, { error: 'Could not save or send the intake' });
};
