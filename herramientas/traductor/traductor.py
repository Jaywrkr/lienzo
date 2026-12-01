"""TRADUCTOR · convierte un track en un paquete de canción para el Lienzo (ver PAQUETE.md en la raíz del repo).
Corre en tu compu, sin internet, sin IA de pago, sin tokens.

Uso por consola:  python traductor.py cancion.mp3 [salida.paquete.json] [NOMBRE]
La app (servidor.py) usa traducir(ruta, nombre, aviso) y muestra el progreso.
"""
import sys, os, json, re, base64, collections, unicodedata
import numpy as np
import librosa
from scipy.signal import butter, sosfiltfilt

SR = 44100
SRH = 22050                     # los sonidos del Lienzo se guardan a la mitad de 44100
MAXF = 16                       # figuras por canción en el Lienzo
NOMBRES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
NOMBRES_ES = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si']
# suelos del Lienzo (main.js · SUELOS): tempo y swing
SUELOS = {'minimal': (124, 0), 'lofi': (127, .16), 'oscuro': (120, 0), 'groove': (124, .2), 'tech': (125, .24),
          'melodico': (122, 0), 'electro': (128, 0), 'techno': (132, 0), 'afro': (122, .18), 'amapiano': (112, .22),
          'reggaeton': (95, 0), 'cumbia': (100, .08), 'garage': (132, .32), 'dnb': (172, 0)}
SUELO_NOM = {'minimal': 'MINIMAL', 'lofi': 'LO-FI HOUSE', 'oscuro': 'DARK DISCO', 'groove': 'MINIMAL GROOVE', 'tech': 'TECH',
             'melodico': 'MELÓDICO', 'electro': 'ELECTRO', 'techno': 'TECHNO', 'afro': 'AFRO', 'amapiano': 'AMAPIANO',
             'reggaeton': 'REGGAETÓN', 'cumbia': 'CUMBIA', 'garage': 'GARAGE', 'dnb': 'DNB'}


def nada(*a, **k):
    pass


# ---------------- utilidades ----------------
def filtro(x, lo=None, hi=None, sr=SR, orden=4):
    if lo and hi: sos = butter(orden, [lo, hi], 'bandpass', fs=sr, output='sos')
    elif hi: sos = butter(orden, hi, 'lowpass', fs=sr, output='sos')
    else: sos = butter(orden, lo, 'highpass', fs=sr, output='sos')
    return sosfiltfilt(sos, x)


def rms(x):
    return float(np.sqrt(np.mean(np.square(x)))) if len(x) else 0.0


def slug(t, n=10):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]', '', t)[:n] or 'track'


