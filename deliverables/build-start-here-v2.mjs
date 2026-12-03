// Start Here guides, v2 (2 Dec 2026, after her rejection of the ink-band design). ONE guide so far: the
// Calendar & Life Planner. Structure recreated from two real seller documents (see
// D:/HQ-research/start-here-refs-2026-12-02/REFERENCES.md): A = the neutral "Digital Download Instructions"
// page (centred serif title, 2 x 2 grid of labelled stone panels, one full-width closing panel);
// B = the "Start Here PDF Template Kit" pages (a START HERE tab on the top edge, numbered icon discs joined
// by a line, a thin-rule heading, a closing strip). Words are the editor-checked words of
// build-start-here.mjs, unchanged. Run: node build-start-here-v2.mjs  (writes preview/*.html, *.pdf, *.png)
import { writeFileSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';
// RETIRED 3 Dec 2026 (her 0/10 call, MISTAKES-LOG -104): superseded by tools/build-start-here.mjs. Running this would overwrite the new guides.
console.log("Retired: use node tools/build-start-here.mjs"); process.exit(0);
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'preview');
mkdirSync(OUT, { recursive: true });

// line icons, 24 grid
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
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
};
const ic = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k]}</svg>`;

// TYPE SCALE (px on the 816 x 1056 Letter page): 8 figure caps · 9 label caps · 13 body · 14.5 intro ·
// 21 panel title (Lora) · 25 section title (Lora) · 38 headline (Lora). Lora 500, -0.025em, upright.
// SPACING: page margin 56 sides, 48 top, 40 bottom · block gap 16 · panel padding 24 · grid gutter 16.
const CSS = `
@font-face { font-family: 'Lora'; src: url('../../fonts/lora-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('../../fonts/instrument-sans-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@page { size: Letter; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #E9E2DA; }
body { font-family: 'Instrument Sans', sans-serif; color: #2D2826; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 816px; height: 1056px; margin: 0 auto; background: #FAF7F2; padding: 44px 56px 32px; display: flex; flex-direction: column; overflow: hidden; }
@media screen { body { padding: 32px 0; } .page { box-shadow: 0 20px 50px -30px rgba(0,0,0,.35); } }
@media print { html, body { background: #FAF7F2; } body { padding: 0; } }
.cap { font-size: 9px; font-weight: 700; letter-spacing: .26em; text-transform: uppercase; }
.serif { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; color: #1a1a1a; }

/* header: open cream, centred; the Start Here tab leads */
.head { text-align: center; }
.tab { display: inline-block; background: #1a1a1a; color: #fff; padding: 8px 16px 8px 18.3px; border-radius: 2px; }
.head h1 { font-size: 38px; line-height: 1.15; margin-top: 16px; white-space: nowrap; }
.head .intro { font-size: 14.5px; line-height: 1.55; color: rgba(45,40,38,.78); margin: 12px auto 0; max-width: 560px; text-wrap: balance; }

/* section heading on a thin rule */
.sec { text-align: center; margin-top: 22px; }
.sec .rule { display: flex; align-items: center; gap: 16px; color: #1a1a1a; }
.sec .rule::before, .sec .rule::after { content: ''; flex: 1; height: 1px; background: #D8CFC6; }
.sec h2 { font-size: 25px; line-height: 1.2; margin-top: 10px; }
.sec p { font-size: 13px; line-height: 1.5; color: rgba(45,40,38,.74); margin-top: 5px; }

.page > * { flex: none; }
.grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; margin-top: 16px; }

/* method panels: numbered icon discs on a line */
.method { background: #F2ECE5; padding: 18px 24px 18px; }
.method .cap { color: rgba(26,26,26,.6); }
.method h3 { font-size: 21px; line-height: 1.2; margin-top: 5px; }
.steps { list-style: none; margin-top: 14px; position: relative; }
.steps::before { content: ''; position: absolute; left: 23.5px; top: 26px; bottom: 26px; width: 1px; background: #D8CFC6; }
.steps li { display: grid; grid-template-columns: 48px 1fr; gap: 16px; align-items: center; height: 52px; position: relative; }
.steps li + li { margin-top: 8px; }
.disc { width: 48px; height: 48px; border-radius: 50%; background: #FAF7F2; border: 1px solid #D8CFC6; color: #1a1a1a; display: grid; place-items: center; }
.steps .n { font-family: 'Lora', serif; font-weight: 500; font-size: 11px; letter-spacing: .04em; color: rgba(26,26,26,.55); line-height: 1; }
.steps .t { font-size: 13px; line-height: 1.4; color: #2D2826; margin-top: 4px; text-wrap: balance; }

/* the other-app note: one outlined strip under both methods */
.strip { margin-top: 16px; border: 1px solid #D8CFC6; padding: 0 20px; height: 40px; display: flex; align-items: center; gap: 12px; font-size: 12.5px; white-space: nowrap; line-height: 1.4; color: rgba(45,40,38,.86); }
.strip svg { flex: none; color: #1a1a1a; }
.strip b { color: #1a1a1a; font-weight: 600; }

/* feature cards: a drawn figure, then the words */
.feat { border: 1px solid #D8CFC6; background: #fff; position: relative; display: flex; flex-direction: column; }
.feat .fig { background: #F2ECE5; height: 86px; padding-top: 12px; display: flex; align-items: center; justify-content: center; }
.feat .txt { padding: 14px 24px 16px; }
.feat h3 { font-size: 21px; line-height: 1.2; }
.feat p { font-size: 13px; line-height: 1.5; color: rgba(45,40,38,.82); margin-top: 6px; text-wrap: balance; }
.feat .flag { position: absolute; top: -11px; left: 50%; transform: translateX(-50%); white-space: nowrap; background: #FAF7F2; color: #1a1a1a; border: 1px solid #1a1a1a; padding: 5.5px 9px 5.5px 11.1px; border-radius: 2px; font-size: 8px; }
/* figure 1: two week strips, one from Monday, one from Sunday */
.weeks { display: flex; gap: 12px; align-items: center; }
.wk { background: #FAF7F2; border: 1px solid #D8CFC6; padding: 8px 10px 9px; }
.wk .lab { font-size: 8px; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: rgba(45,40,38,.7); }
.wk .row { display: flex; gap: 3px; margin-top: 7px; }
.wk .row i { font-style: normal; width: 13px; height: 13px; display: grid; place-items: center; font-size: 7.5px; font-weight: 600; color: rgba(45,40,38,.6); border: 1px solid #E2D8CE; background: #fff; }
.wk .row i.on { background: #E2C0B9; border-color: #E2C0B9; color: #1a1a1a; }
.weeks .or { font-family: 'Lora', serif; font-weight: 500; font-size: 13px; color: rgba(45,40,38,.6); }
/* figure 2: the years on one line */
.years { display: flex; align-items: center; justify-content: center; }
.years .y { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.02em; font-size: 24px; color: #1a1a1a; line-height: 1.1; }
.years .ar { width: 44px; height: 1px; background: #1a1a1a; margin: 0 14px; position: relative; top: 1px; }
.years .ar::after { content: ''; position: absolute; right: 0; top: -3.5px; width: 7px; height: 7px; border-top: 1px solid #1a1a1a; border-right: 1px solid #1a1a1a; transform: rotate(45deg); }
.years .dot { width: 9px; height: 9px; border-radius: 50%; background: #E2C0B9; }
.yrs { text-align: center; }
.yrs .cap { font-size: 8px; letter-spacing: .22em; color: rgba(45,40,38,.7); margin-top: 9px; }

/* closing strip + wordmark */
.close { margin-top: 16px; background: #F2ECE5; height: 40px; white-space: nowrap; display: flex; align-items: center; justify-content: center; gap: 12px; font-size: 13px; color: rgba(45,40,38,.86); }
.close svg { color: #1a1a1a; flex: none; }
.close b { font-weight: 600; color: #1a1a1a; }
.mark { margin-top: auto; padding-top: 12px; text-align: center; color: #1a1a1a; font-size: 8px; padding-left: .26em; }
`;

const steps = (list) => `<ol class="steps">${list.map(([k, t], i) => `<li><span class="disc">${ic(k, 25)}</span><div><p class="n">0${i + 1}</p><p class="t">${t}</p></div></li>`).join('')}</ol>`;
const week = (lab, letters) => `<div class="wk"><p class="lab">${lab}</p><div class="row">${letters.split('').map((l, i) => `<i${i === 0 ? ' class="on"' : ''}>${l}</i>`).join('')}</div></div>`;

const guides = [{
  file: 'start-here-planner-v2', title: 'Start Here | The Intentional Calendar & Life Planner',
  html: `
  <header class="head">
    <p class="tab cap">Start Here · The Intentional Calendar &amp; Life Planner</p>
    <h1 class="serif">You’re all set. Let’s get you in.</h1>
    <p class="intro">Thanks for your purchase. Here’s how to get your planner into GoodNotes, plus one thing worth knowing about how it’s built to last.</p>
  </header>
  <section class="sec">
    <p class="rule cap">Opening in GoodNotes</p>
    <h2 class="serif">Two ways in</h2>
    <p>Two ways to get your file into GoodNotes. Pick whichever fits.</p>
  </section>
  <div class="grid">
    <section class="method"><p class="cap">Method 01</p><h3 class="serif">Direct import</h3>
      ${steps([['download', 'Save the PDF to your iPad'], ['plus', 'Open GoodNotes and tap the + icon'], ['import', 'Select “Import” and choose your file'], ['book', 'GoodNotes creates a new notebook from&nbsp;the&nbsp;PDF']])}</section>
    <section class="method"><p class="cap">Method 02</p><h3 class="serif">Files app</h3>
      ${steps([['folder', 'Save the PDF to your iPad Files app'], ['search', 'Open the Files app and locate your file'], ['share', 'Long-press the file and tap “Share”'], ['check', 'Select GoodNotes from the share sheet']])}</section>
  </div>
  <p class="strip">${ic('tablet', 22)}<span><b>Using Notability or another PDF app?</b> In the Files app, long-press the PDF, tap Share, then choose your app.</span></p>
  <div class="grid" style="margin-top:22px">
    <section class="feat">
      <div class="fig"><div class="weeks">${week('Monday', 'MTWTFSS')}<span class="or">or</span>${week('Sunday', 'SMTWTFS')}</div></div>
      <div class="txt"><h3 class="serif">Two files, one planner.</h3>
      <p>One PDF starts the week on Monday, the other on Sunday. Pick the one that matches how you think about a week and use that one. You never need both.</p></div>
    </section>
    <section class="feat">
      <p class="flag cap">One thing worth knowing</p>
      <div class="fig"><div class="yrs"><div class="years"><span class="y">2026</span><span class="ar"></span><span class="y">2027</span><span class="ar"></span><span class="dot"></span></div><p class="cap">Same file. Reimport when you’re ready.</p></div></div>
      <div class="txt"><h3 class="serif">Yours, year after year.</h3>
      <p>Your planner is undated, which means it never expires. Reimport the same file whenever you need a fresh start. No repurchasing. No new templates.</p></div>
    </section>
  </div>
  <p class="close">${ic('heart', 18)}<span>Tag me if you share it. I love seeing how people make these their own. <b>@theintentionaltea</b></span></p>
  <p class="mark cap">The Intentional Tea</p>`,
}];

const browser = await puppeteer.launch();
const pg = await browser.newPage();
await pg.setViewport({ width: 816, height: 1056, deviceScaleFactor: 2 });
for (const g of guides) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${g.title}</title>
<meta name="robots" content="noindex">
<style>${CSS}</style>
</head>
<body>
<div class="page">${g.html}
</div>
</body>
</html>
`;
  const f = join(OUT, g.file + '.html');
  writeFileSync(f, html);
  await pg.goto('file:///' + f.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: join(OUT, g.file + '.pdf'), format: 'Letter', printBackground: true, margin: { top: '0', right: '0', bottom: '0', left: '0' } });
  await pg.emulateMediaType('print');
  await pg.screenshot({ path: join(OUT, g.file + '.png'), clip: { x: 0, y: 0, width: 816, height: 1056 } });
  await pg.emulateMediaType(null);
  // layout report: block edges, overflow, multi-line text (lines, last-line width, box width)
  const rep = await pg.evaluate(() => {
    const page = document.querySelector('.page').getBoundingClientRect();
    const kids = [...document.querySelector('.page').children].map(e => { const r = e.getBoundingClientRect(); return [String(e.className || e.tagName).slice(0, 12), Math.round(r.top - page.top), Math.round(r.bottom - page.top), Math.round(r.left - page.left), Math.round(page.right - r.right)].join(' '); });
    const over = [...document.querySelectorAll('.page *')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map(e => String(e.className || e.tagName));
    const lines = [...document.querySelectorAll('.page p, .page h1, .page h2, .page h3')].map(e => { const rg = document.createRange(); rg.selectNodeContents(e); const rs = [...rg.getClientRects()].filter(r => r.width > 1); const tops = [...new Set(rs.map(r => Math.round(r.top / 4)))]; const last = rs.filter(r => Math.round(r.top / 4) === tops[tops.length - 1]); const lw = Math.max(...last.map(r => r.right)) - Math.min(...last.map(r => r.left)); return [e.textContent.trim().slice(0, 30), tops.length, Math.round(lw), Math.round(e.getBoundingClientRect().width)].join(' | '); });
    return { h: document.querySelector('.page').scrollHeight, kids, over, lines };
  });
  console.log(JSON.stringify(rep, null, 1));
}
await browser.close();
