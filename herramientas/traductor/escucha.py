"""Traductor 1.6: recortes del propio track y "escucharse a sí mismo".

recortar_*  → saca un golpe o una nota limpia de cada instrumento (promedio de varios golpes alineados = menos ruido de los otros)
render      → arma el audio de la traducción como lo tocaría el Lienzo (pasos, fuerza, nota y corrimiento)
ajustar     → compara con la canción original: volumen de cada instrumento y % de parecido total
"""
import numpy as np
import librosa

SR = 44100
SRH = 22050


def _rms(x):
    return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0


def nivel_lienzo(x):
    """como el motor normaliza un sonido propio (tuvoz): pico .62 o RMS de la ventana de 100 ms más fuerte = .17"""
    x = np.asarray(x, dtype=np.float64); pk = np.max(np.abs(x)) if len(x) else 0
    if pk <= 0: return x
    w = 4410; c = np.convolve(x * x, np.ones(min(w, len(x))), 'valid'); mx = np.sqrt(c.max() / min(w, len(x)))
    return x * min(.62 / pk, .17 / max(mx, 1e-9))


def _ataque(x, t, sr=SR, busca=.025):
    """el inicio exacto del golpe cerca de t: donde más sube la energía"""
    a = max(0, int((t - busca) * sr)); b = min(len(x), int((t + busca) * sr))
    if b - a < 64: return t
    e = np.convolve(np.abs(x[a:b]), np.ones(44) / 44, 'same'); d = np.diff(e)
    return (a + int(np.argmax(d))) / sr


def _alinear(ref, x, max_lag=int(.003 * SR)):
    n = min(len(ref), len(x), int(.05 * SR))
    if n < 64: return x
    best, bl = -1e18, 0
    for l in range(-max_lag, max_lag + 1, 2):
        if l >= 0: c = np.dot(ref[l:n], x[:n - l])
        else: c = np.dot(ref[:n + l], x[-l:n])
        if c > best: best, bl = c, l
    return np.concatenate([np.zeros(bl), x])[:len(x)] if bl > 0 else np.concatenate([x[-bl:], np.zeros(-bl)])


def recorte(src, tiempos, largos, peso=None, n=8, grave=False):
    """promedio de los n golpes más limpios, alineados al ataque. largos[i] = cuánto dura antes de que entre otra cosa"""
    if not len(tiempos): return None, 0.
    orden = np.argsort(-np.asarray(peso)) if peso is not None else np.arange(len(tiempos))
    L = float(np.median([largos[i] for i in orden[:n]]))
    L = max(.05, L); m = int(L * SR); trozos = []
    for i in orden[:n * 2]:
        t0 = _ataque(src, tiempos[i]) - .003
        a = int(max(0, t0) * SR); seg = src[a:a + m]
        if len(seg) < m or _rms(seg) < 1e-4: continue
        trozos.append(seg / (_rms(seg[:int(.03 * SR)]) + 1e-9))
        if len(trozos) >= n: break
    if not trozos: return None, 0.
    ref = trozos[0]; al = [ref] + [_alinear(ref, t) for t in trozos[1:]]
    x = np.mean(al, 0) if len(al) > 2 else al[0]
    # constancia: si los golpes son el mismo sonido, cada uno se parece al promedio; lo que se cuela de otros instrumentos varía
    if grave:   # kick: lo que lo define es el golpe grave; el hat que cae encima cambia de golpe en golpe y no cuenta
        from scipy.signal import butter, sosfiltfilt
        sos = butter(4, 300, 'lowpass', fs=SR, output='sos'); lg = [sosfiltfilt(sos, a) for a in al]; xg = np.mean(lg, 0)
        cors = [np.dot(a, xg) / (np.linalg.norm(a) * np.linalg.norm(xg) + 1e-9) for a in lg]
    else:
        cors = [np.dot(a, x) / (np.linalg.norm(a) * np.linalg.norm(x) + 1e-9) for a in al]
    cons = float(np.mean(cors)) if len(al) > 2 else 0.
    # se usa el golpe real más parecido al promedio, no el promedio: promediar borra el ruido del clap y los armónicos
    # del bajo (fases distintas) y deja un sonido apagado y flojo
    if len(al) > 2: x = al[int(np.argmax(cors))].copy()
    f = np.minimum(1, np.minimum(np.arange(len(x)) / 32, (len(x) - np.arange(len(x))) / (.012 * SR)))
    x = x * f
    return x / (np.max(np.abs(x)) + 1e-9) * .9, cons


