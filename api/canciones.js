// Guarda las canciones del lienzo en Vercel Blob, separadas por el código personal de cada uno.
// El código nunca se guarda: solo su huella (sha256), que es el nombre de la carpeta.
import { createHash } from 'node:crypto';
import { put, get, del, list } from '@vercel/blob';

const MAXB = 2_000_000; // una canción pesa mucho menos; esto frena abusos
let ACC = process.env.LIENZO_BLOB_ACCESS || 'private';

const carpeta = (code) => 'lienzo/' + createHash('sha256').update('lienzo:' + code).digest('hex') + '/';
const idOk = (id) => typeof id === 'string' && /^[a-z0-9]{2,32}$/i.test(id);

async function leer(pathname) {
  let r;
  try { r = await get(pathname, { access: ACC, useCache: false }); }
  catch (e) { const otro = ACC === 'private' ? 'public' : 'private'; r = await get(pathname, { access: otro, useCache: false }); ACC = otro; }
  if (!r) return null;
  const txt = await new Response(r.stream).text();
  return JSON.parse(txt);
}

async function guardar(pathname, body) {
  const o = { allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json', cacheControlMaxAge: 60 };
  try { await put(pathname, body, { ...o, access: ACC }); }
  catch (e) {
    // si el almacenamiento se creó público y no privado, se adapta solo
    if (!/access|private|public/i.test(String(e && e.message))) throw e;
    ACC = ACC === 'private' ? 'public' : 'private';
    await put(pathname, body, { ...o, access: ACC });
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: 'falta conectar el almacenamiento' });
  const code = String(req.headers['x-codigo'] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 12 || code.length > 40) return res.status(401).json({ error: 'código no válido' });
  const dir = carpeta(code);
  try {
    if (req.method === 'GET') {
      const docs = [];
      let cursor;
      do {
        const r = await list({ prefix: dir, cursor, limit: 1000 });
        for (const b of r.blobs) { try { const s = await leer(b.pathname); if (s && s.s) docs.push(s.s); } catch (e) {} }
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor);
      return res.status(200).json({ docs });
    }
    const id = String(req.query.id || '');
    if (!idOk(id)) return res.status(400).json({ error: 'id no válido' });
    const pathname = dir + id + '.json';
    if (req.method === 'PUT') {
      const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
      if (body.length > MAXB) return res.status(413).json({ error: 'muy grande' });
      const o = JSON.parse(body);
      if (!o || !o.s || o.s.id !== id) return res.status(400).json({ error: 'canción no válida' });
      await guardar(pathname, JSON.stringify({ s: o.s }));
      return res.status(200).json({ ok: true });
    }
    if (req.method === 'DELETE') {
      try { await del(pathname); } catch (e) {}
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'método no permitido' });
  } catch (e) {
    return res.status(500).json({ error: 'no se pudo', det: String(e && e.message).slice(0, 200) });
  }
}
