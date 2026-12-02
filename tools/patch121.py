"""v121: muestras recortadas del track (crudas: sin filtro, largo real, se afinan solo si tienen tono) y MIS SONIDOS sin tope de 24 (guardado en IndexedDB)."""
import re, sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
E, M = 'src/engine.js', 'src/main.js'
# motor: muestra cruda
rep(E, "function setMic(a) { MIC = a && a.length > 2000 ? a : null; MICF0 = MIC ? micF0(MIC) : 0; return MICF0; }",
    "let MICRAW = false; // muestra recortada de un track: suena tal cual (sin filtro de graves, largo real) y se afina solo si trae tono\nfunction setMic(a, f0, crudo) { MIC = a && a.length > (crudo ? 200 : 2000) ? a : null; MICRAW = !!(MIC && crudo); MICF0 = MIC ? (typeof f0 === 'number' ? f0 : micF0(MIC)) : 0; return MICF0; }")
rep(E, "  const dur = modo === 'corte' ? .16 : (p.len || .9), n = Math.max(400,",
    "  if (MICRAW && (modo === 'nota' || modo === 'corte' || modo === 'reves')) { const r2 = MICF0 ? rt : 1, n = Math.max(200, Math.min(Math.floor(src.length / r2), Math.floor(SR * (modo === 'corte' ? .16 : 3)))), L = new Float32Array(n), fo = modo === 'corte' ? 900 : 600;\n    for (let i = 0; i < n; i++) L[i] = vzRead(src, (modo === 'reves' ? n - 1 - i : i) * r2) * Math.min(1, i / 24, (n - i) / fo) * (modo === 'reves' ? Math.pow(i / n, 1.6) : 1);\n    const R = L.slice(); return post(L, R, p); }\n  const dur = modo === 'corte' ? .16 : (p.len || .9), n = Math.max(400,")
# main: tope y guardado
rep(M, ".filter((s) => s && /^s[a-z0-9]{1,14}$/.test(s.id) && typeof s.b === 'string').slice(0, 24); } catch (e) {}",
    ".filter((s) => s && /^s[a-z0-9]{1,14}$/.test(s.id) && typeof s.b === 'string').slice(0, MAXS); } catch (e) {}\n  smpIdbCarga();")
rep(M, "  const SKEY = 'lienzo-sonidos', SMPA = {}; let SMPL = [];",
    "  const MAXS = 200; // MIS SONIDOS: un set de ~20 canciones con sus recortes\n  const SKEY = 'lienzo-sonidos', SMPA = {}; let SMPL = [];")
rep(M, "  const smpGuarda = () => { try { localStorage.setItem(SKEY, JSON.stringify(SMPL)); return true; } catch (e) { toast('SONIDOS', 'no hay espacio en este navegador: borra alguno', 1); return false; } };",
    """  function smpDB() { return new Promise((ok, no) => { try { const r = indexedDB.open('lienzo-sonidos', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); }
  let SMPIDB = false; // ¿ya se leyó lo guardado en IndexedDB? (antes de eso no se escribe encima)
  function smpIdbCarga() { smpDB().then((db) => { const q = db.transaction('s').objectStore('s').get('lista'); q.onsuccess = () => { SMPIDB = true; const l = Array.isArray(q.result) ? q.result.filter((s) => s && /^s[a-z0-9]{1,14}$/.test(s.id) && typeof s.b === 'string') : []; const nuevos = l.filter((s) => !SMPL.some((x) => x.id === s.id)); if (nuevos.length) { SMPL = SMPL.concat(nuevos).slice(0, MAXS); for (const s of nuevos) { delete SMPA[s.id]; smpLimpia(s.id); } try { paintSnd(); } catch (e) {} } if (!l.length && SMPL.length) smpGuarda(); }; q.onerror = () => { SMPIDB = true; }; }).catch(() => { SMPIDB = true; }); }
  const smpGuarda = () => { const txt = JSON.stringify(SMPL); let ok = false; if (SMPIDB || !window.indexedDB) smpDB().then((db) => { db.transaction('s', 'readwrite').objectStore('s').put(SMPL, 'lista'); }).catch(() => {}); else setTimeout(smpGuarda, 400);
    try { if (txt.length < 1200000) { localStorage.setItem(SKEY, txt); ok = true; } else localStorage.removeItem(SKEY); } catch (e) { try { localStorage.removeItem(SKEY); } catch (er) {} }
    if (!ok && !window.indexedDB) { toast('SONIDOS', 'no hay espacio en este navegador: borra alguno', 1); return false; } return true; };""")
rep(M, "SMPL = SMPL.slice(0, 24); }", "SMPL = SMPL.slice(0, MAXS); }")
rep(M, "SMPL.unshift({ id: q.id, n: String(q.n || 'SONIDO').slice(0, 20), b: q.b, t: q.t || Date.now() }); n++; } if (n) { SMPL = SMPL.slice(0, 24);",
    "SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').slice(0, 20), b: q.b, t: q.t || Date.now() }, q.c ? { c: 1, f0: +q.f0 || 0 } : {})); n++; } if (n) { SMPL = SMPL.slice(0, MAXS);")
rep(M, "if (SMPL.length >= 24) { sin++; continue; } SMPL.unshift({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now() }); nuevos++; }",
    "if (SMPL.length >= MAXS) { sin++; continue; } SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now() }, q.c ? { c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) } : {})); nuevos++; }")
rep(M, "return SMPL.filter((s) => u.has(s.id)).slice(0, 6); })()", "return SMPL.filter((s) => u.has(s.id)).slice(0, 60); })()")
# main: la muestra cruda usa su tono guardado; si no tiene tono, no sigue el tono de la canción
rep(M, "  function micDe(f) { if (f && f.ty === 'tuvoz') setMic(smpArr(f.smp || '_')); }",
    "  const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);\n  const tonoF = (f) => conTono(f.ty) && !(f.ty === 'tuvoz' && (() => { const e = smpE(f.smp); return e && e.c && !(e.f0 > 0); })());\n  function micDe(f) { if (f && f.ty === 'tuvoz') { const e = smpE(f.smp); setMic(smpArr(f.smp || '_'), e && e.c ? (+e.f0 || 0) : undefined, !!(e && e.c)); } }")
rep(M, "const a = f.au; if (!a) return; const ex = nota !== undefined && conTono(f.ty);", "const a = f.au; if (!a) return; const ex = nota !== undefined && tonoF(f);")
rep(M, "    if (BR.key && conTono(f.ty)) s.playbackRate.value *= KR();\n    const g = ctx.createGain(); g.gain.value = vel;", "    if (BR.key && tonoF(f)) s.playbackRate.value *= KR();\n    const g = ctx.createGain(); g.gain.value = vel;")
rep(M, "const a = f.au; if (!a) return; const ex = nota !== undefined && tonoF(f);", "const a = f.au; if (!a) return; const ex = (nota !== undefined && tonoF(f)) || (f.ty === 'tuvoz' && !tonoF(f)); // un recorte sin tono suena tal cual: sin grados ni acordes")
rep(M, "    if (ex) s.playbackRate.value *= Math.pow(2, nota / 12);", "    if (ex && nota !== undefined && tonoF(f)) s.playbackRate.value *= Math.pow(2, nota / 12);")
rep(M, "    if (rm) s.playbackRate.value *= rm;\n    if (ex && nota", "    if (rm && tonoF(f)) s.playbackRate.value *= rm; // la altura por posición no mueve un recorte sin tono\n    if (ex && nota")
print('ok')