def con_cola(corto, largo_, corte_hz=180):
    """golpe cortado antes del siguiente golpe + la cola grave del golpe largo (los graves no los pisa el hat): el kick no queda mocho"""
    if largo_ is None or len(largo_) <= len(corto): return corto
    from scipy.signal import butter, sosfiltfilt
    lp = sosfiltfilt(butter(4, corte_hz, 'lowpass', fs=SR, output='sos'), largo_)
    g = np.max(np.abs(corto)) / (np.max(np.abs(largo_[:len(corto)])) + 1e-9)
    y = lp * g; n = len(corto); xf = min(n, int(.01 * SR)); w = np.linspace(0, 1, xf)
    y[:n - xf] = corto[:n - xf]; y[n - xf:n] = corto[n - xf:] * (1 - w) + y[n - xf:n] * w
    f = np.minimum(1, (len(y) - np.arange(len(y))) / (.03 * SR)); y = y * f
    return y / (np.max(np.abs(y)) + 1e-9) * .9


def f0_de(x):
    """altura (Hz) del recorte; 0 si no tiene tono claro"""
    try:
        f, vo, _ = librosa.pyin(np.asarray(x, dtype=np.float32), fmin=30, fmax=1500, sr=SR, frame_length=4096, hop_length=512)
        f = f[vo & np.isfinite(f)]
        return float(np.median(f)) if len(f) >= 3 else 0.0
    except Exception:
        return 0.0


def raiz_lienzo(f0, key):
    """la nota que el Lienzo toma como tónica para un sonido propio con tono: el La más cercano a su altura (±6) + el tono de la canción"""
    m = 69 + 12 * np.log2(f0 / 440.)
    a_cerca = 57 + 12 * round((m - 57) / 12)
    return a_cerca + key


def para_lienzo(x):
    """recortes del track a 44.1 kHz, tal cual (el Lienzo v123 los lee con r: 44100)"""
    return np.asarray(x, dtype=np.float32)


# ---------------- tocar la traducción como el Lienzo ----------------
def _tokens(fila):
    out = []
    for q in fila.split():
        p = q.split('/')
        k = int(p[0]); v = float(p[1]) if len(p) > 1 and p[1] else 1.; n = int(p[2]) if len(p) > 2 and p[2] else 0
        t = float(p[3]) if len(p) > 3 and p[3] else 0.
        out.append((k, v, n, t))
    return out


def tocar_figura(fig, audio, steps, fase, segs, secs, n_total, f0=0, key=0, giro=0):
    """audio de una figura en las secciones donde suena. audio = el sonido (ya con el nivel del Lienzo).
    Con tono (f0>0) el Lienzo lo afina a su tónica (raiz_lienzo) y le suma la nota de cada paso."""
    y = np.zeros(n_total, dtype=np.float32); st = float(np.median(np.diff(steps)))
    base = (raiz_lienzo(f0, key) - (69 + 12 * np.log2(f0 / 440.))) if f0 else 0
    pat = str(fig[7]); al = fin = 0
    for pre, (a_, f_) in (('EF:', (1, 1)), ('EN:', (1, 2)), ('E:', (1, 0))):
        if pat.startswith(pre): al, fin = a_, f_; pat = pat[len(pre):]; break
    filas = [_tokens(f) for f in pat.split('|')]
    cache = {}
    for i in secs:
        for bar in range(segs[i][0], segs[i][1]):
            ult = bar == segs[i][1] - 1
            if (fin == 1 and not ult) or (fin == 2 and ult): continue
            fila = filas[((bar - segs[i][0]) if al else (bar - giro)) % len(filas)] if filas else []
            for k, v, n, t in fila:
                j = fase * 4 + bar * 16 + k
                if j >= len(steps): continue
                a = int((steps[j] + t * st) * SR)
                if a < 0 or a >= n_total: continue
                sh = n + base if f0 else 0
                if abs(sh) > .05:
                    if n not in cache: cache[n] = librosa.resample(np.asarray(audio, dtype=np.float32), orig_sr=SR, target_sr=max(1000, int(round(SR / 2 ** (sh / 12)))))
                    x = cache[n]
                else:
                    x = audio
                b = min(n_total, a + len(x)); y[a:b] += x[:b - a] * v
    return y


