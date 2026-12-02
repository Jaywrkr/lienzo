"""Prueba con respuesta conocida de los detalles: acentos del kick, hats atrasados (swing) y notas del bajo.
Uso: TRADUCTOR_CAT=/tmp/cat python prueba_detalle.py   (pistas perfectas, como Demucs en el mejor caso)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
CAT = os.environ.get('TRADUCTOR_CAT', '/tmp/cat')
import json, numpy as np, soundfile as sf
import traductor as T
try:
    import verdad as V   # si hay modelos simulados, que sepan los acentos
except Exception:
    V = None
idx = json.load(open(os.path.join(CAT, 'indice.json'))); d = np.memmap(os.path.join(CAT, 'sonidos.f32'), dtype=np.float32, mode='r')
get = lambda ty, v: next(np.array(d[e['off']:e['off'] + e['len']]) for e in idx if e['ty'] == ty and e['v'] == v)
SR = 44100; bpm = 124; st = 60 / bpm / 4
S = {'kick': get('khouse', 1), 'clap': get('clap808', 5), 'hat': get('tr909', 0), 'bajo': get('sub', 4), 'perc': get('rimshot', 5), 'lin': get('stab', 0)}
P = {'kick': [0, 4, 8, 12], 'clap': [4, 12], 'hat': [2, 6, 10, 14], 'bajo': [3, 7, 11, 15], 'perc': [3, 6, 10, 13], 'lin': [2, 10]}
VEL = {'kick': {0: 1, 4: .45, 8: .8, 12: .45}}
OFF = {'hat': {6: .25, 14: .25}}
NOTA = {'bajo': {3: 0, 7: 7, 11: 3, 15: 12}}
CORRE = float(os.environ.get('PRUEBA_CORRE', '0'))   # mover todo el audio una fracción de paso (la grilla debe encontrarlo)
if V: V.VEL = VEL; V.OFF = OFF; V.CORRE = CORRE
G = {'kick': .9, 'clap': .5, 'hat': .35, 'bajo': .6, 'perc': .3, 'lin': .35}
def tono(x, n):
    if not n: return x
    r = 2 ** (n / 12); i = np.arange(0, len(x) - 1, r); return np.interp(i, np.arange(len(x)), x)
partes = [(8, ['hat', 'lin']), (8, ['kick', 'hat', 'perc']), (16, ['kick', 'clap', 'hat', 'bajo', 'perc', 'lin']), (8, ['hat', 'bajo', 'lin']), (16, ['kick', 'clap', 'hat', 'bajo', 'perc', 'lin']), (8, ['kick', 'hat'])]
n = int(sum(p[0] for p in partes) * 16 * st * SR) + SR; tr = {k: np.zeros(n) for k in S}; bar0 = 0
for nb, ins in partes:
    for b in range(bar0, bar0 + nb):
        for k in ins:
            for s in P[k]:
                a = int((b * 16 + s + OFF.get(k, {}).get(s, 0) + CORRE) * st * SR)
                x = tono(S[k][:int(SR * 1.2)], NOTA.get(k, {}).get(s, 0))
                if k == 'bajo': x = x[:int(st * 3.5 * SR)]
                tr[k][a:a + len(x)] += x * G[k] * VEL.get(k, {}).get(s, 1)
    bar0 += nb
mix = sum(tr.values()); g = np.max(np.abs(mix))
stems = {'bateria': (tr['kick'] + tr['clap'] + tr['hat'] + tr['perc']) / g, 'bajo': tr['bajo'] / g, 'resto': tr['lin'] / g, 'voz': np.zeros(n)}
sf.write('/tmp/prueba_detalle.wav', np.stack([mix / g, mix / g], 1), SR)
T.separar = lambda y2, aviso: (stems, 'demucs')
pq, res = T.traducir('/tmp/prueba_detalle.wav', 'Detalle')
json.dump(pq, open('/tmp/prueba_detalle.paquete.json', 'w'))
for i in res['instrumentos']: print(f"{i['k']:4} {str(i['parecido']):>4}%  {i['sonido']:22} pasos {i['pasos']}")
print('esperado: kick 0/1 4/.45 8/.8 12/.45 · hats 6 y 14 atrasados ~.25 · bajo notas 0 7 3 12 (relativas)')
print('parecido total', res.get('parecido'), '% · recortes', [i['k'] for i in res['instrumentos'] if i.get('muestra')])
for n in pq['instrumentos']: print('  sonido', n['id'], n['n'], 'f0', n.get('f0'), 'largo', round(len(n['b']) * 3 / 4 / 2 / 22050, 2), 's')
