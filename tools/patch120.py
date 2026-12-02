"""v120 · Cada paso puede guardar su fuerza (v), su nota exacta (n, semitonos desde el tono de la canción) y su corrimiento (t, fracción de paso).
Formato en ed.rows[vuelta][paso]: 1 (como siempre) o {v, n, t}. Paquetes: token de pasos 'paso/v/n/t' (cualquiera vacío).
Uso: python3 tools/patch120.py && python3 build.py"""
import pathlib
P = pathlib.Path(__file__).parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:100])
    s = s.replace(a, b)


# 1) cargar pasos con detalle (y limpiar valores raros)
rep("for (const s of Object.keys(r)) { const k = +s; if (k >= 0 && k < 64 && (r[s] === 0 || r[s] === 1)) o[k] = r[s]; }",
    "for (const s of Object.keys(r)) { const k = +s; if (k >= 0 && k < 64) { if (r[s] === 0 || r[s] === 1) o[k] = r[s]; else { const d = pasoOk(r[s]); if (d) o[k] = d; } } }")
rep("  const edSave = (f) => (f.ed ? { rows: f.ed.rows, all: !!f.ed.all } : undefined);",
    """  const edSave = (f) => (f.ed ? { rows: f.ed.rows, all: !!f.ed.all } : undefined);
  /* paso con detalle: v = fuerza 0.1–1 · n = nota exacta en semitonos desde el tono (−36…36) · t = corrimiento en fracción de paso (−0.45…0.45) */
  function pasoOk(d) { if (!d || typeof d !== 'object') return null; const o = {}; if (isFinite(d.v)) o.v = Math.max(.1, Math.min(1, +d.v)); if (isFinite(d.n)) o.n = Math.max(-36, Math.min(36, Math.round(+d.n))); if (isFinite(d.t)) o.t = Math.max(-.45, Math.min(.45, +d.t)); return Object.keys(o).length ? o : 1; }
  const pasoDe = (f, g) => { if (!f.ed) return null; const r = f.ed.rows[fila(f, g)], w = r && r[st(f, g)]; return w && typeof w === 'object' ? w : null; };""")
# 2) un paso con detalle cuenta como 'suena'
rep("const w = o[s]; if (w === 1 || (w === undefined && !f.ed.all && base.includes(s))) out.push(s); }",
    "const w = o[s]; if (w === 1 || (w && typeof w === 'object') || (w === undefined && !f.ed.all && base.includes(s))) out.push(s); }")
rep("for (const s of Object.keys(r)) if ((r[s] === 1) === base.includes(+s)) delete r[s];",
    "for (const s of Object.keys(r)) if ((r[s] === 1) === base.includes(+s)) delete r[s]; else if (r[s] && typeof r[s] === 'object' && base.includes(+s)) {}")
# 3) la fuerza del paso manda sobre el acento automático
rep("const s = st(f, g), ss = stepsAt(f, g); f.rsp = ss !== stepsOf(f) ? nivel(f, g) : 0; if (s >= 0 && ss.includes(s)) return",
    "const s = st(f, g), ss = stepsAt(f, g); f.rsp = ss !== stepsOf(f) ? nivel(f, g) : 0; if (s >= 0 && ss.includes(s)) { const pd = pasoDe(f, g); if (pd && pd.v !== undefined) return pd.v; } if (s >= 0 && ss.includes(s)) return")
# 4) corrimiento y nota exacta al programar el golpe
rep("let when = nTime + mueve(f, g); if (sw && s % 2 === 1) when += STEP * .5 * sw;",
    "let when = nTime + mueve(f, g); const pd = pasoDe(f, g); if (pd && pd.t) when = Math.max(ctx.currentTime, when + pd.t * STEP); if (sw && s % 2 === 1) when += STEP * .5 * sw;")
rep("fire(f, when, vel, s, 0, f.ed && f.ed.all ? (radarAlto(f)",
    "fire(f, when, vel, s, 0, pd && pd.n !== undefined ? 0 : f.ed && f.ed.all ? (radarAlto(f)")
rep("pow(2, (.5 - loc(f)[1]) * .8)) : z && z.me ? .5 : 0);",
    "pow(2, (.5 - loc(f)[1]) * .8)) : z && z.me ? .5 : 0, pd && pd.n !== undefined ? pd.n : undefined);")
# 5) fire: con nota exacta se toca esa nota (sin acordes por grado, riffs ni escalas automáticas)
rep("  function fire(f, when, vel, step, off, rm) {\n    const a = f.au; if (!a) return;\n    const s = ctx.createBufferSource(); let bf = null, tr = 0; const og = orOf(f); if (og && (CHD[f.ty])) bf = obuf(f, og); else if (CHD[f.ty]) {",
    "  function fire(f, when, vel, step, off, rm, nota) {\n    const a = f.au; if (!a) return; const ex = nota !== undefined && conTono(f.ty);\n    const s = ctx.createBufferSource(); let bf = null, tr = 0; const og = ex ? null : orOf(f); if (og && (CHD[f.ty])) bf = obuf(f, og); else if (CHD[f.ty] && !ex) {")
rep("    if (RIFF[f.ty]) { const d = fdeg(f),", "    if (RIFF[f.ty] && !ex) { const d = fdeg(f),")
rep("    if (f.ty === 'bleep') { const d = fdeg(f),", "    if (f.ty === 'bleep' && !ex) { const d = fdeg(f),")
rep("    if (rm) s.playbackRate.value *= rm;\n", "    if (rm) s.playbackRate.value *= rm;\n    if (ex) s.playbackRate.value *= Math.pow(2, nota / 12);\n")
rep("    hits.push([when, f.id]); window.__fires = (window.__fires || 0) + 1;",
    "    if (window.__fireLog) window.__fireLog.push({ id: f.id, ty: f.ty, t: when, v: +vel.toFixed(3), r: +s.playbackRate.value.toFixed(4), step });\n    hits.push([when, f.id]); window.__fires = (window.__fires || 0) + 1;")
# 6) la grilla de PASOS muestra la fuerza de cada paso
rep("c.dataset.v = v; c.dataset.s = s; c.setAttribute('aria-label', 'vuelta ' + (v + 1) + ', paso ' + (s + 1) + (on.includes(s) ? ', suena' : ', calla'));",
    "c.dataset.v = v; c.dataset.s = s; { const w = r && r[s]; if (w && typeof w === 'object' && w.v !== undefined) c.style.opacity = String(.35 + .65 * w.v); } c.setAttribute('aria-label', 'vuelta ' + (v + 1) + ', paso ' + (s + 1) + (on.includes(s) ? ', suena' : ', calla'));")
# 7) paquetes: pasos con detalle 'paso/v/n/t'
rep("const demoEd = (t) => { const rows = {}; String(t).split('|').forEach((r, v) => { const o = {}; for (const q of r.trim().split(/\\s+/)) if (q !== '' && +q >= 0 && +q < 16) o[+q] = 1; rows[v] = o; }); return { rows, all: true }; };",
    "const demoEd = (t) => { const rows = {}; String(t).split('|').forEach((r, v) => { const o = {}; for (const q of r.trim().split(/\\s+/)) { if (q === '') continue; const [p, vv, nn, tt] = q.split('/'), k = +p; if (!(k >= 0 && k < 16)) continue; const d = pasoOk({ v: vv === undefined || vv === '' ? NaN : +vv, n: nn === undefined || nn === '' ? NaN : +nn, t: tt === undefined || tt === '' ? NaN : +tt }); o[k] = d || 1; } rows[v] = o; }); return { rows, all: true }; };")
P.write_text(s)
print('ok')
