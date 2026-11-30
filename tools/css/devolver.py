# Devuelve al CSS limpio las reglas originales cuyo selector contiene alguno de los textos dados (lo que no se pudo verificar).
# Uso: python3 tools/css/devolver.py ORIGINAL.css LIMPIO.css SALIDA.css "#toast" ...
import sys, pathlib
src=(pathlib.Path(__file__).parent/'verificar.py').read_text()
pre=src[:src.find("def css_de(cs):")]
sys.argv=[sys.argv[0]]+sys.argv[1:4]+sys.argv[4:]
textos=sys.argv[4:]; G={'__file__':str(pathlib.Path(__file__).parent/'verificar.py')}
exec(compile(pre,'v','exec'),G)
O,cambios,ser=G['O'],G['cambios'],G['ser']
cs=[c for c in cambios if not any(t in O[c[0]][2] for t in textos)]
print('devueltas', len(cambios)-len(cs), [ (O[c[0]][2][:40], O[c[0]][3][c[1]][0]) for c in cambios if c not in cs])
sk={(a,b) for a,b,k in cs if k=='quitar'}; di={(a,b) for a,b,k in cs if k=='sin'}
pathlib.Path(sys.argv[3]).write_text(ser(O,sk,di))
