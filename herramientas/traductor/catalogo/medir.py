"""Mide la huella de cada sonido del Lienzo renderizado por renderizar.cjs y escribe ../catalogo.json.
Uso (desde esta carpeta, cuando el Lienzo cambie sus sonidos):
    node renderizar.cjs ../../../src/engine.js /tmp/cat
    python medir.py /tmp/cat
"""
import sys, os, json
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from timbre import huella, ROLES, NOMBRES, espectro_golpe

d = sys.argv[1]
idx = json.load(open(os.path.join(d, 'indice.json')))
datos = np.memmap(os.path.join(d, 'sonidos.f32'), dtype=np.float32, mode='r')
cat = {}   # papel → lista de sonidos con su huella medida en la zona de ese papel
for rol, tys in ROLES.items():
    cat[rol] = []
    for e in idx:
        if e['ty'] not in tys: continue
        x = np.array(datos[e['off']:e['off'] + e['len']])
        h = huella(x, rol)
        if h is None or not np.all(np.isfinite(h)): continue
        cat[rol].append({'ty': e['ty'], 'v': e['v'], 'n': e['n'], 'h': [round(float(q), 4) for q in h]})
    print(rol, len(cat[rol]), flush=True)
# plantillas de batería: 24 por papel (ordenadas por brillo y promediadas por cuartos)
plant = {}
for rol in ('kick', 'clap', 'hats', 'perc'):
    es = []
    for e in idx:
        if e['ty'] in ROLES[rol] and e['ty'] != 'tr909': es.append(espectro_golpe(np.array(datos[e['off']:e['off'] + e['len']])))
    if rol != 'kick':   # clap/hats/perc con mucho grave se confunden con el kick: fuera de las plantillas
        import librosa
        bajo = librosa.mel_frequencies(n_mels=len(es[0]), fmax=22050) < 180
        es = [v for v in es if v[bajo].sum() / (v.sum() + 1e-12) < .3]
    plant[rol] = [[round(float(q), 5) for q in v] for v in es]   # cada sonido es una plantilla
json.dump({'v': 1, 'medidas': NOMBRES, 'roles': cat, 'plantillas': plant},
          open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'catalogo.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('catálogo listo')
