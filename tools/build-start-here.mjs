// Builds all five Start Here guides from ONE template (her 2 Dec call: every Start Here cohesive, no black
// box at the top, fewer words, the product's own image). One Letter page each.
// Run with the preview server up: node tools/build-start-here.mjs
import { writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'deliverables');

const I = (d) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ico = {
  save: I('<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>'),
  plus: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'),
  file: I('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
  book: I('<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>'),
  folder: I('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  find: I('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'),
  share: I('<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>'),
  check: I('<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>'),
  pen: I('<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>'),
  print: I('<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7z"/>'),
  screen: I('<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>'),
  smile: I('<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5"/>'),
  image: I('<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 5-4 3 2.5 3-3 4 4"/>'),
  resize: I('<path d="M5 9V5h4M19 15v4h-4M5 5l5 5M19 19l-5-5"/>'),
  tag: I('<path d="M4 4h7l9 9-7 7-9-9z"/><circle cx="8.5" cy="8.5" r="1.2"/>'),
  cal: I('<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
  clock: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  pin: I('<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>'),
  mail: I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m21 8-8 5.2a1.9 1.9 0 0 1-2 0L3 8"/>'),
  star: I('<path d="M12 4l2.3 5 5.2.6-3.9 3.6 1.1 5.3L12 15.8 7.300 18.5l1.100-5.300L4.500 9.600l5.200-.600z"/>'),
  heart: I('<path d="M12 20s-7.5-4.600-7.500-10A4.300 4.300 0 0 1 12 7.400 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>'),
  tablet: I('<rect x="5" y="2.500" width="14" height="19" rx="2.500"/><path d="M11 18.500h2"/>'),
  lock: I('<rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'),
};

const gnDirect = [['save', 'Save the PDF to your iPad'], ['plus', 'Open GoodNotes and tap the + icon'], ['file', 'Select “Import” and choose your file'], ['book', 'GoodNotes makes it a new notebook']];
const gnFiles = [['folder', 'Save the PDF to your Files app'], ['find', 'Open Files and find it'], ['share', 'Long-press it and tap “Share”'], ['check', 'Choose GoodNotes']];
const otherApp = ['tablet', '<b>Notability or another PDF app?</b> In Files, long-press the PDF, tap Share, then choose your app.'];
const tagMe = ['heart', 'Tag me if you share it. <b>@theintentionaltea</b>'];
const help = ['mail', 'Questions? <b>theintentionaltea@gmail.com</b>'];

const guides = [
  { slug: 'planner', product: 'The Intentional Calendar & Life Planner', img: 'calendar.webp', alt: 'The Intentional Calendar and Life Planner cover on an iPad',
    h1: 'You’re all set. Let’s get you in.', sub: 'Two ways to open your planner in GoodNotes. Pick one.',
    panels: [{ cap: 'Method 01', title: 'Direct import', steps: gnDirect }, { cap: 'Method 02', title: 'Files app', steps: gnFiles }],
    strips: [otherApp],
    feats: [
      { fig: 'weeks', title: 'Two files, one planner.', p: 'One starts the week on Monday, the other on Sunday. Use the one that fits. You never need both.' },
      { fig: 'years', title: 'Yours, year after year.', p: 'It’s undated, so it never expires. Reimport the same file for a fresh start.' },
    ],
    close: tagMe },
  { slug: 'templates', roomy: 2, product: 'Planning Templates', img: 'essential-templates.webp', alt: 'Essential Planning Templates shown on iPads',
    h1: 'You’re all set. Let’s get you in.', sub: 'Two ways to open your templates in GoodNotes. Pick one.',
    panels: [{ cap: 'Method 01', title: 'Direct import', steps: gnDirect }, { cap: 'Method 02', title: 'Files app', steps: gnFiles }],
    strips: [otherApp], close: help },
  { slug: 'stickers', product: 'Your Sticker Book', img: 'warm-neutral-stickers.webp', alt: 'The Warm Neutral Sticker Book pages shown on iPads',
    h1: 'You’re all set. Let’s add your stickers.', sub: 'Two ways to use them in GoodNotes. Method 01 keeps them in your library.',
    panels: [
      { cap: 'Method 01', title: 'Sticker library', steps: [['folder', 'Save the PNGs to your Files app'], ['book', 'Open any GoodNotes notebook'], ['smile', 'Tap the sticker icon'], ['plus', 'Tap + and “New Collection”'], ['tag', 'Name it, then “Add Images”'], ['check', 'Select your stickers from Files']] },
      { cap: 'Method 02', title: 'Insert as image', steps: [['folder', 'Save the PNGs to your Files app'], ['book', 'Open your GoodNotes notebook'], ['plus', 'Tap the Insert icon'], ['image', 'Choose “Image” and pick a sticker'], ['resize', 'Resize and place it on the page']] },
    ],
    strips: [['tablet', '<b>Using Notability?</b> Add each sticker as an image from Files, then resize and place it.'], ['star', '<b>Good to know:</b> the PNGs have transparent backgrounds, so they sit on any page color.']],
    close: help },
  { slug: 'life-reset', roomy: 1, product: 'The Intentional Life Reset', img: 'life-reset.webp', alt: 'The Intentional Life Reset cover on an iPad',
    h1: 'You’re all set. Your reset starts here.', sub: 'Open it on your iPad or your computer, whichever you’ll actually use.',
    panels: [
      { cap: 'iPad or iPhone', title: 'In a notes app', steps: [['folder', 'Save the PDF to your Files app'], ['share', 'Long-press it and tap “Share”'], ['book', 'Open in GoodNotes, Notability or Acrobat'], ['pen', 'Write, type or print as you go']] },
      { cap: 'Desktop', title: 'On your computer', steps: [['save', 'Save the PDF to your computer'], ['screen', 'Open in Acrobat or Preview (Mac)'], ['print', 'Print it, or work through it on screen']] },
    ],
    strips: [
      ['find', '<b>Where is my download?</b> Etsy: You, Purchases and reviews, Download Files. Gumroad: your receipt email.'],
      ['lock', '<b>For your personal use.</b> Please don’t share the file or the download link.'],
    ],
    button: ['Download a backup copy', 'https://drive.google.com/uc?export=download&amp;id=12YP3fAC-9A7j6oUZFQ9bJT-ch8GYsOn7'],
    close: help },
  { slug: 'astrology', roomy: 2, product: 'The Intentional Astrology Report', img: 'astrology-report.webp', alt: 'The Intentional Astrology Report cover on an iPad',
    h1: 'It’s on its way. Your report is being made.', sub: 'One thing I need from you first: your birth details.',
    panels: [
      { cap: 'Step 01', title: 'Fill in your intake form', steps: [['cal', 'Full birth date'], ['clock', 'Exact birth time (check your birth certificate)'], ['pin', 'Birth city and country']] },
      { cap: 'Step 02', title: 'Wait for your report', steps: [['check', 'Submit the form'], ['mail', 'Your report arrives by email'], ['clock', '5-7 business days, to your checkout email']] },
    ],
    button: ['Complete the intake form', 'https://theintentionaltea.com/intake/astrology/'],
    strips: [['star', '<b>The more exact your birth time,</b> the more accurate your report.']],
    close: ['mail', 'Questions? <b>theintentionaltea@gmail.com</b>. I reply within 48 hours.'] },
];

const figs = {
  weeks: `<div class="weeks"><div class="wk"><p class="lab">Monday</p><div class="row"><i class="on">M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i><i>S</i></div></div><span class="or">or</span><div class="wk"><p class="lab">Sunday</p><div class="row"><i class="on">S</i><i>M</i><i>T</i><i>W</i><i>T</i><i>F</i><i>S</i></div></div></div>`,
  years: `<div class="years"><span class="y">2026</span><span class="ar"></span><span class="y">2027</span><span class="ar"></span><span class="dot"></span></div>`,
};

const CSS = `
@font-face { font-family: 'Lora'; src: url('../fonts/lora-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('../fonts/instrument-sans-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #E9E2DA; }
body { font-family: 'Instrument Sans', sans-serif; color: #2D2826; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 816px; height: 1056px; margin: 0 auto; background: #fff; padding: 48px 56px 30px; display: flex; flex-direction: column; overflow: hidden; }
.page > * { flex: none; }
@media screen { body { padding: 32px 0; } .page { box-shadow: 0 20px 50px -30px rgba(0,0,0,.35); } }
@media print { html, body { background: #fff; } body { padding: 0; } }
.cap { font-size: 9px; font-weight: 700; letter-spacing: .26em; text-transform: uppercase; }
.serif { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; color: #1a1a1a; }

/* top: words on the left, the product's own cover on the right; the cover takes the height the guide has spare */
.page { justify-content: space-between; }
.head { display: grid; grid-template-columns: minmax(0, 1fr) var(--fig, 290px); gap: 40px; align-items: start; height: var(--fig, 290px); }
.head .cap { color: #1a1a1a; font-size: 14px; letter-spacing: .32em; line-height: 1; display: inline-block; padding-bottom: 12px; border-bottom: 3px solid #E2C0B9; }
.head .prod { font-size: 13px; font-weight: 600; color: rgba(26,26,26,.7); margin-top: 18px; }
.head h1 { font-size: 34px; line-height: 1.14; margin-top: 12px; text-wrap: balance; }
.head .sub { font-size: 14px; line-height: 1.5; color: rgba(45,40,38,.8); margin-top: 12px; text-wrap: balance; }
.head figure { width: var(--fig, 290px); height: var(--fig, 290px); border-radius: 6px; overflow: hidden; background: #E7DFD6; }
.head img { display: block; width: 100%; height: 100%; object-fit: cover; }
.btn { display: inline-block; margin-top: 16px; background: #1a1a1a; color: #fff; text-decoration: none; padding: 12px 22px; border-radius: 6px; font-size: 9px; font-weight: 700; letter-spacing: .24em; text-transform: uppercase; }

.grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; margin-top: 22px; }
.method { background: #FAF7F2; border: 1px solid #E6DDD3; padding: 20px 24px; }
.method .cap { color: rgba(26,26,26,.6); }
.method h2 { font-size: 21px; line-height: 1.2; margin-top: 5px; }
.steps { list-style: none; margin-top: 14px; position: relative; }
.steps::before { content: ''; position: absolute; left: 21.5px; top: 22px; bottom: 22px; width: 1px; background: #D8CFC6; }
.steps li { display: grid; grid-template-columns: 44px 1fr; gap: 14px; align-items: center; min-height: 44px; position: relative; }
.steps li + li { margin-top: 9px; }
.disc { width: 44px; height: 44px; border-radius: 50%; background: #fff; border: 1px solid #D8CFC6; color: #1a1a1a; display: grid; place-items: center; }
.steps .n { font-family: 'Lora', serif; font-weight: 500; font-size: 11px; letter-spacing: .04em; color: rgba(26,26,26,.55); line-height: 1; }
.steps .t { font-size: 13px; line-height: 1.35; color: #2D2826; margin-top: 3px; }

.strip { margin-top: 12px; border: 1px solid #D8CFC6; padding: 0 20px; height: 40px; display: flex; align-items: center; gap: 12px; font-size: 12.5px; white-space: nowrap; color: rgba(45,40,38,.86); }
.strip svg, .close svg { flex: none; color: #1a1a1a; width: 20px; height: 20px; }
.strip b, .close b { color: #1a1a1a; font-weight: 600; }

.feat { border: 1px solid #D8CFC6; background: #fff; display: flex; flex-direction: column; }
.feat .fig { background: #FAF7F2; height: 78px; display: flex; align-items: center; justify-content: center; }
.feat .txt { padding: 14px 24px 16px; }
.feat h2 { font-size: 20px; line-height: 1.2; }
.feat p { font-size: 13px; line-height: 1.5; color: rgba(45,40,38,.82); margin-top: 6px; text-wrap: balance; }
.weeks { display: flex; gap: 12px; align-items: center; }
.wk { background: #fff; border: 1px solid #D8CFC6; padding: 8px 10px 9px; }
.wk .lab { font-size: 8px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: rgba(45,40,38,.7); }
.wk .row { display: flex; gap: 3px; margin-top: 7px; }
.wk .row i { font-style: normal; width: 13px; height: 13px; display: grid; place-items: center; font-size: 7.5px; font-weight: 600; color: rgba(45,40,38,.6); border: 1px solid #E2D8CE; background: #fff; }
.wk .row i.on { background: #E2C0B9; border-color: #E2C0B9; color: #1a1a1a; }
.weeks .or { font-family: 'Lora', serif; font-weight: 500; font-size: 13px; color: rgba(45,40,38,.6); }
.years { display: flex; align-items: center; justify-content: center; }
.years .y { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.02em; font-size: 24px; color: #1a1a1a; line-height: 1.1; }
.years .ar { width: 44px; height: 1px; background: #1a1a1a; margin: 0 14px; position: relative; top: 1px; }
.years .ar::after { content: ''; position: absolute; right: 0; top: -3.5px; width: 7px; height: 7px; border-top: 1px solid #1a1a1a; border-right: 1px solid #1a1a1a; transform: rotate(45deg); }
.years .dot { width: 9px; height: 9px; border-radius: 50%; background: #E2C0B9; }

.close { margin-top: 12px; background: #E2C0B9; height: 40px; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 13px; color: rgba(45,40,38,.86); }
/* roomier steps on the shorter guides, so every guide fills its page */
.r1 { --fig: 320px; } .r2 { --fig: 340px; }
.r1 .head h1 { font-size: 37px; } .r2 .head h1 { font-size: 40px; }
.r1 .head .sub { font-size: 15px; } .r2 .head .sub { font-size: 16px; }
.r1 .method { padding: 26px 28px; } .r2 .method { padding: 32px 32px; }
.r1 .method h2 { font-size: 24px; } .r2 .method h2 { font-size: 27px; }
.r1 .steps { margin-top: 18px; } .r2 .steps { margin-top: 24px; }
.r1 .steps li { grid-template-columns: 52px 1fr; min-height: 52px; } .r2 .steps li { grid-template-columns: 60px 1fr; min-height: 60px; gap: 18px; }
.r1 .steps li + li { margin-top: 16px; } .r2 .steps li + li { margin-top: 24px; }
.r1 .disc { width: 52px; height: 52px; } .r2 .disc { width: 60px; height: 60px; }
.r1 .steps::before { left: 25.5px; } .r2 .steps::before { left: 29.5px; }
.r2 .disc svg { width: 28px; height: 28px; }
.r1 .steps .t { font-size: 14.5px; } .r2 .steps .t { font-size: 16px; }
.r1 .steps .n { font-size: 12px; } .r2 .steps .n { font-size: 13px; }
.r1 .strip, .r1 .close { height: 46px; font-size: 13.5px; } .r2 .strip, .r2 .close { height: 52px; font-size: 14.5px; }
.strip, .close { margin-top: 0 !important; } .grid { margin-top: 0 !important; }
.stack { display: flex; flex-direction: column; gap: 12px; }
.mark { padding-top: 0; text-align: center; color: #1a1a1a; font-size: 8px; padding-left: .26em; }
`;

const steps = (list) => `<ol class="steps">${list.map(([i, t], n) => `<li><span class="disc">${ico[i]}</span><div><p class="n">0${n + 1}</p><p class="t">${t}</p></div></li>`).join('')}</ol>`;
const esc = (s) => s.replace(/&(?!amp;)/g, '&amp;');

const page = (g) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Start Here | ${esc(g.product)}</title>
<meta name="robots" content="noindex">
<style>${CSS}</style>
</head>
<body>
<div class="page r${g.roomy || 0}">
  <header class="head">
    <div>
      <p class="cap">Start Here</p>
      <p class="prod">${esc(g.product)}</p>
      <h1 class="serif">${g.h1}</h1>
      <p class="sub">${g.sub}</p>
      ${g.button ? `<a class="btn" href="${g.button[1]}">${g.button[0]}</a>` : ''}
    </div>
    <figure><img src="../images/shop/${g.img}" alt="${g.alt}"></figure>
  </header>
  <div class="grid">
    ${g.panels.map((p) => `<section class="method"><p class="cap">${p.cap}</p><h2 class="serif">${p.title}</h2>${steps(p.steps)}</section>`).join('\n    ')}
  </div>
  ${(g.strips || []).map(([i, t]) => `<p class="strip">${ico[i]}<span>${t}</span></p>`).join('\n  ')}
  ${g.feats ? `<div class="grid" style="margin-top:16px">${g.feats.map((f) => `<section class="feat"><div class="fig">${figs[f.fig]}</div><div class="txt"><h2 class="serif">${f.title}</h2><p>${f.p}</p></div></section>`).join('')}</div>` : ''}
  <p class="close">${ico[g.close[0]]}<span>${g.close[1]}</span></p>
  <p class="mark cap">The Intentional Tea</p>
</div>
</body>
</html>
`;

for (const g of guides) writeFileSync(resolve(OUT, `start-here-${g.slug}.html`), page(g));

const browser = await puppeteer.launch();
const tab = await browser.newPage();
await tab.setViewport({ width: 816, height: 1056, deviceScaleFactor: 2 });
for (const g of guides) {
  await tab.goto(`http://localhost:8080/deliverables/start-here-${g.slug}.html`, { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400));
  const m = await tab.evaluate(() => {
    const pg = document.querySelector('.page').getBoundingClientRect();
    const mark = document.querySelector('.mark').getBoundingClientRect();
    const wide = [...document.querySelectorAll('.strip, .close, .steps .t')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 40));
    return { spare: Math.round(pg.bottom - 30 - mark.bottom), head: Math.round(document.querySelector('.head').getBoundingClientRect().height), overflow: wide };
  });
  console.log(g.slug, JSON.stringify(m));
  await tab.emulateMediaType('print');
  await tab.pdf({ path: resolve(OUT, `start-here-${g.slug}.pdf`), format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await tab.emulateMediaType('screen');
  await tab.addStyleTag({ content: 'body{padding:0!important}' });
  await tab.screenshot({ path: resolve(ROOT, 'tools/_scratch', `sh-${g.slug}.png`), clip: { x: 0, y: 0, width: 816, height: 1056 } });
}
await browser.close();
