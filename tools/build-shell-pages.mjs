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

// ── Both pages are built from the site's OWN measured patterns (2 Dec, measured at 1440 on
//    /about and /services): the black page header (py-28, max-w-3xl, h1 text-7xl = 72px, one blush
//    word), then the Services "My approach" section (py-24, max-w-6xl, grid 2fr/3fr, gap-14, a 3:2
//    photo with the 14px radius = 438x292, h2 text-4xl = 36px, body text-sm 14/22.75, label 10px).
//    Nothing on these pages uses a size the rest of the site does not. ──
const pageHero = (label, h1, sub) => `        <section class="relative bg-black overflow-hidden py-28">
            <div class="relative z-10 w-full max-w-3xl mx-auto px-6 text-center">
                <span class="label-text" style="color:#E2C0B9; display:block; margin-bottom:28px;">${label}</span>
                <h1 class="hero-headline playfair text-5xl md:text-6xl lg:text-7xl text-white leading-[1.08] mb-0">
                    ${h1}
                </h1>
                <p style="font-size:16px; line-height:24px; color:rgba(255,255,255,.72); max-width:448px; margin:28px auto 0;">${sub}</p>
            </div>
        </section>`;

const PAGE_CSS = `
.steps { list-style: none; margin: 0; padding: 0; }
.steps li { display: grid; grid-template-columns: 44px 1fr; padding: 22px 0; border-top: 1px solid rgba(0,0,0,.08); text-align: left; }
.steps li:last-child { border-bottom: 1px solid rgba(0,0,0,.08); }
.steps .n { font-family: 'Lora', serif; font-weight: 500; font-size: 14px; line-height: 28px; color: #9B4F4A; letter-spacing: .04em; }
.steps h3 { font-family: 'Lora', serif; font-weight: 500; font-size: 20px; line-height: 28px; letter-spacing: -0.01em; color: #1a1a1a; margin: 0 0 4px; text-align: left; }
.steps p { font-size: 14px; line-height: 22.75px; color: rgba(45,40,38,.8); font-weight: 300; margin: 0; }
.steps p a { color: #1a1a1a; text-decoration: underline; text-underline-offset: 3px; }
.acts { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 28px; }
.acts .tl { color: #1a1a1a; } .acts .tl:hover { color: #9B4F4A; }
.code { background: #fff; border-radius: var(--radius); box-shadow: var(--shadow-card); overflow: hidden; text-align: left; }
.code .top { padding: 28px 32px 24px; }
.code .k { color: rgba(45,40,38,.6); display: block; }
.code .c { font-family: 'Lora', serif; font-weight: 500; font-size: 36px; line-height: 40px; letter-spacing: .06em; color: #1a1a1a; margin: 12px 0 0; user-select: all; }
.code .bot { border-top: 1px dashed rgba(0,0,0,.14); padding: 18px 32px 20px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.code .fine { font-size: 14px; line-height: 22.75px; color: rgba(45,40,38,.8); font-weight: 300; margin: 0; }
.code button.sb { border: 0; cursor: pointer; flex: none; }
@media (max-width: 767px) { .acts .sb, .code button.sb { width: 100%; } .code .bot { flex-direction: column; align-items: stretch; } .code .top { padding: 24px 22px 20px; } .code .bot { padding: 18px 22px 22px; } .code .c { font-size: 28px; } }
`;

const booking = head({ title: 'Booking Confirmed | The Intentional Tea', pin: 'lead', css: PAGE_CSS }) + `    <main id="main-content">
${pageHero('Payment received', 'Your booking<br>is <span style="color:#E2C0B9;">confirmed.</span>', 'Your payment was received. I’ll be in touch within 48 hours with everything you need to get started.')}
        <section class="bg-white py-24 px-6">
            <div class="max-w-6xl mx-auto grid md:grid-cols-[2fr_3fr] gap-14 items-center">
                <div class="overflow-hidden" style="border-radius:var(--radius); aspect-ratio:3/2;">
                    <img src="/images/pages/confirmed-chair-land.webp" width="1024" height="768" alt="A cream armchair beside a fluted oak wall" class="w-full h-full object-cover">
                </div>
                <div class="space-y-6">
                    <h2 class="lora text-3xl md:text-4xl leading-[1.2] text-[#1a1a1a]">What happens next.</h2>
                    <ol class="steps">
                        <li><span class="n" aria-hidden="true">01</span><div><h3>Check your inbox</h3><p>A payment receipt from Stripe is on its way to you now.</p></div></li>
                        <li><span class="n" aria-hidden="true">02</span><div><h3>I’ll reach out within 48 hours</h3><p>Expect your intake form or session details, whichever applies to what you booked.</p></div></li>
                        <li><span class="n" aria-hidden="true">03</span><div><h3>Questions in the meantime?</h3><p>Email <a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a> and I’ll get back to you.</p></div></li>
                    </ol>
                    <div class="acts">
                        <a class="sb sb-ink btn-press" href="/">Back to home</a>
                        <a class="tl" href="mailto:theintentionaltea@gmail.com">Email me</a>
                    </div>
                </div>
            </div>
        </section>
    </main>` + tail();

const signup = head({ title: 'Welcome to the List | The Intentional Tea', pin: 'signup', css: PAGE_CSS }) + `    <main id="main-content">
${pageHero('You’re on the list', 'Welcome <span style="color:#E2C0B9;">in.</span>', 'You’ll be the first to know about new essays, resources, and intentional updates. Check your inbox for your welcome email.')}
        <section class="bg-[#FAF7F2] py-24 px-6">
            <div class="max-w-6xl mx-auto grid md:grid-cols-[2fr_3fr] gap-14 items-center">
                <div class="overflow-hidden" style="border-radius:var(--radius); aspect-ratio:3/2;">
                    <img src="/images/pages/welcome-folder-land.webp" width="1024" height="768" alt="A linen folder resting on a linen seat" class="w-full h-full object-cover">
                </div>
                <div class="space-y-6">
                    <h2 class="lora text-3xl md:text-4xl leading-[1.2] text-[#1a1a1a]">Your 20% off code.</h2>
                    <div class="code">
                        <div class="top">
                            <span class="label-text k">Use at checkout</span>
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
            </div>
        </section>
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
