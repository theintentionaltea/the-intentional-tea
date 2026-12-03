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

// ── 404, Booking, Welcome: ONE measured system (her 2 Dec late call: "measure where every single
//    thing is on the page", text is the focal point, the image supports, margins everywhere, the
//    site's own colour scheme, not all cream).
//    GRID at 1440: container 1280, side margins 80 + 64 padding = 144 to the text edge and 144 from
//    the image edge; 12 columns, 32 gutter. Text = columns 1-7 (the larger share). Image = columns
//    8-12, 4:3, inset, never full-bleed, never taller than the text block. Vertical: the block is
//    centred, top space = bottom space. Type: label 10 / h1 60 / body 18 / small 15. Spacing: 4px
//    grid (16, 24, 36, 48, 72). Ground: the site's black #1a1a1a, white type, blush only on the label. ──
const PG_CSS = `
/* Layout = the 2 Dec 6:05pm build she screenshotted (64px above the label, photo as tall as the text, nothing resized).
   Only change: the thin footer sits at the bottom of the window and the black runs down to it, so no white block shows under the footer. */
html, body { height: 100%; }
body { min-height: 100vh; display: flex; flex-direction: column; }
body > header, body > footer { flex: none; }
.pg { flex: 1 0 auto; background: #1a1a1a; color: #fff; display: flex; align-items: center; }
.pg .in { width: 100%; max-width: 1280px; margin: 0 auto; padding: 64px 64px; display: grid; grid-template-columns: repeat(12, 1fr); column-gap: 32px; align-items: stretch; }
.pg .msg { grid-column: 1 / 8; text-align: left; min-width: 0; align-self: center; }
.pg .label-text { color: #E2C0B9; display: block; margin-bottom: 24px; }
.pg .h-page { color: #fff; font-size: 60px; line-height: 64px; }
.pg .sub { font-size: 18px; line-height: 30px; color: rgba(255,255,255,.74); margin: 24px 0 0; max-width: 46ch; }
.pg .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 32px; margin-top: 36px; }
.pg .tl { color: #fff; } .pg .tl:hover { color: #E2C0B9; }
/* the photo is exactly as tall as the text beside it */
.pg .ph { grid-column: 8 / 13; min-height: 236px; border-radius: 4px; background-color: #2a2623; background-size: cover; background-position: center; background-repeat: no-repeat; }
.pg ol { grid-column: 1 / 13; list-style: none; margin: var(--om, 48px) 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 32px; }
.pg li { text-align: left; border: 1px solid rgba(255,255,255,.18); border-radius: 8px; overflow: hidden; display: flex; flex-direction: column; }
.pg li .th { display: block; height: var(--th, 150px); background-size: cover; background-position: center; background-color: #2a2623; }
.pg li .bd { display: grid; grid-template-columns: 36px 1fr; padding: var(--cp, 24px) 24px calc(var(--cp, 24px) + 2px); }
.pg .n { font-family: 'Lora', serif; font-weight: 500; font-size: 15px; line-height: 28px; color: #E2C0B9; }
.pg .t { font-family: 'Lora', serif; font-weight: 500; font-size: 20px; line-height: 28px; letter-spacing: -0.01em; color: #fff; margin: 0 0 8px; }
.pg .d { font-size: 15px; line-height: 24px; color: rgba(255,255,255,.68); margin: 0; }
.pg .t a { color: #fff; text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; } .pg .t a:hover { color: #E2C0B9; }
.pg .d a { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
.pg .code { margin-top: 36px; max-width: 520px; border: 1px solid rgba(255,255,255,.22); border-radius: 8px; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px 24px; flex-wrap: wrap; }
.pg .code .k { color: rgba(255,255,255,.6); display: block; margin: 0 0 4px; }
.pg .code .c { font-family: 'Lora', serif; font-weight: 500; font-size: 28px; line-height: 36px; letter-spacing: .06em; color: #fff; margin: 0; user-select: all; }
.pg .code button { border: 1px solid rgba(255,255,255,.6); background: transparent; color: #fff; cursor: pointer; padding: 12px 20px; flex: none; }
.pg .code button:hover { background: #fff; color: #1a1a1a; }
.pg .fine { font-size: 15px; line-height: 24px; color: rgba(255,255,255,.6); margin: 16px 0 0; max-width: 520px; }
@media (max-width: 1023px) {
  .pg { display: block; min-height: 0; }
  .pg .in { display: block; padding: 48px 24px 56px; }
  .pg .h-page { font-size: 40px; line-height: 44px; }
  .pg .ph { margin-top: 40px; aspect-ratio: 4 / 3; }
  .pg ol { grid-template-columns: 1fr; margin-top: 40px; row-gap: 16px; }
  .pg .acts .sb { width: 100%; }
}
`;

