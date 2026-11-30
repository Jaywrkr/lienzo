import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
# --- escenas compactas + aviso si no guarda
R("  const escGuarda = () => { try { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; localStorage.setItem('lienzo-escenas', JSON.stringify(o)); } catch (e) {} };",
r"""  // escenas compactas: cada figura distinta se guarda una vez por canción y las escenas solo dicen cuáles suenan (pesa ~8 veces menos)
  function escPack(o) { const out = { _p: 1, z: {} }; for (const z in o) { const t = [], ix = new Map(); out.z[z] = { t, s: o[z].map((sc) => { if (!sc) return null; const c = Object.assign({}, sc); c.F = (sc.F || []).map((f) => { const k = JSON.stringify(f); let i = ix.get(k); if (i === undefined) { i = t.length; t.push(f); ix.set(k, i); } return i; }); return c; }) }; } return out; }
  function escUnpack(q) { if (!q || q._p !== 1 || !q.z) return q; const o = {}; for (const z in q.z) { const e = q.z[z]; if (!e || !Array.isArray(e.s) || !Array.isArray(e.t)) continue; o[z] = e.s.map((sc) => (sc ? Object.assign({}, sc, { F: (sc.F || []).map((i) => e.t[i]).filter(Boolean) }) : null)); } return o; }
  let GFALLA = 0; function guardaFalla() { if (Date.now() - GFALLA < 60000) return; GFALLA = Date.now(); try { toast('NO SE GUARDÓ', 'el navegador está lleno · baja el set a un archivo en ⋯ → CANCIONES', 1); } catch (e) {} }
  const escGuarda = () => { try { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; localStorage.setItem('lienzo-escenas', JSON.stringify(escPack(o))); } catch (e) { guardaFalla(); } };""")
R("try { const q = JSON.parse(localStorage.getItem('lienzo-escenas') || '[]'); if (Array.isArray(q)) ESCZ = { '': q.slice(0, 8) }; else if (q && typeof q === 'object') for (const z in q)",
  "try { let q = JSON.parse(localStorage.getItem('lienzo-escenas') || '[]'); if (q && q._p === 1) q = escUnpack(q); if (Array.isArray(q)) ESCZ = { '': q.slice(0, 8) }; else if (q && typeof q === 'object') for (const z in q)")
R("function escCarga(q) { for (const k of Object.keys(ESCN)) delete ESCN[k]; for (const k of Object.keys(ESCP)) delete ESCP[k]; ESCZ = {};",
  "function escCarga(q) { q = escUnpack(q); for (const k of Object.keys(ESCN)) delete ESCN[k]; for (const k of Object.keys(ESCP)) delete ESCP[k]; ESCZ = {};")
R("esc: (() => { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return o; })(),",
  "esc: (() => { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return escPack(o); })(),")
R("sd: f.sd, smp: f.smp })))); } catch (e) {} try { lzAuto(); } catch (e) {} };","sd: f.sd, smp: f.smp })))); } catch (e) { try { guardaFalla(); } catch (er) {} } try { lzAuto(); } catch (e) {} };")
# --- dibujar solo lo que está en pantalla
R("    for (const f of F) {\n      if (f.in) continue;\n      const [x, y] = px(f); let lt = last[f.id];",
  "    for (const f of F) {\n      if (f.in) continue;\n      const [x, y] = px(f); { const sx = OX + x * S, sy = OY + y * S; if (sx < -80 || sy < -80 || sx > RW + 80 || sy > RH + 80) continue; } // fuera de la pantalla: no se dibuja\n      let lt = last[f.id];")
# --- cabezal del arreglo
R("const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD; if (cadBar < 0) cadBar = bar;","const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD; ARRP = cadBar < 0 ? 0 : Math.min(1, (bar - cadBar + 1) / Lc); if (cadBar < 0) cadBar = bar;")
R("  const ESCNOM = [","  let ARRP = 0; // por dónde va la escena que suena (0 a 1)\n  const ESCNOM = [")
R("b.classList.toggle('full', !!q); b.classList.toggle('now', i === escNow); b.classList.toggle('pend', i === escPend); });\n",
  "b.classList.toggle('full', !!q); b.classList.toggle('now', i === escNow); b.classList.toggle('pend', i === escPend); b.style.setProperty('--p', i === escNow && CAD && playing ? ARRP.toFixed(3) : 0); });\n")
# --- miniatura: qué familias tiene la canción, visible cuando se ve chica
R("g2.fillText(lb, b.x + 6 / S, ly); { const cm = camelot(b),",
  "g2.fillText(lb, b.x + 6 / S, ly); if (b.r * S < 150) { const fm = famBar(b), u = 5 / S, bw = 4 / S, x0 = b.x - (5 * (bw + 2 / S)) / 2, y0 = b.y + b.r * .62; g2.globalAlpha = .9; fm.forEach((n, k) => { g2.fillStyle = n ? INK : LINE; const hh = n ? Math.min(5, n) * u : 1 / S; g2.fillRect(x0 + k * (bw + 2 / S), y0 - hh, bw, hh); }); } { const cm = camelot(b),")
R("  function camLineas() {",
  "  const FAMB = {}; function famBar(b) { const c = FAMB[b.id]; if (c && c.v === BARV && c.n === F.length && performance.now() - c.t < 1500) return c.r; const r = [0, 0, 0, 0, 0], ix = { kick: 0, per: 1, baj: 2, aco: 3, mel: 4 }; for (const f of F) if (!f.in && !f.mu && barrioDe(f) === b) { const k = ix[famF(f)]; if (k !== undefined) r[k]++; } FAMB[b.id] = { v: BARV, n: F.length, t: performance.now(), r }; return r; } // kick · percusión · bajo · acordes · melodía\n  function camLineas() {")
R("['#esc em', 'LARGO',","['#esc .now', 'CABEZAL', 'con ▶ ARREGLO la escena que suena se va llenando de naranja: cuando se llena, pasa a la siguiente'], ['#esc em', 'LARGO',")
P.write_text(s); print('ok')
