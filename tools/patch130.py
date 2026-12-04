"""v130: un archivo de «solo sonidos» del Traductor 2 (los ★) entra directo a CANCIONES, sin preguntar."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'
rep(M, "if (pqEs(o)) return solo === null || solo === undefined ? pqPregunta(o) : pqImportar(o, solo);",
       "if (pqEs(o)) { if (o.solo) { const r = pqImportar(o, true); if (r !== null && window.__bibAbre) window.__bibAbre('canciones'); return r; } return solo === null || solo === undefined ? pqPregunta(o) : pqImportar(o, solo); }")
