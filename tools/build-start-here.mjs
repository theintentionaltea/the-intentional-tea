// The Start Here guides (3 Dec 2026, rebuilt after her 0/10 call, MISTAKES-LOG -104).
//
// ONE professional reference, recreated and measured: MARA Design Co., "Client Welcome Guide Template" (The Ellis Collection),
// page "Let's get started / Project Prep Checklist"  https://creativemarket.com/maradesignco/292294499-Client-Welcome-Guide-Template
// Saved: D:/HQ-research/start-here-refs-2026-12-03/ (REFERENCES.md has the measurements and the other candidates).
//
// The reference page is US Letter LANDSCAPE (measured 1.293:1), so every guide is too: 11 x 8.5 in = 1056 x 816 CSS px.
// Its grid, measured and scaled to 1056 px (factor 0.7765 from the 1360 px measuring crop):
//   eyebrow (tracked sans caps) top 53 · title (light serif caps, cap height 41) cap top 103 · full-bleed hairline at 214
//   intro row 214-357, text centred, 3 lines at a 24 px pitch · full-bleed hairline at 357 · centre hairline x 528, 357 to the foot
//   left cell: checklist, square box at x 81, text at x 106, first line 63 below the rule, 21 px line pitch, 22 px between items,
//              a small serif note 62 px off the foot · right cell: one photo 437 x 370 at x 574, y 404 (inset about 46 all round)
// Her calls applied: PDFs, one page each; no photo header, no black bar; far fewer words; pink as an accent only (the boxes and the
// link underline); palette #1a1a1a / #FAF7F2 / #E2C0B9 / #7A5C53 / #C99B92; Lora upright (never italic) + Instrument Sans;
// "The Intentional Tea" one line, one colour. The reference's italic note is set in Lora upright.
//
// THE SET (her 3 Dec call 33: most guides are shared; the Astrology Report is individual; the Life Reset card exists because the
// file is too big to download). Six guides; the five website PDFs are the same documents under their site names.
// Run with the preview server up on :8080:   node tools/build-start-here.mjs
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';
import { icon } from './start-here-icons.mjs';

// which drawn stickers go with which guide: hero[0] is the ONE header icon (her 3 Dec calls: one, not three; line icons, not stickers), then one per step (same order as items)
const ART = {
  shared: { hero: ['ipad', 'book', 'sparkle'], icons: ['folder', 'plus', 'book', 'share', 'laptop'] },
  planner: { hero: ['calendar', 'ipad', 'sparkle'], icons: ['folder', 'plus', 'tabs', 'share', 'sticker'] },
  'planner-2027': { hero: ['calendar', 'ipad', 'sparkle'], icons: ['folder', 'plus', 'tabs', 'share', 'sticker'] },
  stickers: { hero: ['sticker', 'star', 'ipad'], icons: ['zip', 'star', 'plus', 'import', 'image', 'folder'] },
  'life-reset': { hero: ['book', 'teacup', 'sparkle'], icons: ['ipad', 'laptop', 'receipt'] },
  astrology: { hero: ['moon', 'sparkle', 'butterfly'], icons: ['calendar', 'clock', 'pin', 'check'] },
  collection: { hero: ['moon', 'book', 'calendar'], icons: ['moon', 'book', 'calendar', 'sticker'] },
};

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = resolve(ROOT, 'deliverables');
const SUITE = resolve(ROOT, 'deliverables/suite');
const SHOTS = resolve(ROOT, 'deliverables/preview/suite');
mkdirSync(SUITE, { recursive: true }); mkdirSync(SHOTS, { recursive: true });

const MAIL = 'hello@theintentionaltea.com'; // 4 Dec 2026: hello@ is the main address (her calls 83 + 90); was theintentionaltea@gmail.com
const EMAIL = `<a href="mailto:${MAIL}">${MAIL}</a>`;
const SITE_INTAKE = 'https://theintentionaltea.com/intake/astrology/';
const NOTION_INTAKE = 'https://insidious-ski-77b.notion.site/274db7e3cb1843ceb8e1864ebbaa9606?pvs=105';
const DRIVE = 'https://drive.google.com/uc?export=download&amp;id=12YP3fAC-9A7j6oUZFQ9bJT-ch8GYsOn7';
const IMG = (n) => `/images/shop/${n}-1200.webp`;

