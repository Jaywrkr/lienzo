"""v124: recortes del track en estéreo, másters sin inclinación para canciones traducidas, 20 figuras por canción, guardado liviano."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'; E = 'src/engine.js'
# 1. estéreo: s 2 = muestras intercaladas L R (a 44.1 kHz)
rep(E, "let MIC = null, MICF0 = 0, MICPH = null;", "let MIC = null, MICF0 = 0, MICPH = null, MICR = null;")
rep(E, "function setMic(a, f0, crudo) { MIC = a && a.length > (crudo ? 200 : 2000) ? a : null; MICRAW = !!(MIC && crudo);",
       "function setMic(a, f0, crudo, der) { MIC = a && a.length > (crudo ? 200 : 2000) ? a : null; MICRAW = !!(MIC && crudo); MICR = MICRAW && der && der.length === MIC.length ? der : null;")
rep(E, "    const R = L.slice(); return post(L, R, p); }\n  const dur = modo === 'corte'",
       "    let R = L.slice(); if (MICR) { R = new Float32Array(n); for (let i = 0; i < n; i++) R[i] = vzRead(MICR, (modo === 'reves' ? n - 1 - i : i) * r2) * Math.min(1, i / 24, (n - i) / fo) * (modo === 'reves' ? Math.pow(i / n, 1.6) : 1); } return post(L, R, p); }\n  const dur = modo === 'corte'")
rep(M, "  const vozDec = (s, r) => {", "  const SMPR = {}; const vozDec2 = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1), n = q.length >> 1, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = q[2 * i] / 32767; R[i] = q[2 * i + 1] / 32767; } return [L, R]; };\n  const vozDec = (s, r) => {")
rep(M, "const e = SMPL.find((q) => q.id === id); return e ? (SMPA[id] = vozDec(e.b, e.r)) : null;",
       "const e = SMPL.find((q) => q.id === id); if (e && e.s === 2) { const [L, R] = vozDec2(e.b); SMPR[id] = R; return (SMPA[id] = L); } return e ? (SMPA[id] = vozDec(e.b, e.r)) : null;")
rep(M, "setMic(smpArr(f.smp || '_'), e && e.c ? (+e.f0 || 0) : undefined, !!(e && e.c)); } }",
       "const a = smpArr(f.smp || '_'); setMic(a, e && e.c ? (+e.f0 || 0) : undefined, !!(e && e.c), f.smp ? SMPR[f.smp] : null); } }")
rep(M, "q.c ? Object.assign({ c: 1, f0: +q.f0 || 0 }, q.r === 44100 ? { r: 44100 } : {})", "q.c ? Object.assign({ c: 1, f0: +q.f0 || 0 }, q.r === 44100 ? { r: 44100 } : {}, q.s === 2 ? { s: 2 } : {})")
rep(M, "q.c ? Object.assign({ c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) }, q.r === 44100 ? { r: 44100 } : {})", "q.c ? Object.assign({ c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) }, q.r === 44100 ? { r: 44100 } : {}, q.s === 2 ? { s: 2 } : {})")
# un compás estéreo a 44.1 kHz pesa ~450 mil caracteres
rep(M, "q.b.length < 400000 && !SMPL.some((x) => x.id === q.id)", "q.b.length < 1200000 && !SMPL.some((x) => x.id === q.id)")
rep(M, "typeof q.b !== 'string' || q.b.length >= 400000) continue;", "typeof q.b !== 'string' || q.b.length >= 1200000) continue;")
# 2. guardar la canción: los recortes grandes del track viven en MIS SONIDOS (IndexedDB); en el guardado solo van los livianos
rep(M, "snd: (() => { const u = new Set(F.map((f) => f.smp).filter(Boolean)); return SMPL.filter((s) => u.has(s.id)).slice(0, 60); })(),",
       "snd: (() => { const u = new Set(F.map((f) => f.smp).filter(Boolean)); let tot = 0; return SMPL.filter((s) => u.has(s.id)).filter((s) => { if (s.c && (tot += s.b.length) > 600000) return false; return true; }).slice(0, 60); })(),")
# 3. 20 figuras por canción (una traducida trae bajo, música, voz y batería por vueltas)
rep(M, "MAXF = 16, MAXA = 3,", "MAXF = 20, MAXA = 3,")
# 4. máster: con una canción hecha de recortes del track, el máster no inclina el sonido (el track ya viene mezclado)
rep(M, "    const mg = 1.5 / Math.sqrt(Math.max(1, F.length / 6));",
       "    { let nc = 0; for (const f of F) if (!f.mu && !f._off && crudoF(f)) nc++; const trk = nc >= 3; if (trk !== MBT && window.__mb) { MBT = trk; window.__mb.hi(trk ? .4 : 1.6); window.__mb.fin(trk ? 1.25 : .6); window.__mbModo = trk ? 'track' : 'lienzo'; } }\n    const mg = 1.5 / Math.sqrt(Math.max(1, F.length / 6));")
rep(M, "  let ctx = null, master = null,", "  let MBT = null; let ctx = null, master = null,")
B = 'build.py'
rep(B, "VERSION = 'v123'", "VERSION = 'v124'")
print('ok')
