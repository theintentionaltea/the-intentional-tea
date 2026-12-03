// RETIRED 3 Dec 2026: this wrote the old long forms. The seven form pages are now built by tools/build-form-pages.mjs
// and the questions live in /intake/sheet.js (her 2 Dec ~11:10pm call: the forms work like the Find Your Fit quiz).
console.error('Retired: run node tools/build-form-pages.mjs instead.'); process.exit(1);
// Her Notion forms on the site (her 20 Nov ~2:15pm call: "these are not the intake forms … I was talking about").
// Every question, option and description is copied word for word from the Notion form views (read 20 Nov ~5:50pm):
//   Client Intake (234175b7…): "Full Business Build · Request a Quote", "Custom Operations & Systems Hub · Request a Quote"
//   Client Onboarding (3d92a03c…): "Full Business Build · Intake", "Custom Operations & Systems Hub · Intake"
//   Astrology Report Intake (70fc91be…): "The Intentional Astrology Report — Intake Form"
// Submissions go to the handlers the site already uses: /.netlify/functions/intake (intake.js) and
// /.netlify/functions/astro-intake (astro-intake.js). Header, ticker and footer are copied from quote/operations.
// Run from the site root: node tools/build-notion-forms.mjs
import fs from 'fs';
const R = process.cwd();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const src = fs.readFileSync(`${R}/quote/operations/index.html`, 'utf8');
const HEADER = src.match(/<header class="site">[\s\S]*?<\/header>/)[0];
const MARQUEE = src.match(/<div class="marquee"[\s\S]*?\n/)[0].trim();
const FOOTER = src.match(/<footer>[\s\S]*?<\/footer>/)[0];
const ICONS = [...src.matchAll(/<div class="strip"><p class="label-text">[^<]*<\/p>(<svg[\s\S]*?<\/svg>)<\/div>/g)].map((m) => m[1]);
const keep = (file, re) => { const m = fs.readFileSync(`${R}/${file}`, 'utf8').match(re); if (!m) throw new Error(`${file}: ${re}`); return m[0]; };

const WHERE = ['An idea: not launched', 'Launched: first clients came from people I know', 'Running and busy but it all runs through me', 'Established and rebuilding'];
const INVOLVED = ['Weekly working sessions', 'A check-in at each phase', 'As little as possible: tell me what you need from me'];
const NOTION = ['Never', 'A little', 'Daily'];

