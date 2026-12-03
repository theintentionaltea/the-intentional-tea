// QA for the Start Here suite (3 Dec 2026): reads every built guide in the browser and checks what Tiara would catch by eye.
//  - lines ending on a function word, one word alone on the last line of a 4+ word block (design-qa line-break rules)
//  - text running past its box, anything off the page, overlapping text blocks
//  - smallest type size, contrast of every text colour on its ground
//  - every image loaded and shown at no more than 1/2 of its pixels (sharp at 2x)
//  - the PDF: page count (pdf.js) and a PNG of page 1 at 2x for a full-size look
// node tools/qa-start-here.mjs   (preview server on :8080)
import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';
import { FUNC } from 'file:///C:/Users/Tiara/Desktop/IntentionalTeaHQ/tools/design-system/qa/linebreak.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// pdf.js 3.11.174 (Mozilla), cached once in tools/_scratch/pdfjs from jsdelivr so the check runs offline
const PDFJS = resolve(ROOT, 'tools/_scratch/pdfjs') + '/';
const WORKER = readFileSync(PDFJS + 'pdf.worker.min.js', 'utf8');
const OUTPNG = resolve(ROOT, 'deliverables/preview/suite/pdf');
const list = [...readdirSync(resolve(ROOT, 'deliverables')).filter((f) => /^start-here-.*\.html$/.test(f)).map((f) => `deliverables/${f}`),
  ...readdirSync(resolve(ROOT, 'deliverables/suite')).filter((f) => f.endsWith('.html')).map((f) => `deliverables/suite/${f}`)];
import { mkdirSync } from 'fs'; mkdirSync(OUTPNG, { recursive: true });

