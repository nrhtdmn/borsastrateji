// Borsa Strateji Laboratuvarı — yerel sunucu (bağımlılık yok)
// Çalıştır:  node server.mjs   →  http://localhost:8080
// Statik dosyaları sunar ve Yahoo Finance verisini tarayıcıya CORS sorunu olmadan aktarır.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PORT = +process.env.PORT || 8080;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
const cache = new Map();
const UA = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };

async function yahoo(path, ttl) {
  const hit = cache.get(path);
  if (hit && Date.now() - hit.t < ttl) return hit.body;
  let last;
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(`https://${host}.finance.yahoo.com${path}`, { headers: UA });
      if (!r.ok) { last = new Error('Yahoo ' + r.status); continue; }
      const body = await r.text();
      cache.set(path, { t: Date.now(), body });
      return body;
    } catch (e) { last = e; }
  }
  throw last;
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/ping') return send(res, 200, '{"ok":true}');
    if (url.pathname === '/api/chart') {
      const s = url.searchParams.get('s') || '';
      const range = url.searchParams.get('range') || '10y';
      const interval = url.searchParams.get('interval') || '1d';
      if (!/^[\w.=^-]{1,20}$/.test(s)) return send(res, 400, '{"error":"sembol"}');
      return send(res, 200, await yahoo(`/v8/finance/chart/${encodeURIComponent(s)}?range=${range}&interval=${interval}&events=div,split`, 5 * 60e3));
    }
    if (url.pathname === '/api/search') {
      const q = (url.searchParams.get('q') || '').slice(0, 40);
      return send(res, 200, await yahoo(`/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=12&newsCount=0`, 60 * 60e3));
    }
    let p = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '');
    if (p.includes('..')) return send(res, 403, 'yasak', 'text/plain');
    let file = join(ROOT, p || 'index.html');
    try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); } catch { }
    const data = await readFile(file);
    send(res, 200, data, TYPES[extname(file)] || 'application/octet-stream');
  } catch (e) {
    send(res, e.code === 'ENOENT' ? 404 : 502, JSON.stringify({ error: String(e.message || e) }));
  }
}).listen(PORT, () => console.log(`Borsa Strateji Laboratuvarı → http://localhost:${PORT}`));
