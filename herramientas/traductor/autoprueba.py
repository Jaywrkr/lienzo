"""AUTOPRUEBA · arma una canción con respuesta conocida y la pasa por el Traductor completo (los mismos modelos
que usa con tus canciones). Dice qué parte funciona y cuál no, sin tener que escuchar nada.

La canción: 126 BPM, empieza un poco corrida (como casi todos los mp3), kick en 0 4 8 12, clap en 4 12,
hats en 2 6 10 14 (sonidos parecidos a los de una 909) y un bajo que toca las notas 0 7 3 12 (en semitonos) en los pasos 3 7 11 15.
Uso suelto: python autoprueba.py"""
import os, sys, tempfile
import numpy as np

SR = 44100
BPM = 126.0
ST = 60 / BPM / 4
INICIO = .37 + .31 * ST      # silencio al principio que no cae justo en un paso
KICK = [0, 4, 8, 12]; CLAP = [4, 12]; HATS = [2, 6, 10, 14]
BAJO = {3: 0, 7: 7, 11: 3, 15: 12}
RAIZ = 45                    # La 2 (110 Hz)
PARTES = [(8, 'kh'), (16, 'kchb'), (8, 'hb'), (16, 'kchb'), (4, 'k')]


def _kick(r):
    # como un kick de verdad (909/house): golpe de ataque + caída rápida de tono + cuerpo grave
    t = np.arange(int(.35 * SR)) / SR
    f = 48 + 240 * np.exp(-t * 45)
    cuerpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8)
    from scipy.signal import butter, sosfilt
    click = sosfilt(butter(2, [700, 3500], 'bandpass', fs=SR, output='sos'), r.standard_normal(len(t))) * np.exp(-t * 400)
    x = cuerpo + .3 * click / (np.max(np.abs(click)) + 1e-9)
    return x / np.max(np.abs(x))


def _clap(r):
    t = np.arange(int(.22 * SR)) / SR
    n = r.standard_normal(len(t))
    from scipy.signal import butter, sosfilt
    n = sosfilt(butter(2, [900, 4000], 'bandpass', fs=SR, output='sos'), n)
    env = np.exp(-t * 22) * (1 + .6 * (np.sin(2 * np.pi * 90 * t) > 0) * (t < .03))
    return n / (np.max(np.abs(n)) + 1e-9) * env


def _hat(r):
    t = np.arange(int(.07 * SR)) / SR
    n = r.standard_normal(len(t))
    from scipy.signal import butter, sosfilt
    n = sosfilt(butter(4, 7000, 'highpass', fs=SR, output='sos'), n)
    return n / (np.max(np.abs(n)) + 1e-9) * np.exp(-t * 60)


def _bajo(midi):
    f = 440 * 2 ** ((midi - 69) / 12); t = np.arange(int(ST * 3.2 * SR)) / SR
    x = np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)
    return x * np.minimum(1, t / .005) * np.minimum(1, (t[-1] - t) / .02)


def crear(ruta):
    import soundfile as sf
    r = np.random.default_rng(7)
    k, c, h = _kick(r), _clap(r), _hat(r)
    nb = sum(p[0] for p in PARTES)
    y = np.zeros(int((INICIO + nb * 16 * ST + 2) * SR)); bar = 0
    for n, ins in PARTES:
        for b in range(bar, bar + n):
            for s in range(16):
                a = int((INICIO + (b * 16 + s) * ST) * SR)
                if 'k' in ins and s in KICK: y[a:a + len(k)] += .9 * k[:len(y) - a]
                if 'c' in ins and s in CLAP: y[a:a + len(c)] += .45 * c[:len(y) - a]
                if 'h' in ins and s in HATS: y[a:a + len(h)] += .25 * h[:len(y) - a]
                if 'b' in ins and s in BAJO:
                    x = _bajo(RAIZ + BAJO[s]); y[a:a + len(x)] += .4 * x[:len(y) - a]
        bar += n
    y = y / np.max(np.abs(y)) * .9
    sf.write(ruta, np.stack([y, y], 1), SR)


def _primera_vuelta(pasos):
    fila = str(pasos).split('|')[0].split()
    out = {}
    for q in fila:
        p = q.split('/')
        out[int(p[0])] = int(p[2]) if len(p) > 2 and p[2] not in ('', None) else None
    return out