def enc(x):
    """audio mono → base64 PCM16 a 22050 Hz (formato de MIS SONIDOS del Lienzo)"""
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * .9
    q = np.clip(np.round(x * 32767), -32767, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()


# ---------------- 1. separar ----------------
def separar(y2, aviso):
    """Demucs si está instalado (mejor); si no, filtros. Devuelve dict de pistas mono a 44.1 kHz y el método."""
    try:
        import torch
        from demucs.pretrained import get_model
        from demucs.apply import apply_model
        aviso('separando instrumentos con Demucs (puede tardar unos minutos)')
        m = get_model('htdemucs'); m.eval()
        wav = torch.tensor(y2, dtype=torch.float32)
        if wav.shape[0] == 1: wav = wav.repeat(2, 1)
        ref = wav.mean(0)
        wav = (wav - ref.mean()) / (ref.std() + 1e-8)
        with torch.no_grad():
            out = apply_model(m, wav[None], device='cuda' if torch.cuda.is_available() else 'cpu', split=True, overlap=.25, progress=False)[0]
        out = out * (ref.std() + 1e-8) + ref.mean()
        pistas = {n: out[i].mean(0).numpy() for i, n in enumerate(m.sources)}
        return {'bateria': pistas['drums'], 'bajo': pistas['bass'], 'resto': pistas['other'], 'voz': pistas['vocals']}, 'demucs'
    except Exception as e:
        aviso('Demucs no se pudo usar (' + type(e).__name__ + '): separo con filtros, menos preciso')
        y = y2.mean(0)
        D = librosa.stft(y, n_fft=4096, hop_length=1024)
        H, P = librosa.decompose.hpss(D, margin=(1.0, 2.0))
        yp = librosa.istft(P, hop_length=1024, length=len(y))
        yh = librosa.istft(H, hop_length=1024, length=len(y))
        voz = filtro(yh, 300, 3400) * 0  # sin Demucs no hay forma fiable de aislar la voz
        return {'bateria': yp, 'bajo': filtro(yh, hi=180), 'resto': filtro(yh, lo=180), 'voz': voz}, 'filtros'


# ---------------- 2. pulso, compases, tono ----------------
def pulso(y):
    hop = 256
    oenv = librosa.onset.onset_strength(y=y, sr=SR, hop_length=hop)
    t0, _ = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=hop)
    t0 = float(np.atleast_1d(t0)[0])
    while t0 < 85: t0 *= 2
    while t0 > 180: t0 /= 2
    _, bfr = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=hop, start_bpm=t0, tightness=400)
    bts = librosa.frames_to_time(bfr, sr=SR, hop_length=hop)
    ibi = float(np.median(np.diff(bts))); tempo = 60 / ibi
    # la grilla cubre toda la canción: también la intro sin batería y la salida
    antes = np.arange(bts[0] - ibi, -1e-6, -ibi)[::-1]
    despues = np.arange(bts[-1] + ibi, len(y) / SR, ibi)
    bts = np.concatenate([antes, bts, despues])
    return round(tempo * 2) / 2, bts


def tonalidad(y_arm):
    ch = librosa.feature.chroma_cqt(y=y_arm, sr=SR).mean(axis=1)
    may = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    men = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    mejor = max(((np.corrcoef(ch, np.roll(p, i))[0, 1], i, m) for i in range(12) for p, m in ((may, True), (men, False))))
    return mejor[1], mejor[2]


def key_lienzo(pc):
    """clase de altura (Do=0) → tono del Lienzo (La=0, rango -5..6)"""
    k = (pc - 9) % 12
    return k if k <= 6 else k - 12