// Words: each guide's own facts from its 1 Dec editor-checked card, cut down. Nothing added.
const guides = [
  { key: 'shared', site: 'start-here-templates', final: 'how-to-open',
    serves: ['Essential Planning Templates', 'Business Planning Templates', 'Astrology Basics Booklet', 'Idea to Income', 'Open For Business', 'Built to Run', 'The Intentional Business Build (the three workbooks)'],
    eyebrow: 'Start here · your new download', title: 'You’re all set.',
    intro: 'Your file is a PDF. Open it in GoodNotes on your iPad, or in the PDF app you already use on your computer. A zip, like the Business Build, opens with one tap in the iPad Files app: import the PDFs inside, never the zip.',
    items: ['Save the PDF to the Files app on your iPad', 'Open GoodNotes, tap + and choose “Import”', 'Pick your file. It opens as a new notebook',
      'Notability or another app? In Files, long-press the PDF, tap “Share” and choose it',
      'On a computer, open it in Acrobat, or Preview on a Mac. Type into it, write on it or print it'],
    note: `Questions about setup? ${EMAIL}`,
    photos: ['astrology-basics', 'essential-templates', 'business-templates', 'business-build-bundle'] },

  { key: 'planner', site: 'start-here-planner', final: 'start-here-planner',
    replaces: ['start-here-financial.pdf'],
    serves: ['The Intentional Calendar & Life Planner', 'The Intentional Financial Planner'],
    eyebrow: 'Start here · your planner', title: 'You’re all set.',
    intro: 'Your download has two planners: one starts the week on Monday, the other on Sunday. Use the one that fits; you never need both. Every tab and index entry is a link, and an undated planner never expires: reimport the same file for a fresh start.',
    items: ['Save the PDF to the Files app on your iPad', 'Open GoodNotes, tap + and choose “Import”', 'Pick your file. GoodNotes makes it a new notebook',
      'Notability or another app? In Files, long-press the PDF, tap “Share” and choose it',
      'Your bonus sticker book is a zip with its own Start Here card. The Calendar & Life Planner comes with Warm Neutral (on Etsy, open zip 1 of 2), the Financial Planner with Essential'],
    // 3 Dec night: a real link (was <b>, underlined by .note b but not clickable); same styling via .note a
    note: 'Tag me if you share it. <a href="https://www.instagram.com/theintentionaltea/">@theintentionaltea</a>',
    photos: ['calendar'] },

  // 3 Dec night: the 2027 dated editions' card = the planner card with two lines changed (no undated claim in the intro; 2027 names in step 05).
  // Bonus stickers per ship-manifest held2027: Calendar 2027 = Warm Neutral (2 zips on Etsy), Financial 2027 = Essential. Final Products only (no site page sells 2027).
  { key: 'planner-2027', final: 'start-here-planner-2027',
    replaces: ['how-to-open-2027.pdf'],
    serves: ['The Intentional Calendar & Life Planner 2027', 'The Intentional Financial Planner 2027'],
    eyebrow: 'Start here · your planner', title: 'You’re all set.',
    intro: 'Your download has two planners: one starts the week on Monday, the other on Sunday. Use the one that fits; you never need both. Every tab and index entry is a link, and every month of 2027 is already set up.',
    items: ['Save the PDF to the Files app on your iPad', 'Open GoodNotes, tap + and choose “Import”', 'Pick your file. GoodNotes makes it a new notebook',
      'Notability or another app? In Files, long-press the PDF, tap “Share” and choose it',
      // the two 2027 product names never break across lines (no-break spaces inside each name)
      'Your bonus sticker book is a zip with its own Start Here card. The Calendar & Life Planner 2027 comes with Warm Neutral (on Etsy, open zip 1 of 2), the Financial Planner 2027 with Essential'],
    note: 'Tag me if you share it. <a href="https://www.instagram.com/theintentionaltea/">@theintentionaltea</a>',
    photos: ['calendar'] },

  { key: 'stickers', site: 'start-here-stickers', final: 'start-here-stickers',
    serves: ['The Warm Neutral Sticker Book', 'The Pastel Sticker Book', 'The Dark Sticker Book', 'The Essential Sticker Book'],
    eyebrow: 'Start here · your sticker book', title: 'You’re all set.', steps: 'How to add them',
    intro: 'Your stickers are PNGs with transparent backgrounds, so they sit on any page color. Save them to a GoodNotes collection once and they open from inside any notebook.',
    items: ['Tap the zip once in your Files app to open it', 'In any GoodNotes notebook, tap the Elements tool (the star icon)', 'Tap + at the end of your collections and name a new one',
      'Tap “Import from…” and pick your stickers in the Individual Stickers folder',
      'One at a time, or in Notability? Insert it as an image from Files',
      'Warm Neutral on Etsy comes as two zips: 1 of 2 holds the book and full sheets, 2 of 2 the single PNGs. Open both'],
    note: `Questions about setup? ${EMAIL}`,
    photos: ['warm-neutral-stickers', 'pastel-stickers', 'dark-stickers', 'essential-stickers'] },

  { key: 'life-reset', site: 'start-here-life-reset', final: 'Intentional_Life_Reset_Download',
    serves: ['The Intentional Life Reset (its backup download card: the file is too big for a direct download)'],
    eyebrow: 'Start here · the Intentional Life Reset', title: 'You’re all set.', steps: 'How to open it',
    intro: 'Your Life Reset PDF came with your order. This card is your backup if it ever goes missing or won’t open.',
    button: ['Download a backup copy', DRIVE], buttonNote: 'Won’t start? Right-click and choose “Save As.”',
    items: ['On an iPad, save it to Files, long-press it, tap “Share” and open it in GoodNotes, Notability or Acrobat',
      'On a computer, open it in Acrobat, or Preview on a Mac. Print it, or work through it on screen',
      'Can’t find your download? On Etsy, go to You, then Purchases and reviews, and tap Download Files. On Gumroad, open your receipt email and tap “View content.”'],
    note: `For your personal use, so please don’t share the file or the link. Questions? ${EMAIL}`,
    photos: ['life-reset'] },

  { key: 'astrology', site: 'start-here-astrology', final: 'Start_Here_Astrology_Report_Intake', intake: true,
    serves: ['The Intentional Astrology Report (individual: the birth-details intake)'],
    eyebrow: 'Start here · the Intentional Astrology Report', title: 'It’s on its way.', steps: 'What the form asks for',
    intro: 'Your report is made for you. Before I can begin, I need a few birth details.',
    button: ['Complete the intake form', '{INTAKE}'],
    items: ['Your full birth date: month, day and year', 'Your exact birth time. Check your birth certificate if you’re unsure: the more exact, the more accurate your report',
      'Your birth city and country', 'Submit the form. Your report arrives in 5-7 business days, at the email you used at checkout'],
    note: `Questions? ${EMAIL}. I’ll reply within 48 hours.`,
    photos: ['astrology-report'] },

  { key: 'collection', final: 'Start_Here_The_Intentional_Collection', intake: true,
    serves: ['The Intentional Collection (routes the buyer to its three parts and the intake form)'],
    eyebrow: 'Start here · the Intentional Collection', title: 'You’re all set.', steps: 'What you have, in order',
    intro: 'Here is what you have, and the order to use it in. On Etsy, your files are under You, then Purchases and reviews, then Download Files. A zip opens with one tap in the iPad Files app (double-click on a Mac, Extract All on Windows): import the PDFs inside, never the zip.',
    button: ['Complete the intake form', '{INTAKE}'],
    items: ['Your report: send your birth date, exact birth time and birth city through the form. It arrives by email in 5-7 business days',
      'The Life Reset: one PDF, 81 pages, 12 modules. Work through it while you wait',
      'The Calendar & Life Planner: open its zip for the Monday and Sunday PDFs and its own Start Here card',
      'Your bonus stickers: the Warm Neutral Sticker Book. Zip 1 of 2 holds the book and sheets, 2 of 2 the single PNGs'],
    note: `Questions about setup? ${EMAIL}`,
    photos: ['intentional-collection'] },
];

