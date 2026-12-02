// Local preview that cannot hang: serves the repo's own files directly on http://localhost:8080
// (the site is static HTML; eleventy --serve re-copied 540 files on every save and froze).
// Clean URLs work like on Netlify: /about -> about.html, /quote/clarity/ -> quote/clarity/index.html.
// No auto-reload: refresh the browser tab to see a change. Run: node tools/preview-server.mjs
import http from 'http';
import { readFile, stat } from 'fs/promises';
import { resolve, dirname, extname, join, normalize } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT || 8080);
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pdf': 'application/pdf', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.csv': 'text/csv' };
const ALIAS = { '/link-in-bio': '/social.html', '/links': '/social.html', '/portfolio': '/portfolio.html' };
const BLOCK = /^\/(node_modules|\.git|\.claude|netlify|tools|docs|emails|_site)\b/;

const exists = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };

http.createServer(async (req, res) => {
  try {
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
    const body = await readFile(file);
    res.writeHead(code, { 'Content-Type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch (e) { res.writeHead(500); res.end('Server error'); }
}).listen(PORT, () => console.log('Preview at http://localhost:' + PORT + '/'));
