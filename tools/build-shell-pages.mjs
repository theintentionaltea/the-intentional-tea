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
.h-page { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; line-height: 1.12; font-size: 32px; margin: 0; }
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

// ── 404: cream, one message, one way back. No second nav (her call). ──
const p404 = head({
  title: 'Page not found | The Intentional Tea',
  css: `
.nf { min-height: calc(100vh - 81px - 71px); display: grid; place-items: center; padding: 72px 24px 96px; text-align: center; }
.nf .num { font-family: 'Lora', serif; font-weight: 500; font-size: 112px; line-height: .9; letter-spacing: -0.04em; color: #E2C0B9; margin: 0 0 20px; }
@media (min-width: 768px) { .nf .num { font-size: 168px; } }
.nf .h-page { color: #1a1a1a; }
.nf p.s { font-size: 16px; line-height: 1.6; color: rgba(45,40,38,.72); margin: 14px 0 36px; }
`}) + `    <main id="main-content" class="nf">
        <div>
            <p class="num" aria-hidden="true">404</p>
            <h1 class="h-page">This page doesn’t exist.</h1>
            <p class="s">The rest of the site still does.</p>
            <a class="sb sb-ink btn-press" href="/">Back to home</a>
        </div>
    </main>` + tail();

// ── Payment confirmation: the site's black band, white text (her 20 Nov call), headline at the
//    site's section scale, the three next steps in their own panel beside it. ──
const booking = head({
  title: 'You’re In | The Intentional Tea',
  pin: 'lead',
  css: `
.pc { background: #1a1a1a; color: #fff; padding: 96px 24px 104px; min-height: calc(100vh - 82px - 71px); display: flex; align-items: center; }
.pc .wrap { width: 100%; }
.pc .h-page { text-align: left; }
.pc .wrap { max-width: 1024px; margin: 0 auto; display: grid; gap: 48px; align-items: start; }
@media (min-width: 900px) { .pc .wrap { grid-template-columns: 5fr 6fr; gap: 72px; } }
.pc .label-text { color: #E2C0B9; display: block; margin-bottom: 18px; }
.pc .h-page { color: #fff; }
.pc .sub { font-size: 16px; line-height: 1.7; color: rgba(255,255,255,.72); margin: 18px 0 36px; max-width: 38ch; }
.pc .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 20px 28px; }
.pc .tl { color: #fff; }
.pc .tl:hover { color: #E2C0B9; }
.pc .next { border: 1px solid rgba(255,255,255,.12); border-radius: 14px; padding: 8px 32px; background: rgba(255,255,255,.03); }
.pc ol { list-style: none; margin: 0; padding: 0; }
.pc li { display: grid; grid-template-columns: 44px 1fr; gap: 12px; padding: 26px 0; }
.pc li + li { border-top: 1px solid rgba(255,255,255,.12); }
.pc .n { font-family: 'Lora', serif; font-weight: 500; font-size: 17px; line-height: 1.5; color: #E2C0B9; letter-spacing: -0.01em; }
.pc .t { font-family: 'Lora', serif; font-weight: 500; font-size: 19px; line-height: 1.35; letter-spacing: -0.015em; color: #fff; margin: 0 0 6px; }
.pc .d { font-size: 14.5px; line-height: 1.65; color: rgba(255,255,255,.68); margin: 0; }
.pc .d a { color: #fff; text-decoration: underline; text-underline-offset: 3px; }
@media (max-width: 767px) { .pc { padding: 64px 20px 72px; } .pc .next { padding: 4px 22px; } .pc li { grid-template-columns: 34px 1fr; } .pc .acts .sb { width: 100%; } }
`}) + `    <main id="main-content" class="pc">
        <div class="wrap">
            <div>
                <span class="label-text">Payment confirmed</span>
                <h1 class="h-page">You’re in.</h1>
                <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
                <div class="acts">
                    <a class="sb sb-blush btn-press" href="/">Back to home</a>
                    <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
                </div>
            </div>
            <div class="next">
                <ol>
                    <li><span class="n" aria-hidden="true">01</span><div><p class="t">Check your inbox</p><p class="d">A payment receipt from Stripe is on its way to you now.</p></div></li>
                    <li><span class="n" aria-hidden="true">02</span><div><p class="t">I’ll reach out within 48 hours</p><p class="d">Expect your intake form or session details, whichever applies to what you booked.</p></div></li>
                    <li><span class="n" aria-hidden="true">03</span><div><p class="t">Questions in the meantime?</p><p class="d">Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></div></li>
                </ol>
            </div>
        </div>
    </main>` + tail();