const CSS = `
/* static instances (Google Fonts, OFL) so the PDF embeds real TrueType fonts; the site's variable woff2 prints as Type 3 outlines */
@font-face { font-family: 'Lora'; src: url('/fonts/static/Lora-Medium.ttf') format('truetype'); font-weight: 500; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('/fonts/static/InstrumentSans-Regular.ttf') format('truetype'); font-weight: 400; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('/fonts/static/InstrumentSans-Medium.ttf') format('truetype'); font-weight: 500; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('/fonts/static/InstrumentSans-SemiBold.ttf') format('truetype'); font-weight: 600; font-style: normal; }
@page { size: 8.5in 11in; margin: 0; }
:root { --ink: #1a1a1a; --text: #2D2826; --taupe: #7A5C53; --pink: #C99B92; --blush: #E2C0B9; --cream: #FAF7F2; --sand: #F3EDE6; --rule: rgba(26,26,26,.14); }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #E9E2DA; }
body { font-family: 'Instrument Sans', sans-serif; color: var(--text); -webkit-print-color-adjust: exact; print-color-adjust: exact; -webkit-font-smoothing: antialiased; }
@media screen { body { padding: 40px 0; } .page { box-shadow: 0 24px 60px -34px rgba(26,26,26,.45); } }
@media print { html, body { background: var(--cream); } body { padding: 0; } }
a { color: inherit; }
/* 3 Dec (her calls): regular PDF size, US Letter PORTRAIT 8.5 x 11 in = 816 x 1056 CSS px; instructions first, no product pictures;
   fine line icons (tools/start-here-icons.mjs) carry the look: one large on the blush circle in the sand header, one in a hairline ring beside every step */
.page { position: relative; width: 816px; height: 1056px; margin: 0 auto; background: var(--cream); overflow: hidden; display: flex; flex-direction: column; }
.hero { position: relative; background: var(--sand); padding: 62px 56px 50px 64px; display: grid; grid-template-columns: 1fr 248px; column-gap: 30px; align-items: center; border-bottom: 1px solid rgba(26,26,26,.1); }
.eyebrow { white-space: nowrap; font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--taupe); }
h1 { margin-top: 14px; font-family: 'Lora', serif; font-weight: 500; font-size: 52px; line-height: 58px; letter-spacing: -.02em; color: var(--ink); font-variant-numeric: lining-nums; }
.intro { margin-top: 18px; }
.intro p { font-size: 15px; line-height: 24px; color: var(--text); text-wrap: pretty; }
.cluster { position: relative; width: 248px; height: 232px; }
.cluster::before { content: ''; position: absolute; left: 26px; top: 20px; width: 196px; height: 196px; border-radius: 50%; background: var(--blush); opacity: .42; }
/* line icons (3 Dec): one hairline weight; filled with the ground they sit on */
.ico { display: block; overflow: visible; }
.ico * { stroke: var(--ic, #1a1a1a) !important; stroke-width: var(--iw, 2.6) !important; fill: var(--ib, #FAF7F2) !important; stroke-linejoin: round; stroke-linecap: round; }
.ico [fill="none"] { fill: none !important; }
.cluster .hero-ico { position: absolute; left: 62px; top: 56px; --iw: 0.95; --ib: #E2C0B9; }
.body { flex: 1; padding: 38px 64px 0; display: flex; flex-direction: column; }
.label { display: flex; align-items: center; gap: 16px; font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: var(--taupe); }
.label::after { content: ''; flex: 1; height: 1px; background: rgba(26,26,26,.2); }
.btnrow { margin-bottom: 30px; display: flex; align-items: center; gap: 18px; }
.btn { display: inline-flex; align-items: center; justify-content: center; height: 46px; padding: 0 30px; background: var(--ink); text-decoration: none; font-size: 11px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--cream); white-space: nowrap; }
.btnrow small { font-size: 12.5px; line-height: 18px; color: var(--taupe); }
.list { list-style: none; counter-reset: step; margin-top: 8px; }
.ico-wrap { width: 50px; height: 50px; border-radius: 50%; border: 1px solid rgba(26,26,26,.16); display: flex; align-items: center; justify-content: center; }
.list li { counter-increment: step; display: grid; grid-template-columns: 50px 1fr; column-gap: 24px; align-items: center; padding: var(--pad, 11px) 0; border-bottom: 1px solid var(--rule); font-size: 15px; line-height: 22px; color: var(--text); text-wrap: pretty; }
.list li:last-child { border-bottom: 0; }
.list .t { display: block; }
.list .t::before { content: 'Step ' counter(step, decimal-leading-zero); display: block; margin-bottom: 3px; font-size: 10.5px; line-height: 14px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: #9A6E64; }
.note { position: relative; margin-top: auto; margin-bottom: 30px; background: var(--ink); color: var(--cream); padding: 22px 28px 22px 92px; font-family: 'Lora', serif; font-weight: 500; font-size: 15px; line-height: 22px; text-wrap: balance; }
.note .note-ico { position: absolute; left: 32px; top: 50%; transform: translateY(-50%); --ic: #E2C0B9; --ib: #1a1a1a; --iw: 2.4; }
.note a, .note b { font-weight: 500; color: var(--blush); text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
.foot { padding: 0 64px 30px; display: flex; justify-content: center; }
.foot img { height: 28px; width: auto; display: block; }
`;

