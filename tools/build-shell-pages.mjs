// Builds the 404 and the two thank-you pages on the SAME shell as every main site page
// (her 2 Dec ~4:40pm call: "the header and the footer should just be standard across the website").
// The header, footer, head stylesheets and menu script are copied from about.html at build time,
// so these pages can never drift from the site again. Run: node tools/build-shell-pages.mjs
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
// Shared site styles (the <style> block every main page carries), header and footer, verbatim.
const siteStyle = cut('<style>', '</style>');
const header = cut('<!-- Header -->', '</header>')
  .replace(/ aria-current='page'/g, '')
  .replace(/ style='color:#9B4F4A;'/g, '')
  .replace('src="images/Logo_Main.png"', 'src="/images/Logo_Main.png"');
const footer = cut('<!-- Footer -->', '</footer>');
const skip = cut('<a href="#main-content"', '</a>');

const head = ({ title, pin, css }) => `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <meta name="robots" content="noindex, nofollow">
    <link rel="icon" type="image/png" href="/images/favicon.png">
    <link rel="preload" href="/fonts/lora-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/fonts/fonts.css">
    <link rel="stylesheet" href="/tailwind.css">
    <script src="https://gumroad.com/js/gumroad.js" defer></script>
    <link rel="stylesheet" href="/style.css">
${pin ? `    <script>window.TIT_PIN_EVENTS = ['${pin}'];</script>\n` : ''}    <!-- Analytics + Pinterest tag load only after cookie consent (consent.js) -->
    <script src="/consent.js" defer></script>
    <script src="/a11y.js" defer></script>
${siteStyle}
<style>
/* Shared on these three pages: the site's own button (shop.html "See Business Operations") and label colours */
.sb { display: inline-block; padding: 14px 40px; border-radius: 8px; font-family: 'Instrument Sans', sans-serif; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3em; text-decoration: none; text-align: center; transition: background-color .3s, color .3s; }
.sb-ink { background: #1a1a1a; color: #fff; } .sb-ink:hover { background: #C99B92; color: #fff; }
.sb-blush { background: #E2C0B9; color: #1a1a1a; } .sb-blush:hover { background: #fff; color: #1a1a1a; }
.tl { font-family: 'Instrument Sans', sans-serif; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3em; text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 1px; }
.h-page { text-align: inherit !important; font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; line-height: 1.12; font-size: 32px; margin: 0; }
@media (min-width: 768px) { .h-page { font-size: 44px; } }
main a:focus-visible, main button:focus-visible { outline: 2px solid #9B4F4A; outline-offset: 3px; }
${css}
</style>
</head>
<body class="antialiased">
${skip}

    ${header}

`;

const tail = (extra = '') => `

    ${footer}

    <script>
        function toggleMenu() {
            const nav = document.getElementById('mobile-nav');
            nav.classList.toggle('active');
            const btn = document.querySelector('[aria-controls="mobile-nav"]');
            if (btn) btn.setAttribute('aria-expanded', nav.classList.contains('active'));
        }
    </script>
${extra}<script src="/events.js" defer></script>
</body>
</html>
`;

// Each page is designed desktop first from a real reference (D:/HQ-research/web-refs-2026-12-02),
// on its OWN surface, never the cream of the nav and footer (her 2 Dec ~5:20pm call).

