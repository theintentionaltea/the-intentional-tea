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

// ── Payment confirmation · reference: the receipt pattern of premium checkouts (Stripe, Apple,
//    Aesop): the confirmation set as one composed letter on a contrasting ground. Black ground
//    (her 20 Nov call), one white card that uses the desktop width: the message on the left,
//    what happens next on the right, a hairline between. No photo (her 5:40pm call: blurry). ──
const booking = head({
  title: 'You’re In | The Intentional Tea',
  pin: 'lead',
  css: `
.pc { background: #1a1a1a; padding: 96px 32px 112px; min-height: calc(100vh - 82px - 71px); display: flex; align-items: center; justify-content: center; }
.pc .card { width: 100%; max-width: 1080px; background: #FFFFFF; border-radius: 16px; display: grid; overflow: hidden; box-shadow: 0 40px 80px -40px rgba(0,0,0,.6); }
@media (min-width: 960px) { .pc .card { grid-template-columns: 1fr 1fr; } }
.pc .msg { padding: 64px 64px 56px; display: flex; flex-direction: column; text-align: left; }
.pc .mark { width: 44px; height: 44px; border-radius: 50%; border: 1px solid #E2C0B9; display: grid; place-items: center; color: #9B4F4A; margin-bottom: 32px; }
.pc .label-text { color: #9B4F4A; display: block; margin-bottom: 16px; }
.pc .h-page { color: #1a1a1a; }
@media (min-width: 960px) { .pc .h-page { font-size: 52px; } }
.pc .sub { font-size: 17px; line-height: 1.7; color: rgba(45,40,38,.78); margin: 20px 0 0; max-width: 34ch; }
.pc .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 28px; margin-top: auto; padding-top: 48px; }
.pc .tl { color: #1a1a1a; } .pc .tl:hover { color: #9B4F4A; }
.pc .next { background: #F4EEE7; padding: 64px 64px 56px; border-left: 1px solid rgba(0,0,0,.06); }
.pc .next .label-text { color: rgba(45,40,38,.6); margin-bottom: 8px; }
.pc ol { list-style: none; margin: 0; padding: 0; }
.pc li { display: grid; grid-template-columns: 40px 1fr; gap: 8px; padding: 28px 0; text-align: left; }
.pc li + li { border-top: 1px solid rgba(0,0,0,.09); }
.pc .n { font-family: 'Lora', serif; font-weight: 500; font-size: 15px; line-height: 1.7; color: #9B4F4A; }
.pc .t { font-family: 'Lora', serif; font-weight: 500; font-size: 20px; line-height: 1.35; letter-spacing: -0.015em; color: #1a1a1a; margin: 0 0 6px; }
.pc .d { font-size: 15px; line-height: 1.65; color: rgba(45,40,38,.74); margin: 0; }
.pc .d a { color: #1a1a1a; text-decoration: underline; text-underline-offset: 3px; }
@media (max-width: 959px) { .pc .next { border-left: 0; border-top: 1px solid rgba(0,0,0,.06); } }
@media (max-width: 767px) { .pc { padding: 40px 16px 56px; } .pc .msg, .pc .next { padding: 36px 26px; } .pc .acts .sb { width: 100%; } }
`}) + `    <main id="main-content" class="pc">
        <div class="card">
            <div class="msg">
                <span class="mark" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
                <span class="label-text">Payment confirmed</span>
                <h1 class="h-page">You’re in.</h1>
                <p class="sub">Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.</p>
                <div class="acts">
                    <a class="sb sb-ink btn-press" href="/">Back to home</a>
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

// ── Sign-up thank-you · reference: Brightland's offer screen (a rich brand-colour ground, the
//    words and the offer on one side, the product itself staged large on the other). Warm nude ground (pink only as the label accent, her 5:30pm call),
//    the code as a white ticket, two real shop covers staged on the right. ──
const signup = head({
  title: 'Welcome to the List | The Intentional Tea',
  pin: 'signup',
  css: `
