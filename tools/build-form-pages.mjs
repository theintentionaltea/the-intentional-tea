// Builds the seven form pages (3 Dec 2026). Her 2 Dec ~11:10pm call: the quote and intake forms work like the Find
// Your Fit quiz, "a quick little pop-up fill out their thing, and then they get the little whatever". The questions,
// the sheet and the sending all live in /intake/sheet.js (+ /intake/sheet.css on top of /fit-quiz.css); each page here
// is the shell that holds the sheet at the form's own address:
//   - the six business forms: the site's own header and footer, copied from about.html at build time (her 2 Dec calls:
//     the header and footer never change), the sheet between them on the site black;
//   - the Astrology Report intake: no site navigation (her 2 Dec ~4:40pm call: "there should be no navigation bar to my
//     website on this intake form ... This page should be its own design"), only the logo bar and a one-line footer.
// On the services page the same sheet opens as a pop-up over the page (services.html loads sheet.js).
// This replaces tools/build-notion-forms.mjs and tools/std-header-forms.mjs (both retired: they wrote the old long forms).
// Run: node tools/build-form-pages.mjs
import { readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const about = readFileSync(resolve(ROOT, 'about.html'), 'utf8');
const cut = (from, to) => {
  const a = about.indexOf(from); const b = about.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error('about.html marker missing: ' + from);
  return about.slice(a, b + to.length);
};
const siteStyle = cut('<style>', '</style>');
const header = cut('<!-- Header -->', '</header>')
  .replace(/ aria-current=(['"])page\1/g, '') // the site chrome (3 Dec) uses double quotes
  .replace(/ style='color:#9B4F4A;'/g, '')
  .replace('src="images/', 'src="/images/');
const footer = cut('<!-- Footer -->', '</footer>');
const skip = cut('<a href="#main-content"', '</a>');
// 4 Dec 2026: the nav item reads "Free Downloads" (was "Freebies"); the address stays /freebies
if (!/href=['"]\/freebies['"]>Free Downloads</.test(header)) throw new Error('about.html header: Free Downloads must link to /freebies');

const PAGES = [
  { key: 'quote/build', title: 'Full Business Build · Request a Quote', h1: 'Request a quote: Full Business Build',
    desc: 'Request a quote for the Full Business Build. Done-with-you business setup, start to finish.' },
  { key: 'quote/clarity', title: 'Request a Quote · Business Audit', h1: 'Request a quote: Business Audit',
    desc: 'Request a quote for the Business Audit. One recorded call through your business and a written audit you keep.' },
  { key: 'quote/operations', title: 'Custom Operations &amp; Systems Hub · Request a Quote', h1: 'Request a quote: Custom Operations &amp; Systems Hub',
    desc: 'Request a quote for the Custom Operations &amp; Systems Hub. A Notion hub built around how your business runs.' },
  { key: 'onboarding/build', title: 'Full Business Build · Intake', h1: 'Your intake: Full Business Build',
    desc: 'Onboarding intake for the Full Business Build.' },
  { key: 'onboarding/clarity', title: 'Onboarding · Business Audit', h1: 'Your intake: Business Audit',
    desc: 'Onboarding intake for the Business Audit.' },
  { key: 'onboarding/operations', title: 'Custom Operations &amp; Systems Hub · Intake', h1: 'Your intake: Custom Operations &amp; Systems Hub',
    desc: 'Onboarding intake for the Custom Operations &amp; Systems Hub.' },
  { key: 'intake/astrology', astro: true, title: 'The Intentional Astrology Report · Intake Form', h1: 'The Intentional Astrology Report intake',
    desc: 'The intake for your Intentional Astrology Report: your birth data and what you want the report to focus on.' },
];

const NOSCRIPT = (astro) => `<noscript><div class="ff-noscript"><p>This form needs JavaScript to send. Turn it on and reload, or email your answers to <a href="mailto:hello@theintentionaltea.com">hello@theintentionaltea.com</a> and ${astro ? 'I’ll start your report from there' : 'I’ll take it from there'}.</p></div></noscript>`;

const headTop = (p) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${p.title} | The Intentional Tea</title>
    <meta name="robots" content="noindex, nofollow">
    <meta name="description" content="${p.desc}">
    <!-- Built by tools/build-form-pages.mjs. Do not hand-edit: the questions are in /intake/sheet.js. -->
    <link rel="icon" type="image/png" href="/images/favicon.png">
    <link rel="preload" href="/fonts/lora-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/fonts/fonts.css">`;
const scripts = `    <!-- Analytics + Pinterest tag load only after cookie consent (consent.js) -->
    <script src="/consent.js" defer></script>
    <script src="/a11y.js" defer></script>
    <script src="/form-guard.js" defer></script>
    <script src="/intake/sheet.js" defer></script>
    <script src="/events.js" defer></script>`;

const business = (p) => `${headTop(p)}
    <link rel="stylesheet" href="/tailwind.css">
    <script src="https://gumroad.com/js/gumroad.js" defer></script>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/fit-quiz.css">
    <link rel="stylesheet" href="/intake/sheet.css">
${scripts}
${siteStyle}
<style>
/* The sheet fills the window between the header and the footer (sheet.js sets its height); the page is the site black. */
body { display: flex; flex-direction: column; min-height: 100vh; }
#main-content.ff-page { flex: 1 0 auto; background: #1a1a1a; }
</style>
<link rel="stylesheet" href="/site-chrome.css">
</head>
<body class="antialiased">
${skip}

    ${header}

    <main id="main-content" class="ff-page">
        <h1 class="sr-only">${p.h1}</h1>
        <div data-form-sheet="${p.key}"></div>
        ${NOSCRIPT(false)}
    </main>

    ${footer}

    <script>
        function toggleMenu() {
            const nav = document.getElementById('mobile-nav');
            nav.classList.toggle('active');
            const btn = document.querySelector('[aria-controls="mobile-nav"]');
            if (btn) btn.setAttribute('aria-expanded', nav.classList.contains('active'));
        }
    </script>
<script src="/site-chrome.js" defer></script>
</body>
</html>
`;

// The Astrology Report intake: its own page. The logo bar matches the site header's height and logo; no navigation.
const astro = (p) => `${headTop(p)}
    <link rel="stylesheet" href="/fit-quiz.css">
    <link rel="stylesheet" href="/intake/sheet.css">
${scripts}
<style>
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; display: flex; flex-direction: column; min-height: 100vh; background: #1a1a1a; font-family: 'Instrument Sans', system-ui, sans-serif; color: #2D2826; -webkit-font-smoothing: antialiased; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
.skip-link { position: absolute; left: 16px; top: -60px; z-index: 100; padding: 10px 16px; background: #000; color: #fff; font-size: 12px; text-transform: uppercase; letter-spacing: .2em; font-weight: 700; text-decoration: none; }
.skip-link:focus { top: 16px; }
.ab { height: 82px; display: flex; align-items: center; justify-content: center; background: #FAF7F2; border-bottom: 1px solid rgba(0,0,0,.1); }
.ab img { display: block; height: 48px; width: auto; }
.ab a:focus-visible { outline: 2px solid #1a1a1a; outline-offset: 4px; }
#main-content.ff-page { flex: 1 0 auto; background: #1a1a1a; }
.af { display: flex; justify-content: center; align-items: center; gap: 18px; padding: 18px 24px; background: #FAF7F2; border-top: 1px solid rgba(0,0,0,.05); font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .3em; color: rgba(26,26,26,.7); }
.af p { margin: 0; }
.af a { color: inherit; text-decoration: none; }
.af a:hover { color: #000; text-decoration: underline; text-underline-offset: 4px; }
.af a:focus-visible { outline: 2px solid #1a1a1a; outline-offset: 3px; }
@media (max-width: 820px) { .ab { height: 66px; } .ab img { height: 32px; } .af { flex-direction: column; gap: 8px; } }
</style>
</head>
<body>
<a href="#main-content" class="skip-link">Skip to content</a>
<header class="ab" role="banner"><a href="/"><img src="/images/logo-label.webp" alt="The Intentional Tea home" width="295" height="48"></a></header>
<main id="main-content" class="ff-page">
    <h1 class="sr-only">${p.h1}</h1>
    <div data-form-sheet="${p.key}"></div>
    ${NOSCRIPT(true)}
</main>
<footer class="af" role="contentinfo"><p>© 2026 The Intentional Tea</p><a href="/privacy">Privacy</a><a href="/accessibility.html">Accessibility</a></footer>
</body>
</html>
`;

for (const p of PAGES) {
  writeFileSync(resolve(ROOT, p.key, 'index.html'), p.astro ? astro(p) : business(p));
  console.log('built', p.key + '/index.html');
}