const FORMS = [
  {
    dir: 'quote/build', kind: 'quote', service: 'build', serviceName: 'Full Business Build', nav: 'services',
    title: 'Full Business Build · Request a Quote', eyebrow: 'Request a Quote', h1: ['Full Business', 'Build.'],
    desc: 'Thanks for your interest. Fill this out and I’ll follow up within 48 hours with next steps.',
    meta: 'Request a quote for the Full Business Build. Done-with-you business setup, start to finish.',
    q: [
      { q: 'Tell me about your business.', t: 'long' },
      { q: 'Where is the business right now?', t: 'radio', o: WHERE },
      { q: 'What do you want to be true a year from now?', t: 'long' },
      { q: 'How are customers finding you and reaching out right now?', t: 'long' },
      { q: 'What tools are you using right now?', help: 'e.g., Squarespace, Wix, WordPress, Shopify, or none yet', t: 'short' },
      { q: 'Do you have a website?', t: 'radio', o: ['Yes I have one', 'No and I want one as part of this', "No and I'm not sure I need one"] },
      { q: 'Do you have lists that should move into the hub, or tools it should connect to?', t: 'long' },
      { q: "What's the most frustrating or time-consuming part of running the business right now?", t: 'long' },
      { q: 'Is this one business, or more than one?', t: 'short' },
      { q: 'How involved do you want to be?', t: 'radio', o: INVOLVED },
      { c: 'name', q: 'Name' }, { c: 'business', q: 'Business Name' }, { c: 'email', q: 'Email' },
      { q: 'How did you hear about this?', t: 'short' },
    ],
  },
  {
    dir: 'quote/operations', kind: 'quote', service: 'operations', serviceName: 'Custom Operations & Systems Hub', nav: 'services',
    title: 'Custom Operations & Systems Hub · Request a Quote', eyebrow: 'Request a Quote', h1: ['Custom Operations & Systems', 'Hub.'],
    desc: 'Thanks for your interest. Fill this out and I’ll follow up within 48 hours with next steps.',
    meta: 'Request a quote for the Custom Operations & Systems Hub. A Notion hub built around how your business runs.',
    q: [
      { q: 'Tell me about your business.', t: 'long', req: true },
      { q: 'Walk me through what happens when someone wants to hire you or buy from you.', t: 'long' },
      { q: 'What tools are you using right now?', help: 'e.g., spreadsheets, Google Drive, Notion, HoneyBook', t: 'short' },
      { q: 'Which of these do you need in one place?', t: 'check', o: ['Clients and leads', 'Projects and tasks', 'Content and social calendar', 'Money: income / expenses / invoices', 'Team or contractors', 'Products and inventory', 'Something else: tell me below'] },
      { q: 'Do you have lists that should move into the hub?', t: 'long' },
      { q: 'Should the hub connect to anything you already use?', t: 'long' },
      { q: 'What’s the most frustrating or time-consuming part of running the business right now?', t: 'long', req: true },
      { q: 'Have you used Notion before?', t: 'radio', o: NOTION },
      { q: 'Is this one business, or more than one?', t: 'short' },
      { c: 'name', q: 'Name' }, { c: 'business', q: 'Business Name' }, { c: 'email', q: 'Email' },
      { q: 'How did you hear about this?', t: 'short' },
    ],
  },
  {
    dir: 'onboarding/build', kind: 'onboarding', service: 'build', serviceName: 'Full Business Build', nav: 'services',
    title: 'Full Business Build · Intake', eyebrow: 'Intake', h1: ['Full Business', 'Build.'],
    desc: 'You’re in. This is the intake I work from before we talk, so the more you give me here, the more we get done on the call. There are no wrong answers and nothing has to be polished.',
    meta: 'Onboarding intake for the Full Business Build.',
    q: [
      { c: 'name', q: 'Name' }, { c: 'email', q: 'Email' }, { c: 'business', q: 'Business name' },
      { q: 'Where the business lives online', t: 'long', rows: 3 },
      { q: 'Your business in your own words', t: 'long' },
      { q: 'Where is the business right now', t: 'radio', o: WHERE },
      { q: 'What you offer and what each thing costs', t: 'long' },
      { q: 'Has your pricing changed over time', t: 'long', rows: 3 },
      { q: 'Customers today and who you wish they were', t: 'long' },
      { q: 'Who else does what you do', t: 'long', rows: 3 },
      { q: 'What is working right now', t: 'long' },
      { q: 'What is stalled or not working', t: 'long' },
      { q: 'Every tool you touch in a normal week', t: 'long', rows: 3 },
      { q: 'Which of these do you need in one place?', t: 'check', o: ['Clients and leads', 'Projects and tasks', 'Content and social calendar', 'Money: income / expenses / invoices', 'Team or contractors', 'Products and inventory', 'Something else'] },
      { q: 'Who helps you run the business', t: 'long', rows: 3 },
      { q: 'What people ask for that you do not offer yet', t: 'long', rows: 3 },
      { q: 'Brand assets', t: 'long', rows: 3 },
      { q: 'Share your files', t: 'short' },
      { q: 'Is a website part of this', t: 'radio', o: ['Yes we agreed on the add-on', 'Not now', 'Not sure yet: let us talk about it'] },
      { q: 'How do you want to work together', t: 'radio', o: INVOLVED },
      { q: 'The one thing you want this call to settle', t: 'long', rows: 3 },
      { q: 'How did you hear about this', t: 'short' },
      { q: 'Anything I should know', t: 'long', rows: 3 },
    ],
  },
  {
    dir: 'onboarding/operations', kind: 'onboarding', service: 'operations', serviceName: 'Custom Operations & Systems Hub', nav: 'services',
    title: 'Custom Operations & Systems Hub · Intake', eyebrow: 'Intake', h1: ['Custom Operations & Systems', 'Hub.'],
    desc: 'You’re in. This is the intake I build your hub from, so the more you give me here, the less I have to guess. There are no wrong answers and nothing has to be polished.',
    meta: 'Onboarding intake for the Custom Operations & Systems Hub.',
    q: [
      { c: 'name', q: 'Name' }, { c: 'email', q: 'Email' }, { c: 'business', q: 'Business name' },
      { q: 'Where the business lives online', t: 'long', rows: 3 },
      { q: 'Is this one business, or more than one?', t: 'radio', o: ['One business', 'More than one'] },
      { q: 'Have you used Notion before?', t: 'radio', o: NOTION },
      { q: 'Which of these do you need in one place?', t: 'check', o: ['Clients and leads', 'Projects and tasks', 'Content and social calendar', 'Money: income / expenses / invoices', 'Team or contractors', 'Products and inventory', 'Something else'] },
      { q: 'Every tool you touch in a normal week', t: 'long', rows: 3 },
      { q: 'Which lists should move into the hub, and where do they live now?', t: 'long' },
      { q: 'Should the hub connect to anything you already use?', t: 'long', rows: 3 },
      { q: 'Who else needs access, and what should they see?', t: 'long', rows: 3 },
      { q: 'Walk me through the part that hurts most, step by step', t: 'long' },
      { q: 'What does done look like for you?', t: 'long' },
      { q: 'Brand assets', t: 'long', rows: 3 },
      { q: 'Share your files', t: 'short' },
      { q: 'How do you want to work together', t: 'radio', o: INVOLVED },
      { q: 'Anything I should know', t: 'long', rows: 3 },
    ],
  },
];