// line-break glue (design-qa rules): a function word never ends a line, "1 of 2" and "5-7 business days" stay whole,
// and the last two words of a 4+ word block stay together so no word sits alone on the last line.
const FUNC = 'a an the of to in on for and or but nor so yet is are was were be been am at by with as from into onto then than if it its your you my me i our their this that these those any each every no not'.split(' ');
const NB = '\u00A0';
const FW = new RegExp('(^|[\\s\\u00A0])(' + FUNC.join('|') + ') (?=\\S)', 'gi');
const PHRASES = ['Individual Stickers', 'Elements tool', 'View content', 'Import from…', 'receipt email', 'Extract All', 'Download Files', 'Start Here', 'Save As', 'Warm Neutral', 'Sticker Book', 'Files app', 'New Collection', 'Add Images', 'Life Reset', 'Purchases and reviews'];
const glueText = (t) => PHRASES.reduce((o, p) => o.split(p).join(p.replaceAll(' ', NB)), t)
  .replace(/(\d) (of|to) (\d)/g, '$1' + NB + '$2' + NB + '$3').replace(/(\d) (business|pages|modules|sheets|stickers|hours)/g, '$1' + NB + '$2')
  .replace(FW, '$1$2' + NB).replace(FW, '$1$2' + NB);
const glueEnd = (t) => (t.replace(/<[^>]+>/g, '').trim().split(/\s+/).length >= 4 ? t.replace(/ ([^ <>]+)$/, NB + '$1') : t);
const glue = (html) => glueEnd(html.replace(/(^|>)([^<]+)/g, (m, x, txt) => x + glueText(txt)));

