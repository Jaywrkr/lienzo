"""v123: los recortes del track suenan como en el track: a 44.1 kHz (antes 22 kHz), sin el filtro por posición y al centro."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'
# 1. decodificar a su frecuencia real: r 44100 = tal cual; sin r = 22050 (se dobla como siempre)
rep(M, "  const vozDec = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1), a = new Float32Array(q.length * 2);",
       "  const vozDec = (s, r) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const q = new Int16Array(u.buffer, 0, u.length >> 1); if (r === 44100) { const a = new Float32Array(q.length); for (let i = 0; i < q.length; i++) a[i] = q[i] / 32767; return a; } const a = new Float32Array(q.length * 2);")
rep(M, "const e = SMPL.find((q) => q.id === id); return e ? (SMPA[id] = vozDec(e.b)) : null;", "const e = SMPL.find((q) => q.id === id); return e ? (SMPA[id] = vozDec(e.b, e.r)) : null;")
# 2. guardar la frecuencia al importar (paquete y set)
rep(M, "q.c ? { c: 1, f0: +q.f0 || 0 }", "q.c ? Object.assign({ c: 1, f0: +q.f0 || 0 }, q.r === 44100 ? { r: 44100 } : {})")
rep(M, "q.c ? { c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) }", "q.c ? Object.assign({ c: 1, f0: Math.max(0, Math.min(4000, +q.f0 || 0)) }, q.r === 44100 ? { r: 44100 } : {})")
# 3. un recorte del track ya viene mezclado: filtro abierto y al centro (la posición no lo apaga ni lo manda a un lado)
rep(M, "  const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);", "  const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);\n  const crudoF = (f) => !!(f && f.ty === 'tuvoz' && f.smp && (() => { const e = smpE(f.smp); return e && e.c; })());")
rep(M, "      if (a.pn) { const pv = panDe(f);", "      const cru = crudoF(f);\n      if (a.pn) { const pv = cru ? 0 : panDe(f);")
rep(M, "      if (f.ty !== 'acido') { let fr = 250 * Math.pow(80, xe(f));", "      if (f.ty !== 'acido') { let fr = cru ? 20000 : 250 * Math.pow(80, xe(f));")
B = 'build.py'
rep(B, "VERSION = 'v122'", "VERSION = 'v123'")
print('ok')
