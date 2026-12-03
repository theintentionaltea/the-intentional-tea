// tiara-note.js: the layout of the emails that go to Tiara herself (never to a client), shared by intake.js (a new quote
// request or intake, with every answer) and cal-booking.js (a client-only call booked by someone with no intake on file).
//
// The look copies EMAILS/_build/build-emails.mjs in HQ (the 3 Dec 2026 system): cream header with the label logo, an ink
// band with the blush kicker and the Lora heading in cream, its second line in blush, the body on cream, square corners.
// Palette: ink #1A1A1A, cream #FAF7F2, blush #E2C0B9 and the builder's neutrals. Never the old rose red (her 2 Dec call:
// black, cream and blush only). This file cannot import from HQ, so a change to the builder's look is brought across by hand.
//
// Client emails are never built here: they are Brevo templates, edited in Brevo without a deploy.

const SITE = 'https://theintentionaltea.com';
const LOGO = `${SITE}/images/email/logo-label.png`;
const SERIF = "'Lora',Georgia,'Times New Roman',serif";
const SANS = "'Instrument Sans',Arial,Helvetica,sans-serif";
const C = { ink: '#1A1A1A', cream: '#FAF7F2', blush: '#E2C0B9', sand: '#F3EDE6', taupe: '#7A5C53', text: '#2D2826', muted: '#6E675C', rule: '#E4DDD4' };

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nl = (s) => esc(s).replace(/\n/g, '<br>');

// Body pieces. Every argument is plain text and is escaped here, so no caller can pass markup through by accident.
const p = (t) => `<p style="margin:0 0 18px;font-family:${SANS};font-size:15px;line-height:1.7;color:${C.text};">${esc(t)}</p>`;
const small = (t) => `<p style="margin:0 0 18px;font-family:${SANS};font-size:12px;line-height:1.6;color:${C.muted};">${esc(t)}</p>`;
const who = (name, email) => `<p style="margin:0 0 6px;font-family:${SANS};font-size:15px;line-height:1.7;color:${C.text};"><strong>${esc(name)}</strong> &middot; <a href="mailto:${esc(email)}" style="color:${C.ink};text-decoration:underline;text-decoration-color:${C.blush};">${esc(email)}</a></p>`;
const qa = (q, a) =>
  `<p style="margin:22px 0 4px;font-family:${SERIF};font-style:normal;font-weight:500;font-size:17px;line-height:1.4;color:${C.ink};">${esc(q)}</p>` +
  `<p style="margin:0;font-family:${SANS};font-size:15px;line-height:1.7;color:${C.text};">${a ? nl(a) : `<span style="color:${C.muted};">(left blank)</span>`}</p>`;

function shell({ kicker, line1, line2, body }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="https://fonts.googleapis.com/css2?family=Lora:wght@400;500&family=Instrument+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>*{border-radius:0!important}em,i{font-style:normal!important}</style></head>
<body style="margin:0;padding:0;background:${C.cream};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.cream}" style="background:${C.cream};"><tr><td align="center" style="padding:0 0 40px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;">
<tr><td align="center" style="padding:26px 24px 24px;border-bottom:1px solid ${C.rule};"><img src="${LOGO}" width="220" alt="The Intentional Tea" style="display:block;width:220px;max-width:100%;height:auto;border:0;font-family:${SERIF};font-size:15px;letter-spacing:0.18em;text-transform:uppercase;color:${C.ink};"></td></tr>
<tr><td bgcolor="${C.ink}" style="background:${C.ink};padding:40px 44px 38px;">
<p style="margin:0 0 12px;font-family:${SANS};font-size:12px;line-height:20px;font-weight:600;letter-spacing:0.2em;text-transform:uppercase;color:${C.blush};">${esc(kicker)}</p>
<h1 style="margin:0;font-family:${SERIF};font-style:normal;font-weight:500;font-size:32px;line-height:1.2;letter-spacing:-0.01em;color:${C.cream};">${esc(line1)}${line2 ? `<br><span style="color:${C.blush};">${esc(line2)}</span>` : ''}</h1>
</td></tr>
<tr><td style="padding:36px 44px 26px;background:${C.cream};">${body}</td></tr>
</table></td></tr></table></body></html>`;
}

// Send a note to Tiara (never a client). lines are plain text; every one is escaped.
async function tellTiara(key, { kicker, who: name, what, lines }) {
  const { brevo } = require('./brevo');
  const to = process.env.INTAKE_TO_EMAIL || 'theintentionaltea@gmail.com';
  const from = { name: 'The Intentional Tea', email: process.env.INTAKE_FROM_EMAIL || 'theintentionaltea@gmail.com' };
  const html = shell({ kicker, line1: name, line2: what, body: lines.map((l) => p(l)).join('') });
  const r = await brevo('/smtp/email', { sender: from, to: [{ email: to, name: 'Tiara' }], subject: `${kicker}: ${name} · ${what}`, htmlContent: html }, key).catch(() => null);
  return !!(r && r.ok);
}

module.exports = { shell, p, small, who, qa, esc, C, tellTiara };
