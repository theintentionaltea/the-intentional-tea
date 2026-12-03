// Review page for the Start Here suite: every guide beside the site home and the portfolio.
// node tools/build-start-here-suite-page.mjs   (run after build-start-here.mjs + qa-start-here.mjs)
// Thumbnails are the real PDF renders (deliverables/preview/suite/pdf/*.png), converted to JPG.
import sharp from 'sharp';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { resolve } from 'path';

const ROOT = resolve(import.meta.dirname, '..');
const SUITE = resolve(ROOT, 'deliverables/preview/suite');
const JPG = resolve(SUITE, 'jpg'); mkdirSync(JPG, { recursive: true });
const SCR = resolve(ROOT, 'tools/_scratch/sh3');

const SETS = [
  ['Website', 'Linked from the site and the thank-you pages.', [
    ['start-here-planner', 'Calendar & Financial Planner', '../start-here-planner.pdf'],
    ['start-here-templates', 'Templates', '../start-here-templates.pdf'],
    ['start-here-stickers', 'Sticker Books', '../start-here-stickers.pdf'],
    ['start-here-life-reset', 'The Intentional Life Reset', '../start-here-life-reset.pdf'],
    ['start-here-astrology', 'The Intentional Astrology Report', '../start-here-astrology.pdf'],
  ].map(([n, t, p]) => [n + '-site', t, p, 'deliverables/' + n + '.pdf'])],
  ['Final Products', 'The guides inside the product downloads. Built beside the originals; nothing in Final Products is replaced yet.', [
    ['final-start-here-planner', 'Calendar & Life Planner'],
    ['final-start-here-financial', 'Financial Planner'],
    ['final-how-to-open-2027', '2027 dated editions'],
    ['final-how-to-open', 'Booklet, templates, workbooks'],
    ['final-start-here-stickers', 'Sticker Books'],
    ['final-Intentional_Life_Reset_Download', 'The Intentional Life Reset'],
    ['final-Start_Here_Astrology_Report_Intake', 'The Intentional Astrology Report'],
    ['final-Start_Here_The_Intentional_Collection', 'The Intentional Collection'],
  ].map(([n, t]) => [n, t, '../suite/' + n + '.pdf', 'deliverables/suite/' + n + '.pdf'])],
  ['HQ sheets', 'The three sheets from BUSINESS-OPERATIONS/start-here.', [
    ['hq-start-here-planner', 'Planners'],
    ['hq-start-here-stickers', 'Sticker Books'],
    ['hq-start-here', 'Everything else'],
  ].map(([n, t]) => [n, t, '../suite/' + n + '.pdf', 'deliverables/suite/' + n + '.pdf'])],
];

const REFS = [
  ['ref-home-hero', 'ref-home-00.png', 'Site home', 709],
  ['ref-home-workbooks', 'ref-home-01.png', 'Site home, workbooks'],
  ['ref-pf-hero', 'ref-pf-00.png', 'Portfolio'],
  ['ref-pf-parts', 'ref-pf-parts.png', 'Portfolio, three parts', 720],
  ['ref-pf-rules', 'ref-pf-rules.png', 'Portfolio, six rules'],
];
for (const [o, f, , cropH] of REFS) {
  const src = resolve(SCR, f), dst = resolve(SUITE, o + '.jpg');
  if (existsSync(src)) await (cropH ? sharp(src).extract({ left: 0, top: 0, width: 1440, height: cropH }) : sharp(src)).jpeg({ quality: 86, mozjpeg: true }).toFile(dst);
  if (!existsSync(dst)) throw new Error('missing ref ' + o);
}
for (const [, , items] of SETS) for (const [n] of items) {
  await sharp(resolve(SUITE, 'pdf', n + '.png')).resize({ width: 1100 }).jpeg({ quality: 86, mozjpeg: true }).toFile(resolve(JPG, n + '.jpg'));
}
const qa = JSON.parse(readFileSync(resolve(SUITE, '_qa.json'), 'utf8'));
const passed = (Array.isArray(qa) ? qa : qa.results || []).filter((r) => r.pass !== false && r.ok !== false).length;
const total = SETS.reduce((s, x) => s + x[2].length, 0);