// Astrology: the Notion form, with the names astro-intake.js and the function already read.
const ASTRO = {
  dir: 'intake/astrology', nav: 'shop', title: 'The Intentional Astrology Report · Intake Form', eyebrow: 'Intake Form', h1: ['The Intentional Astrology', 'Report.'],
  desc: 'This report is built entirely from what you tell us here. The more specific you are, the more specific your report gets. Takes about 5 minutes.',
  meta: 'The intake for your Intentional Astrology Report: your birth data and what you want the report to focus on.',
  q: [
    { n: 'name', q: 'Full Name', t: 'short', req: true, ac: 'name' },
    { n: 'email', q: 'Email', help: 'Where your report will be delivered', t: 'email', req: true, ac: 'email' },
    { n: 'dob', q: 'Birth Date', t: 'date', req: true },
    { n: 'tob', q: 'Birth Time', help: 'As exact as possible, AM or PM. Check your birth certificate if you have it.', t: 'time' },
    { n: 'pob', q: 'Birth Place', help: 'City and State or Country', t: 'short', req: true },
    { n: 'hd', q: 'Do You Know Your Human Design?', help: 'If yes, list your Type, Strategy, Authority, and Profile below. If no, just leave this blank: we’ll pull it for you.', t: 'long', rows: 3 },
    // help line: the limit astro-intake.js and the function enforce (site words, editor-passed 20 Nov). Em dashes stay out of
    // visible text (her 22 May call); value= keeps the Notion string the function checks.
    { n: 'focus', q: 'Which area of your life do you most need this report to focus on?', help: 'Pick one, or up to two', t: 'check', req: true, o: ['Career & Purpose', 'Relationships & Love', 'Money & Abundance', 'Home & Family', 'Health & Body', 'Creativity & Expression', 'Spiritual Growth', ["I'm not sure — give me the general picture", "I'm not sure, give me the general picture"]] },
    { n: 'season', q: 'In a sentence or two, what season of life are you in right now?', t: 'long', rows: 3, req: true },
    { n: 'question', q: 'What’s the one question you keep circling back to that you want this report to help you answer?', t: 'long', req: true },
    { n: 'pattern', q: 'What’s a pattern you’re tired of repeating?', t: 'long', req: true },
    { n: 'decision', q: 'Is there a decision you’ve been sitting on? What is it?', t: 'long', req: true },
    { n: 'tone', q: 'How direct do you want this report to be?', t: 'radio', req: true, o: ['Gentle & encouraging', 'Balanced', ['Tell me the truth — no cushioning', 'Tell me the truth, no cushioning']] },
    { n: 'timeConfidence', q: 'How confident are you in that time?', t: 'radio', req: true, o: ['Exact', 'Approximate', "I don't know it"] },
    { n: 'extra', q: 'Anything else you want us to know before we build this?', t: 'long', rows: 3 },
    // Notion shows these two as ticks titled "Before You Go" and "Disclaimer"; the sentence beside each tick is the site's (editor-passed 20 Nov).
    { n: 'accurate', q: 'Before You Go', t: 'tick', req: true, label: 'I confirm the birth data above is accurate to the best of my knowledge' },
    { n: 'disclaimer', q: 'Disclaimer', t: 'tick', req: true, label: 'I understand this report is for self-reflection and personal growth, not professional medical, legal, or financial advice' },
  ],
};