// ── Sign-up thank-you: cream, centred, the code as a ticket card, then two shop cards
//    in the shop page's own card style. Different job, different page. ──
const signup = head({
  title: 'Welcome to the List | The Intentional Tea',
  pin: 'signup',
  css: `
.wl { padding: 88px 24px 104px; text-align: center; }
.wl .in { max-width: 640px; margin: 0 auto; }
.wl .label-text { color: #9B4F4A; display: block; margin-bottom: 18px; }
.wl .h-page { color: #1a1a1a; }
.wl .sub { font-size: 16px; line-height: 1.7; color: rgba(45,40,38,.75); margin: 18px auto 44px; max-width: 44ch; }
.ticket { max-width: 520px; margin: 0 auto; background: #fff; border-radius: 14px; box-shadow: var(--shadow-card); text-align: left; overflow: hidden; }
.ticket .top { padding: 28px 32px 24px; }
.ticket .k { color: rgba(45,40,38,.6); display: block; }
.ticket .c { font-family: 'Lora', serif; font-weight: 500; font-size: 30px; line-height: 1.1; letter-spacing: .08em; color: #1a1a1a; margin: 12px 0 0; user-select: all; }
.ticket .bot { border-top: 1px dashed rgba(0,0,0,.14); padding: 18px 32px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.ticket .fine { font-size: 13px; line-height: 1.55; color: rgba(45,40,38,.68); margin: 0; }
.ticket button.sb { border: 0; cursor: pointer; padding: 12px 24px; flex: none; }
.picks { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; max-width: 520px; margin: 48px auto 36px; }
.picks a { background: #fff; border-radius: 14px; box-shadow: var(--shadow-card); overflow: hidden; text-decoration: none; color: #1a1a1a; text-align: left; transition: box-shadow .35s ease, transform .35s ease; }
.picks a:hover { box-shadow: var(--shadow-card-hover); transform: translateY(-4px); }
.picks img { width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; display: block; background: #D8CFC6; }
.picks .nm { font-family: 'Lora', serif; font-weight: 500; font-size: 15px; line-height: 1.35; letter-spacing: -0.01em; padding: 14px 16px 4px; margin: 0; }
.picks .pr { font-size: 13px; color: rgba(45,40,38,.7); padding: 0 16px 16px; margin: 0; }
.wl .more { display: inline-block; margin-top: 22px; color: #1a1a1a; }
.wl .more:hover { color: #9B4F4A; }
@media (max-width: 767px) { .wl { padding: 64px 20px 80px; } .ticket .top { padding: 24px 22px 20px; } .ticket .c { font-size: 26px; } .ticket .bot { flex-direction: column; align-items: stretch; padding: 18px 22px 22px; } .ticket button.sb { width: 100%; } .picks { gap: 14px; } .wl .in > .sb { width: 100%; } }
`}) + `    <main id="main-content" class="wl">
        <div class="in">
            <span class="label-text">You’re on the list</span>
            <h1 class="h-page">Welcome in.</h1>
            <p class="sub">You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.</p>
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
            <div class="picks">
                <a href="/shop"><img src="/images/shop/calendar.webp" width="800" height="800" alt="" loading="lazy"><p class="nm">Calendar &amp; Life Planner</p><p class="pr">$10</p></a>
                <a href="/shop"><img src="/images/shop/life-reset.webp" width="800" height="800" alt="" loading="lazy"><p class="nm">The Intentional Life Reset</p><p class="pr">$35</p></a>
            </div>
            <a class="sb sb-ink btn-press" href="/shop">Shop the collection</a>
            <br><a class="tl more" href="/resources">Grab the free resources</a>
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
