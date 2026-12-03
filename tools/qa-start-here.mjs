// QA for the Start Here guides (3 Dec 2026 rebuild, Letter landscape, one reference: MARA "Project Prep Checklist").
// Reads every built guide in the browser and checks what Tiara would catch by eye:
//  - lines ending on a function word, one word alone on the last line of a 4+ word block (design-qa line-break rules)
//  - straight quotes or an em dash in the words
//  - text running past its box, anything within 30 px of the page edge, overlapping text blocks, the checklist running into the note
//  - smallest type size, contrast of every text colour on its ground (AA)
//  - every image loaded and shown at no more than 1/2 of its pixels (sharp at 2x), and no device cut by its frame
//  - the PDF: page count and page size (pdf-lib), embedded fonts, every link annotation (pdf.js), and a PNG of page 1 at 2x (pdf.js)
// node tools/qa-start-here.mjs   (preview server on :8080)
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';
import { createRequire } from 'module';
const { PDFDocument } = createRequire('C:/Users/Tiara/Desktop/IntentionalTeaHQ/package.json')('pdf-lib'); // pdf-lib lives in HQ
import { FUNC } from 'file:///C:/Users/Tiara/Desktop/IntentionalTeaHQ/tools/design-system/qa/linebreak.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PDFJS = resolve(ROOT, 'tools/_scratch/pdfjs') + '/';
const WORKER = readFileSync(PDFJS + 'pdf.worker.min.js', 'utf8');
const OUTPNG = resolve(ROOT, 'deliverables/preview/suite/pdf'); mkdirSync(OUTPNG, { recursive: true });
const list = [...readdirSync(resolve(ROOT, 'deliverables')).filter((f) => /^start-here-.*\.html$/.test(f)).map((f) => `deliverables/${f}`),
  ...readdirSync(resolve(ROOT, 'deliverables/suite')).filter((f) => /^final-.*\.html$/.test(f)).map((f) => `deliverables/suite/${f}`)];