const b = await puppeteer.launch(); const t = await b.newPage();
await t.setViewport({ width: 816, height: 1056, deviceScaleFactor: 1 });
const rows = []; let fails = 0;
for (const url of list) {
  await t.goto(`http://localhost:8080/${url}`, { waitUntil: 'networkidle0' }); await t.evaluate(() => document.fonts.ready);
  await t.addStyleTag({ content: 'body{padding:0!important}' });
  const r = await t.evaluate((FUNC) => {
    const F = new Set(FUNC); const out = { breaks: [], over: [], off: [], overlap: [], minFont: 99, contrast: [], imgs: [] };
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, bl] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return { L: 0.2126 * r + 0.7152 * g + 0.0722 * bl, a: m[3] ?? 1, rgb: m.slice(0, 3) }; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return 'rgb(255,255,255)'; };
    const blend = (fg, bg) => { const f = lum(fg), g = lum(bg); if (f.a >= 1) return fg; const m = f.rgb.map((v, i) => v * f.a + g.rgb[i] * (1 - f.a)); return `rgb(${m.join(',')})`; };
    const ratio = (a, b2) => { const x = lum(a).L, y = lum(b2).L; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const page = document.querySelector('.page').getBoundingClientRect();
    const blocks = [...document.querySelectorAll('.page p, .page h1 span, .page h2, .page h3, .steps li > span:last-child, .btn, .page small')].filter((e) => e.textContent.trim());
    for (const el of blocks) {
      // line split from the words' own rectangles
      const words = []; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rc = rg.getClientRects()[0]; if (rc) words.push({ w: m[0], top: Math.round(rc.top), rc }); } }
      const lines = []; for (const w of words) { const L = lines[lines.length - 1]; if (L && Math.abs(L.top - w.top) < 4) L.ws.push(w.w); else lines.push({ top: w.top, ws: [w.w] }); }
      const text = el.textContent.trim().slice(0, 50);
      lines.forEach((L, i) => { const last = L.ws[L.ws.length - 1].toLowerCase().replace(/[“”"’(]/g, ''); if (i < lines.length - 1 && F.has(last)) out.breaks.push(`ends on "${last}": ${text}`); });
      if (lines.length > 1 && words.length >= 4 && lines[lines.length - 1].ws.length === 1) out.breaks.push(`one word alone: ${text}`);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.over.push(text);
      if (words.some((w) => w.rc.right > page.right - 30 || w.rc.bottom > page.bottom - 30 || w.rc.left < page.left + 30 || w.rc.top < page.top + 30)) out.off.push(`within 30px of the page edge: ${text}`);
      const cs = getComputedStyle(el); out.minFont = Math.min(out.minFont, parseFloat(cs.fontSize));
      const fg = blend(cs.color, bgOf(el)); const cr = ratio(fg, bgOf(el)); const big = parseFloat(cs.fontSize) >= 24;
      out.contrast.push({ text: text.slice(0, 28), ratio: Math.round(cr * 100) / 100, size: parseFloat(cs.fontSize), pass: cr >= (big ? 3 : 4.5) });
    }
    const rects = blocks.map((e) => e.getBoundingClientRect());
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], c = rects[j]; if (blocks[i].contains(blocks[j]) || blocks[j].contains(blocks[i])) continue; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) out.overlap.push(`${blocks[i].textContent.slice(0, 20)} x ${blocks[j].textContent.slice(0, 20)}`); }
    out.imgs = [...document.images].map((i) => { const r2 = i.getBoundingClientRect(); return { src: i.src.split('/').pop(), shown: `${Math.round(r2.width)}x${Math.round(r2.height)}`, natural: `${i.naturalWidth}x${i.naturalHeight}`, sharp2x: i.naturalWidth >= r2.width * 2 && i.naturalHeight >= r2.height * 2, ok: i.complete && i.naturalWidth > 0 }; });
    return out;
  }, [...FUNC]);
  // the PDF: page count + page 1 PNG through pdf.js
  const pdf = resolve(ROOT, url.replace(/\.html$/, '.pdf'));
  const b64 = readFileSync(pdf).toString('base64');
  const p2 = await b.newPage(); await p2.setContent('<canvas id=c></canvas>');
  await p2.addScriptTag({ path: PDFJS + 'pdf.min.js' });
  const res = await p2.evaluate(async (b64, worker) => { pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([worker], { type: 'text/javascript' }));
    const raw = atob(b64); const u = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i);
    const doc = await pdfjsLib.getDocument({ data: u }).promise; const pg = await doc.getPage(1); const v = pg.getViewport({ scale: 2.6667 });
    const c = document.getElementById('c'); c.width = v.width; c.height = v.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    const links = (await pg.getAnnotations()).filter((a) => a.subtype === 'Link').map((a) => a.url).filter(Boolean);
    return { pages: doc.numPages, size: [Math.round(pg.view[2]), Math.round(pg.view[3])], png: c.toDataURL('image/png'), links }; }, b64, WORKER);
  await p2.close();
  const name = url.split('/').pop().replace('.html', '') + (url.includes('/suite/') ? '' : '-site');
  writeFileSync(resolve(OUTPNG, `${name}.png`), Buffer.from(res.png.split(',')[1], 'base64'));
  const badC = r.contrast.filter((c) => !c.pass);
  const bad = r.breaks.length + r.over.length + r.off.length + r.overlap.length + (res.pages !== 1) + r.imgs.filter((i) => !i.ok || !i.sharp2x).length;
  fails += bad ? 1 : 0;
  rows.push({ file: url.replace('.html', '.pdf'), pages: res.pages, pt: res.size, links: res.links, minFont: r.minFont, breaks: r.breaks, over: r.over, off: r.off, overlap: r.overlap, imgs: r.imgs, lowContrast: badC, pass: !bad });
  console.log((bad ? 'FAIL ' : 'PASS ') + url.padEnd(62), `pages ${res.pages}`, `min ${r.minFont}px`, r.breaks.join(' | '), r.over.join(' | '), r.off.join(' | '), r.overlap.join(' | '),
    r.imgs.filter((i) => !i.sharp2x).map((i) => `soft ${i.src} ${i.shown}<-${i.natural}`).join(' '), badC.length ? `contrast<AA: ${[...new Set(badC.map((c) => `${c.text}(${c.ratio})`))].join('; ')}` : '');
}
await b.close();
writeFileSync(resolve(ROOT, 'deliverables/preview/suite/_qa.json'), JSON.stringify(rows, null, 1));
console.log(fails ? `\n${fails} guide(s) need work` : `\nall ${rows.length} guides pass`);
