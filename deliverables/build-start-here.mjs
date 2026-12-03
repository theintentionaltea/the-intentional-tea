// Start Here guides, one Letter page each (her 2 Dec calls: "the PDF should be one page", "try icons",
// "a new, better, fresh design with everything you need"). Words are the editor-checked words of each
// guide; the layout is new: an ink title band, the main method as an icon-led flow, the second route
// as one compact line, notes as icon tiles, a contact strip. Run: node build-start-here.mjs, then
// node generate-pdfs.mjs.
import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
// RETIRED 3 Dec 2026 (her 0/10 call, MISTAKES-LOG -104): superseded by tools/build-start-here.mjs. Running this would overwrite the new guides.
console.log("Retired: use node tools/build-start-here.mjs"); process.exit(0);
const HERE = dirname(fileURLToPath(import.meta.url));

// ── line icons (24px grid, 1.5 stroke) ──
const P = {
  download: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
  tablet: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  plus: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>',
  import: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M12 11v6M9.5 14.5 12 17l2.5-2.5"/>',
  book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
  share: '<path d="M12 3v12"/><path d="m8 7 4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>',
  check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>',
  sticker: '<path d="M15.5 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7l8-8V6a3 3 0 0 0-3-3z"/><path d="M13 21v-5a3 3 0 0 1 3-3h5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 9"/>',
  collection: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><path d="M17.25 14v6.5M14 17.25h6.5"/>',
  tag: '<path d="M3 12V5a2 2 0 0 1 2-2h7l9 9-9 9z"/><circle cx="8" cy="8" r="1.4"/>',
  resize: '<path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/>',
  monitor: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8M12 16.5v4"/>',
  pencil: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
  printer: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  form: '<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/>',
  insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".9" fill="currentColor" stroke="none"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  repeat: '<path d="M17 3l3 3-3 3"/><path d="M4 11V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H4"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
};
const ic = (k, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;

const CSS = `
@font-face { font-family: 'Lora'; src: url('../fonts/lora-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('../fonts/instrument-sans-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #E9E2DA; }
body { font-family: 'Instrument Sans', sans-serif; color: #2D2826; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 816px; height: 1056px; margin: 0 auto; background: #FAF7F2; position: relative; overflow: hidden; display: flex; flex-direction: column; }
@media screen { body { padding: 32px 0; } .page { box-shadow: 0 20px 50px -30px rgba(0,0,0,.35); } }
@media print { html, body { background: #FAF7F2; } body { padding: 0; } }
.band { background: #1a1a1a; color: #fff; padding: 32px 56px 28px; }
.band .row { display: flex; justify-content: space-between; align-items: center; font-size: 8.5px; font-weight: 700; letter-spacing: .32em; text-transform: uppercase; }
.band .row .b { color: rgba(255,255,255,.5); font-size: 7.5px; } .band .row .s { color: #E2C0B9; font-size: 10px; }
.band h1 { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; font-size: 30px; line-height: 1.15; margin-top: 22px; white-space: nowrap; }
.band h1 span { color: #E2C0B9; }
.band .intro { font-size: 13.5px; line-height: 1.6; color: rgba(255,255,255,.74); margin-top: 12px; text-wrap: balance; }
.body { flex: 1; padding: 28px 56px 28px; display: flex; flex-direction: column; justify-content: space-between; gap: 16px; }
.body > * { margin-top: 0 !important; }
.m { background: #F2ECE5; border-radius: 14px; padding: 14px 20px 16px; flex: 1 1 auto; max-height: 250px; display: flex; flex-direction: column; justify-content: center; }
.ml { font-size: 8.5px; font-weight: 700; letter-spacing: .3em; text-transform: uppercase; color: #9B4F4A; margin-bottom: 4px; }
.m .flow { margin-top: 12px; }
.m .dot { background: #FAF7F2; }
.kicker { font-size: 8.5px; font-weight: 700; letter-spacing: .3em; text-transform: uppercase; color: #9B4F4A; }
.h2 { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.02em; font-size: 22px; line-height: 1.2; color: #1a1a1a; margin-top: 6px; }
.lede { font-size: 12.5px; line-height: 1.55; color: rgba(45,40,38,.72); margin-top: 6px; text-wrap: balance; }
.flow { display: grid; margin-top: 22px; position: relative; }
.flow::before { content: ''; position: absolute; top: 32px; left: 8%; right: 8%; height: 1px; background: #D8CFC6; }
.flow .st { position: relative; text-align: center; padding: 0 8px; }
.flow .dot { width: 64px; height: 64px; border-radius: 50%; background: #EFE8E0; border: 1px solid #D8CFC6; color: #1a1a1a; display: grid; place-items: center; margin: 0 auto; position: relative; }
.flow .n { font-family: 'Lora', serif; font-weight: 500; font-size: 11px; color: #9B4F4A; margin-top: 8px; letter-spacing: .04em; }
.flow .t { font-size: 13px; line-height: 1.45; color: #2D2826; margin-top: 4px; }
.route { margin-top: 24px; background: #EFE8E0; border-radius: 12px; padding: 16px 20px; display: flex; align-items: center; gap: 16px; }
.route .lab { flex: none; font-size: 8.5px; font-weight: 700; letter-spacing: .28em; text-transform: uppercase; color: #9B4F4A; width: 96px; line-height: 1.5; }
.route ol { list-style: none; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 0; font-size: 11.5px; color: #2D2826; }
.route li { display: flex; align-items: center; }
.route li + li::before { content: '›'; color: #9B4F4A; margin: 0 10px; font-size: 14px; }
.tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 18px; }
.tile { border: 1px solid #E2D8CE; border-radius: 12px; padding: 16px 18px; display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; background: #fff; }
.tile .i { color: #9B4F4A; padding-top: 1px; }
.tile p { font-size: 12px; text-wrap: pretty; line-height: 1.55; color: rgba(45,40,38,.82); }
.tile b { color: #1a1a1a; font-weight: 600; }
.feature { margin-top: 22px; display: grid; grid-template-columns: 1.15fr 1fr; gap: 28px; align-items: center; border-top: 1px solid #E2D8CE; padding-top: 22px; }
.years { display: flex; align-items: center; gap: 14px; font-family: 'Lora', serif; font-weight: 500; font-size: 30px; color: #1a1a1a; letter-spacing: -0.02em; }
.years i { font-style: normal; color: #9B4F4A; font-size: 18px; }
.years + p { font-size: 8.5px; font-weight: 700; letter-spacing: .26em; text-transform: uppercase; color: rgba(45,40,38,.6); margin-top: 10px; }
.btn { display: inline-flex; align-items: center; gap: 10px; background: #1a1a1a; color: #fff; text-decoration: none; font-size: 9.5px; font-weight: 700; letter-spacing: .28em; text-transform: uppercase; padding: 14px 24px; border-radius: 8px; }
.small { font-size: 10.5px; color: rgba(45,40,38,.6); margin-top: 8px; }
.foot { margin-top: auto; border-top: 1px solid #E2D8CE; padding: 16px 56px 22px; display: flex; align-items: center; justify-content: space-between; font-size: 10.5px; color: rgba(45,40,38,.72); }
.foot .c { display: flex; gap: 20px; align-items: center; }
.foot .c span { display: inline-flex; align-items: center; gap: 7px; }
.foot a { color: inherit; text-decoration: none; }
.foot .w { font-size: 8px; font-weight: 700; letter-spacing: .32em; text-transform: uppercase; color: #1a1a1a; }
.bodyend { display: none; }
.facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 16px; }
.fact { background: #fff; border: 1px solid #E2D8CE; border-radius: 12px; padding: 16px 16px 18px; }
.fact .i { color: #9B4F4A; display: block; margin-bottom: 10px; }
.fact p { font-size: 12px; line-height: 1.5; color: rgba(45,40,38,.85); }
.step { display: grid; grid-template-columns: 64px 1fr; gap: 20px; align-items: start; }
.step .dot { width: 56px; height: 56px; border-radius: 50%; background: #EFE8E0; border: 1px solid #D8CFC6; display: grid; place-items: center; color: #1a1a1a; }
.step .h2 { font-size: 26px; } .step .lede { font-size: 13.5px; line-height: 1.6; max-width: 56ch; }
.step + .step { border-top: 1px solid #E2D8CE; padding-top: 30px; }
`;

const flow = (steps, nums = true) => `<div class="flow" style="grid-template-columns: repeat(${steps.length}, 1fr)">${steps.map(([k, t], i) =>
  `<div class="st"><div class="dot">${ic(k, 28)}</div>${nums ? `<p class="n">0${i + 1}</p>` : '<p class="n" style="margin-top:4px"></p>'}<p class="t">${t}</p></div>`).join('')}</div>`;
const route = (label, items) => `<div class="route"><p class="lab">${label}</p><ol>${items.map(t => `<li>${t}</li>`).join('')}</ol></div>`;
const tile = (k, html) => `<div class="tile"><span class="i">${ic(k, 20)}</span><p>${html}</p></div>`;
const foot = (line) => `<div class="foot"><span class="w">The Intentional Tea</span><div class="c">${line}</div></div>`;
const CONTACT = `<span>${ic('mail', 14)}<a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a></span><span>${ic('globe', 14)}<a href="https://theintentionaltea.com">theintentionaltea.com</a></span><span>${ic('insta', 14)}@theintentionaltea</span>`;

const page = ({ file, title, product, h1, h1b, intro, body }) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="https://theintentionaltea.com/deliverables/${file}">
<link rel="icon" type="image/png" href="/images/favicon.png">
<style>${CSS}</style>
</head>
<body>
<div class="page">
  <header class="band">
    <div class="row"><span class="s">Start Here · ${product}</span><span class="b">The Intentional Tea</span></div>
    <h1>${h1} <span>${h1b}</span></h1>
    <p class="intro">${intro}</p>
  </header>
  <main class="body">
${body}
    <div class="bodyend"></div>
  </main>
</div>
</body>
</html>
`;

// GoodNotes import, shared by the planner and the templates
const GN = (lede) => `
    <section><p class="kicker">Opening in GoodNotes</p>
    <h2 class="h2">Two ways in</h2>
    <p class="lede">${lede}</p></section>
    <section class="m"><p class="ml">Method 01 · Direct import</p>
    ${flow([['download', 'Save the PDF to your iPad'], ['plus', 'Open GoodNotes and tap the + icon'], ['import', 'Select “Import” and choose your file'], ['book', 'GoodNotes creates a new notebook from&nbsp;the&nbsp;PDF']])}</section>
    <section class="m"><p class="ml">Method 02 · Files app</p>
    ${flow([['folder', 'Save the PDF to your iPad Files app'], ['search', 'Open the Files app and locate your file'], ['share', 'Long-press the file and tap “Share”'], ['check', 'Select GoodNotes from the share sheet']])}</section>`;

const guides = [
  {
    file: 'start-here-planner.html', title: 'Start Here | The Intentional Calendar & Life Planner',
    product: 'The Intentional Calendar &amp; Life Planner', h1: 'You’re all set.', h1b: 'Let’s get you in.',
    intro: 'Thanks for your purchase. Here’s how to get your planner into GoodNotes, plus one thing worth knowing about how it’s built to last.',
    body: GN('Two ways to get your file into GoodNotes. Pick whichever fits.') + `
    <div class="tiles">
      ${tile('tablet', '<b>Using Notability or another PDF app?</b> In&nbsp;the&nbsp;Files&nbsp;app, long-press the PDF, tap Share, then&nbsp;choose your&nbsp;app.')}
      ${tile('layers', '<b>Two files, one planner.</b> One PDF starts the&nbsp;week on&nbsp;Monday, the other on&nbsp;Sunday. Pick the one that matches how you think about&nbsp;a&nbsp;week and&nbsp;use that one. You never&nbsp;need&nbsp;both.')}
    </div>
    <div class="feature">
      <div><p class="kicker">One thing worth knowing</p><h2 class="h2">Yours, year after year.</h2><p class="lede">Your planner is undated, which means it never expires. Reimport the same file whenever you need a&nbsp;fresh start. No repurchasing. No new templates.</p></div>
      <div><div class="years">2026 <i>→</i> 2027 <i>→</i> <span style="color:#9B4F4A">·</span></div><p>Same file. Reimport when you’re ready.</p></div>
    </div>`,
    footLine: `<span>${ic('heart', 14)}Tag me if you share it. I love seeing how people make these their own. @theintentionaltea</span>`,
  },
  {
    file: 'start-here-templates.html', title: 'Start Here | Planning Templates',
    product: 'Planning Templates', h1: 'You’re all set.', h1b: 'Let’s get you in.',
    intro: 'Thanks for your purchase. Here’s everything you need to&nbsp;get your new product set up in GoodNotes.',
    body: GN('Two ways to get your file into GoodNotes. Pick whichever fits the way you usually work.') + `
    <div class="tiles" style="grid-template-columns:1fr">
      ${tile('tablet', '<b>Using Notability or another PDF app?</b> In&nbsp;the&nbsp;Files&nbsp;app, long-press the PDF, tap Share, then&nbsp;choose your&nbsp;app.')}
    </div>`,
    footLine: `<span>Questions about setup?</span>` + CONTACT.split('</span>').slice(0, 2).join('</span>') + '</span>',
  },
  {
    file: 'start-here-stickers.html', title: 'Start Here | The Sticker Books',
    product: 'The Sticker Books', h1: 'You’re all set.', h1b: 'Let’s add your&nbsp;stickers.',
    intro: 'Thanks for your purchase. Here’s everything you need to&nbsp;get your new stickers ready to use in&nbsp;GoodNotes or&nbsp;Notability.',
    body: `
    <section><p class="kicker">Adding to GoodNotes</p>
    <h2 class="h2">Two ways to use them</h2>
    <p class="lede">Two ways to use your stickers in GoodNotes. Method 01 saves them to your library for repeated use across any notebook.</p></section>
    <section class="m"><p class="ml">Method 01 · Sticker library</p>
    ${flow([['folder', 'Save the PNG files to your iPad Files app'], ['book', 'Open GoodNotes and open any notebook'], ['sticker', 'Tap the sticker icon in the toolbar'], ['collection', 'Tap + and select “New Collection”'], ['tag', 'Name it, then tap “Add Images”'], ['check', 'Select your stickers from Files']])}</section>
    <section class="m"><p class="ml">Method 02 · Insert as image</p>
    ${flow([['folder', 'Save the PNG files to your iPad Files app'], ['book', 'Open your GoodNotes notebook'], ['image', 'Tap the Insert icon in the toolbar'], ['check', 'Choose “Image” and select your sticker'], ['resize', 'Resize and position it on the page']])}</section>
    <div class="tiles">
      ${tile('tablet', '<b>Using Notability?</b> Add each sticker as&nbsp;an&nbsp;image from your Files app, then resize it&nbsp;and&nbsp;place&nbsp;it&nbsp;on&nbsp;the&nbsp;page.')}
      ${tile('image', '<b>Good to know:</b> Your sticker files are PNGs with&nbsp;transparent backgrounds. They layer cleanly on&nbsp;top of any page color. Method&nbsp;01 is&nbsp;recommended if you plan to use these often since it saves them permanently to&nbsp;your&nbsp;library.')}
    </div>`,
    footLine: `<span>Questions about setup?</span>` + CONTACT.split('</span>').slice(0, 2).join('</span>') + '</span>',
  },
  {
    file: 'start-here-life-reset.html', title: 'Start Here | The Intentional Life Reset',
    product: 'The Intentional Life Reset', h1: 'You’re all set.', h1b: 'Your reset starts here.',
    intro: 'Thanks for your purchase. The Intentional Life Reset PDF is in this same download. This card is your backup: if the file ever goes missing or won’t open, use the button below to download a fresh copy.',
    body: `
    <div style="display:flex;align-items:center;gap:22px">
      <a class="btn" href="https://drive.google.com/uc?export=download&amp;id=12YP3fAC-9A7j6oUZFQ9bJT-ch8GYsOn7">${ic('download', 15)}Download a backup copy</a>
      <p class="small" style="margin:0">If the download doesn’t start automatically, right-click and choose “Save As.”</p>
    </div>
    <section class="m"><p class="ml">On iPad / iPhone</p>
    ${flow([['folder', 'Save the PDF to your Files app'], ['share', 'Long-press it and tap “Share”'], ['tablet', 'Open in GoodNotes, Notability, or Adobe Acrobat'], ['pencil', 'Annotate, type, or print as you work through&nbsp;it']])}</section>
    <section class="m"><p class="ml">On desktop</p>
    ${flow([['monitor', 'Save the PDF to your computer'], ['import', 'Open in Adobe Acrobat or Preview (Mac)'], ['printer', 'Print it out or work through it digitally']])}</section>
    <div class="tiles">
      ${tile('info', '<b>Where is my download?</b> On Etsy, open etsy.com in a web browser, sign in, go to You, then Purchases and reviews, and tap Download Files. On Gumroad, open your receipt email and tap View content.')}
      ${tile('lock', '<b>A note on sharing:</b> This file is for your personal use. Please don’t share the download link or&nbsp;the file itself with others.')}
    </div>`,
    footLine: `<span>Questions?</span>` + CONTACT,
  },
  {
    file: 'start-here-astrology.html', title: 'Start Here | The Intentional Astrology Report',
    product: 'The Intentional Astrology Report', h1: 'It’s on its way.', h1b: 'Your report is&nbsp;being&nbsp;made.',
    intro: 'Your Intentional Astrology Report is created personally for you. Before I can begin, I need a few details. Here’s what to do next.',
    body: `
    <section class="m" style="max-height:none;flex:2 1 auto"><p class="ml">Step 01</p>
      <h2 class="h2" style="font-size:26px">Complete your intake form</h2>
      <p class="lede" style="font-size:13.5px">This is how I get the birth data I need to build your report. The more precise your&nbsp;information, the more accurate your report.</p>
      ${flow([['calendar', 'Full birth date (month, day, year)'], ['clock', 'Exact birth time, as accurate as possible (check your birth certificate if&nbsp;you’re&nbsp;unsure)'], ['pin', 'Birth city and country']], false)}
      <div style="margin-top:24px;text-align:center"><a class="btn" href="https://theintentionaltea.com/intake/astrology/">${ic('form', 15)}Complete the Intake Form</a></div>
    </section>
    <section class="m"><p class="ml">Step 02</p>
      <div style="display:grid;grid-template-columns:64px 1fr;gap:22px;align-items:center;margin-top:10px">
        <div class="flow" style="margin:0"><div class="dot">${ic('mail', 28)}</div></div>
        <div><h2 class="h2" style="font-size:26px;margin-top:0">Wait for your report</h2>
        <p class="lede" style="font-size:13.5px">Once you’ve submitted the form, your report will be delivered within <b style="color:#1a1a1a;white-space:nowrap">5-7 business days</b> to the email address you used at checkout.</p></div>
      </div>
    </section>
    <div class="tiles" style="grid-template-columns:1fr">
      ${tile('info', '<b>Questions?</b> Reach out at theintentionaltea@gmail.com and I’ll get back to you within 48 hours.')}
    </div>`,
    footLine: `<span>Find me at</span>` + CONTACT.split('</span>').slice(1).join('</span>'),
  },
];

for (const g of guides) {
  const html = page(g).replace('    <div class="bodyend"></div>\n  </main>', `    <div class="bodyend"></div>\n  </main>\n  ${foot(g.footLine)}`);
  writeFileSync(join(HERE, g.file), html);
  console.log('wrote', g.file);
}
