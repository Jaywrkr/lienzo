const M = globalThis.__BLOB || (globalThis.__BLOB = new Map());
export async function put(p, body, o) { if (o.access !== 'private') throw new Error('access must be private'); if (!o.allowOverwrite && M.has(p)) throw new Error('exists'); M.set(p, body); return { pathname: p }; }
export async function get(p, o) { if (o.access !== 'private') throw new Error('access must be private'); if (!M.has(p)) return null; return { stream: new Response(M.get(p)).body }; }
export async function del(p) { M.delete(p); }
export async function list({ prefix }) { return { blobs: [...M.keys()].filter((k) => k.startsWith(prefix)).map((pathname) => ({ pathname })), hasMore: false }; }
