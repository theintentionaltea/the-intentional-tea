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
  .replace(/ aria-current=(['"])page\1/g, '') // the site chrome (3 Dec) uses double quotes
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
main a:focus-visible, main button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
${css}
</style>
<link rel="stylesheet" href="/site-chrome.css">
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
<script src="/site-chrome.js" defer></script>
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
/* 2 Dec late, her call: "I asked for A to be slightly updated ... Make this match my website better. Don't have a giant
   picture." and "We have the header for my website. We have a footer for the website. Those two things should never
   change." So this is version A's layout (3:50pm, commit 5efd18a: words beside a photo that runs the full height, big
   404 numerals, the section fills the window so the footer sits at the bottom with nothing under it), updated only in
   two ways: the site's colours (black, white, blush, as on the home and About heroes) instead of stone, and the photo
   is the narrow column (one third, on the right) so the words are the focal point. DO NOT restyle; change only what she names.
   10:20pm: a shorter band was tried (footer straight under it) and left empty cream under the footer on her tall window.
   Her call: "If we just need to make the center section big, then like, fuck it." The section FILLS THE WINDOW. Keep it. */
.pg { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); min-height: calc(100vh - 82px - 61px); /* 3 Dec: the site chrome footer is 61px (was 56) */ background: #1a1a1a; color: #fff; }
.pg .msg { display: flex; flex-direction: column; justify-content: center; align-items: flex-start; min-width: 0; padding: 64px 64px 64px max(64px, calc((100vw - 1280px) / 2 + 64px)); }
.pg .num { font-family: 'Lora', serif; font-weight: 500; font-size: 148px; line-height: 126px; letter-spacing: -0.04em; color: #E2C0B9; margin: 0 0 32px; }
.pg .num.num-w { font-size: clamp(72px, 6.2vw, 120px); line-height: 1; letter-spacing: -0.03em; margin-bottom: 28px; }
.pg .label-text { color: #E2C0B9; display: block; margin-bottom: 24px; }
.pg .msg > .label-text { font-size: 13px; letter-spacing: .3em; } /* her 10:50pm call: the pink text a little bigger */
.pg .h-page { color: #fff; font-size: 60px; line-height: 64px; }
/* 10:40pm call: one set of sizes on every short page (Welcome is the model: blush caps label, 60px heading, 18px text).
   The 404 numerals may stay large; the line under them is the small heading. */
.pg .h-page.h-sm { font-size: 32px; line-height: 40px; }
.pg .sub { font-size: 18px; line-height: 30px; color: rgba(255,255,255,.74); margin: 24px 0 0; max-width: 46ch; }
.pg .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 16px 32px; margin-top: 36px; }
.pg .tl { color: #fff; } .pg .tl:hover { color: #E2C0B9; }
.pg .ph { min-height: 280px; background-color: #2a2623; background-size: cover; background-position: center; background-repeat: no-repeat; }
.pg .code { margin-top: 36px; width: 100%; max-width: 520px; border: 1px solid rgba(255,255,255,.22); border-radius: 8px; padding: 20px 24px; display: flex; align-items: center; justify-content: space-between; gap: 16px 24px; flex-wrap: wrap; }
.pg .code .k { color: rgba(255,255,255,.6); display: block; margin: 0 0 4px; }
.pg .code .c { font-family: 'Lora', serif; font-weight: 500; font-size: 28px; line-height: 36px; letter-spacing: .06em; color: #fff; margin: 0; user-select: all; }
.pg .code button { border: 1px solid rgba(255,255,255,.6); background: transparent; color: #fff; cursor: pointer; padding: 12px 20px; flex: none; }
.pg .code button:hover { background: #fff; color: #1a1a1a; }
.pg .fine { font-size: 15px; line-height: 24px; color: rgba(255,255,255,.6); margin: 16px 0 0; max-width: 520px; }
@media (max-width: 1023px) {
  .pg { display: block; min-height: 0; }
  .pg .msg { padding: 48px 24px 56px; }
  .pg .num { font-size: 96px; line-height: 84px; margin-bottom: 24px; }
  .pg .num.num-w { font-size: 56px; line-height: 60px; margin-bottom: 16px; }
  .pg .h-page { font-size: 40px; line-height: 44px; }
  .pg .acts .sb { width: 100%; }
}
`;

const p404 = head({ title: 'Page not found | The Intentional Tea', css: PG_CSS }) + `    <main id="main-content" class="pg">
            <div class="msg">
                <p class="num" aria-hidden="true">404</p>
                <h1 class="h-page h-sm">This page doesn’t exist.</h1>
                <p class="sub">The rest of the site still does.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/notfound-vases.webp'); background-position:center 60%;" role="img" aria-label="Clay vases on a stone floor in soft light"></div>
    </main>` + tail();

const booking = head({ title: 'Thank You | The Intentional Tea', pin: 'lead', css: PG_CSS }) + `    <main id="main-content" class="pg">
            <div class="msg">
                <span class="label-text">Thank you</span>
                <h1 class="h-page">Consider it handled.</h1>
                <p class="sub">Your confirmation is on its way to your inbox. If it isn’t there in a few minutes, check your spam or promotions folder.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/confirmed-chair.webp'); background-position:center 40%;" role="img" aria-label="A cream armchair beside a fluted oak wall"></div>
    </main>` + tail();

const quoteDone = head({ title: 'Request Received | The Intentional Tea', pin: 'lead', css: PG_CSS }) + `    <main id="main-content" class="pg">
            <div class="msg">
                <span class="label-text">Request received</span>
                <h1 class="h-page">Your quote is in the works.</h1>
                <p class="sub">I’ll review your answers and email your quote. If you have anything to add in the meantime, reply to the confirmation email.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a><a class="tl" href="/services">Back to services</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/welcome-folder.webp'); background-position:center;" role="img" aria-label="A folder on a linen seat"></div>
    </main>` + tail();

const intakeDone = head({ title: 'Intake Received | The Intentional Tea', pin: 'lead', css: PG_CSS }) + `    <main id="main-content" class="pg">
            <div class="msg">
                <span class="label-text">Intake received</span>
                <h1 class="h-page">Your intake is in.</h1>
                <p class="sub">Check your inbox. The next email has the link to book your call.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a><a class="tl" href="/services">Back to services</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/intake-sofa.webp'); background-position:center;" role="img" aria-label="A linen sofa in front of cream curtains"></div>
    </main>` + tail();

// The Astrology Report intake lands here after sending (3 Dec 2026: the intake is the quiz-style sheet; her 2 Dec call:
// each thank-you page gets its own image). Same family as the quote and intake pages.
const astroDone = head({ title: 'Intake Received | The Intentional Tea', pin: 'lead', css: PG_CSS }) + `    <main id="main-content" class="pg">
            <div class="msg">
                <span class="label-text">Intake received</span>
                <h1 class="h-page">Your report is underway.</h1>
                <p class="sub">Your confirmation is on its way to your inbox. Your report arrives as a PDF within 5 to 7 business days.</p>
                <div class="acts"><a class="sb sb-blush btn-press" href="/">Back to home</a><a class="tl" href="/shop">Back to the shop</a></div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/astro-vase.webp'); background-position:center 40%;" role="img" aria-label="A white vase of dried stems and its shadow on a cream wall"></div>
    </main>` + tail();

const signup = head({ title: 'Welcome to the List | The Intentional Tea', pin: 'signup', css: PG_CSS }) + `    <main id="main-content" class="pg">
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
                    <a class="tl" href="/freebies">Grab the free resources</a>
                </div>
            </div>
            <div class="ph" style="background-image:url('/images/pages/quiz-desk.webp'); background-position:84% center;" role="img" aria-label="A laptop, an open notebook and a pen on a desk"></div>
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
writeFileSync(resolve(ROOT, 'thank-you-quote.html'), quoteDone);
writeFileSync(resolve(ROOT, 'thank-you-intake.html'), intakeDone);
writeFileSync(resolve(ROOT, 'thank-you-astrology.html'), astroDone);
console.log('built 404.html and the thank-you pages (booking, newsletter, quote, intake, astrology) on the about.html shell');