// ── 404 · reference: Parachute / Brightland split screen. Full-bleed still life on the left,
//    a stone panel (the shop-cover ground #D8CFC6) on the right holding one message, one action. ──
const p404 = head({
  title: 'Page not found | The Intentional Tea',
  css: `
.nf { display: grid; min-height: calc(100vh - 82px - 71px); background: #D8CFC6; }
@media (min-width: 900px) { .nf { grid-template-columns: 7fr 5fr; } }
.nf .ph { position: relative; min-height: 300px; background: #cfc5ba url('/images/pages/notfound-vases.webp') center 62% / cover no-repeat; }
.nf .tx { display: flex; flex-direction: column; justify-content: center; padding: 56px 24px 64px; }
@media (min-width: 900px) { .nf .tx { padding: 96px 8vw 96px 72px; } }
.nf .num { font-family: 'Lora', serif; font-weight: 500; font-size: 96px; line-height: .85; letter-spacing: -0.04em; color: #fff; margin: 0 0 32px; opacity: .92; }
@media (min-width: 900px) { .nf .num { font-size: 148px; } }
.nf .label-text { color: #6E3F3B; display: block; margin-bottom: 16px; }
.nf .h-page { color: #1a1a1a; max-width: 12ch; }
@media (min-width: 900px) { .nf .h-page { font-size: 52px; } }
.nf p.s { font-size: 17px; line-height: 1.65; color: rgba(26,26,26,.74); margin: 18px 0 40px; max-width: 30ch; }
.nf .sb { align-self: flex-start; }
@media (max-width: 899px) { .nf .sb { align-self: stretch; } }
`}) + `    <main id="main-content" class="nf">
        <div class="ph" role="img" aria-label="Clay vases on a stone floor in soft light"></div>
        <div class="tx">
            <p class="num" aria-hidden="true">404</p>
            <h1 class="h-page">This page doesn’t exist.</h1>
            <p class="s">The rest of the site still does.</p>
            <a class="sb sb-ink btn-press" href="/">Back to home</a>
        </div>
    </main>` + tail();

// ── Booking + Welcome: the 404's family (her 2 Dec night call: "it should be matching the vibe of
//    the 404 page", "this isn't a web page", no header band, no stacked sections). One full-bleed
//    still on the left, the stone panel on the right holding the whole message, vertically centred.
//    Spacing on a 4px grid; one type scale shared with the 404 (label 10, h1 52, body 17/15). ──
const SPLIT_CSS = `
.sp { display: grid; min-height: calc(100vh - 82px - 71px); background: #D8CFC6; }
@media (min-width: 960px) { .sp { grid-template-columns: 7fr 5fr; } }
.sp .ph { min-height: 280px; background-color: #cfc5ba; background-size: cover; background-repeat: no-repeat; }
.sp .tx { min-width: 0; display: flex; flex-direction: column; justify-content: center; padding: 48px 24px 56px; text-align: left; }
@media (min-width: 960px) { .sp .tx { padding: 72px 8vw 72px 72px; } }
.sp .label-text { color: #6E3F3B; display: block; margin-bottom: 16px; }
.sp .h-page { color: #1a1a1a; font-size: 36px; line-height: 1.1; }
@media (min-width: 960px) { .sp .h-page { font-size: 52px; } }
.sp .sub { font-size: 17px; line-height: 28px; color: rgba(26,26,26,.74); margin: 20px 0 0; max-width: 34ch; }
.sp ol { list-style: none; margin: 36px 0 0; padding: 0; max-width: 440px; }
.sp li { display: grid; grid-template-columns: 36px 1fr; padding: 16px 0; border-top: 1px solid rgba(26,26,26,.16); }
.sp li:last-child { border-bottom: 1px solid rgba(26,26,26,.16); }
.sp .n { font-family: 'Lora', serif; font-weight: 500; font-size: 14px; line-height: 24px; color: #6E3F3B; }
.sp .t { font-family: 'Lora', serif; font-weight: 500; font-size: 18px; line-height: 24px; letter-spacing: -0.01em; color: #1a1a1a; margin: 0 0 4px; }
.sp .d { font-size: 15px; line-height: 24px; color: rgba(26,26,26,.72); margin: 0; }
.sp .d a { color: #1a1a1a; text-decoration: underline; text-underline-offset: 3px; }
.sp .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; margin-top: 36px; }
.sp .tl { color: #1a1a1a; } .sp .tl:hover { color: #6E3F3B; }
.sp .code { margin-top: 36px; max-width: 440px; border-top: 1px solid rgba(26,26,26,.16); border-bottom: 1px solid rgba(26,26,26,.16); padding: 20px 0; }
.sp .code .k { color: rgba(26,26,26,.6); display: block; margin: 0; }
.sp .code .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 16px; margin-top: 8px; }
.sp .code .c { font-family: 'Lora', serif; font-weight: 500; font-size: 26px; line-height: 40px; letter-spacing: .06em; color: #1a1a1a; margin: 0; user-select: all; }
.sp .code button { border: 1px solid #1a1a1a; background: transparent; color: #1a1a1a; cursor: pointer; padding: 12px 16px; flex: none; }
.sp .code button:hover { background: #1a1a1a; color: #fff; }
.sp .fine { font-size: 15px; line-height: 24px; color: rgba(26,26,26,.72); margin: 12px 0 0; max-width: 440px; }
@media (max-width: 959px) { .sp .acts .sb { width: 100%; } }
`;