const p404 = head({ title: 'Page not found | The Intentional Tea', css: PG_CSS }) + `    <main id="main-content" class="pg" style="--th:196px">
        <div class="in">
            <div class="msg">
                <span class="label-text">404</span>
                <h1 class="h-page">This page doesn’t exist.</h1>
                <p class="sub">The rest of the site still does.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/notfound-vases.webp'); background-position:center 60%;" role="img" aria-label="Clay vases on a stone floor in soft light"></div>
            <ol>
                <li><span class="th" style="background-image:url('/images/suite/audit-band.webp')" aria-hidden="true"></span><div class="bd"><span class="n" aria-hidden="true">01</span><div><p class="t"><a href="/shop">Shop the collection</a></p><p class="d">Planners, workbooks, templates and sticker books.</p></div></div></li>
                <li><span class="th" style="background-image:url('/images/suite/hub-band.webp')" aria-hidden="true"></span><div class="bd"><span class="n" aria-hidden="true">02</span><div><p class="t"><a href="/resources">Free resources</a></p><p class="d">The Starter Kit, the Diagnostic and the Essential Sticker Book.</p></div></div></li>
                <li><span class="th" style="background-image:url('/images/suite/build-band.webp')" aria-hidden="true"></span><div class="bd"><span class="n" aria-hidden="true">03</span><div><p class="t"><a href="/services">Business Operations</a></p><p class="d">Done-for-you systems for a small business.</p></div></div></li>
            </ol>
        </div>
    </main>` + tail();

const booking = head({ title: 'Booking Confirmed | The Intentional Tea', pin: 'lead', css: PG_CSS }) + `    <main id="main-content" class="pg" style="--cp:38px; --om:64px">
        <div class="in">
            <div class="msg">
                <span class="label-text">Payment received</span>
                <h1 class="h-page">Your booking is confirmed.</h1>
                <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
                <div class="acts">
                    <a class="sb sb-blush btn-press" href="/">Back to home</a>
                    <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
                </div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/confirmed-chair-land.webp');" role="img" aria-label="A cream armchair beside a fluted oak wall"></div>
            <ol>
                <li><div class="bd"><span class="n" aria-hidden="true">01</span><div><p class="t">Check your inbox</p><p class="d">A payment receipt from Stripe is on its way to you now.</p></div></div></li>
                <li><div class="bd"><span class="n" aria-hidden="true">02</span><div><p class="t">I’ll reach out within 48 hours</p><p class="d">Expect your intake form or session details, whichever applies to what you booked.</p></div></div></li>
                <li><div class="bd"><span class="n" aria-hidden="true">03</span><div><p class="t">Questions in the meantime?</p><p class="d">Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></div></div></li>
            </ol>
        </div>
    </main>` + tail();

const signup = head({ title: 'Welcome to the List | The Intentional Tea', pin: 'signup', css: PG_CSS }) + `    <main id="main-content" class="pg">
        <div class="in">
            <div class="msg">
                <span class="label-text">You’re on the list</span>
                <h1 class="h-page">Welcome in.</h1>
                <p class="sub">You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.</p>
                <div class="code">
                    <div><span class="label-text k">Your 20% off code</span><p class="c" id="promo-code">INTENTIONAL20</p></div>
                    <button type="button" class="sb btn-press" id="copy-code" aria-live="polite">Copy code</button>
                </div>
                <p class="fine">Use it at checkout on any single product. Bundles are already discounted. It doesn’t expire.</p>
                <div class="acts">
                    <a class="sb sb-blush btn-press" href="/shop">Shop the collection</a>
                    <a class="tl" href="/resources">Grab the free resources</a>
                </div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/welcome-folder-land.webp');" role="img" aria-label="A linen folder resting on a linen seat"></div>
            <ol>
                <li><div class="bd"><span class="n" aria-hidden="true">01</span><div><p class="t">Check your inbox</p><p class="d">Your welcome email is on its way to you now.</p></div></div></li>
                <li><div class="bd"><span class="n" aria-hidden="true">02</span><div><p class="t">Use your code</p><p class="d">INTENTIONAL20 takes 20% off any single product.</p></div></div></li>
                <li><div class="bd"><span class="n" aria-hidden="true">03</span><div><p class="t">Start with the free resources</p><p class="d">The Starter Kit, the Diagnostic and the Essential Sticker Book.</p></div></div></li>
            </ol>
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
