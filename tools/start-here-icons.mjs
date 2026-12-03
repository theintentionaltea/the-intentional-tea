// Sticker-style illustrations for the Start Here guides (3 Dec 2026, her call: "draw up some kind of icons or
// sticker-esque type clip art type things elements that go with these guides").
// Drawn here, in the house palette only: ink #1a1a1a outlines, blush #E2C0B9, pink #C99B92, sand #F3EDE6, cream #FAF7F2.
// Each is a 64 x 64 drawing; the "die" filter gives it the white die-cut edge and a soft drop shadow of a real sticker.
const K = '#1a1a1a', B = '#E2C0B9', P = '#C99B92', S = '#F3EDE6', C = '#FAF7F2';
const st = `stroke="${K}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const ln = (w = 2.6) => `fill="none" stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<filter id="die" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB">
<feMorphology in="SourceAlpha" operator="dilate" radius="3.2" result="d"/>
<feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/>
<feGaussianBlur in="d" stdDeviation="2.4" result="b"/><feOffset in="b" dy="2.2" result="o"/>
<feFlood flood-color="#1a1a1a" flood-opacity=".16"/><feComposite in2="o" operator="in" result="sh"/>
<feMerge><feMergeNode in="sh"/><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>`;

const ART = {
  ipad: `<rect x="9" y="6" width="40" height="52" rx="5" fill="${C}" ${st}/><rect x="14" y="11" width="30" height="42" rx="1.5" fill="${B}" ${st}/>
    <path d="M19 19h18M19 25h12M19 31h15" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="rotate(32 50 40)"><rect x="46.5" y="18" width="7" height="30" fill="${P}" ${st}/><path d="M46.5 48 L50 56 L53.5 48Z" fill="${S}" ${st}/><rect x="46.5" y="18" width="7" height="5" fill="${S}" ${st}/></g>`,
  folder: `<path d="M6 17a3 3 0 0 1 3-3h14l5 5h27a3 3 0 0 1 3 3v27a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="${P}" ${st}/>
    <path d="M6 26h52v23a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="${B}" ${st}/>`,
  zip: `<path d="M6 17a3 3 0 0 1 3-3h14l5 5h27a3 3 0 0 1 3 3v27a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="${P}" ${st}/>
    <path d="M6 26h52v23a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="${B}" ${st}/>
    <path d="M32 26v26" fill="none" stroke="${K}" stroke-width="2.4" stroke-dasharray="2.2 2.6"/><rect x="28.5" y="31" width="7" height="9" rx="1.5" fill="${C}" ${st}/>`,
  star: `<path d="M32 8L38.5 23.6L55 25.1L42.5 36.2L46.2 52.6L32 44L17.8 52.6L21.5 36.2L9 25.1L25.5 23.6Z" fill="${B}" ${st}/>
    <path d="M28 27l-2 6" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>`,
  plus: `<rect x="17" y="6" width="38" height="38" rx="7" fill="${S}" ${st}/><rect x="9" y="15" width="40" height="40" rx="7" fill="${B}" ${st}/>
    <path d="M29 25v20M19 35h20" ${ln(3.2)}/>`,
  import: `<path d="M8 38h13l3 5h16l3-5h13v12a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3z" fill="${B}" ${st}/>
    <path d="M32 7v27M22.5 25L32 34.5L41.5 25" ${ln(3.2)}/>`,
  share: `<path d="M24 22h-6a4 4 0 0 0-4 4v26a4 4 0 0 0 4 4h28a4 4 0 0 0 4-4V26a4 4 0 0 0-4-4h-6" fill="${B}" ${st}/>
    <path d="M32 6v30M23 15l9-9 9 9" ${ln(3.2)}/>`,
  image: `<rect x="7" y="11" width="50" height="42" rx="3" fill="${C}" ${st}/><path d="M8 52L23 33L33 44L40 37L56 52Z" fill="${P}" ${st}/>
    <circle cx="44" cy="23" r="5" fill="${B}" ${st}/>`,
  laptop: `<rect x="12" y="11" width="40" height="29" rx="3" fill="${B}" ${st}/><path d="M18 19h16M18 25h22M18 31h12" fill="none" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M5 44h54l-4 8H9z" fill="${C}" ${st}/>`,
  calendar: `<rect x="9" y="12" width="46" height="44" rx="4" fill="${C}" ${st}/><path d="M9 16a4 4 0 0 1 4-4h38a4 4 0 0 1 4 4v9H9z" fill="${P}" ${st}/>
    <path d="M21 7v10M43 7v10" ${ln(3)}/>
    <g fill="${B}"><rect x="15" y="31" width="7" height="6"/><rect x="28.5" y="31" width="7" height="6"/><rect x="42" y="31" width="7" height="6"/><rect x="15" y="42" width="7" height="6"/><rect x="28.5" y="42" width="7" height="6" fill="${P}"/></g>`,
  download: `<circle cx="32" cy="32" r="24" fill="${B}" ${st}/><path d="M32 17v24M22.5 31.5L32 41l9.5-9.5M21 48h22" ${ln(3.2)}/>`,
  mail: `<rect x="6" y="14" width="52" height="36" rx="3" fill="${C}" ${st}/><path d="M7.5 16.5L32 35L56.5 16.5" fill="${B}" ${st}/>
    <circle cx="32" cy="35" r="5" fill="${P}" ${st}/>`,
  moon: `<path d="M40 8a24 24 0 1 0 16 38A19 19 0 1 1 40 8z" fill="${B}" ${st}/>
    <path d="M48 10c.6 4 2 5.4 6 6-4 .6-5.4 2-6 6-.6-4-2-5.4-6-6 4-.6 5.4-2 6-6z" fill="${P}" ${st}/>`,
  sparkle: `<path d="M32 5C34 23 41 30 59 32 41 34 34 41 32 59 30 41 23 34 5 32 23 30 30 23 32 5Z" fill="${P}" ${st}/>`,
  clock: `<circle cx="32" cy="32" r="24" fill="${C}" ${st}/><circle cx="32" cy="32" r="18" fill="${B}"/>
    <path d="M32 19v13l9 6" ${ln(3.2)}/><circle cx="32" cy="32" r="2.4" fill="${K}"/>`,
  pin: `<path d="M32 58C22 45 14 37 14 26a18 18 0 0 1 36 0c0 11-8 19-18 32z" fill="${B}" ${st}/><circle cx="32" cy="26" r="7" fill="${C}" ${st}/>`,
  check: `<circle cx="32" cy="32" r="24" fill="${B}" ${st}/><path d="M21 33l8 8 15-16" ${ln(3.6)}/>`,
  receipt: `<path d="M14 7h36v50l-6-4-6 4-6-4-6 4-6-4-6 4z" fill="${C}" ${st}/><path d="M21 18h22M21 26h22M21 34h14" fill="none" stroke="${P}" stroke-width="2.6" stroke-linecap="round"/>
    <circle cx="42" cy="40" r="4" fill="${B}" ${st}/>`,
  teacup: `<ellipse cx="28" cy="54" rx="23" ry="4.5" fill="${C}" ${st}/><path d="M9 25h38v9a19 19 0 0 1-38 0z" fill="${B}" ${st}/>
    <path d="M47 29a7 7 0 0 1 0 14h-3" ${ln(2.4)}/><path d="M22 7c-3 4 3 7 0 11M33 7c-3 4 3 7 0 11" ${ln(2.2)}/>`,
  butterfly: `<path d="M32 31C27 14 11 9 8 17c-3 10 9 17 24 17z" fill="${B}" ${st}/><path d="M32 31C37 14 53 9 56 17c3 10-9 17-24 17z" fill="${B}" ${st}/>
    <path d="M32 34C20 34 12 43 17 50c5 5 13-5 15-14z" fill="${P}" ${st}/><path d="M32 34c12 0 20 9 15 16-5 5-13-5-15-14z" fill="${P}" ${st}/>
    <path d="M32 24v28M32 24c-2-5-5-8-8-9M32 24c2-5 5-8 8-9" ${ln(2.4)}/>`,
  sticker: `<path d="M9 9h46v31L41 54H9z" fill="${B}" ${st}/><path d="M55 40H45a4 4 0 0 0-4 4v10" fill="${C}" ${st}/>
    <path d="M24 22c0-4 6-4 6 0 0-4 6-4 6 0 0 5-6 8-6 9 0-1-6-4-6-9z" fill="${P}" ${st}/>`,
  book: `<path d="M32 15C24 9 14 9 5 11v38c9-2 19-2 27 4z" fill="${C}" ${st}/><path d="M32 15c8-6 18-6 27-4v38c-9-2-19-2-27 4z" fill="${B}" ${st}/>
    <path d="M11 20c5-1 10-1 15 1M11 27c5-1 10-1 15 1M11 34c5-1 10-1 15 1" fill="none" stroke="${P}" stroke-width="2.2" stroke-linecap="round"/>`,
  tabs: `<rect x="8" y="7" width="40" height="50" rx="3" fill="${C}" ${st}/><rect x="48" y="12" width="9" height="10" fill="${P}" ${st}/>
    <rect x="48" y="25" width="9" height="10" fill="${B}" ${st}/><rect x="48" y="38" width="9" height="10" fill="${S}" ${st}/>
    <path d="M15 7v50" ${ln(2)}/><path d="M22 19h18M22 26h12" fill="none" stroke="${P}" stroke-width="2.4" stroke-linecap="round"/>`,
};

// Each sticker is drawn once to a transparent PNG (tools/build-start-here.mjs does it) and placed as an image, so the PDF
// carries plain pictures, never live SVG filters (those rasterise unpredictably in PDF readers).
// The PNG canvas is 80 units around the 64-unit drawing (8 each side) so the white edge and shadow are never cut off.
export const stickerDoc = (name, px = 480) => `<!DOCTYPE html><html><body style="margin:0;background:transparent">${DEFS}<svg width="${px}" height="${px}" viewBox="-8 -8 80 80" style="display:block"><g filter="url(#die)">${ART[name]}</g></svg></body></html>`;
export const sticker = (name, size, cls = '') => {
  const box = Math.round(size * 1.25), off = Math.round(size * 0.125);
  return `<img class="stk ${cls}" src="/deliverables/start-here-art/${name}.png" width="${box}" height="${box}" alt="" style="width:${box}px;height:${box}px;margin:-${off}px">`;
};
export const NAMES = Object.keys(ART);