const booking = head({ title: 'Booking Confirmed | The Intentional Tea', pin: 'lead', css: SPLIT_CSS }) + `    <main id="main-content" class="sp">
        <div class="ph" style="background-image:url('/images/pages/confirmed-chair.webp'); background-position:center 45%;" role="img" aria-label="A cream armchair beside a fluted oak wall"></div>
        <div class="tx">
            <span class="label-text">Payment received</span>
            <h1 class="h-page">Your booking is confirmed.</h1>
            <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
            <ol>
                <li><span class="n" aria-hidden="true">01</span><div><p class="t">Check your inbox</p><p class="d">A payment receipt from Stripe is on its way to you now.</p></div></li>
                <li><span class="n" aria-hidden="true">02</span><div><p class="t">I’ll reach out within 48 hours</p><p class="d">Expect your intake form or session details, whichever applies to what you booked.</p></div></li>
                <li><span class="n" aria-hidden="true">03</span><div><p class="t">Questions in the meantime?</p><p class="d">Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></div></li>
            </ol>
            <div class="acts">
                <a class="sb sb-ink btn-press" href="/">Back to home</a>
                <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
            </div>
        </div>
    </main>` + tail();

const signup = head({ title: 'Welcome to the List | The Intentional Tea', pin: 'signup', css: SPLIT_CSS }) + `    <main id="main-content" class="sp">
        <div class="ph" style="background-image:url('/images/pages/welcome-folder.webp'); background-position:center 50%;" role="img" aria-label="A linen folder resting on a linen seat"></div>
        <div class="tx">
            <span class="label-text">You’re on the list</span>
            <h1 class="h-page">Welcome in.</h1>
            <p class="sub">You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.</p>
            <div class="code">
                <span class="label-text k">Your 20% off code</span>
                <div class="row">
                    <p class="c" id="promo-code">INTENTIONAL20</p>
                    <button type="button" class="sb btn-press" id="copy-code" aria-live="polite">Copy code</button>
                </div>
            </div>
            <p class="fine">Use it at checkout on any single product. Bundles are already discounted. It doesn’t expire.</p>
            <div class="acts">
                <a class="sb sb-ink btn-press" href="/shop">Shop the collection</a>
                <a class="tl" href="/resources">Grab the free resources</a>
            </div>
        </div>
    </main>` + tail(`<script>
  (function () {
    var b = document.getElementById('copy-code'); if (!b) return;
    b.addEventListener('click', function () {
      var code = document.getElementById('promo-code').textContent.trim();
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy code'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done); else done();
    });
  })();
</script>
`);

writeFileSync(resolve(ROOT, '404.html'), p404);
writeFileSync(resolve(ROOT, 'thank-you-booking.html'), booking);
writeFileSync(resolve(ROOT, 'thank-you-newsletter.html'), signup);
console.log('built 404.html, thank-you-booking.html, thank-you-newsletter.html on the about.html shell');