.wl { background: #E9DDD0; padding: 72px 24px 88px; min-height: calc(100vh - 82px - 71px); display: flex; align-items: center; }
.wl .wrap { max-width: 1200px; width: 100%; margin: 0 auto; display: grid; gap: 56px; align-items: center; }
@media (min-width: 1000px) { .wl .wrap { grid-template-columns: 6fr 5fr; gap: 80px; } .wl { padding: 96px 40px; } }
.wl .label-text { color: #9B4F4A; display: block; margin-bottom: 18px; }
.wl .h-page { color: #1a1a1a; }
@media (min-width: 1000px) { .wl .h-page { font-size: 56px; } }
.wl .sub { font-size: 17px; line-height: 1.7; color: rgba(26,26,26,.78); margin: 18px 0 36px; max-width: 44ch; }
.ticket { background: #fff; border-radius: 14px; box-shadow: 0 24px 48px -28px rgba(60,44,32,.4); overflow: hidden; max-width: 520px; }
.ticket .top { padding: 28px 32px 22px; }
.ticket .k { color: rgba(45,40,38,.6); display: block; }
.ticket .c { font-family: 'Lora', serif; font-weight: 500; font-size: 34px; line-height: 1.1; letter-spacing: .08em; color: #1a1a1a; margin: 12px 0 0; user-select: all; }
.ticket .bot { border-top: 1px dashed rgba(0,0,0,.16); padding: 18px 32px; display: flex; align-items: center; justify-content: space-between; gap: 20px; }
.ticket .fine { font-size: 13px; line-height: 1.55; color: rgba(45,40,38,.7); margin: 0; }
.ticket button.sb { border: 0; cursor: pointer; padding: 12px 24px; flex: none; }
.wl .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 32px; margin-top: 36px; }
.wl .tl { color: #1a1a1a; } .wl .tl:hover { color: #6E3F3B; }
.stage { position: relative; height: 420px; }
.stage a { position: relative; width: auto; display: block; border-radius: 14px; overflow: hidden; box-shadow: 0 30px 60px -30px rgba(60,30,26,.55); transition: transform .35s ease; text-decoration: none; }
.stage a:hover { transform: translateY(-6px); }
.stage a img { display: block; width: 100%; height: auto; aspect-ratio: 1; object-fit: cover; }
.stage a span { position: absolute; left: 0; right: 0; bottom: 0; padding: 12px 16px; background: rgba(255,255,255,.92); font-family: 'Lora', serif; font-weight: 500; font-size: 15px; color: #1a1a1a; letter-spacing: -0.01em; }
.stage a span b { font-family: 'Instrument Sans', sans-serif; font-weight: 600; font-size: 13px; color: rgba(45,40,38,.7); float: right; }


@media (max-width: 999px) { .stage { gap: 14px; } }
@media (max-width: 767px) { .wl { padding: 56px 20px 72px; } .ticket .top { padding: 24px 22px 20px; } .ticket .c { font-size: 26px; } .ticket .bot { flex-direction: column; align-items: stretch; padding: 18px 22px 22px; } .ticket button.sb { width: 100%; } .wl .acts .sb { width: 100%; } .stage a span { font-size: 13px; padding: 10px 12px; } .stage a span b { float: none; display: block; } }
`}) + `    <main id="main-content" class="wl">
        <div class="wrap">
            <div>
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
                <div class="acts">
                    <a class="sb sb-ink btn-press" href="/shop">Shop the collection</a>
                    <a class="tl" href="/resources">Grab the free resources</a>
                </div>
            </div>
            <div class="stage">
                <a class="a1" href="/shop"><img src="/images/shop/calendar-1200.webp" width="1200" height="1200" alt="" loading="lazy"><span>Calendar &amp; Life Planner <b>$10</b></span></a>
                <a class="a2" href="/shop"><img src="/images/shop/life-reset-1200.webp" width="1200" height="1200" alt="" loading="lazy"><span>The Intentional Life Reset <b>$35</b></span></a>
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