const page = (g, intake, pad = 11, A = ART[g.key]) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Start Here | The Intentional Tea</title>
<meta name="robots" content="noindex">
<style>${CSS}</style>
</head>
<body>
<main class="page" style="--pad:${pad}px">
  <header class="hero">
    <div><p class="eyebrow">${g.eyebrow}</p><h1>${g.title}</h1><div class="intro"><p>${glue(g.intro)}</p></div></div>
    <div class="cluster">${icon(A.hero[0], 124, 'hero-ico')}</div>
  </header>
  <section class="body">
    ${g.button ? `<div class="btnrow"><a class="btn" href="${g.button[1].replace('{INTAKE}', intake)}">${g.button[0]}</a>${g.buttonNote ? `<small>${glue(g.buttonNote)}</small>` : ''}</div>` : ''}
    <p class="label">${g.steps || 'How to open it'}</p>
    <ol class="list">${g.items.map((x, i) => `<li><span class="ico-wrap">${icon(A.icons[i], 28)}</span><span class="t">${glue(x)}</span></li>`).join('')}</ol>
    <p class="note">${icon('mail', 30, 'note-ico')}${glue(g.note)}</p>
  </section>
  <footer class="foot"><img src="/images/logo-label.webp" alt="The Intentional Tea"></footer>
