import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import handler from './api/canciones.js';
process.env.BLOB_READ_WRITE_TOKEN = 'x';
const PUB = process.env.PUB || '/tmp/t/congelado'; // copia congelada de la versión anterior, para tools/css
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/api/canciones') {
    let b = ''; for await (const c of req) b += c;
    req.query = Object.fromEntries(u.searchParams); req.body = b ? JSON.parse(b) : undefined;
    res.status = (n) => { res.statusCode = n; return res; }; res.json = (o) => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(o)); };
    globalThis.__LOG = (globalThis.__LOG || 0) + 1;
    return handler(req, res);
  }
  if (u.pathname === '/__blobs') { res.end(JSON.stringify([...globalThis.__BLOB?.keys() || []])); return; }
  let f = path.join(PUB, u.pathname === '/' ? 'index.html' : u.pathname);
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end(); }
  const ty = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream';
  res.setHeader('content-type', ty); fs.createReadStream(f).pipe(res);
}).listen(8797, () => console.log('ok'));