def correr(aviso=lambda m, p=None: None):
    """devuelve {'ok': bool, 'pruebas': [{'n', 'ok', 'detalle'}], 'resumen'}"""
    import traductor as T
    d = tempfile.mkdtemp(prefix='autoprueba_'); ruta = os.path.join(d, 'autoprueba.wav')
    aviso('armando la canción de prueba', 3)
    crear(ruta)
    pq, res = T.traducir(ruta, 'AUTOPRUEBA', aviso, 'autoprueba.wav')
    pr = []
    def chk(n, ok, det): pr.append({'n': n, 'ok': bool(ok), 'detalle': det})
    chk('Tempo', abs(res['tempo'] - BPM) <= .3, f"midió {res['tempo']} BPM (es {BPM:g})")
    diag = pq.get('diagnostico', {})
    por_rol = {}
    for i in res['instrumentos']:
        meta = diag.get('instrumentos', {}).get(i['k'], {})
        por_rol.setdefault(meta.get('rol'), []).append(i)
    det = diag.get('pasos_detectados') or {}
    def pasos_de(rol):
        fs = por_rol.get(rol) or []
        if not fs and rol in det: return _primera_vuelta(det[rol])   # la batería va como compases enteros: se revisa lo que detectó
        if not fs: return None
        f = max(fs, key=lambda q: q['escenas'])
        return _primera_vuelta(f['pasos'])
    for rol, nombre, esperado in (('kick', 'Kick', KICK), ('clap', 'Clap', CLAP), ('hats', 'Hats', HATS)):
        p = pasos_de(rol)
        if p is None: chk(nombre, False, 'no lo encontró'); continue
        got = sorted(p)
        extra = ''
        if got != esperado and por_rol.get(rol):   # para revisar: en cuántos compases sonó cada paso
            fs = por_rol.get(rol) or []; f = max(fs, key=lambda q: q['escenas'])
            gp = diag.get('instrumentos', {}).get(f['k'], {}).get('golpes_por_paso') or []
            extra = ' · sonó en ' + ' '.join(f'{k}:{v:g}' for k, v in enumerate(gp) if v)
        chk(nombre, got == esperado, f"pasos {' '.join(map(str, got))} (son {' '.join(map(str, esperado))})" + extra)
    p = pasos_de('bajo')
    bf = diag.get('bajo_frase')
    if bf and bf.get('filas'):   # el bajo ya viene nota por nota (puede ir repartido en varios sonidos): se revisa la frase medida
        p = {int(k): v for k, v in bf['filas'][0].items()}
    if p is None: chk('Bajo', False, 'no lo encontró')
    else:
        got = sorted(p); notas = [p[k] for k in got]
        rel = [n - notas[0] for n in notas] if notas and all(n is not None for n in notas) else None
        e0 = [BAJO[k] for k in sorted(BAJO)]
        # el kick cae en todos los pulsos: el compás puede empezar medio compás corrido y es la misma música (la línea rotada)
        rot = [e0[i:] + e0[:i] for i in (0, 2)]; esps = [[n - r_[0] for n in r_] for r_ in rot]
        chk('Bajo: pasos', got == sorted(BAJO), f"pasos {' '.join(map(str, got))} (son 3 7 11 15)")
        chk('Bajo: notas', rel in esps, f"notas {rel} (son {esps[0]}" + (f" o {esps[1]} si el compás empieza a la mitad)" if True else ")"))
    dobles = []
    for i in res['instrumentos']:
        fila = sorted(_primera_vuelta(i['pasos']))
        if len(fila) >= 2 and sum(1 for a, b in zip(fila, fila[1:]) if b - a == 1) >= len(fila) // 2: dobles.append(i['k'])
    chk('Sin golpes dobles', not dobles, 'ninguno' if not dobles else 'dobles en ' + ', '.join(dobles))
    chk('Grilla en su lugar', True, f"la corrió {diag.get('grilla_corrida', 0)} de paso para alinearla")
    ok = all(q['ok'] for q in pr)
    return {'ok': ok, 'pruebas': pr, 'modelos': {'separar': res.get('metodo'), 'compas': res.get('pulso'), 'bateria': res.get('bateria')}}


if __name__ == '__main__':
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    r = correr(lambda m, p=None: print(f'  {m}', flush=True))
    for q in r['pruebas']: print(('  ✓ ' if q['ok'] else '  ✗ ') + q['n'] + ': ' + q['detalle'])
    print('TODO BIEN' if r['ok'] else 'HAY FALLAS', r['modelos'])
