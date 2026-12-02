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

// ── Payment confirmation · desktop first (her 2 Dec ~6:10pm call: "it should look like a desktop
//    page, not a mobile page on desktop"; "this photo should be landscape"; no scrolling to find the
//    information). One screen at 1440x900: the message set left across six columns, a landscape still
//    on the right, the three next steps running the full width beneath, divided by hairlines. ──
const booking = head({
  title: 'Booking Confirmed | The Intentional Tea',
  pin: 'lead',
  css: `
.pc { background: #1a1a1a; color: #fff; min-height: calc(100vh - 153px); display: flex; align-items: center; }
.pc .in { width: 100%; max-width: 1280px; margin: 0 auto; padding: 56px 64px 56px; display: grid; grid-template-columns: repeat(12, 1fr); column-gap: 32px; align-content: center; }
.pc .msg { grid-column: 1 / 7; align-self: center; text-align: left; padding-right: 24px; }
.pc .label-text { color: #E2C0B9; display: block; margin-bottom: 18px; }
.pc .h-page { color: #fff; font-size: 52px; line-height: 1.08; max-width: 12ch; }
.pc .sub { font-size: 18px; line-height: 1.7; color: rgba(255,255,255,.72); margin: 22px 0 36px; max-width: 40ch; }
.pc .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 32px; }
.pc .tl { color: #fff; } .pc .tl:hover { color: #E2C0B9; }
.pc .ph { grid-column: 7 / 13; height: clamp(320px, calc(100vh - 440px), 620px); border-radius: 4px; background: #cfc5ba url('/images/pages/confirmed-chair-land.webp') center / cover no-repeat; }
.pc ol { grid-column: 1 / 13; list-style: none; margin: 48px 0 0; padding: 32px 0 0; border-top: 1px solid rgba(255,255,255,.18); display: grid; grid-template-columns: repeat(3, 1fr); column-gap: 32px; }
.pc li { display: grid; grid-template-columns: 36px 1fr; text-align: left; }
.pc li + li { border-left: 1px solid rgba(255,255,255,.14); padding-left: 32px; }
.pc .n { font-family: 'Lora', serif; font-weight: 500; font-size: 15px; line-height: 1.6; color: #E2C0B9; }
.pc .t { font-family: 'Lora', serif; font-weight: 500; font-size: 20px; line-height: 1.3; letter-spacing: -0.015em; margin: 0 0 8px; }
.pc .d { font-size: 15px; line-height: 1.6; color: rgba(255,255,255,.68); margin: 0; }
.pc .d a { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
@media (max-width: 1023px) {
  .pc .in { display: block; padding: 48px 24px 64px; min-height: 0; }
  .pc .msg { padding: 0; } .pc .h-page { font-size: 40px; }
  .pc { display: block; min-height: 0; } .pc .ph { margin-top: 36px; height: auto; aspect-ratio: 4 / 3; }
  .pc ol { grid-template-columns: 1fr; margin-top: 40px; padding-top: 8px; }
  .pc li { padding: 22px 0 !important; border-left: 0 !important; }
  .pc li + li { border-top: 1px solid rgba(255,255,255,.14); }
  .pc .acts .sb { width: 100%; }
}
`}) + `    <main id="main-content" class="pc">
        <div class="in">
            <div class="msg">
                <span class="label-text">Payment received</span>
                <h1 class="h-page">Thank you. Your booking is confirmed.</h1>
                <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
                <div class="acts">
                    <a class="sb sb-blush btn-press" href="/">Back to home</a>
                    <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
                </div>
            </div>
            <div class="ph" role="img" aria-label="A cream boucle armchair beside a fluted oak wall"></div>
            <ol>
                <li><span class="n" aria-hidden="true">01</span><div><p class="t">Check your inbox</p><p class="d">A payment receipt from Stripe is on its way to you now.</p></div></li>
                <li><span class="n" aria-hidden="true">02</span><div><p class="t">I’ll reach out within 48 hours</p><p class="d">Expect your intake form or session details, whichever applies to what you booked.</p></div></li>
                <li><span class="n" aria-hidden="true">03</span><div><p class="t">Questions in the meantime?</p><p class="d">Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></div></li>
            </ol>
        </div>
    </main>` + tail();

