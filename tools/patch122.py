"""v122: cada canción puede tener su propio tempo (bpm). Una canción traducida suena a su tempo real, no al del suelo."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'
rep(M, "  const SU = () => SUELOS[BR.su];\n", "  const SU = () => SUELOS[BR.su];\n  const bpmCan = (b) => (b && b.bpm >= 60 && b.bpm <= 190 ? b.bpm : 0); // tempo propio de la canción (una traducida trae el suyo)\n  const bpmMeta = () => { let b = null; try { b = BAR.length ? barrioCam() : null; } catch (e) {} return bpmCan(b) || SU().bpm || 124; };\n")
rep(M, "    const tg = MODO === 'tocar' && MZ.bpm ? MZ.bpm : SU().bpm || 124; if (Math.abs(tg - BR.bpm) < .01) return;", "    const tg = MODO === 'tocar' && MZ.bpm ? MZ.bpm : bpmMeta(); if (Math.abs(tg - BR.bpm) < .01) return;")
rep(M, "BR.su = k; BR.pend = null; if (!playing) { BR.bpm = SU().bpm || 124;", "BR.su = k; BR.pend = null; if (!playing) { BR.bpm = bpmMeta();")
rep(M, "if (cb.su !== su || cb.key !== key || cb.maj !== maj) { cb.su = su;", "if (cb.su !== su || cb.key !== key || cb.maj !== maj) { if (cb.su !== su) delete cb.bpm; cb.su = su;")
rep(M, "if (SUELOS[b.su]) { setSuelo(b.su); MZ.bpm = SUELOS[b.su].bpm; }", "if (SUELOS[b.su]) { setSuelo(b.su); MZ.bpm = bpmCan(b) || SUELOS[b.su].bpm; }")
rep(M, "return { b, bpm: SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm,", "return { b, bpm: bpmCan(b) || (SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm),")
rep(M, "maj: typeof op.maj === 'boolean' ? op.maj : BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 };", "maj: typeof op.maj === 'boolean' ? op.maj : BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 }; if (bpmCan(op)) b.bpm = Math.round(op.bpm * 10) / 10;")
rep(M, "const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en });", "const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en, bpm: d.bpm });")
rep(M, "su: SUELOS[c.su] ? c.su : 'minimal', key: TONOS.some((t) => t[1] === c.key) ? c.key : 0, maj: !!c.maj, f,", "su: SUELOS[c.su] ? c.su : 'minimal', key: TONOS.some((t) => t[1] === c.key) ? c.key : 0, maj: !!c.maj, bpm: +c.bpm || 0, f,")
rep(M, "    const tg = MZ.bpm || SU().bpm || 124; $('mzbpm')", "    const tg = MZ.bpm || bpmMeta(); $('mzbpm')")
print('ok')
