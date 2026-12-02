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

// ── Payment confirmation · one centred composition in the 404's palette (stone ground, a sharp
//    still, ink type), her 2 Dec ~6pm call: "the 404 page and the you're in page look like they're
//    from 2 completely different websites" and "why are you so stuck in ... a split page?". The
//    still is set as an arch, the message under it, the three next steps as one measured row. ──
const booking = head({
  title: 'You’re In | The Intentional Tea',
  pin: 'lead',
  css: `
.pc { background: #D8CFC6; padding: 80px 40px 104px; text-align: center; }
.pc .arch { width: 300px; height: 380px; margin: 0 auto 44px; border-radius: 150px 150px 6px 6px; background: #cfc5ba url('/images/pages/confirmed-chair.webp') center 40% / cover no-repeat; box-shadow: 0 30px 60px -36px rgba(40,30,24,.55); }
.pc .label-text { color: #6E3F3B; display: block; margin-bottom: 16px; }
.pc .h-page { color: #1a1a1a; }
@media (min-width: 900px) { .pc .h-page { font-size: 56px; } }
.pc .sub { font-size: 17px; line-height: 1.7; color: rgba(26,26,26,.76); margin: 18px auto 0; max-width: 46ch; }
.pc ol { list-style: none; margin: 64px auto 0; padding: 0; max-width: 1080px; display: grid; gap: 24px; text-align: left; }
@media (min-width: 900px) { .pc ol { grid-template-columns: repeat(3, 1fr); } }
.pc li { background: #FAF7F2; border-radius: 12px; padding: 32px 32px 34px; }
.pc .n { display: block; font-family: 'Lora', serif; font-weight: 500; font-size: 14px; letter-spacing: .06em; color: #9B4F4A; margin-bottom: 18px; }
.pc .t { font-family: 'Lora', serif; font-weight: 500; font-size: 21px; line-height: 1.3; letter-spacing: -0.015em; color: #1a1a1a; margin: 0 0 10px; }
.pc .d { font-size: 15px; line-height: 1.65; color: rgba(45,40,38,.74); margin: 0; }
.pc .d a { color: #1a1a1a; text-decoration: underline; text-underline-offset: 3px; }
.pc .acts { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 18px 32px; margin-top: 52px; }
.pc .tl { color: #1a1a1a; } .pc .tl:hover { color: #9B4F4A; }
@media (max-width: 767px) { .pc { padding: 48px 20px 72px; } .pc .arch { width: 220px; height: 280px; border-radius: 110px 110px 6px 6px; margin-bottom: 32px; } .pc ol { margin-top: 40px; gap: 14px; } .pc li { padding: 24px 22px; } .pc .acts .sb { width: 100%; } }
`}) + `    <main id="main-content" class="pc">
        <div class="arch" role="img" aria-label="A cream armchair beside a fluted oak wall"></div>
        <span class="label-text">Payment confirmed</span>
        <h1 class="h-page">You’re in.</h1>
        <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
        <ol>
            <li><span class="n" aria-hidden="true">01</span><p class="t">Check your inbox</p><p class="d">A payment receipt from Stripe is on its way to you now.</p></li>
            <li><span class="n" aria-hidden="true">02</span><p class="t">I’ll reach out within 48 hours</p><p class="d">Expect your intake form or session details, whichever applies to what you booked.</p></li>
            <li><span class="n" aria-hidden="true">03</span><p class="t">Questions in the meantime?</p><p class="d">Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></li>
        </ol>
        <div class="acts">
            <a class="sb sb-ink btn-press" href="/">Back to home</a>
            <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
        </div>
    </main>` + tail();

// ── Sign-up thank-you · one centred composition on the site's black (white type, her 20 Nov
//    call). The welcome is a gift: a sharp still of a folder on linen, the 20% code as a white
//    ticket laid over its lower edge, one action under it. Pink only on the label. ──
const signup = head({
  title: 'Welcome to the List | The Intentional Tea',
  pin: 'signup',
  css: `
.wl { background: #1a1a1a; padding: 80px 40px 104px; text-align: center; color: #fff; }
.wl .label-text { color: #E2C0B9; display: block; margin-bottom: 16px; }
.wl .h-page { color: #fff; }
@media (min-width: 900px) { .wl .h-page { font-size: 56px; } }
.wl .sub { font-size: 17px; line-height: 1.7; color: rgba(255,255,255,.72); margin: 18px auto 0; max-width: 46ch; }
.gift { position: relative; width: 560px; max-width: 100%; margin: 56px auto 0; }
.gift .ph { width: 400px; height: 440px; margin: 0 auto; border-radius: 8px; background: #3a342f url('/images/pages/welcome-folder.webp') center 45% / cover no-repeat; }
.ticket { position: relative; margin: -150px auto 0; width: 100%; background: #fff; border-radius: 14px; box-shadow: 0 34px 70px -34px rgba(0,0,0,.7); overflow: hidden; text-align: left; color: #1a1a1a; }
.ticket .top { padding: 28px 34px 22px; }
.ticket .k { color: rgba(45,40,38,.6); display: block; margin: 0; }
.ticket .c { font-family: 'Lora', serif; font-weight: 500; font-size: 34px; line-height: 1.1; letter-spacing: .08em; color: #1a1a1a; margin: 12px 0 0; user-select: all; }
.ticket .bot { border-top: 1px dashed rgba(0,0,0,.16); padding: 18px 34px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.ticket .fine { font-size: 13px; line-height: 1.55; color: rgba(45,40,38,.7); margin: 0; }
.ticket button.sb { border: 0; cursor: pointer; padding: 12px 24px; flex: none; }
.wl .acts { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 18px 32px; margin-top: 48px; }
.wl .tl { color: #fff; } .wl .tl:hover { color: #E2C0B9; }
@media (max-width: 767px) { .wl { padding: 48px 20px 72px; } .gift .ph { width: 78%; height: 300px; } .ticket { margin-top: -90px; } .ticket .top { padding: 24px 22px 20px; } .ticket .c { font-size: 26px; } .ticket .bot { flex-direction: column; align-items: stretch; padding: 18px 22px 22px; } .ticket button.sb { width: 100%; } .wl .acts .sb { width: 100%; } }
`}) + `    <main id="main-content" class="wl">
        <span class="label-text">You’re on the list</span>
        <h1 class="h-page">Welcome in.</h1>
        <p class="sub">You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.</p>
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
        <div class="acts">
            <a class="sb sb-blush btn-press" href="/shop">Shop the collection</a>
            <a class="tl" href="/resources">Grab the free resources</a>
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