# ---------------- 3. secciones → 8 escenas ----------------
def secciones(pistas, bts, fase):
    barras = [bts[i] for i in range(fase, len(bts) - 4, 4)]
    if len(barras) < 4: return [(0, len(barras))], barras
    feats = []
    for i in range(len(barras) - 1):
        a, b = int(barras[i] * SR), int(barras[i + 1] * SR)
        feats.append([rms(pistas[k][a:b]) for k in ('bateria', 'bajo', 'resto', 'voz')] +
                     [rms(filtro(pistas['bateria'][a:b], lo=6000)) if b - a > 100 else 0])
    F = np.array(feats); Fz = (F - F.mean(0)) / (F.std(0) + 1e-9)
    nb = len(Fz); w = 2; nov = np.zeros(nb)
    for i in range(w, nb - w + 1):
        nov[i] = np.linalg.norm(Fz[i - w:i].mean(0) - Fz[i:i + w].mean(0))
    # cortes en múltiplos de 4 compases cuando se puede (las frases de música electrónica)
    cand = [i for i in range(4, nb - 3) if nov[i] > np.percentile(nov, 75)]
    cortes = []
    for i in sorted(cand, key=lambda i: -nov[i]):
        j = int(round(i / 4) * 4) if abs(i - round(i / 4) * 4) <= 1 else i
        if 2 <= j <= nb - 2 and all(abs(j - c) >= 4 for c in cortes): cortes.append(j)
    cortes = sorted(cortes)
    segs = list(zip([0] + cortes, cortes + [nb]))
    # exactamente 8 partes: juntar las más parecidas o partir las más largas
    def media(s): return Fz[s[0]:s[1]].mean(0)
    while len(segs) > 8:
        d = [np.linalg.norm(media(segs[i]) - media(segs[i + 1])) + .02 * (segs[i + 1][1] - segs[i][0]) for i in range(len(segs) - 1)]
        i = int(np.argmin(d)); segs[i:i + 2] = [(segs[i][0], segs[i + 1][1])]
    while len(segs) < 8:
        i = max(range(len(segs)), key=lambda i: segs[i][1] - segs[i][0])
        a, b = segs[i]
        if b - a < 2: break
        m = a + max(1, ((b - a) // 2) // 4 * 4 or (b - a) // 2)
        segs[i:i + 1] = [(a, m), (m, b)]
    return segs, barras


def nombres_escenas(segs, energia, bat):
    n = len(segs); nom = ['GROOVE'] * n
    orden = sorted(range(n), key=lambda i: -energia[i])
    for i in orden[:2]: nom[i] = 'DROP'
    if n > 2:
        nom[0] = 'INTRO'; nom[-1] = 'SALIDA'
    medio = [i for i in range(1, n - 1)]
    if medio:
        b = min(medio, key=lambda i: bat[i])
        if bat[b] < .55 * max(bat): nom[b] = 'BREAK'
    drops = [i for i in range(n) if nom[i] == 'DROP']
    if drops: nom[max(drops)] = 'DROP FINAL' if len(drops) > 1 else 'DROP'
    for i in range(1, n):
        if nom[i].startswith('DROP') and nom[i - 1] == 'GROOVE': nom[i - 1] = 'SUBIDA'
    return nom


def largo(nb):
    return min([4, 8, 16, 32], key=lambda L: abs(L - nb))


# ---------------- 4. golpes → pasos ----------------
def envolvente(x, lo=None, hi=None):
    """subidas de energía de una banda (lo que sirve para ubicar golpes en la grilla)"""
    s = filtro(x, lo, hi) if (lo or hi) else x
    r = librosa.feature.rms(y=s, frame_length=1024, hop_length=256, center=True)[0]
    r = np.log1p(100 * r / (r.max() + 1e-12))
    e = np.maximum(0, np.diff(r, prepend=r[0]))
    return np.convolve(e, np.ones(2) / 2, mode='same')


def grilla(bts):
    st = []
    for i in range(len(bts) - 1):
        for k in range(4): st.append(bts[i] + k * (bts[i + 1] - bts[i]) / 4)
    return np.array(st)


def matriz(env, steps, fase, a_bar, b_bar):
    """fuerza (y desvío) de cada paso de cada compás de la sección"""
    nb = b_bar - a_bar; M = np.zeros((nb, 16)); D = np.zeros((nb, 16)); i0 = fase * 4 + a_bar * 16
    for bi in range(nb):
        for k in range(16):
            j = i0 + bi * 16 + k
            if j + 1 >= len(steps): continue
            stp = steps[j + 1] - steps[j]
            c = int(round(steps[j] * SR / 256)); w = max(1, int(stp * .45 * SR / 256))
            seg = env[max(0, c - w):c + w + 1]
            if len(seg): i = int(np.argmax(seg)); M[bi, k] = seg[i]; D[bi, k] = ((max(0, c - w) + i) - c) * 256 / SR / stp
    return M, D


def pasos_seccion(env, steps, fase, a_bar, b_bar):
    """devuelve (pasos con vueltas, contraste, swing) — el patrón que se repite en la sección"""
    if b_bar - a_bar <= 0: return None, 0, 0
    M, D = matriz(env, steps, fase, a_bar, b_bar)
    v = M.mean(0)
    if v.max() <= 0: return None, 0, 0
    contraste = v.max() / (np.median(v) + 1e-9)
    if contraste < 1.6: return None, contraste, 0     # sin golpes claros: no hay instrumento aquí
    r = (v - v.min()) / (v.max() - v.min() + 1e-9)
    base = [k for k in range(16) if r[k] > .5]
    filas = [base]
    if len(M) >= 4:
        vr = M[3::4].mean(0); rr = (vr - vr.min()) / (vr.max() - vr.min() + 1e-9)
        rem = [k for k in range(16) if rr[k] > .5]
        if rem and rem != base and len(set(rem) ^ set(base)) >= 2: filas = [base, base, base, rem]
    th = np.percentile(M, 70)
    odd = D[:, 1::2][M[:, 1::2] > th]; ev = D[:, 0::2][M[:, 0::2] > th]
    sw = float(odd.mean() - ev.mean()) if len(odd) and len(ev) else 0
    return '|'.join(' '.join(map(str, f)) for f in filas), contraste, sw


# ---------------- 5. sonidos nuevos (sintetizados desde cero, a la medida del track) ----------------
def medir_tono(x, notas):
    if notas:
        p = np.median([n[2] for n in notas]); return float(librosa.midi_to_hz(p))
    f0, vo, _ = librosa.pyin(x[:SR * 30], fmin=40, fmax=900, sr=SR, frame_length=4096)
    f0 = f0[vo] if vo is not None else []
    return float(np.median(f0)) if len(f0) else 110.0


def medir_cola(x, on):
    """cuánto dura cada golpe (s) y qué tan brillante es (0..1)"""
    colas = []
    for t in on[:40]:
        seg = np.abs(x[int(t * SR):int((t + 1.2) * SR)])
        if len(seg) < 2000: continue
        env = np.convolve(seg, np.ones(441) / 441, 'same'); pk = env.max()
        if pk <= 0: continue
        bajo = np.where(env < pk * .15)[0]; bajo = bajo[bajo > np.argmax(env)]
        colas.append((bajo[0] if len(bajo) else len(env)) / SR)
    cen = librosa.feature.spectral_centroid(y=x[:SR * 30], sr=SR)[0]
    return (float(np.median(colas)) if colas else .4), float(np.clip(np.median(cen) / 4000, 0, 1))


def sinte_bajo(f, cola, brillo, desliz):
    while f > 120: f /= 2
    while f < 55: f *= 2
    dur = float(np.clip(cola * 1.3, .3, .95)); t = np.arange(int(SRH * dur)) / SRH
    fr = f * (1 + desliz * np.exp(-t / .006))
    ph = 2 * np.pi * np.cumsum(fr) / SRH
    y = np.sin(ph) + brillo * .35 * np.sin(2 * ph) + brillo * .15 * np.sin(3 * ph)
    env = np.exp(-t / max(.08, cola * .6)) * np.minimum(1, t / .002)
    return np.tanh((1.6 + 2 * brillo) * y * env) * np.minimum(1, (dur - t) / .03)


def sinte_linea(f, cola, brillo):
    while f > 600: f /= 2
    while f < 150: f *= 2
    dur = float(np.clip(cola * 1.4, .25, .9)); t = np.arange(int(SRH * dur)) / SRH
    ph = 2 * np.pi * f * t
    nh = int(4 + brillo * 16)
    y = sum(np.sin(k * ph) / (k ** (1.6 - brillo)) for k in range(1, nh + 1))
    env = np.minimum(1, t / .006) * np.exp(-t / max(.06, cola * .5))
    return y * env * np.minimum(1, (dur - t) / .03)


# ---------------- 6. armar el paquete ----------------
def traducir(ruta, nombre=None, aviso=nada):
    nombre = (nombre or os.path.splitext(os.path.basename(ruta))[0]).strip()
    aviso('leyendo el audio', 5)
    y2, _ = librosa.load(ruta, sr=SR, mono=False)
    if y2.ndim == 1: y2 = y2[None]
    y = y2.mean(0); dur = len(y) / SR

    pistas, metodo = separar(y2, lambda m: aviso(m, 15))
    aviso('midiendo tempo y compases', 45)
    tempo, bts = pulso(pistas['bateria'] if rms(pistas['bateria']) > .01 else y)
    steps = grilla(bts)

    aviso('buscando el tono', 50)
    pc, mayor = tonalidad(pistas['bajo'] + pistas['resto'])

    # golpes por familia
    aviso('escuchando la batería', 55)
    B = pistas['bateria']
    G = {'kick': envolvente(B, hi=110), 'clap': envolvente(B, 1200, 5000), 'hats': envolvente(B, lo=7000),
         'perc': envolvente(B, 300, 1100)}
    hop_t = lambda e: np.arange(len(e)) * 256 / SR
    # fase del compás: el clap/caja en los tiempos 2 y 4
    def en(e, t):
        i = int(round(t * SR / 256)); return e[i] if 0 <= i < len(e) else 0
    fase = max(range(4), key=lambda o: sum(en(G['clap'], bts[i]) for i in range(len(bts)) if (i - o) % 4 in (1, 3)) - sum(en(G['clap'], bts[i]) for i in range(len(bts)) if (i - o) % 4 in (0, 2)))

    aviso('dividiendo en partes', 60)
    segs, barras = secciones(pistas, bts, fase)

    # notas del bajo y de la línea (Basic Pitch si está instalado)
    aviso('leyendo notas', 65)
    notas = {'bajo': [], 'resto': []}
    try:
        from basic_pitch.inference import predict
        from basic_pitch import ICASSP_2022_MODEL_PATH
        import soundfile as sf, tempfile
        onnx = os.path.join(os.path.dirname(ICASSP_2022_MODEL_PATH), 'nmp.onnx')
        modelo = onnx if os.path.exists(onnx) else ICASSP_2022_MODEL_PATH
        for k, (lo, hi) in (('bajo', (30, 250)), ('resto', (150, 2000))):
            tmp = tempfile.NamedTemporaryFile(suffix='.wav', delete=False); tmp.close()
            sf.write(tmp.name, pistas[k], SR)
            _, _, ns = predict(tmp.name, modelo, onset_threshold=.5, frame_threshold=.3, minimum_note_length=80,
                               minimum_frequency=lo, maximum_frequency=hi)
            os.unlink(tmp.name)
            notas[k] = [(float(s), float(e), int(p)) for s, e, p, a, _ in ns]
    except Exception:
        aviso('Basic Pitch no está: uso golpes en vez de notas', 65)
    def env_notas(ns, n):
        e = np.zeros(n)
        for s0, e0, p in ns:
            i = int(round(s0 * SR / 256))
            if 0 <= i < n: e[i] += 1
        return np.convolve(e, np.ones(3), 'same')
    nE = len(G['kick'])
    G['bajo'] = env_notas(notas['bajo'], nE) if notas['bajo'] else envolvente(pistas['bajo'])
    G['linea'] = env_notas(notas['resto'], nE) if notas['resto'] else envolvente(pistas['resto'], 300, 3000)
    G['voz'] = envolvente(pistas['voz'], 200, 4000) if rms(pistas['voz']) > .005 else np.zeros(nE)

    # energía por sección y por pista
    aviso('armando las escenas', 75)
    def tramo(s):
        a = int(barras[s[0]] * SR); b = int((barras[s[1]] if s[1] < len(barras) else dur) * SR); return a, b
    E = {k: [] for k in ('bateria', 'bajo', 'resto', 'voz', 'total')}
    for s in segs:
        a, b = tramo(s)
        for k in ('bateria', 'bajo', 'resto', 'voz'): E[k].append(rms(pistas[k][a:b]))
        E['total'].append(rms(y[a:b]))
    nom = nombres_escenas(segs, E['total'], E['bateria'])
    lens = [largo(b - a) for a, b in segs]

    # roles → figuras del Lienzo
    ROL = [  # rol, golpes, tipo, variante, x, y, efecto
        ('k', 'kick', 'ktechno', 13, 0, .55, ''), ('cl', 'clap', 'palmada', 6, -.05, .18, ''),
        ('ch', 'hats', 'tr909', 0, .6, .05, ''), ('pc', 'perc', 'rimshot', 9, -.62, -.08, ''),
        ('b', 'bajo', None, 0, -.3, .72, ''), ('ln', 'linea', None, 0, -.3, -.48, 'eco'),
        ('vz', 'voz', 'voz', 12, .5, -.68, 'eco')]
    figs = {}; esc = [[] for _ in segs]; sw_tot = []
    ids_nuevos = []
    nuevos = []
    total_energia = {k: max(max(v), 1e-9) for k, v in E.items()}
    fam_pista = {'kick': 'bateria', 'clap': 'bateria', 'hats': 'bateria', 'perc': 'bateria', 'bajo': 'bajo', 'linea': 'resto', 'voz': 'voz'}
    # variantes por sección: una figura por patrón distinto (máx. 2 por rol)
    for clave, rol, ty, v, x, yy, fx in ROL:
        env = G[rol]
        if not np.any(env): continue
        patrones = {}
        for i, s in enumerate(segs):
            if E[fam_pista[rol]][i] < .2 * total_energia[fam_pista[rol]]: continue
            p, pres, sw = pasos_seccion(env, steps, fase, s[0], s[1])
            if not p: continue
            if rol == 'hats': sw_tot.append(sw)
            patrones.setdefault(p, []).append(i)
        if not patrones: continue
        conj = lambda p: set(int(q) for q in p.split('|')[0].split())
        orden = sorted(patrones.items(), key=lambda kv: -sum(segs[i][1] - segs[i][0] for i in kv[1]))
        kept = [orden[0][0]]
        for p, _ in orden[1:]:
            a, b = conj(p), conj(kept[0])
            if len(a ^ b) / max(1, len(a | b)) > .45: kept.append(p); break   # un segundo patrón solo si es bastante distinto
        asign = {}
        for p, secs in patrones.items():
            mejor = min(range(len(kept)), key=lambda n: len(conj(p) ^ conj(kept[n])))
            for i in secs: asign.setdefault(mejor, []).append(i)
        for n, p in enumerate(kept):
            secs = asign.get(n, [])
            if not secs: continue
            kk = clave if n == 0 else clave + '2'
            vol = round(float(np.clip(.35 + .55 * np.mean([E[fam_pista[rol]][i] for i in secs]) / total_energia[fam_pista[rol]], .3, .9)), 2)
            dx = .12 * n
            filas = len(p.split('|')); fr = filas if filas in (1, 2, 4, 8) else 1
            figs[kk] = [ty, v, 5, 0, vol, round(x + dx, 2), round(yy - dx, 2), p, fr, fx]
            for i in secs: esc[i].append(kk)
    # bajo y línea: sonidos nuevos medidos del track
    base = slug(nombre, 9)
    if any(k.startswith('b') and k[1:] in ('', '2') for k in figs):
        on = [n[0] for n in notas['bajo']] or list(librosa.onset.onset_detect(y=pistas['bajo'], sr=SR, units='time'))
        cola, brillo = medir_cola(pistas['bajo'], on)
        f = medir_tono(pistas['bajo'], notas['bajo'])
        desliz = .5 if cola > .35 else .25
        sid = 's' + base + 'b'
        nuevos.append({'id': sid, 'n': ('BAJO ' + nombre.upper())[:20], 'b': enc(sinte_bajo(f, cola, brillo, desliz))})
        for k in list(figs):
            if k in ('b', 'b2'): figs[k][0] = 'tuvoz'; figs[k] += [sid]
    if any(k in ('ln', 'ln2') for k in figs):
        on = [n[0] for n in notas['resto']] or list(librosa.onset.onset_detect(y=pistas['resto'], sr=SR, units='time'))
        cola, brillo = medir_cola(pistas['resto'], on)
        f = medir_tono(pistas['resto'], notas['resto'])
        sid = 's' + base + 'l'
        nuevos.append({'id': sid, 'n': ('LÍNEA ' + nombre.upper())[:20], 'b': enc(sinte_linea(f, cola, brillo))})
        for k in list(figs):
            if k in ('ln', 'ln2'): figs[k][0] = 'tuvoz'; figs[k] += [sid]

    # colchón armónico y efectos de arreglo
    for i, s in enumerate(segs):
        if E['resto'][i] > .3 * total_energia['resto'] and E['bateria'][i] < .55 * total_energia['bateria']:
            figs.setdefault('pd', ['pad', 6, 5, 0, .38, .45, -.68, '0']); esc[i].append('pd')
    if 'INTRO' in nom and not esc[0]:
        figs.setdefault('dr', ['drone', 3, 5, 0, .32, .05, .86]); esc[0].append('dr')
    for i in range(len(segs) - 1):
        if nom[i + 1].startswith('DROP'):
            figs.setdefault('rs', ['riser', 17, 5, 0, .42, -.45, .4, '0', 4]); esc[i].append('rs')
            figs.setdefault('im', ['impacto', 0, 5, 0, .5, .36, .36, '0|||||||', 8]); esc[i + 1].append('im')
    # tope de 16 figuras por canción: se quedan las que más escenas ocupan
    if len(figs) > MAXF:
        uso = collections.Counter(k for e in esc for k in e)
        quedan = set(sorted(figs, key=lambda k: -uso[k])[:MAXF])
        figs = {k: v for k, v in figs.items() if k in quedan}
        esc = [[k for k in e if k in quedan] for e in esc]
    usados = {f[10] for f in figs.values() if f[0] == 'tuvoz' and len(f) > 10}
    nuevos = [n for n in nuevos if n['id'] in usados]

    # suelo: el más parecido en tempo y swing
    sw = float(np.clip(np.mean(sw_tot) if sw_tot else 0, 0, .4))
    def costo(k):
        bpm, s = SUELOS[k]; t = tempo
        d = min(abs(bpm - t), abs(bpm - t * 2), abs(bpm - t / 2))
        return d / max(t, 1) * 100 + abs(s - sw) * 40
    su = min(SUELOS, key=costo)

    aviso('listo', 100)
    pq = {'formato': 'lienzo-paquete', 'v': 1,
          'origen': 'traducido de "' + os.path.basename(ruta) + '" con el Traductor (' + metodo + '): groove, tempo, tono y estructura; sonidos propios',
          'cancion': {'n': nombre.upper()[:20], 'g': SUELO_NOM[su], 'su': su, 'key': key_lienzo(pc), 'maj': bool(mayor),
                      'f': figs, 'esc': [' '.join(dict.fromkeys(e)) for e in esc], 'nom': nom, 'len': lens},
          'instrumentos': nuevos}
    resumen = {'nombre': nombre, 'duracion': round(dur, 1), 'tempo': tempo, 'suelo': SUELO_NOM[su], 'tempo_suelo': SUELOS[su][0],
               'swing': round(sw, 2), 'tono': NOMBRES_ES[pc] + (' mayor' if mayor else ' menor'), 'metodo': metodo,
               'escenas': [{'n': nom[i], 'compases': segs[i][1] - segs[i][0], 'largo': lens[i],
                            'desde': round(float(barras[segs[i][0]]), 1), 'energia': round(E['total'][i] / total_energia['total'], 2),
                            'figuras': len(set(esc[i]))} for i in range(len(segs))],
               'instrumentos': [{'k': k, 'tipo': f[0], 'nuevo': f[0] == 'tuvoz', 'pasos': f[7] if len(f) > 7 else '',
                                 'escenas': sum(1 for e in esc if k in e)} for k, f in figs.items()],
               'sonidos_nuevos': [n['n'] for n in nuevos]}
    return pq, resumen


if __name__ == '__main__':
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(1)
    ruta = sys.argv[1]
    nombre = sys.argv[3] if len(sys.argv) > 3 else None
    pq, res = traducir(ruta, nombre, lambda m, p=None: print(f'[{p if p is not None else "…"}%] {m}', flush=True))
    sal = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(ruta)[0] + '.paquete.json'
    json.dump(pq, open(sal, 'w', encoding='utf-8'), ensure_ascii=False)
    print(json.dumps(res, ensure_ascii=False, indent=1))
    print('guardado en', sal)