const card = ([n, t, href, path]) => `<a class="g" href="${href}"><img src="suite/jpg/${n}.jpg" alt="${t} Start Here guide" width="1100" height="1424"><span class="t">${t}</span><span class="p">${path}</span></a>`;
const ref = (o, cap, h = 900) => `<figure class="r"><img src="suite/${o}.jpg" alt="${cap}" width="1440" height="${h}"><figcaption>${cap}</figcaption></figure>`;
const guide = (n, t) => `<figure class="r g2"><img src="suite/jpg/${n}.jpg" alt="${t} Start Here guide" width="1100" height="1424"><figcaption>${t}</figcaption></figure>`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Start Here suite · review</title>
<link rel="stylesheet" href="/fonts/fonts.css">
<style>
*{box-sizing:border-box;margin:0}
body{background:#FAF7F2;color:#2D2826;font:16px/1.6 'Instrument Sans',sans-serif}
.w{max-width:1360px;margin:0 auto;padding:0 40px}
header{padding:56px 0 40px;border-bottom:1px solid rgba(26,26,26,.13)}
.k{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#7A5C53;font-weight:600}
h1,h2{font-family:Lora,serif;font-weight:500;letter-spacing:-.025em;line-height:1.08}
h1{font-size:56px;margin-top:14px}h2{font-size:38px;margin-top:10px}
.pk{color:#C99B92;display:block}
.lede{max-width:640px;margin-top:18px;color:#4F4642}
section{padding:64px 0;border-bottom:1px solid rgba(26,26,26,.13)}
section.sand{background:#F3EDE6}
.side{display:grid;grid-template-columns:1.55fr 1fr 1fr;gap:24px;margin-top:32px;align-items:start}
.side .col{display:grid;gap:24px}
figure.r img,.g img{display:block;width:100%;height:auto;box-shadow:0 1px 2px rgba(26,26,26,.06),0 8px 24px rgba(26,26,26,.08)}
figcaption{font-size:13px;color:#4F4642;margin-top:10px}
.ties{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:32px;border-top:1px solid rgba(26,26,26,.13)}
.ties div{padding:24px 24px 24px 0;border-bottom:1px solid rgba(26,26,26,.13)}
.ties b{display:block;font:500 19px/1.3 Lora,serif;letter-spacing:-.02em;margin-bottom:6px}
.ties p{font-size:14px;color:#4F4642}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;margin-top:32px}
.g{color:inherit;text-decoration:none;display:block}
.g .t{display:block;font:500 17px/1.3 Lora,serif;margin-top:12px}
.g .p{display:block;font-size:12px;color:#7A5C53;word-break:break-all}
.g:hover .t{text-decoration:underline;text-decoration-color:#E2C0B9;text-underline-offset:4px}
.qa{margin-top:16px;font-size:14px;color:#4F4642}
@media(max-width:900px){.w{padding:0 24px}.side,.ties{grid-template-columns:1fr}.grid{grid-template-columns:1fr 1fr}h1{font-size:40px}}
</style></head><body>
<header><div class="w"><span class="k">Start Here · review</span>
<h1>Every Start Here&nbsp;guide,<span class="pk">beside the site.</span></h1>
<p class="lede">${total} guides from one template, each one page. The site and portfolio shots sit next to them so the whole set reads together. Click any guide to open its PDF.</p>
<p class="qa">Checks: ${passed} of ${total} pass (one page each, no clipped or crowded text, no overlaps, images sharp).</p></div></header>

<section class="sand"><div class="w"><span class="k">Side by side</span>
<h2>Site, portfolio<span class="pk">and the guides.</span></h2>
<div class="side">
<div class="col">${ref('ref-home-hero', 'Site home', 709)}${ref('ref-pf-parts', 'Portfolio, three parts of one business', 720)}${ref('ref-pf-rules', 'Portfolio, six rules')}</div>
<div class="col">${guide('start-here-planner-site', 'Planner guide')}${guide('final-Start_Here_The_Intentional_Collection', 'Collection guide')}</div>
<div class="col">${guide('start-here-stickers-site', 'Sticker guide')}${guide('start-here-astrology-site', 'Astrology Report guide')}</div>
</div></div></section>

<section><div class="w"><span class="k">What ties them together</span>
<h2>One family,<span class="pk">its own look.</span></h2>
<div class="ties">
<div><b>Same logo, same header line</b><p>The label logo centred in a thin top line, like the site header.</p></div>
<div><b>Same headline</b><p>Lora upright, second line in the site's soft pink.</p></div>
<div><b>Same numbered parts</b><p>Big pink 01 and 02 in ruled columns, like the portfolio's three parts.</p></div>
<div><b>Same grounds</b><p>White paper with one sand band. No black bar, pink only as an accent.</p></div>
<div><b>Same product pictures</b><p>The shop's own product images, square corners, flush to the edge.</p></div>
<div><b>Same small type</b><p>Spaced taupe labels, Instrument Sans text, a blush button and blush-underlined links.</p></div>
</div></div></section>

${SETS.map(([name, note, items], i) => `<section${i === 1 ? ' class="sand"' : ''}><div class="w"><span class="k">${items.length} guides</span>
<h2>${name}</h2><p class="lede">${note}</p>
<div class="grid">${items.map(card).join('')}</div></div></section>`).join('\n')}
</body></html>`;
writeFileSync(resolve(ROOT, 'deliverables/preview/start-here-suite.html'), html);
console.log('wrote start-here-suite.html', total, 'guides, qa pass', passed);
