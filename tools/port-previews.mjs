// Port the approved local previews into the real, published pages (3 Dec 2026, her go-live call 45:
// "I'm almost ready for the website to be live. And the portfolio to be live").
//
// The previews (preview-*.html; the portfolio is never ported, see 2. below) are what she reviewed at localhost:8080. Eleventy ignores them, so a
// deploy would have published the OLD pages. This copies each preview over its real page, word for word and class for
// class, and changes only what has to change for a public page:
//   - the noindex line the review copies carry comes off (the portfolio keeps its noindex: it is a hidden page);
//   - the canonical becomes the page's real address;
//   - every link to another preview becomes the real address (/preview-shop.html#x -> /shop#x);
//   - the shared nav/footer/sign-up files are the published /site-chrome.css + /site-chrome.js.
// Then the same nav bar and footer go onto every other page that still carried the old site header and footer
// (404, the thank-you pages, the quote and onboarding forms), so the site has ONE header and ONE footer.
//
// Re-run after any change to a preview: node tools/port-previews.mjs [--staged]  (then build: npm run build)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// --staged: read the previews from the git index (what is committed or staged), so work in progress in another lane's
// unsaved edits never gets ported by accident. Default: the files on disk.
const STAGED = process.argv.includes('--staged');
const rdPreview = (f) => STAGED ? execFileSync('git', ['show', ':' + f], { cwd: ROOT, maxBuffer: 1 << 26 }).toString('utf8') : rd(f);
const wr = (f, s) => {
  if (/(^|[\\/])portfolio\.html$/i.test(f)) throw new Error("port-previews never writes portfolio.html (4 Dec 2026): edit portfolio.html directly");
  fs.writeFileSync(path.join(ROOT, f), s);
};

// preview file -> [real file, real address, canonical]
const PAGES = [
  ['preview-home-square.html', 'index.html', '/', 'https://theintentionaltea.com/'],
  ['preview-about.html', 'about.html', '/about', 'https://theintentionaltea.com/about'],
  ['preview-services.html', 'services.html', '/services', 'https://theintentionaltea.com/services'],
  ['preview-shop.html', 'shop.html', '/shop', 'https://theintentionaltea.com/shop'],
  ['preview-freebies.html', 'freebies.html', '/freebies', 'https://theintentionaltea.com/freebies'],
  ['preview-social.html', 'social.html', '/link-in-bio', 'https://theintentionaltea.com/link-in-bio'],
];
const ADDR = Object.fromEntries(PAGES.map(([p, , a]) => [p, a]));
ADDR['preview-home.html'] = '/';

const fixLinks = (s) => s
  .replace(/\/preview-chrome\.(css|js)/g, '/site-chrome.$1')
  .replace(/\/preview-(home-square|home|about|services|shop|freebies|social)\.html(#[\w-]*)?/g, (m, name, hash = '') => {
    const a = ADDR[`preview-${name}.html`];
    return a === '/' ? (hash ? '/' + hash : '/') : a + hash;
  });

const report = [];

// 1. the six main pages
for (const [prev, real, , canon] of PAGES) {
  let s = rdPreview(prev);
  const before = s.length;
  s = s.replace(/[ \t]*<meta name="robots" content="noindex, nofollow">\r?\n/, '');
  s = s.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canon}">`);
  s = fixLinks(s);
  if (/preview-/.test(s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, ''))) {
    const left = s.match(/[^\n]*preview-[^\n]*/g).filter((l) => !/\/\*|<!--/.test(l));
    if (left.length) throw new Error(`${prev}: preview reference left:\n${left.join('\n')}`);
  }
  if (/noindex/.test(s)) throw new Error(`${prev}: still noindex`);
  wr(real, s);
  report.push(`${prev} -> ${real} (${before} -> ${s.length} chars)`);
}

// 2. the portfolio: NEVER ported (archive sweep, 4 Dec 2026). portfolio.html is now edited directly and is the only
// portfolio source; the old review copy portfolio-new.html went stale (no Snowballs packages shot, the old Gmail address)
// and was archived to _archive-2026-12-04/. Copying it would have reverted the live /portfolio. This tool never writes
// portfolio.html; edit portfolio.html itself.
report.push('portfolio.html: SKIPPED on purpose (edited directly; this tool never touches the portfolio)');

// 3. one nav bar + one footer on every page that still has the old site header/footer
const about = rd('about.html');
const cut = (src, from, to) => { const a = src.indexOf(from); const b = src.indexOf(to, a); if (a < 0 || b < 0) throw new Error('marker missing ' + from); return src.slice(a, b + to.length); };
const NEW_HEADER = cut(about, '<header class="pvc-header"', '</header>').replace(/ aria-current="page"/g, '');
const NEW_FOOTER = cut(about, '<footer class="pvc-footer"', '</footer>');
const FIT = '<div class="pvc-right"><button type="button" data-fit-open aria-haspopup="dialog" class="pvc-fit">Find Your Fit</button></div>';
const OTHERS = [
  '404.html', 'thank-you-newsletter.html', 'thank-you-booking.html', 'thank-you-quote.html', 'thank-you-intake.html', 'thank-you-astrology.html',
  'quote/build/index.html', 'quote/clarity/index.html', 'quote/operations/index.html',
  'onboarding/build/index.html', 'onboarding/clarity/index.html', 'onboarding/operations/index.html',
];
for (const f of OTHERS) {
  let s = rd(f);
  if (s.includes('class="pvc-header"')) { report.push(`${f}: already on the site chrome`); continue; }
  const hs = s.indexOf('<header class="sticky top-0'); const he = s.indexOf('</header>', hs) + 9;
  const fs0 = s.indexOf('<footer class="bg-[#FAF7F2]'); const fe = s.indexOf('</footer>', fs0) + 9;
  if (hs < 0 || fs0 < 0) throw new Error(f + ': old header/footer not found');
  const oldHeader = s.slice(hs, he);
  const header = oldHeader.includes('data-fit-open') ? NEW_HEADER.replace(/<div class="pvc-right">[\s\S]*?<\/div>\s*<\/div>/, FIT + '\n    </div>') : NEW_HEADER;
  s = s.slice(0, fs0) + NEW_FOOTER + s.slice(fe);
  s = s.slice(0, hs) + header + s.slice(he);
  if (!s.includes('/site-chrome.css')) s = s.replace('</head>', '<link rel="stylesheet" href="/site-chrome.css">\n</head>');
  if (!s.includes('/site-chrome.js')) s = s.replace('</body>', '<script src="/site-chrome.js" defer></script>\n</body>');
  wr(f, s);
  report.push(`${f}: nav bar + footer`);
}
console.log(report.join('\n'));