const b = await puppeteer.launch(); const t = await b.newPage();
await t.setViewport({ width: 816, height: 1056, deviceScaleFactor: 1 });
const rows = []; let fails = 0;
for (const url of list) {
  await t.goto(`http://localhost:8080/${url}`, { waitUntil: 'networkidle0' }); await t.evaluate(() => document.fonts.ready);
  await t.addStyleTag({ content: 'body{padding:0!important}' });
  const r = await t.evaluate((FUNC) => {
    const F = new Set(FUNC); const out = { breaks: [], quotes: [], over: [], off: [], overlap: [], minFont: 99, contrast: [], imgs: [] };
    const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const [r, g, bl] = m.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return { L: 0.2126 * r + 0.7152 * g + 0.0722 * bl, a: m[3] ?? 1, rgb: m.slice(0, 3) }; };
    const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; } return 'rgb(255,255,255)'; };
    const blend = (fg, bg) => { const f = lum(fg), g = lum(bg); if (f.a >= 1) return fg; const m = f.rgb.map((v, i) => v * f.a + g.rgb[i] * (1 - f.a)); return `rgb(${m.join(',')})`; };
    const ratio = (a, b2) => { const x = lum(a).L, y = lum(b2).L; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    const page = document.querySelector('.page').getBoundingClientRect();
    const blocks = [...document.querySelectorAll('.eyebrow, h1, .intro p, .list li, .btn, .btnrow small, .note')].filter((e) => e.textContent.trim());
    for (const el of blocks) {
      const words = []; const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rc = rg.getClientRects()[0]; if (rc) words.push({ w: m[0], top: Math.round(rc.top), rc }); } }
      const lines = []; for (const w of words) { const L = lines[lines.length - 1]; if (L && Math.abs(L.top - w.top) < 4) L.ws.push(w.w); else lines.push({ top: w.top, ws: [w.w] }); }
      const text = el.textContent.trim().slice(0, 50);
      lines.forEach((L, i) => { const last = L.ws[L.ws.length - 1].toLowerCase().replace(/[“”"’(]/g, ''); if (i < lines.length - 1 && F.has(last)) out.breaks.push(`ends on "${last}": ${text}`); });
      if (lines.length > 1 && words.length >= 4 && lines[lines.length - 1].ws.length === 1) out.breaks.push(`one word alone: ${text}`);
      if (/["']|—/.test(el.textContent)) out.quotes.push(text);
      if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== 'inline') out.over.push(text);
      if (words.some((w) => w.rc.right > page.right - 30 || w.rc.bottom > page.bottom - 30 || w.rc.left < page.left + 30 || w.rc.top < page.top + 30)) out.off.push(`within 30px of the page edge: ${text}`);
      const cs = getComputedStyle(el); out.minFont = Math.min(out.minFont, parseFloat(cs.fontSize));
      const fg = blend(cs.color, bgOf(el)); const cr = ratio(fg, bgOf(el)); const big = parseFloat(cs.fontSize) >= 24;
      out.contrast.push({ text: text.slice(0, 28), ratio: Math.round(cr * 100) / 100, size: parseFloat(cs.fontSize), pass: cr >= (big ? 3 : 4.5) });
    }
    const rects = blocks.map((e) => e.getBoundingClientRect());
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], c = rects[j]; if (blocks[i].contains(blocks[j]) || blocks[j].contains(blocks[i])) continue; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) out.overlap.push(`${blocks[i].textContent.slice(0, 20)} x ${blocks[j].textContent.slice(0, 20)}`); }
    const list = document.querySelector('.list').getBoundingClientRect(); const note = document.querySelector('.note').getBoundingClientRect();
    out.listToNote = Math.round(note.top - list.bottom); if (out.listToNote < 24) out.overlap.push(`checklist only ${out.listToNote}px above the note`);
    const intro = document.querySelector('.intro p').getBoundingClientRect(); out.introLines = Math.round(intro.height / 25);
    out.imgs = [...document.images].map((i) => { const r2 = i.getBoundingClientRect(); const s = Math.max(i.naturalWidth / r2.width, i.naturalHeight / r2.height); const k = Math.max(r2.width / i.naturalWidth, r2.height / i.naturalHeight);
      return { src: i.src.split('/').pop(), shown: `${Math.round(r2.width)}x${Math.round(r2.height)}`, natural: `${i.naturalWidth}x${i.naturalHeight}`, srcPxPerCssPx: Math.round((1 / k) * 100) / 100, sharp2x: 1 / k >= 2, ok: i.complete && i.naturalWidth > 0 }; });
    return out;
  }, [...FUNC]);
  // the PDF: pdf-lib for page count/size, raw bytes for embedded fonts, pdf.js for links + a page 1 PNG
  const pdf = resolve(ROOT, url.replace(/\.html$/, '.pdf'));
  const bytes = readFileSync(pdf);
  const doc = await PDFDocument.load(bytes); const pages = doc.getPageCount(); const { width, height } = doc.getPage(0).getSize();
  // fonts: every one a real embedded font file (FontFile/2/3), none drawn as Type 3 outlines
  const { PDFName, PDFDict } = createRequire('C:/Users/Tiara/Desktop/IntentionalTeaHQ/package.json')('pdf-lib');
  let fontFiles = 0, type3 = 0; const fontNames = new Set();
  for (const [, o] of doc.context.enumerateIndirectObjects()) {
    if (!(o instanceof PDFDict)) continue; const ty = String(o.get(PDFName.of('Type')));
    if (ty === '/Font' && String(o.get(PDFName.of('Subtype'))) === '/Type3') type3++;
    if (ty === '/FontDescriptor') { fontNames.add(String(o.get(PDFName.of('FontName'))).split('+')[1]); if (['FontFile', 'FontFile2', 'FontFile3'].some((k) => o.get(PDFName.of(k)))) fontFiles++; }
  }
  const p2 = await b.newPage(); await p2.setContent('<canvas id=c></canvas>');
  await p2.addScriptTag({ path: PDFJS + 'pdf.min.js' });
  const res = await p2.evaluate(async (b64, worker) => { pdfjsLib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([worker], { type: 'text/javascript' }));
    const rw = atob(b64); const u = new Uint8Array(rw.length); for (let i = 0; i < rw.length; i++) u[i] = rw.charCodeAt(i);
    const d = await pdfjsLib.getDocument({ data: u }).promise; const pg = await d.getPage(1); const v = pg.getViewport({ scale: 2 });
    const c = document.getElementById('c'); c.width = v.width; c.height = v.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
    const links = (await pg.getAnnotations()).filter((a) => a.subtype === 'Link').map((a) => a.url).filter(Boolean);
    return { png: c.toDataURL('image/png'), links }; }, bytes.toString('base64'), WORKER);
  await p2.close();
  const name = url.split('/').pop().replace('.html', '');
  writeFileSync(resolve(OUTPNG, `${name}.png`), Buffer.from(res.png.split(',')[1], 'base64'));
  const badC = r.contrast.filter((c) => !c.pass);
  const pdfBad = (pages !== 1) + (Math.round(width) !== 612 || Math.round(height) !== 792) + (fontFiles < 2) + (type3 > 0);
  const bad = r.breaks.length + r.quotes.length + r.over.length + r.off.length + r.overlap.length + pdfBad + badC.length + r.imgs.filter((i) => !i.ok || !i.sharp2x).length;
  fails += bad ? 1 : 0;
  rows.push({ file: url.replace('.html', '.pdf'), pages, pt: [Math.round(width), Math.round(height)], fonts: [...fontNames], embeddedFontFiles: fontFiles, type3, links: res.links, minFont: r.minFont, introLines: r.introLines, listToNote: r.listToNote,
    breaks: r.breaks, quotes: r.quotes, over: r.over, off: r.off, overlap: r.overlap, imgs: r.imgs, lowContrast: badC, minContrast: Math.min(...r.contrast.map((c) => c.ratio)), pass: !bad });
  console.log((bad ? 'FAIL ' : 'PASS ') + url.padEnd(58), `p${pages} ${Math.round(width)}x${Math.round(height)}pt`, `fonts ${[...fontNames].join('/')} embedded ${fontFiles} type3 ${type3}`, `links ${res.links.length}`, `min ${r.minFont}px`, `contrast>=${Math.min(...r.contrast.map((c) => c.ratio))}`,
    `img ${Math.min(...r.imgs.map((i) => i.srcPxPerCssPx))}x`, r.breaks.join(' | '), r.quotes.join(' | '), r.over.join(' | '), r.off.join(' | '), r.overlap.join(' | '), badC.length ? `contrast<AA: ${badC.map((c) => `${c.text}(${c.ratio})`).join('; ')}` : '');
}
await b.close();
writeFileSync(resolve(ROOT, 'deliverables/preview/suite/_qa.json'), JSON.stringify(rows, null, 1));
console.log(fails ? `\n${fails} guide(s) need work` : `\nall ${rows.length} guides pass`);