def _mel(x):
    M = librosa.feature.melspectrogram(y=np.asarray(x, dtype=np.float32), sr=SR, n_fft=2048, hop_length=1024, n_mels=64, fmax=16000)
    return M


def ajustar(original, partes):
    """partes: {clave: audio tocado}. Devuelve ganancias (cuánto subir/bajar cada una para parecerse) y el % de parecido"""
    claves = [k for k, x in partes.items() if np.any(x)]
    if not claves: return {}, None, None
    O = _mel(original); P = {k: _mel(partes[k]) for k in claves}
    n = min(O.shape[1], *(p.shape[1] for p in P.values())); O = O[:, :n]
    A = np.stack([np.sqrt(P[k][:, :n]).ravel() for k in claves], 1); b = np.sqrt(O).ravel()
    from scipy.optimize import nnls
    sel = np.arange(0, len(b), max(1, len(b) // 200000))
    g, _ = nnls(A[sel], b[sel])
    gan = {k: float(g[i]) for i, k in enumerate(claves)}
    mezcla = sum(partes[k] * gan[k] for k in claves)
    return gan, parecido(original, mezcla), mezcla


def parecido(a, b):
    """% de parecido entre dos audios: cómo coinciden en el tiempo su energía por banda (0 = nada, 100 = igual)"""
    A = np.log1p(_mel(a) * 100); B = np.log1p(_mel(b) * 100); n = min(A.shape[1], B.shape[1])
    A = A[:, :n]; B = B[:, :n]
    # por compás de energía: coincidir en qué suena y cuándo
    A = A - A.mean(1, keepdims=True); B = B - B.mean(1, keepdims=True)
    c = float((A * B).sum() / (np.sqrt((A * A).sum() * (B * B).sum()) + 1e-9))
    return round(max(0., c) * 100)


def ajustar_familias(original, pistas, partes, familia, bandas=None):
    """cada recorte suena con la misma energía que su pista tiene donde él suena (en su zona de frecuencias):
    así el bajo pesa lo que pesa el bajo en el track, el kick lo que pesa la batería abajo, etc.
    (igualar energía y no 'mínimos cuadrados': lo otro achica todo lo que no coincide perfecto y la traducción queda baja)"""
    gan = {}
    fm = librosa.mel_frequencies(n_mels=64, fmax=16000)
    for fam, pista in pistas.items():
        ks = [k for k in partes if familia.get(k) == fam and np.any(partes[k])]
        if not ks: continue
        O = _mel(pista); P = {k: _mel(partes[k]) for k in ks}
        n = min(O.shape[1], *(p.shape[1] for p in P.values()))
        for k in ks:
            lo, hi = (bandas or {}).get(k, (20, 16000)) if fam == 'bateria' else (20, 16000)
            m_ = (fm >= lo) & (fm < hi); pe = P[k][m_, :n].sum(0); act = pe > .02 * pe.max()
            if act.sum() < 4: continue
            gan[k] = float(np.clip(np.sqrt(O[m_, :n][:, act].sum() / (pe[act].sum() + 1e-12)), 0, 50))
    if not gan: return {}, None, None
    mezcla = sum(partes[k] * gan[k] for k in gan)
    return gan, parecido(original, mezcla), mezcla
