// RETIRED 3 Dec 2026: this wrote the old long forms. The seven form pages are now built by tools/build-form-pages.mjs
// and the questions live in /intake/sheet.js (her 2 Dec ~11:10pm call: the forms work like the Find Your Fit quiz).
console.error('Retired: run node tools/build-form-pages.mjs instead.'); process.exit(1);
// Her 2 Dec ~4:40pm call: the nav bar is the same on every page. The quote and onboarding forms
// run on intake.css (no Tailwind), so they get the site header's exact markup with intake.css rules
// that reproduce its measured values (82px desktop / 66px phone, 9px links, logo 32/48px, Menu + Cart).
// Run: node tools/std-header-forms.mjs   (idempotent)
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LINKS = [['/', 'Home'], ['/about', 'About'], ['/services', 'Services'], ['/shop', 'Shop'], ['/freebies', 'Freebies']];

const header = (active) => {
  const a = (cls) => LINKS.map(([h, t]) =>
    `<a class='${cls}' href='${h}'${h === active ? ` aria-current='page' style='color:#9B4F4A;'` : ''}>${t}</a>`).join('\n            ');
  return `<header class="site-std" role="banner">
        <div class="hin">
            <div class="mob">
                <button type="button" onclick="toggleMenu()" class="header-link menu" aria-label="Toggle Menu" aria-expanded="false" aria-controls="mobile-nav">
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    <span>Menu</span>
                </button>
            </div>
            <nav class="desk" aria-label="Main">
            ${a('header-link')}
            </nav>
            <div class="logo"><a href="/"><img src="/images/Logo_Main.png" alt="The Intentional Tea Logo"></a></div>
            <div class="right">
                <a href="https://gumroad.com/checkout" class="gumroad-scroll cart">
                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                    <span class="header-link">Cart</span>
                </a>
            </div>
        </div>
        <nav id="mobile-nav" aria-label="Main">
            ${a('header-link block')}
        </nav>
    </header>`;
};

const SCRIPT = `<script>function toggleMenu(){var n=document.getElementById('mobile-nav');n.classList.toggle('active');var b=document.querySelector('[aria-controls="mobile-nav"]');if(b)b.setAttribute('aria-expanded',n.classList.contains('active'));}</script>`;
const GUM = `<script src="https://gumroad.com/js/gumroad.js" defer></script>`;

const pages = ['quote/clarity', 'quote/operations', 'quote/build', 'onboarding/clarity', 'onboarding/operations', 'onboarding/build'];
for (const p of pages) {
  const f = resolve(ROOT, p, 'index.html');
  let s = readFileSync(f, 'utf8');
  const i = s.search(/<header class="site(-std)?"/); const j = s.indexOf('</header>', i) + 9;
  if (i < 0) { console.log(p, 'no header'); continue; }
  s = s.slice(0, i) + header('/services') + s.slice(j);
  if (!s.includes('gumroad.com/js/gumroad.js')) s = s.replace('</head>', `  ${GUM}\n</head>`);
  if (!s.includes('function toggleMenu')) s = s.replace('</body>', `${SCRIPT}\n</body>`);
  writeFileSync(f, s);
  console.log(p, 'header = site header');
}

// intake.css: replace the old header rules with the site header's measured values
const cssF = resolve(ROOT, 'intake/intake.css');
let css = readFileSync(cssF, 'utf8');
const START = '/* Header: the site\'s own */';
const a = css.indexOf(START);
const b = css.indexOf('@media (max-width: 900px) { header.site nav', a);
const bEnd = css.indexOf('\n', b) + 1;
if (a >= 0 && b > a) {
  const NEW = `/* Header: the site's own (2 Dec: same markup and measured values as every main page; her call "no difference") */
header.site, header.site-std { position: sticky; top: 0; z-index: 50; background: var(--cream); border-bottom: 1px solid rgba(0,0,0,0.1); }
header.site .in { max-width: 1280px; margin: 0 auto; padding: 12px 24px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
header.site nav { display: flex; gap: 24px; }
.header-link { text-transform: uppercase; letter-spacing: 0.2em; font-size: 9px; font-weight: 700; color: #1a1a1a; text-decoration: none; transition: color 0.3s; line-height: 1.5; }
.header-link:hover { color: #E2C0B9; }
header.site img { height: 32px; width: auto; display: block; max-width: none; }
@media (min-width: 768px) { header.site img { height: 48px; } }
header.site .right { display: flex; justify-content: flex-end; }
@media (max-width: 900px) { header.site nav { display: none; } }
.hin { max-width: 1280px; margin: 0 auto; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; }
.hin .mob { width: 33.3333%; }
.hin .desk { display: none; }
.hin .logo { width: 33.3333%; display: flex; justify-content: center; }
.hin .logo img { height: 32px; width: auto; object-fit: contain; display: block; max-width: none; }
.hin .right { width: 33.3333%; display: flex; justify-content: flex-end; align-items: center; }
@media (min-width: 768px) { .hin .logo img { height: 48px; } }
@media (min-width: 1280px) { .hin .mob { display: none; } .hin .desk { display: flex; width: 40%; justify-content: flex-start; gap: 24px; } .hin .logo { width: 20%; } .hin .right { width: 40%; } }
.hin .menu { display: flex; align-items: center; gap: 8px; background: none; border: 0; padding: 0; cursor: pointer; }
.hin .menu svg { pointer-events: none; }
.hin .cart { display: flex; align-items: center; gap: 8px; text-decoration: none; color: #1a1a1a; }
.hin .cart:hover svg { color: #9B4F4A; }
header.site-std #mobile-nav { display: none; flex-direction: column; align-items: center; gap: 16px; padding: 16px 24px 24px; border-top: 1px solid rgba(0,0,0,0.05); background: var(--cream); }
header.site-std #mobile-nav.active { display: flex; }
@media (min-width: 1280px) { header.site-std #mobile-nav { display: none !important; } }
`;
  css = css.slice(0, a) + NEW + css.slice(bEnd);
  writeFileSync(cssF, css);
  console.log('intake.css header rules replaced');
} else console.log('intake.css: header rules already replaced or markers moved');
