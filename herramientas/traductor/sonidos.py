"""Banco de sonidos del Traductor: nombres que dicen qué es y de dónde sale, frases de voz y los 12 propuestos.
Lo usa traductor.py al final, cuando ya están todos los recortes."""
import base64, collections
import numpy as np

SR = 44100


def rms(x):
    x = np.asarray(x, dtype=np.float32)
    return float(np.sqrt(np.mean(x * x))) if x.size else 0.0


def etiquetar(nuevos, nombre):
    """para el BANCO 2 del Lienzo: de qué canción viene cada sonido, si es golpe o compás, qué es, y un nombre corto (sin la canción)"""
    u = nombre.upper(); notas = 0; vistos = collections.Counter()
    ROL = (('KICK', 'kick'), ('CLAP', 'clap'), ('HATS', 'hats'), ('PERC', 'perc'), ('BATERÍA', 'bateria'), ('BAJO', 'bajo'), ('MÚSICA', 'musica'), ('LÍNEA', 'musica'), ('VOZ', 'voz'))
    for n_ in nuevos:
        nm = str(n_.get('n', 'SONIDO'))
        for L in range(len(u), 0, -1):
            if nm.endswith(' ' + u[:L]): nm = nm[:-(L + 1)]; break
        n_['k'] = n_.get('k', 'golpe'); n_['o'] = u[:30]
        n_['rol'] = next((r for p, r in ROL if nm.startswith(p)), '')
        if n_['rol'] == 'bajo' and n_['k'] == 'golpe' and not nm.startswith('BAJO ') : notas += 1; nm = 'NOTA DE BAJO ' + str(notas)
        if nm.startswith('LÍNEA') and n_['k'] == 'golpe': nm = 'NOTA DE MÚSICA'
        if nm == 'KICK' and n_['k'] == 'golpe' and any(q.get('n') == 'KICK ENTERO' for q in nuevos): nm = 'KICK GRAVE'
        vistos[nm] += 1; n_['n'] = (nm if vistos[nm] == 1 else nm + ' ' + str(vistos[nm]))[:20]


def frases_voz(x, xs, t_bar, segs, nom, base, enc, enc2, maximo=3):
    """voz en frases: compases seguidos donde canta, desde que empieza hasta que calla (1, 2 o 4 compases)"""
    nb_tot = segs[-1][1]; E_ = []
    for b in range(nb_tot):
        a, z = t_bar(b)
        E_.append(rms(x[int(a * SR):int(z * SR)]) if a is not None and z is not None else 0)
    E_ = np.array(E_); thr = .3 * (np.percentile(E_, 95) + 1e-9); act = E_ > thr
    corridas, b = [], 0
    while b < nb_tot:
        if act[b]:
            c = b
            while c < nb_tot and act[c] and c - b < 4: c += 1
            corridas.append((b, c)); b = c
        else: b += 1
    corridas.sort(key=lambda q: -E_[q[0]:q[1]].sum()); out, vistos = [], []
    for b0, b1 in corridas:
        nb = 1 if b1 - b0 <= 1 else 2 if b1 - b0 <= 2 else 4
        a, _ = t_bar(b0); _, z = t_bar(min(nb_tot - 1, b0 + nb - 1))
        if a is None or z is None: continue
        i0 = int(max(0, a - .004) * SR); i1 = i0 + int((z - a + .016) * SR); y_ = np.array(x[i0:i1], dtype=np.float32)
        if len(y_) < SR // 2: continue
        hu = np.log1p(np.abs(np.fft.rfft(y_[:SR * 2] * np.hanning(min(len(y_), SR * 2)), 4096))[:600])
        if any(np.corrcoef(hu, v)[0, 1] > .97 for v in vistos): continue   # casi la misma frase
        vistos.append(hu); q_ = np.arange(len(y_)); fd = np.minimum(1, np.minimum(q_ / (.006 * SR), (len(y_) - q_) / (.014 * SR)))
        esc = next((i for i, (s0, s1) in enumerate(segs) if s0 <= b0 < s1), 0)
        ys = np.array(xs[:, i0:i1], dtype=np.float32) * fd if xs is not None and xs.shape[1] >= i1 and nb < 4 else None
        pk = (np.max(np.abs(ys)) if ys is not None else np.max(np.abs(y_ * fd))) + 1e-9
        nv = {'id': 's' + base + 'vf' + str(len(out)), 'n': 'VOZ FRASE · ' + nom[esc], 'esc': esc, 'b': enc((y_ * fd / pk * .9).astype(np.float32)), 'c': 1, 'r': 44100, 'f0': 0, 'k': 'compas', 'nb': nb, 'bpm': round(240 * nb / (z - a), 3)}
        if ys is not None: nv.update(b=enc2(ys[0] / pk * .9, ys[1] / pk * .9), s=2)
        out.append(nv)
        if len(out) >= maximo: break
    return out


