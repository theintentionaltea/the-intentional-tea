// The Start Here suite (3 Dec 2026, her call 28): every Start Here guide from ONE document template that sits beside the
// redesigned site and portfolio. Built from the site's own parts: the label logo, tracked taupe labels, Lora headlines with
// the second line in the site's soft pink, hairline rules, a full-bleed sand section, big Lora numerals in pink (the
// portfolio's "Three parts" columns), square corners, the blush button. One Letter page each, white paper (her 2 Dec
// "a little too cream" call), no black bar, no photo header: the product's own shop image sits beside the headline.
//
// Renders all 16 guides: the 5 website guides (deliverables/start-here-*.pdf, linked from the site), the 8 Final Products
// cards and the 3 HQ sheets (deliverables/suite/). Words: each guide's own, cut down; no new claims.
// Run with the preview server up on :8080:   node tools/build-start-here.mjs
import { writeFileSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = resolve(ROOT, 'deliverables');
const SUITE = resolve(ROOT, 'deliverables/suite');
const SHOTS = resolve(ROOT, 'deliverables/preview/suite');
mkdirSync(SUITE, { recursive: true }); mkdirSync(SHOTS, { recursive: true });

const EMAIL = '<a href="mailto:theintentionaltea@gmail.com">theintentionaltea@gmail.com</a>';
const SITE_INTAKE = 'https://theintentionaltea.com/intake/astrology/';
const NOTION_INTAKE = 'https://insidious-ski-77b.notion.site/274db7e3cb1843ceb8e1864ebbaa9606?pvs=105';
const DRIVE = 'https://drive.google.com/uc?export=download&amp;id=12YP3fAC-9A7j6oUZFQ9bJT-ch8GYsOn7';

// shared steps (the words every guide already used)
const DIRECT = { title: 'Direct import', steps: ['Save the PDF to your iPad', 'Open GoodNotes and tap the + icon', 'Select “Import” and choose your file', 'GoodNotes makes it a new notebook'] };
const FILES = { title: 'Files app', steps: ['Save the PDF to your Files app', 'Open Files and find it', 'Long-press it and tap “Share”', 'Choose GoodNotes'] };
const STK_LIB = { title: 'Sticker library', steps: ['Save the PNGs to your Files app', 'Open any GoodNotes notebook', 'Tap the sticker icon', 'Tap + and “New Collection”', 'Name it, then “Add Images”', 'Select your stickers from Files'] };
const STK_IMG = { title: 'Insert as image', steps: ['Save the PNGs to your Files app', 'Open your GoodNotes notebook', 'Tap the Insert icon', 'Choose “Image” and pick a sticker', 'Resize and place it on the page'] };
const IPAD = { cap: 'iPad or iPhone', title: 'In a notes app', steps: ['Save the PDF to your Files app', 'Long-press it and tap “Share”', 'Open in GoodNotes, Notability or Acrobat', 'Write, type or print as you go'] };
const DESK = { cap: 'Desktop', title: 'On your computer', steps: ['Save the PDF to your computer', 'Open in Acrobat or Preview (Mac)', 'Print it, or work through it on screen'] };

const N = {
  notability: ['Notability or another app?', 'In Files, long-press the PDF, tap Share, then choose your app.'],
  twoFiles: ['Two files, one planner', 'One starts the week on Monday, the other on Sunday. Use the one that fits. You never need both.'],
  undated: ['Yours, year after year', 'It’s undated, so it never expires. Reimport the same file for a fresh start.'],
  where: ['Where is my download?', 'Etsy: You, then Purchases and reviews, then Download Files. Gumroad: your receipt email.'],
  personal: ['For your personal use', 'Please don’t share the file or the download link.'],
  safari: ['Downloading on an iPad', 'Use Safari, not Chrome. Chrome and the Etsy download page tend to argue.'],
  licence: ['One person, one business', 'Please don’t resell, share or upload the file. Terms: <a href="https://theintentionaltea.com/terms.html">theintentionaltea.com/terms</a>'],
};
const IMG = (n, alt) => ({ src: `/images/shop/${n}-1200.webp`, alt });
const STICKER_BOOKS = [IMG('warm-neutral-stickers', 'The Warm Neutral Sticker Book'), IMG('pastel-stickers', 'The Pastel Sticker Book'), IMG('dark-stickers', 'The Dark Sticker Book'), IMG('essential-stickers', 'The Essential Sticker Book')];
const PLANNERS = [IMG('calendar', 'The Intentional Calendar and Life Planner on an iPad'), IMG('financial', 'The Intentional Financial Planner on an iPad')];
const HELP = `Questions? ${EMAIL}`;

const guides = [
  // ---------- the five website guides (deliverables/, linked from the site) ----------
  { slug: 'start-here-planner', out: 'site', set: 'Website', product: 'The Intentional Calendar & Life Planner',
    imgs: [IMG('calendar', 'The Intentional Calendar and Life Planner on an iPad')],
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Two ways to open your planner in GoodNotes. Pick one.',
    cols: [DIRECT, FILES], notes: [N.notability, N.twoFiles, N.undated], close: 'Tag me if you share it. <b>@theintentionaltea</b>' },
  { slug: 'start-here-templates', out: 'site', set: 'Website', product: 'Planning Templates',
    imgs: [IMG('essential-templates', 'Planning templates shown on iPads')],
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Two ways to open your templates in GoodNotes. Pick one.',
    cols: [DIRECT, FILES], notes: [N.notability], close: HELP },
  { slug: 'start-here-stickers', out: 'site', set: 'Website', product: 'Your Sticker Book', imgs: STICKER_BOOKS,
    h1: ['You’re all set.', 'Let’s add your stickers.'], sub: 'Two ways to use them in GoodNotes. Method 01 keeps them in your library.',
    cols: [STK_LIB, STK_IMG], notes: [['Using Notability?', 'Add each sticker as an image from Files, then resize and place it.'], ['Good to know', 'The PNGs have transparent backgrounds, so they sit on any page colour.']], close: HELP },
  { slug: 'start-here-life-reset', out: 'site', set: 'Website', product: 'The Intentional Life Reset',
    imgs: [IMG('life-reset', 'The Intentional Life Reset cover on an iPad')],
    h1: ['You’re all set.', 'Your reset starts here.'], sub: 'Open it on your iPad or your computer, whichever you’ll actually use.',
    button: ['Download a backup copy', DRIVE], cols: [IPAD, DESK], notes: [N.where, N.personal], close: HELP },
  { slug: 'start-here-astrology', out: 'site', set: 'Website', product: 'The Intentional Astrology Report',
    imgs: [IMG('astrology-report', 'The Intentional Astrology Report cover on an iPad')],
    h1: ['It’s on its way.', 'Your report is being made.'], sub: 'One thing I need from you first: your birth details.',
    button: ['Complete the intake form', SITE_INTAKE],
    cols: [{ title: 'Fill in your intake form', steps: ['Full birth date', 'Exact birth time (check your birth certificate)', 'Birth city and country'] },
      { title: 'Wait for your report', steps: ['Submit the form', 'Your report arrives by email', '5-7 business days, to your checkout email'] }],
    notes: [['Your birth time', 'The more exact your birth time, the more accurate your report.']], close: `Questions? ${EMAIL}. I reply within 48 hours.` },

  // ---------- the eight Final Products cards (1 Dec editor-checked words, cut) ----------
  { slug: 'start-here-planner', out: 'final', set: 'Final Products', file: 'start-here-planner.pdf', product: 'The Intentional Calendar & Life Planner',
    imgs: [IMG('calendar', 'The Intentional Calendar and Life Planner on an iPad')],
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Two ways to get your planner into GoodNotes. Pick whichever fits.',
    cols: [DIRECT, FILES],
    notes: [N.notability, N.twoFiles, ['Your bonus stickers', 'The Warm Neutral Sticker Book is in your download as a zip (two on Etsy: open 1 of 2), with its own Start Here card inside.'], N.undated],
    close: 'Tag me if you share it. <b>@theintentionaltea</b>' },
  { slug: 'start-here-financial', out: 'final', set: 'Final Products', file: 'start-here-financial.pdf', product: 'The Intentional Financial Planner',
    imgs: [IMG('financial', 'The Intentional Financial Planner on an iPad')],
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Two ways to get your planner into GoodNotes. Pick whichever fits.',
    cols: [DIRECT, FILES],
    notes: [N.notability, N.twoFiles, ['Your bonus stickers', 'The Essential Sticker Book is in your download as a zip, with its own Start Here card inside.'], N.undated],
    close: 'Tag me if you share it. <b>@theintentionaltea</b>' },
  { slug: 'how-to-open-2027', out: 'final', set: 'Final Products', file: 'how-to-open-2027.pdf', product: 'The 2027 Dated Planners', imgs: PLANNERS,
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Your 2027 planner is dated: every month of 2027 is already set up, so open it and start.',
    cols: [DIRECT, FILES],
    notes: [N.notability, ['Tap to move around', 'Every tab and index entry is a link.'], N.twoFiles,
      ['Your bonus stickers', 'In your download as a zip: Warm Neutral with the Calendar 2027 (two zips on Etsy, open 1 of 2), Essential with the Financial Planner 2027.']],
    close: 'Tag me if you share it. <b>@theintentionaltea</b>' },
  { slug: 'how-to-open', out: 'final', set: 'Final Products', file: 'how-to-open.pdf', product: 'Your new download',
    imgs: [IMG('astrology-basics', 'Astrology Basics on an iPad'), IMG('essential-templates', 'Essential Planning Templates'), IMG('business-templates', 'Business Planning Templates'), IMG('business-build-bundle', 'The three business workbooks')],
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Two ways to get your file into GoodNotes. Pick whichever fits the way you work.',
    cols: [DIRECT, FILES], notes: [N.notability], close: `Questions about setup? ${EMAIL}` },
  { slug: 'start-here-stickers', out: 'final', set: 'Final Products', file: 'start-here-stickers.pdf', product: 'The Sticker Books', imgs: STICKER_BOOKS,
    h1: ['You’re all set.', 'Let’s add your stickers.'], sub: 'Two ways to use them in GoodNotes or Notability. Method 01 saves them to your library.',
    cols: [STK_LIB, STK_IMG],
    notes: [['Using Notability?', 'Add each sticker as an image from your Files app, then resize and place it.'],
      ['Good to know', 'The PNGs have transparent backgrounds, so they layer on any page colour.'],
      ['Warm Neutral on Etsy', 'Two zips. 1 of 2: the sticker book PDF and full sheets. 2 of 2: the single PNGs. Open both.']],
    close: `Questions about setup? ${EMAIL}` },
  { slug: 'Intentional_Life_Reset_Download', out: 'final', set: 'Final Products', file: 'Intentional_Life_Reset_Download.pdf', product: 'The Intentional Life Reset',
    imgs: [IMG('life-reset', 'The Intentional Life Reset cover on an iPad')],
    h1: ['You’re all set.', 'Your reset starts here.'], sub: 'The Life Reset PDF is in this same download. This card is your backup if it ever goes missing or won’t open.',
    button: ['Download a backup copy', DRIVE], btnNote: 'Won’t start? Right-click and choose “Save As.”',
    cols: [IPAD, DESK],
    notes: [['Where is my download?', 'Etsy: sign in at etsy.com, then You, Purchases and reviews, Download Files. Gumroad: your receipt email, View content.'], ['A note on sharing', 'This file is for your personal use. Please don’t share the link or the file.']],
    close: HELP },
  { slug: 'Start_Here_Astrology_Report_Intake', out: 'final', set: 'Final Products', file: 'Start_Here_Astrology_Report_Intake.pdf', product: 'The Intentional Astrology Report',
    imgs: [IMG('astrology-report', 'The Intentional Astrology Report cover on an iPad')],
    h1: ['It’s on its way.', 'Your report is being made.'], sub: 'Your report is made for you. Before I can begin, I need a few birth details.',
    button: ['Complete the intake form', NOTION_INTAKE],
    cols: [{ title: 'Complete your intake form', steps: ['Full birth date (month, day, year)', 'Exact birth time (check your birth certificate if you’re unsure)', 'Birth city and country'] },
      { title: 'Wait for your report', steps: ['Submit the form', 'Your report arrives in 5-7 business days', 'To the email you used at checkout'] }],
    notes: [['Be precise', 'The more precise your information, the more accurate your report.']], close: `Questions? ${EMAIL}. I’ll reply within 48 hours.` },
  { slug: 'Start_Here_The_Intentional_Collection', out: 'final', set: 'Final Products', file: 'Start_Here_The_Intentional_Collection.pdf', product: 'The Intentional Collection',
    imgs: [IMG('intentional-collection', 'The Intentional Collection: the Life Reset, the Calendar and the Astrology Report on iPads')],
    h1: ['You’re all set.', 'Welcome to the Collection.'], sub: 'Here is what you have, and the order to use it in.',
    button: ['Complete the intake form', NOTION_INTAKE], grid: true,
    cols: [{ title: 'Your report', p: 'Send me your birth date, exact birth time and birth city through the intake form. It arrives by email in 5 to 7 business days.' },
      { title: 'The Intentional Life Reset', p: 'One PDF, 81 pages, 12 modules. Work through it while you wait.' },
      { title: 'The Calendar & Life Planner', p: 'Open Intentional_Calendar_and_Life_Planner.zip: two PDFs (Monday and Sunday start) and the planner’s own Start Here card.' },
      { title: 'Your bonus stickers', p: 'The Warm Neutral Sticker Book, 1,001 stickers on 25 sheets. Zip 1 of 2: the book, sheets and Start Here card. 2 of 2: the single PNGs.' }],
    notes: [['Getting your files', 'Etsy: sign in at etsy.com in a browser, then You, Purchases and reviews, Download Files.'], ['Opening a zip', 'One tap in the iPad Files app. Double-click on a Mac; on Windows, right-click and Extract All. Import the PDFs inside, never the zip.']],
    close: `Questions about setup? ${EMAIL}` },

  // ---------- the three HQ sheets (BUSINESS-OPERATIONS/start-here, Sep words, cut) ----------
  { slug: 'hq-start-here-planner', out: 'hq', set: 'HQ sheets', file: 'start-here-planner.pdf', product: 'The Undated Planners', imgs: PLANNERS,
    h1: ['You’re all set.', 'Let’s get you in.'], sub: 'Save the file somewhere you can find it again, then bring it into GoodNotes.',
    cols: [DIRECT, { title: 'Through the Files app', steps: ['Save the PDF to your iPad Files app', 'Find the file and press and hold it', 'Tap “Share”, then choose GoodNotes', 'It opens as a new notebook'] }],
    notes: [['Yours, year after year', 'Your planner is undated, so it never expires. Reimport the same file for a clean start.'], N.safari,
      ['Notability, Noteshelf, Samsung Notes', 'All three import a PDF the same way. Only the menu names differ.'], N.licence],
    close: HELP },
  { slug: 'hq-start-here-stickers', out: 'hq', set: 'HQ sheets', file: 'start-here-stickers.pdf', product: 'The Sticker Books', imgs: STICKER_BOOKS,
    h1: ['You’re all set.', 'Let’s add your stickers.'], sub: 'Your stickers download as a ZIP. Unzip it and you have PNGs with transparent backgrounds.',
    cols: [{ title: 'Into your sticker library', steps: ['Save the ZIP to Files, then tap it to unzip', 'Open any notebook in GoodNotes', 'Tap the sticker icon in the toolbar', 'Tap + and choose “New Collection”', 'Name it, then tap “Add Images”', 'Pick your stickers from the folder'] },
      { title: 'One at a time, as an image', steps: ['Unzip the file in your Files app', 'Open your notebook and tap Insert', 'Choose “Image” and pick your sticker', 'Resize and drag it where you want it'] }],
    notes: [['Build the library once', 'A collection opens from inside any notebook, so you stop hunting through Files.'], N.safari,
      ['A white box behind a sticker?', 'That file was converted somewhere. Use the unzipped PNG from your order, not a screenshot.'], N.licence],
    close: HELP },
  { slug: 'hq-start-here', out: 'hq', set: 'HQ sheets', file: 'start-here.pdf', product: 'Your new download',
    imgs: [IMG('life-reset', 'The Intentional Life Reset'), IMG('astrology-basics', 'Astrology Basics'), IMG('essential-templates', 'Essential Planning Templates'), IMG('business-build-bundle', 'The three business workbooks')],
    h1: ['You’re all set.', 'Let’s open your file.'], sub: 'Your file came with the order. Save it somewhere you can find it, then open it in what you already use.',
    cols: [DIRECT, { title: 'On a computer', steps: ['Save the PDF where you keep your files', 'Open it in Acrobat, or Preview on a Mac', 'Type into it, annotate it, or print it'] }],
    notes: [['Yours to write in', 'Type straight into it, write on it by hand, or print it and fill it in with a pen.'], N.safari,
      ['If it won’t open', 'Update your PDF app and try again. Still stuck? Email me and I’ll send a working file the same day.'], N.licence],
    close: HELP },
];

const CSS = `
@font-face { font-family: 'Lora'; src: url('/fonts/lora-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@font-face { font-family: 'Instrument Sans'; src: url('/fonts/instrument-sans-latin.woff2') format('woff2'); font-weight: 400 700; font-style: normal; }
@page { size: Letter; margin: 0; }
:root { --ink: #1a1a1a; --text: #2D2826; --soft: #4F4642; --taupe: #7A5C53; --tone: #C99B92; --blush: #E2C0B9; --sand: #F3EDE6;
  --line: rgba(26,26,26,.13); --x: 64px; --k: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #EADFD6; }
body { font-family: 'Instrument Sans', sans-serif; color: var(--text); -webkit-print-color-adjust: exact; print-color-adjust: exact; -webkit-font-smoothing: antialiased; }
@media screen { body { padding: 40px 0; } .page { box-shadow: 0 24px 60px -34px rgba(26,26,26,.45); } }
@media print { html, body { background: #fff; } body { padding: 0; } }
a { color: inherit; }
.page { width: 816px; height: 1056px; margin: 0 auto; background: #fff; display: flex; flex-direction: column; overflow: hidden; }
.page > * { flex: none; }
.cap { font-size: 10px; line-height: 1.4; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--taupe); }
.serif { font-family: 'Lora', serif; font-weight: 500; letter-spacing: -0.025em; color: var(--ink); font-variant-numeric: lining-nums; }

/* masthead: the site header as a document (label logo centred, hairline under) */
.mast { margin: 0 var(--x); padding: 36px 0 18px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; border-bottom: 1px solid var(--line); }
.mast .l { color: var(--ink); }
.mast .r { text-align: right; }
.mast img { display: block; height: 28px; width: auto; }

/* opening: words left, the product's own image flush to the right edge (the portfolio's split) */
.open { display: grid; grid-template-columns: minmax(0, 1fr) 256px; gap: 40px; margin-top: calc(34px + 14px * var(--k)); padding-left: var(--x); align-items: start; }
.open .words { margin-top: -3px; }
.open h1 { font-size: 37px; line-height: 1.12; margin-top: 16px; }
.open h1 span { display: block; white-space: nowrap; }
.open h1 span + span { color: var(--tone); }
.open .sub { margin-top: 24px; padding-top: 22px; border-top: 1px solid var(--line); font-size: 15px; line-height: 1.6; color: var(--soft); text-wrap: pretty; }
.btnrow { display: flex; align-items: center; gap: 18px; margin-top: 22px; }
.btn { display: inline-flex; align-items: center; height: 44px; padding: 0 26px; background: var(--blush); color: var(--ink); text-decoration: none; font-size: 10.5px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; white-space: nowrap; }
.btnrow small { font-size: 12px; line-height: 1.45; color: var(--soft); }
.imgs { display: grid; background: var(--sand); }
.imgs img { display: block; width: 100%; height: 100%; object-fit: cover; }
.imgs.one { height: 256px; }
.imgs.two { grid-template-columns: 1fr 1fr; height: 196px; }
.imgs.four { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 4px; height: 256px; background: #fff; }

/* the steps: a full-bleed sand section with hairline columns and big pink numerals (the portfolio's "Three parts") */
.band { background: var(--sand); margin-top: calc(30px + 16px * var(--k)); padding: calc(28px + 16px * var(--k)) var(--x); }
.cols { display: grid; grid-template-columns: 1fr 1fr; }
.col { padding-right: 34px; }
.col:nth-child(2n) { padding: 0 0 0 34px; border-left: 1px solid var(--line); }
.cols.grid .col:nth-child(n+3) { margin-top: calc(18px + 10px * var(--k)); padding-top: calc(18px + 10px * var(--k)); border-top: 1px solid var(--line); }
.num { font-family: 'Lora', serif; font-weight: 500; font-size: 34px; line-height: 1; letter-spacing: -0.02em; color: var(--tone); font-variant-numeric: lining-nums; }
.col .cap { margin-top: 12px; }
.col h2 { font-size: 21px; line-height: 1.22; margin-top: 12px; }
.col .cap + h2 { margin-top: 4px; }
.col p.body { margin-top: 10px; font-size: calc(13.5px + 1px * var(--k)); line-height: 1.6; color: var(--soft); }
.steps { list-style: none; margin-top: calc(14px + 6px * var(--k)); }
.steps li { display: grid; grid-template-columns: 24px 1fr; padding: calc(8px + 6px * var(--k)) 0; border-top: 1px solid var(--line); font-size: calc(13.5px + 1px * var(--k)); line-height: 1.45; color: var(--text); }
.steps li:last-child { border-bottom: 1px solid var(--line); }
.steps li > span:last-child { text-wrap: balance; }
.steps .n { font-family: 'Lora', serif; font-weight: 500; font-size: 12.5px; color: var(--taupe); line-height: 1.6; font-variant-numeric: lining-nums; }

/* side notes: label + one line each, a hairline over each (the portfolio's facts row) */
.notes { margin: calc(26px + 14px * var(--k)) var(--x) 0; display: grid; gap: calc(16px + 8px * var(--k)) 34px; }
.notes.n1 { grid-template-columns: 1fr; } .notes.n2, .notes.n4 { grid-template-columns: 1fr 1fr; } .notes.n3 { grid-template-columns: 1fr 1fr 1fr; }
.note { border-top: 1px solid var(--line); padding-top: 14px; }
.note h3 { font-size: 15.5px; line-height: 1.3; }
.note p { margin-top: 4px; font-size: 13px; line-height: 1.55; color: var(--soft); text-wrap: balance; }

/* close: one centred line, the address underlined in blush */
.close { margin: auto var(--x) 0; padding: 20px 0 38px; text-align: center; font-family: 'Lora', serif; font-weight: 500; font-size: 15px; letter-spacing: -0.01em; color: var(--ink); }
.close a, .close b { font-weight: 500; text-decoration: underline; text-decoration-color: var(--blush); text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
`;

// line-break glue (design-qa rules): a function word never ends a line, "1 of 2" and "5-7 business days" stay whole,
// and the last two words of a sentence block stay together so no word sits alone on the last line.
const FUNC = 'a an the of to in on for and or but nor so yet is are was were be been am at by with as from into onto then than if it its your you my me i our their this that these those any each every no not'.split(' ');
const NB = '\u00A0';
const FW = new RegExp('(^|[\\s\\u00A0])(' + FUNC.join('|') + ') (?=\\S)', 'gi');
const PHRASES = ['Extract All', 'Download Files', 'Start Here', 'View content', 'Warm Neutral', 'Sticker Book', 'Files app', 'Save As'];
const glueText = (t) => PHRASES.reduce((o, p) => o.split(p).join(p.replace(' ', NB)), t).replace(/(\d) (of|to) (\d)/g, '$1' + NB + '$2' + NB + '$3').replace(/(\d) (business|pages|modules|sheets|stickers)/g, '$1' + NB + '$2')
  .replace(FW, '$1$2' + NB).replace(FW, '$1$2' + NB); // twice, for runs like "in a"
const glueEnd = (t) => (t.replace(/<[^>]+>/g, '').trim().split(/\s+/).length >= 4 ? t.replace(/ ([^ <>]+)$/, NB + '$1') : t);
const glue = (html) => glueEnd(html.replace(/(^|>)([^<]+)/g, (m, x, txt) => x + glueText(txt)));
const esc = (s) => s.replace(/&(?!amp;|#)/g, '&amp;');
const imgClass = (n) => (n === 1 ? 'one' : n === 2 ? 'two' : 'four');
const col = (c, i) => `<section class="col">
        <p class="num">0${i + 1}</p>${c.cap ? `\n        <p class="cap">${c.cap}</p>` : ''}
        <h2 class="serif">${esc(c.title)}</h2>
        ${c.steps ? `<ol class="steps">${c.steps.map((s, n) => `<li><span class="n">${n + 1}</span><span>${glue(s)}</span></li>`).join('')}</ol>` : `<p class="body">${glue(c.p)}</p>`}
      </section>`;

const page = (g) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Start Here | ${esc(g.product)}</title>
<meta name="robots" content="noindex">
<style>${CSS}</style>
</head>
<body>
<main class="page">
  <header class="mast">
    <p class="cap l">Start Here</p>
    <img src="/images/logo-label.webp" alt="The Intentional Tea" width="172" height="28">
    <p class="cap r"><a href="https://theintentionaltea.com" style="text-decoration:none">theintentionaltea.com</a></p>
  </header>
  <section class="open">
    <div class="words">
      <p class="cap">${esc(g.product)}</p>
      <h1 class="serif"><span>${g.h1[0]}</span><span>${g.h1[1]}</span></h1>
      <p class="sub">${glue(g.sub)}</p>
      ${g.button ? `<div class="btnrow"><a class="btn" href="${g.button[1]}">${g.button[0]}</a>${g.btnNote ? `<small>${g.btnNote}</small>` : ''}</div>` : ''}
    </div>
    <div class="imgs ${imgClass(g.imgs.length)}">${g.imgs.map((m) => `<img src="${m.src}" alt="${m.alt}">`).join('')}</div>
  </section>
  <section class="band">
    <div class="cols${g.grid ? ' grid' : ''}">
      ${g.cols.map(col).join('\n      ')}
    </div>
  </section>
  ${g.notes.length ? `<section class="notes n${g.notes.length}">${g.notes.map(([h, t]) => `<div class="note"><h3 class="serif">${h}</h3><p>${glue(t)}</p></div>`).join('')}</section>` : ''}
  <p class="close">${g.close}</p>
</main>
</body>
</html>
`;

const where = (g) => (g.out === 'site' ? { dir: SITE, name: g.slug, url: `deliverables/${g.slug}` } : { dir: SUITE, name: `${g.out}-${g.file.replace(/\.pdf$/, '')}`, url: `deliverables/suite/${g.out}-${g.file.replace(/\.pdf$/, '')}` });

const browser = await puppeteer.launch();
const tab = await browser.newPage();
await tab.setViewport({ width: 816, height: 1056, deviceScaleFactor: 2 });
const report = [];
for (const g of guides) {
  const w = where(g);
  writeFileSync(resolve(w.dir, `${w.name}.html`), page(g));
  await tab.goto(`http://localhost:8080/${w.url}.html`, { waitUntil: 'networkidle0' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.addStyleTag({ content: 'body{padding:0!important}' });
  // fill the page: the largest spacing step (k) that still leaves the close line its room
  const spare = (k) => tab.evaluate((k) => { document.documentElement.style.setProperty('--k', k);
    const c = document.querySelector('.close'); const prev = c.previousElementSibling.getBoundingClientRect();
    return Math.round(c.getBoundingClientRect().top - prev.bottom); }, k);
  let lo = 0, hi = 1.6;
  if ((await spare(0)) < 22) hi = 0;
  for (let i = 0; i < 12 && hi > 0; i++) { const mid = (lo + hi) / 2; if ((await spare(mid)) >= 26) lo = mid; else hi = mid; }
  const k = Math.round(lo * 100) / 100; const left = await spare(k);
  // keep the fitted spacing in the saved page too, so the HTML copy matches the PDF
  writeFileSync(resolve(w.dir, `${w.name}.html`), page(g).replace('<html lang="en">', `<html lang="en" style="--k: ${k}">`));
  const m = await tab.evaluate(() => {
    const over = [...document.querySelectorAll('h1 span, .steps li, .note p, .sub, .btn, .close, .col h2, .cap')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 40));
    const pg = document.querySelector('.page').getBoundingClientRect();
    const off = [...document.querySelectorAll('.page *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > pg.bottom + 0.5 || r.right > pg.right + 0.5); }).map((e) => e.className || e.tagName);
    const imgs = [...document.images].map((i) => ({ src: i.src.split('/').pop(), shown: Math.round(i.getBoundingClientRect().width), natural: i.naturalWidth, ok: i.complete && i.naturalWidth > 0 }));
    return { over, off, imgs };
  });
  report.push({ guide: `${g.set} · ${g.file || g.slug + '.pdf'}`, k, spare: left, ...m });
  await tab.screenshot({ path: resolve(SHOTS, `${w.name}.png`), clip: { x: 0, y: 0, width: 816, height: 1056 } });
  await tab.emulateMediaType('print');
  await tab.pdf({ path: resolve(w.dir, `${w.name}.pdf`), format: 'Letter', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  await tab.emulateMediaType('screen');
}
await browser.close();
writeFileSync(resolve(SHOTS, '_build.json'), JSON.stringify(report, null, 1));
for (const r of report) console.log(r.guide.padEnd(62), 'k', r.k, 'spare', r.spare, r.over.length ? 'OVERFLOW ' + r.over.join(' | ') : '', r.off.length ? 'OFFPAGE ' + r.off.join(',') : '', r.imgs.filter((i) => !i.ok).length ? 'IMG MISSING' : '');
