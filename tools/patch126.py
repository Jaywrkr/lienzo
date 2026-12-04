"""v126: una canción traducida ya no se satura. En modo track el máster usa un limitador de verdad (compresor rápido)
en lugar de empujar el shaper suave: con varios elementos a la vez ya no se distorsiona."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'
rep(M, "const gFull = ctx.createGain(); gFull.gain.value = 0; drv.connect(gFull); gFull.connect(fin.gi);",
       "const gFull = ctx.createGain(); gFull.gain.value = 0; drv.connect(gFull); const tLim = ctx.createDynamicsCompressor(); tLim.threshold.value = -9; tLim.knee.value = 3; tLim.ratio.value = 20; tLim.attack.value = .002; tLim.release.value = .12; const tMk = ctx.createGain(); tMk.gain.value = 1.15; gFull.connect(tLim); tLim.connect(tMk); window.__tMk = tMk; window.__tLim = tLim; /* track: limitador limpio, sin saturar */")
rep(M, "fin.gi.gain.value = (on ? 2.2 : .6) / KS; /* un track viene masterizado: se empuja al limitador como el original */",
       "fin.gi.gain.value = .6 / KS;")
rep(M, "lim.connect(safe); safe.connect(an);", "lim.connect(safe); if (window.__tMk) window.__tMk.connect(safe); safe.connect(an);")
rep(M, "track: (on) => { gFull.gain.value = on ? 1 : 0;", "track: (on) => { gFull.gain.value = on ? 2 : 0;")