// ── Sign-up thank-you · desktop first, one screen. The site's black. The welcome set large on the
//    left; on the right a landscape still of a linen folder with the 20% code ticket laid across its
//    lower-left corner, so the offer and the image read as one object. Pink only on label + button. ──
const signup = head({
  title: 'Welcome to the List | The Intentional Tea',
  pin: 'signup',
  css: `
.wl { background: #1a1a1a; color: #fff; min-height: calc(100vh - 153px); display: flex; align-items: center; }
.wl .in { width: 100%; max-width: 1280px; margin: 0 auto; padding: 56px 64px 56px; display: grid; grid-template-columns: repeat(12, 1fr); column-gap: 32px; align-items: center; }
.wl .msg { grid-column: 1 / 6; text-align: left; }
.wl .label-text { color: #E2C0B9; display: block; margin-bottom: 18px; }
.wl .h-page { color: #fff; font-size: 52px; line-height: 1.08; }
.wl .sub { font-size: 18px; line-height: 1.7; color: rgba(255,255,255,.72); margin: 22px 0 36px; max-width: 36ch; }
.wl .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 32px; }
.wl .tl { color: #fff; } .wl .tl:hover { color: #E2C0B9; }
.gift { grid-column: 6 / 13; position: relative; padding: 0 0 72px 72px; }
.gift .ph { height: clamp(380px, calc(100vh - 345px), 680px); border-radius: 4px; background: #3a342f url('/images/pages/welcome-folder-land.webp') center / cover no-repeat; }
.ticket { position: absolute; left: 0; bottom: 0; width: 440px; background: #fff; border-radius: 12px; box-shadow: 0 34px 70px -30px rgba(0,0,0,.75); overflow: hidden; text-align: left; color: #1a1a1a; }
.ticket .top { padding: 26px 30px 20px; }
.ticket .k { color: rgba(45,40,38,.6); display: block; margin: 0; }
.ticket .c { font-family: 'Lora', serif; font-weight: 500; font-size: 32px; line-height: 1.1; letter-spacing: .08em; margin: 12px 0 0; user-select: all; }
.ticket .bot { border-top: 1px dashed rgba(0,0,0,.16); padding: 16px 30px 18px; display: flex; align-items: center; justify-content: space-between; gap: 18px; }
.ticket .fine { font-size: 12.5px; line-height: 1.5; color: rgba(45,40,38,.7); margin: 0; }
.ticket button.sb { border: 0; cursor: pointer; padding: 12px 22px; flex: none; }
@media (max-width: 1023px) {
  .wl .in { display: block; padding: 48px 24px 64px; min-height: 0; }
  .wl .h-page { font-size: 40px; }
  .wl { display: block; min-height: 0; } .gift { padding: 0; margin-top: 40px; } .gift .ph { height: auto; aspect-ratio: 4 / 3; }
  .ticket { position: relative; width: auto; margin: -64px 16px 0; }
  .ticket .bot { flex-direction: column; align-items: stretch; } .ticket button.sb { width: 100%; }
  .wl .acts .sb { width: 100%; }
}
`}) + `    <main id="main-content" class="wl">
        <div class="in">
            <div class="msg">
                <span class="label-text">You’re on the list</span>
                <h1 class="h-page">Welcome in.</h1>
                <p class="sub">You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.</p>
                <div class="acts">
                    <a class="sb sb-blush btn-press" href="/shop">Shop the collection</a>
                    <a class="tl" href="/resources">Grab the free resources</a>
                </div>
            </div>
            <div class="gift">
                <div class="ph" role="img" aria-label="A linen folder resting on a linen seat"></div>
                <div class="ticket">
                    <div class="top">
                        <span class="label-text k">Your 20% off code</span>
                        <p class="c" id="promo-code">INTENTIONAL20</p>
                    </div>
                    <div class="bot">
                        <p class="fine">Use it at checkout on any single product. Bundles are already discounted. It doesn’t expire.</p>
                        <button type="button" class="sb sb-ink btn-press" id="copy-code" aria-live="polite">Copy code</button>
                    </div>
                </div>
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