</main>
</body>
</html>
`;

// every output: the website copy (site name) and the Final Products copy (suite/final-<name>)
// --only planner,planner-2027 rebuilds just those guides (the others' PDFs stay byte for byte); their earlier report rows are kept in _build.json
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
const outs = [];
for (const g of guides) {
  if (ONLY && !ONLY.includes(g.key)) continue;
  if (g.site) outs.push({ g, dir: SITE, name: g.site, url: `deliverables/${g.site}`, intake: SITE_INTAKE, label: `Website · ${g.site}.pdf` });
  outs.push({ g, dir: SUITE, name: `final-${g.final}`, url: `deliverables/suite/final-${g.final}`, intake: NOTION_INTAKE, label: `Final Products · ${g.final}.pdf` });
}

const browser = await puppeteer.launch();
const tab = await browser.newPage();
await tab.setViewport({ width: 816, height: 1056, deviceScaleFactor: 2 });
const report = [];
for (const o of outs) {
  writeFileSync(resolve(o.dir, `${o.name}.html`), page(o.g, o.intake));
  await tab.goto(`http://localhost:8080/${o.url}.html`, { waitUntil: 'networkidle0' });
  await tab.evaluate(() => document.fonts.ready);
  const spare = await tab.evaluate(() => document.querySelector('.note').getBoundingClientRect().top - document.querySelector('.list').getBoundingClientRect().bottom);
  const pad = Math.round(Math.min(26, 11 + Math.max(0, spare - 44) / (2 * o.g.items.length)));
  writeFileSync(resolve(o.dir, `${o.name}.html`), page(o.g, o.intake, pad));
  await tab.goto(`http://localhost:8080/${o.url}.html`, { waitUntil: 'networkidle0' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.addStyleTag({ content: 'body{padding:0!important}.page{box-shadow:none!important}' });
  const m0 = 0; const m = await tab.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
    const list = r('.list'); const note = r('.note'); const intro = r('.intro p');
    return { listBottom: list.bottom, noteTop: note.top, gap: note.top - list.bottom, intro, h1: r('h1'),
      imgs: [...document.images].map((i) => ({ src: i.src.split('/').pop(), ok: i.complete && i.naturalWidth > 0 })) };
  });
  report.push({ guide: o.label, ...m });
  await tab.screenshot({ path: resolve(SHOTS, `${o.name}.png`), clip: { x: 0, y: 0, width: 816, height: 1056 } });
  await tab.emulateMediaType('print');
  await tab.pdf({ path: resolve(o.dir, `${o.name}.pdf`), width: '8.5in', height: '11in', printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await tab.emulateMediaType('screen');
}
await browser.close();
const kept = ONLY && existsSync(resolve(SHOTS, '_build.json')) ? JSON.parse(readFileSync(resolve(SHOTS, '_build.json'), 'utf8')).report.filter((r) => !report.some((n) => n.guide === r.guide)) : [];
writeFileSync(resolve(SHOTS, '_build.json'), JSON.stringify({ guides: guides.map((g) => ({ final: g.final + '.pdf', site: g.site ? g.site + '.pdf' : null, replaces: g.replaces || [], serves: g.serves })), report: [...kept, ...report] }, null, 1));
for (const r of report) console.log(r.guide.padEnd(56), 'list->note gap', r.gap, r.gap < 24 ? 'TOO TIGHT' : '', r.imgs.filter((i) => !i.ok).length ? 'IMG MISSING' : '');