const REQ = ' <span class="req">(required)</span>';
let uid = 0;
function qBlock(x, astro) {
  const id = astro ? `a-${x.n}` : `q${++uid}`;
  const help = x.help ? `\n          <p class="help" id="${id}-h">${esc(x.help)}</p>` : '';
  const desc = x.help ? ` aria-describedby="${id}-h"` : '';
  const req = x.req ? REQ : '';
  const name = astro ? x.n : id;
  const dq = astro ? '' : ` data-q="${esc(x.q)}"${x.req ? ' data-required' : ''}`;
  const open = `        <div class="q"${dq}>`;
  if (x.t === 'radio' || x.t === 'check') {
    const type = x.t === 'radio' ? 'radio' : 'checkbox';
    const opts = x.o.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<label class="choice"><input type="${type}" name="${name}" value="${esc(v)}"><span>${esc(l)}</span></label>`; }).join('');
    return `${open}\n          <span class="main" id="${id}-l">${esc(x.q)}${req}</span>${help}\n          <div class="choices" role="${x.t === 'radio' ? 'radiogroup' : 'group'}" aria-labelledby="${id}-l"${desc}>${opts}</div>\n        </div>`;
  }
  if (x.t === 'tick') {
    return `${open}\n          <span class="main" id="${id}-l">${esc(x.q)}${req}</span>\n          <label class="tick"><input type="checkbox" name="${name}" aria-labelledby="${id}-l ${id}-t"><span id="${id}-t">${esc(x.label)}</span></label>\n        </div>`;
  }
  let input;
  if (x.t === 'long') input = `<textarea id="${id}" name="${name}" rows="${x.rows || 5}"${desc}></textarea>`;
  else {
    const type = { email: 'email', date: 'date', time: 'time' }[x.t] || 'text';
    input = `<input type="${type}" id="${id}" name="${name}"${x.ac ? ` autocomplete="${x.ac}"` : ''}${desc}>`;
  }
  return `${open}\n          <label class="main" for="${id}">${esc(x.q)}${req}</label>${help}\n          ${input}\n        </div>`;
}
function contactBlock(x) { // the three fields intake.js and the function need, labelled as in Notion
  const ac = { name: 'name', business: 'organization', email: 'email' }[x.c];
  const type = x.c === 'email' ? 'email' : 'text';
  return `        <div class="q contact">\n          <label class="main" for="f-${x.c}">${esc(x.q)}${REQ}</label>\n          <input type="${type}" id="f-${x.c}" name="${x.c}" required aria-required="true" aria-describedby="f-${x.c}-err" autocomplete="${ac}">\n          <p class="fld-err" id="f-${x.c}-err"></p>\n        </div>`;
}
function chunk(list) { const n = Math.ceil(list.length / 5); const size = Math.ceil(list.length / n); const out = []; for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size)); return out; }
function cards(qs, astro) {
  const groups = chunk(qs);
  return groups.map((g, i) => `    <section class="card">
      <div class="strip"><p class="label-text">${i + 1} / ${groups.length}</p>${ICONS[i % ICONS.length]}</div>
      <div class="body">
${g.map((x) => (x.c ? contactBlock(x) : qBlock(x, astro))).join('\n')}
      </div>
    </section>`).join('\n');
}
function hero(f, photo) {
  return `<section class="fhero">
  <div class="in">
    <div class="txt">
      <span class="pill pill-dark">${esc(f.eyebrow)}</span>
      <h1 class="playfair">${esc(f.h1[0])} <em>${esc(f.h1[1])}</em></h1>
      <p class="sub">${esc(f.desc)}</p>
    </div>
    ${photo}
  </div>
</section>`;
}
function head(f, extraCss = '') {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(f.title)} | The Intentional Tea</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="${esc(f.meta)}">
  <link rel="icon" type="image/png" href="/images/favicon.png">
  <link rel="preload" href="/fonts/lora-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/intake/intake.css">${extraCss}
    <!-- Analytics + Pinterest tag load only after cookie consent (consent.js) -->
    <script src="/consent.js" defer></script>
    <script src="/a11y.js" defer></script>
</head>
<body>
<a href="#main-content" class="skip-link">Skip to content</a>
`;
}
function header(nav) {
  let h = HEADER.replace(/ style="color:#9B4F4A;"/g, '');
  const href = nav === 'shop' ? '/shop' : '/services';
  return h.replace(`<a href="${href}" class="header-link">`, `<a href="${href}" class="header-link" style="color:#9B4F4A;" aria-current="page">`);
}

const written = [];
for (const f of FORMS) {
  const file = `${R}/${f.dir}/index.html`; const old = fs.readFileSync(file, 'utf8');
  const photo = old.match(/<figure class="ph">[\s\S]*?<\/figure>/)[0];
  const done = old.match(/<div class="done"[\s\S]*?<\/div>/)[0].replace('<p>Got it. ', '<p>');
  const lede = old.match(/<p class="lede">[\s\S]*?<\/p>/)[0].replace('So I know who this is from. ', '');
  const btn = old.match(/<button type="submit" class="btn">[^<]*<\/button>/)[0];
  const fine = old.match(/<p class="fine">[^<]*<\/p>/)[0];
  uid = 0;
  const contactLast = f.kind === 'quote';
  const main = contactLast ? f.q.filter((x) => !x.c && x.q !== 'How did you hear about this?') : f.q;
  const tail = contactLast ? f.q.filter((x) => x.c || x.q === 'How did you hear about this?') : [];
  const bandFields = contactLast
    ? tail.map((x) => x.c
      ? `        <div class="fld"><label class="fld-l" for="f-${x.c}">${esc(x.q)} <span class="req">(required)</span></label><input type="${x.c === 'email' ? 'email' : 'text'}" id="f-${x.c}" name="${x.c}" required aria-required="true" aria-describedby="f-${x.c}-err" autocomplete="${{ name: 'name', business: 'organization', email: 'email' }[x.c]}"><p class="fld-err" id="f-${x.c}-err"></p></div>`
      : `        <div class="fld q" data-q="${esc(x.q)}"><label class="fld-l" for="q-heard">${esc(x.q)}</label><input type="text" id="q-heard" name="heard"></div>`).join('\n')
    : '';
  const html = head(f) + header(f.nav) + '\n\n' + hero(f, photo) + '\n\n' + MARQUEE + `

<main id="main-content">
  ${done}

  <form class="f-notion" data-guard data-kind="${f.kind}" data-service="${f.service}" data-service-name="${esc(f.serviceName)}" novalidate>
    <div class="stack">
${cards(main, false)}
    <section class="band">
      <div>
        ${lede}
      </div>
      <div class="fields">
${bandFields}
        <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        ${btn}
        ${fine}
        <p class="err" role="alert"></p>
      </div>
    </section>
    </div>
  </form>
</main>

${FOOTER}

<script src="/form-guard.js"></script>
<script src="/intake/intake.js"></script>
<script src="/events.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(file, html); written.push(f.dir);
}
// astrology: hand-designed since 2 Dec 2026 (her ~4:40pm call, "This page should be its own design"); this script must not
// overwrite intake/astrology/index.html. Set BUILD_ASTRO=1 only to regenerate the old template on purpose.
if (process.env.BUILD_ASTRO === '1') { // astrology
  const f = ASTRO; const file = `${R}/${f.dir}/index.html`; const old = fs.readFileSync(file, 'utf8');
  const photo = '<figure class="ph ph-sm"><img src="/images/suite/form-astro.webp" width="720" height="540" alt="A desk with an open journal and a laptop in warm light" fetchpriority="high"></figure>';
  // the site's editor-passed astrology words (privacy notice, confirmation, delivery line), kept as they were on the 20 Nov page
  const notice = '<p class="lede">Your privacy. Your birth details and answers are used only to write your report. They are stored in my private Notion workspace and emailed to me, handled by the services listed in the <a href="/privacy.html" style="color:#E2C0B9;text-decoration:underline;">privacy policy</a>, kept for 12 months after delivery, and then deleted. They are never sold or used for marketing. Share only what you are comfortable sharing. You can ask for a copy or for deletion any time at theintentionaltea@gmail.com.</p>';
  const done = `<div class="done" role="status" aria-live="polite" tabindex="-1">\n    <span class="pill pill-blush">Intake received</span>\n    <h2 class="lora-italic">It's in.</h2>\n    <p>Your intake came through and your report is in the queue. A confirmation is on its way to your inbox, and your report arrives as a PDF within 5 to 7 business days.</p>\n    <p>Questions? Reply to that email, or write to theintentionaltea@gmail.com.</p>\n    <a class="btn" href="/shop" style="text-decoration:none;display:inline-block;">Back to the site</a>\n  </div>`;
  const small = '<p class="fine">You\'ll get a confirmation email right away. Your report arrives within 5 to 7 business days.</p>';
  void old;
  const html = head(f) + header(f.nav) + '\n\n' + hero(f, photo) + '\n\n' + MARQUEE + `

<main id="main-content">
  ${done}

  <form id="astro-form" class="f-notion" data-guard novalidate>
    <div class="stack">
${cards(f.q, true)}
    <section class="band">
      <div>
        ${notice}
      </div>
      <div class="fields">
        <div class="hp" aria-hidden="true"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <button type="submit" class="btn">Send my intake</button>
        ${small}
        <p class="err" role="alert"></p>
      </div>
    </section>
    </div>
  </form>
</main>

${FOOTER}

<script src="/form-guard.js"></script>
<script src="/intake/astrology/astro-intake.js"></script>
<script src="/events.js" defer></script>
</body>
</html>
`;
  fs.writeFileSync(file, html); written.push(f.dir);
}
console.log('written', written.join(', '));
