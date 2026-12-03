// Local preview that cannot hang: serves the repo's own files directly on http://localhost:8080
// (the site is static HTML; eleventy --serve re-copied 540 files on every save and froze).
// Clean URLs work like on Netlify: /about -> about.html, /quote/clarity/ -> quote/clarity/index.html.
// No auto-reload: refresh the browser tab to see a change. Run: node tools/preview-server.mjs
import http from 'http';
import { readFile, stat, readdir } from 'fs/promises';
import { resolve, dirname, extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8080);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.csv': 'text/csv' };
const ALIAS = { '/link-in-bio': '/social.html', '/links': '/social.html', '/portfolio': '/portfolio.html' };
const BLOCK = /^\/(node_modules|\.git|\.claude|netlify|tools|docs|emails|_site)\b/;

const exists = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };

// Open tabs refresh themselves: each page asks every 2s whether any page or stylesheet changed (preview only; nothing is written into the site's files).
const stamp = async () => { let m = 0; for (const f of await readdir(ROOT)) if (/.(html|css|js)$/.test(f)) { try { m = Math.max(m, (await stat(join(ROOT, f))).mtimeMs); } catch {} } return String(Math.round(m)); };
const RELOAD = '<script>(function(){var v=null;setInterval(function(){fetch("/__stamp",{cache:"no-store"}).then(function(r){return r.text()}).then(function(t){if(v===null)v=t;else if(t!==v)location.reload()}).catch(function(){})},2000)})();</script>';

http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/__stamp')) { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end(await stamp()); }
    let url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (ALIAS[url]) url = ALIAS[url];
    if (BLOCK.test(url)) { res.writeHead(404); return res.end('Not found'); }
    const base = normalize(join(ROOT, url));
    if (!base.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
    const tries = url.endsWith('/') ? [join(base, 'index.html')] : [base, base + '.html', join(base, 'index.html')];
    let file = null;
    for (const t of tries) if (await exists(t)) { file = t; break; }
    let code = 200;
    if (!file) { file = join(ROOT, '404.html'); code = 404; }
    let body = await readFile(file);
    if (extname(file).toLowerCase() === '.html') body = Buffer.from(body.toString('utf8').replace('</body>', RELOAD + '</body>'));
    res.writeHead(code, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch (e) { res.writeHead(500); res.end('Server error'); }
}).listen(PORT, () => console.log('Preview at http://localhost:' + PORT + '/'));