FAMN = {'kick': 'KICK', 'clap': 'CLAP', 'hats': 'HATS', 'perc': 'PERC', 'bateria': 'BATERÍA', 'bajo': 'BAJO', 'musica': 'MÚSICA', 'voz': 'VOZ'}
CUPO = (('kick', 2), ('bateria', 2), ('bajo', 3), ('musica', 4), ('voz', 3), ('clap', 1), ('hats', 1), ('perc', 1))


def afinar_banco(nuevos, figs, meta, nom, tope=12):
    """nombres que dicen qué es y de dónde sale (BAJO · DROP) y hasta 12 propuestos, los más distintos entre sí"""
    uso, esc_de = collections.Counter(), {}
    for kk, f_ in figs.items():
        if f_[0] == 'tuvoz' and len(f_) > 10:
            secs = (meta.get(kk) or {}).get('secs') or []
            uso[f_[10]] += max(1, len(secs))
            if secs: esc_de.setdefault(f_[10], min(secs))
    vistos = collections.Counter()
    for n_ in nuevos:
        if n_.get('k') == 'compas' and n_.get('rol') in FAMN:
            i = n_.pop('esc', esc_de.get(n_['id']))
            if i is not None and 0 <= i < len(nom):
                base_ = n_['n'] if ('×' in n_['n'] or 'FRASE' in n_['n']) else FAMN[n_['rol']] + ' · ' + nom[i]
                vistos[base_] += 1; su_ = '' if vistos[base_] == 1 else ' ' + str(vistos[base_]); n_['n'] = base_[:20 - len(su_)].rstrip() + su_
        n_.pop('esc', None)
    def huella(n_):
        try:
            u = np.frombuffer(base64.b64decode(n_['b']), dtype='<i2').astype(np.float32) / 32767
            if n_.get('s') == 2: u = u.reshape(-1, 2).mean(1)
            u = u[:SR * 4]; F = np.abs(np.fft.rfft(u * np.hanning(len(u)), 8192))[:1500]
            v = np.log1p(F.reshape(60, 25).mean(1)); return v - v.mean()
        except Exception: return np.zeros(60)
    elegidos = []
    for rol, cupo in CUPO:
        cand = [n_ for n_ in nuevos if n_.get('rol') == rol]
        if not cand: continue
        cand.sort(key=lambda n_: (-('×' in n_['n'] or 'FRASE' in n_['n']), n_.get('k') != 'compas', -uso.get(n_['id'], 0), n_['n']))   # frases, después compases (lo que más suena primero), al final golpes
        hs = {n_['id']: huella(n_) for n_ in cand}; toma = [cand[0]]
        while len(toma) < min(cupo, len(cand)):   # el siguiente: el más distinto a los ya elegidos
            d = lambda n_: min(float(np.linalg.norm(hs[n_['id']] - hs[t['id']])) for t in toma)
            resto = [n_ for n_ in cand if n_ not in toma]; cmp_ = [n_ for n_ in resto if n_.get('k') == 'compas']; nx = max(cmp_ or resto, key=d)
            if d(nx) < 1e-3: break
            toma.append(nx)
        elegidos.append(toma)
    marcados, r_ = 0, 0   # por turnos: primero uno de cada parte, después el segundo de cada una… hasta 12
    while marcados < tope and any(r_ < len(t) for t in elegidos):
        for t in elegidos:
            if r_ < len(t) and marcados < tope: t[r_]['p'] = 1; marcados += 1
        r_ += 1
