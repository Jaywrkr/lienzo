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
ESTEREO = {}                    # pistas separadas en estéreo (2, n): los compases enteros se guardan en estéreo
MAXF = 20                       # figuras por canción en el Lienzo (v124)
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


def enc2(L, R):
    """estéreo para el Lienzo (s: 2): muestras intercaladas L R en int16"""
    q = np.empty(2 * len(L), dtype=np.float64); q[0::2] = L; q[1::2] = R
    q = np.clip(np.round(q * 32767), -32767, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()


def enc(x):
    """audio mono → base64 PCM16 a 22050 Hz (formato de MIS SONIDOS del Lienzo)"""
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * .9
    q = np.clip(np.round(x * 32767), -32767, 32767).astype('<i2')
    return base64.b64encode(q.tobytes()).decode()


# ---------------- 1. separar ----------------
def separar(y2, aviso):
    """Demucs si está instalado (mejor); si no, filtros. Devuelve dict de pistas mono a 44.1 kHz y el método."""
    d_ = os.environ.get('TRADUCTOR_PISTAS')   # para revisar: usa pistas ya separadas (las de la carpeta 'ultima')
    if d_:
        n_ = y2.shape[-1]; ps = {}; ESTEREO.clear()
        for k_ in ('bateria', 'bajo', 'resto', 'voz'):
            x_, sr_ = librosa.load(os.path.join(d_, k_ + '.wav'), sr=SR, mono=False)
            x_ = np.atleast_2d(x_); x_ = np.pad(x_, ((0, 0), (0, max(0, n_ - x_.shape[1]))))[:, :n_]
            ps[k_] = x_.mean(0)
            if x_.shape[0] == 2 and k_ != 'bajo': ESTEREO[k_] = x_
        return ps, 'demucs fino'
    try:
        import torch
        from demucs.pretrained import get_model
        from demucs.apply import apply_model
        try:   # Demucs fino: 4 modelos juntos, separa mejor (tarda ~4 veces más)
            m = get_model('htdemucs_ft'); nombre_m = 'Demucs fino'
        except Exception:
            m = get_model('htdemucs'); nombre_m = 'Demucs'
        aviso(f'separando instrumentos con {nombre_m} (puede tardar varios minutos)')
        m.eval()
        try:
            import huggingface_hub; huggingface_hub.utils.logging.set_verbosity_error()
        except Exception:
            pass
        wav = torch.tensor(y2, dtype=torch.float32)
        if wav.shape[0] == 1: wav = wav.repeat(2, 1)
        ref = wav.mean(0)
        wav = (wav - ref.mean()) / (ref.std() + 1e-8)
        with torch.no_grad():
            out = apply_model(m, wav[None], device='cuda' if torch.cuda.is_available() else 'cpu', split=True, overlap=.25, progress=False)[0]
        out = out * (ref.std() + 1e-8) + ref.mean()
        pistas = {n: out[i].mean(0).numpy() for i, n in enumerate(m.sources)}
        ESTEREO.clear(); ESTEREO.update({'bateria': out[m.sources.index('drums')].numpy(), 'resto': out[m.sources.index('other')].numpy(), 'voz': out[m.sources.index('vocals')].numpy()})
        return {'bateria': pistas['drums'], 'bajo': pistas['bass'], 'resto': pistas['other'], 'voz': pistas['vocals']}, ('demucs fino' if nombre_m == 'Demucs fino' else 'demucs')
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
def pulso(y, mezcla=None):
    hop = 256
    oenv = librosa.onset.onset_strength(y=y, sr=SR, hop_length=hop)
    t0, _ = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=hop)
    t0 = float(np.atleast_1d(t0)[0])
    while t0 < 85: t0 *= 2
    while t0 > 180: t0 /= 2
    _, bfr = librosa.beat.beat_track(onset_envelope=oenv, sr=SR, hop_length=hop, start_bpm=t0, tightness=400)
    bts = librosa.frames_to_time(bfr, sr=SR, hop_length=hop)
    ibi = float(np.median(np.diff(bts)))
    # música electrónica = tempo fijo: una recta por todos los pulsos (sin que se corra a mitad de canción)
    n = np.arange(len(bts), dtype=float); b0 = bts[0]
    for _ in range(6):   # índice de cada pulso (por si se saltó alguno) y recta, varias vueltas hasta que se asiente
        n = np.round((bts - b0) / ibi)
        ibi, b0 = np.polyfit(n, bts, 1); ibi = float(ibi)
    tempo = 60 / ibi
    # fase: el kick manda (energía grave real); si no hay kick, los golpes en general
    lo = filtro(mezcla if mezcla is not None else y, hi=110); r = librosa.feature.rms(y=lo, frame_length=512, hop_length=hop, center=True)[0]   # el kick entero vive en la mezcla
    ek = np.maximum(0, np.diff(r, prepend=r[0]))          # subidas de energía grave
    # el kick es grave + golpe a la vez (el bajo sube en lo grave pero sin golpe): se multiplica por el ataque de la batería
    m = len(min(ek, oenv, key=len)); ok_ = oenv[:m] / (oenv.max() + 1e-9)
    ek = ek[:m] / (ek.max() + 1e-9) * (.2 + ok_)
    if ek.max() < 1e-5: ek = oenv
    def suma(t0):
        ts = np.arange(t0, len(y) / SR, ibi); ix = np.round(ts * SR / hop).astype(int); ix = ix[(ix > 1) & (ix < len(ek) - 3)]
        return float(sum(ek[i - 1:i + 3].max() for i in ix))
    # afinar tempo y fase juntos: la grilla de semicorcheas que mejor cae sobre todos los golpes de la canción
    dur_s = len(y) / SR
    def buscar(centro, ancho, n):
        mejor = (-1, centro, 0)
        for ib in centro * (1 + np.linspace(-ancho, ancho, n)):
            st = ib / 4
            for ph in np.linspace(0, st, 12, endpoint=False):
                ix = np.round(np.arange(ph, dur_s, st) * SR / hop).astype(int); ix = ix[ix < len(oenv)]
                sc = float(oenv[ix].mean())
                if sc > mejor[0]: mejor = (sc, ib, ph)
        return mejor
    mejor = buscar(ibi, .02, 81)              # primero amplio (±2 %): la recta puede quedar corrida
    mejor = buscar(mejor[1], .002, 41)        # después fino (±0,2 %)
    _, ibi, ph = mejor; tempo = 60 / ibi
    # la grilla va donde EMPIEZAN los golpes (no donde la curva de ataque llega a su pico)
    on = librosa.onset.onset_detect(onset_envelope=oenv, sr=SR, hop_length=hop, units='time', backtrack=True)
    if len(on) > 8:
        st = ibi / 4; res = ((on - ph + st / 2) % st) - st / 2
        ph = (ph + float(np.median(res))) % st
    # cuál de las 4 semicorcheas es el pulso: donde caen juntos el kick y los golpes fuertes (clap/caja)
    def en_pulsos(e, t0):
        ix = np.round(np.arange(t0, dur_s, ibi) * SR / hop).astype(int); ix = ix[(ix > 1) & (ix < len(e) - 3)]
        return float(sum(e[i - 1:i + 3].max() for i in ix))
    ops = [ph + k * ibi / 4 for k in range(4)]
    sk = np.array([suma(t) for t in ops])
    # el clap/caja cae siempre en el pulso (2 y 4); el kick a veces va sincopado: si hay clap claro, manda el clap
    cb = filtro(y, 1200, 5000); rc = librosa.feature.rms(y=cb, frame_length=512, hop_length=hop)[0]
    ec = np.maximum(0, np.diff(rc, prepend=rc[0]))
    sc = np.array([en_pulsos(ec, t) for t in ops])
    if sc.max() > 1.25 * sc.mean():
        t0 = ops[int(np.argmax(sc / (sc.max() + 1e-9) + .35 * sk / (sk.max() + 1e-9)))]
    else:
        t0 = ops[int(np.argmax(sk))]
    bts = np.arange(t0, len(y) / SR, ibi)
    # la grilla cubre toda la canción: también la intro sin batería y la salida
    antes = np.arange(bts[0] - ibi, -1e-6, -ibi)[::-1]
    despues = np.arange(bts[-1] + ibi, len(y) / SR, ibi)
    bts = np.concatenate([antes, bts, despues])
    return round(tempo * 2) / 2, bts


def afinar_pulso(mezcla, ibi, b0, rango=.03):
    """tempo y fase exactos: el peine de semicorcheas que mejor cae sobre los ataques de toda la canción"""
    try:
        o = librosa.onset.onset_strength(y=np.asarray(mezcla, dtype=np.float32), sr=SR, hop_length=256)
        tt = np.arange(len(o)) * 256 / SR
        bpm0 = 60 / ibi
        def z(bpm): return (o * np.exp(2j * np.pi * tt / (60 / bpm / 4))).sum()
        c = np.arange(bpm0 * (1 - rango), bpm0 * (1 + rango), .01)
        # también el doble y la mitad no: el modelo acierta el pulso, solo se desvía un poco
        sc = np.array([abs(z(b)) for b in c]); b = float(c[int(np.argmax(sc))])
        if sc.max() < 1.5 * abs(z(bpm0)) and abs(b - bpm0) < .05: return ibi, b0   # ya estaba bien
        st = 60 / b / 4; ph = (np.angle(z(b)) / (2 * np.pi)) % 1 * st   # dónde caen las semicorcheas
        # cuál de las 4 semicorcheas es el pulso: la más cercana a los pulsos del modelo
        ibi2 = 4 * st; cands = [ph + j * st for j in range(4)]
        b0n = min(cands, key=lambda q: min(abs(((q - b0) % ibi2)), abs(((b0 - q) % ibi2))))
        if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] tempo afinado', round(bpm0, 2), '→', round(b, 2), flush=True)
        return ibi2, b0n % ibi2
    except Exception:
        return ibi, b0


def pulso_modelo(mezcla, dur):
    """beat_this (modelo entrenado): pulsos y tiempo 1 del compás. Devuelve (tempo, pulsos, fase) o None si no está."""
    try:
        from beat_this.inference import Audio2Beats
    except Exception:
        return None
    try:
        a2b = Audio2Beats(checkpoint_path='final0', device='cpu', dbn=False)
        beats, downs = a2b(np.asarray(mezcla, dtype=np.float32), SR)
        beats = np.asarray(beats, dtype=float); downs = np.asarray(downs, dtype=float)
        if len(beats) < 16: return None
        # tempo fijo: recta por todos los pulsos (el modelo da pulsos, la música electrónica no cambia de tempo)
        ibi = float(np.median(np.diff(beats))); b0 = beats[0]
        for _ in range(6):
            n = np.round((beats - b0) / ibi); ibi, b0 = np.polyfit(n, beats, 1); ibi = float(ibi)
        b0 = b0 % ibi
        # afinar el tempo con los golpes reales: los pulsos del modelo se van corriendo en intros sin batería y una recta
        # con 1 % de error se come un compás entero al final del track. Peine de semicorcheas a 0,01 BPM alrededor.
        ibi, b0 = afinar_pulso(mezcla, ibi, b0)
        bts = np.arange(b0, dur, ibi)
        # fase del compás: en qué pulso (de cada 4) caen los tiempo 1 que encontró el modelo
        votos = np.zeros(4)
        for d in downs:
            i = int(round((d - b0) / ibi))
            if abs(d - (b0 + i * ibi)) < ibi * .25: votos[i % 4] += 1
        fase = int(np.argmax(votos)) if votos.sum() >= 4 else None
        return round(60 / ibi * 2) / 2, bts, fase
    except Exception:
        return None


def bateria_modelo(mezcla, n_frames):
    """ADTOF (transcriptor de batería entrenado): probabilidad de kick, caja, tom, hat y plato en el tiempo.
    Devuelve dict papel → curva (al ritmo de 256 muestras) o None si no está."""
    try:
        from adtof_pytorch import transcribe_to_midi
        from adtof_pytorch.post_processing import FRAME_RNN_THRESHOLDS
    except Exception:
        return None
    try:
        import soundfile as sf, tempfile
        tmp = tempfile.NamedTemporaryFile(suffix='.wav', delete=False); tmp.close()
        sf.write(tmp.name, np.asarray(mezcla, dtype=np.float32), SR)
        pred = transcribe_to_midi(tmp.name, tmp.name + '.mid', return_activations=True, device='cpu')
        os.unlink(tmp.name)
        act = np.asarray(pred)[0]                       # [tiempo a 100 por segundo, 5 clases]
        t100 = np.arange(len(act)) / 100.0; t256 = np.arange(n_frames) * 256 / SR
        # kick, caja→clap, tom→perc, hat→hats (el plato no tiene papel propio)
        orden = {'kick': 0, 'clap': 1, 'perc': 2, 'hats': 3}
        out = {r: np.interp(t256, t100, act[:, c], right=0) for r, c in orden.items()}
        umbral = {r: float(FRAME_RNN_THRESHOLDS[c]) for r, c in orden.items()}
        return out, umbral
    except Exception:
        return None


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
    rg = filtro(pistas['resto'], 70, 320); ra = filtro(pistas['resto'], lo=2500)   # la música: sus graves medios (un bajo de sinte) y su brillo
    for i in range(len(barras) - 1):
        a, b = int(barras[i] * SR), int(barras[i + 1] * SR)
        feats.append([rms(pistas[k][a:b]) for k in ('bateria', 'bajo', 'resto', 'voz')] +
                     [rms(filtro(pistas['bateria'][a:b], lo=6000)) if b - a > 100 else 0, rms(rg[a:b]), rms(ra[a:b])])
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
        # un pedazo de menos de 8 compases (un relleno, un corte) se junta antes que dos partes largas distintas
        d = [np.linalg.norm(media(segs[i]) - media(segs[i + 1])) * (.45 if min(segs[i][1] - segs[i][0], segs[i + 1][1] - segs[i + 1][0]) < 8 else 1) + .02 * (segs[i + 1][1] - segs[i][0]) for i in range(len(segs) - 1)]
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


def pasos_seccion(env, steps, fase, a_bar, b_bar, corte=.5, umbral=None):
    """devuelve (pasos con vueltas, contraste, swing) — el patrón que se repite en la sección"""
    if b_bar - a_bar <= 0: return None, 0, 0
    M, D = matriz(env, steps, fase, a_bar, b_bar)
    if umbral is not None:   # el modelo de batería da probabilidades: un paso suena si pasa el umbral en la mitad de los compases o más
        on = (M >= umbral)
        frac = on.mean(0); base = [k for k in range(16) if frac[k] >= .5]
        if not base: return None, 0, 0
        filas = [base]
        if len(M) >= 4:
            rem = [k for k in range(16) if on[3::4, k].mean() >= .5]
            if rem and rem != base and len(set(rem) ^ set(base)) >= 2: filas = [base, base, base, rem]
        odd = D[:, 1::2][on[:, 1::2]]; ev = D[:, 0::2][on[:, 0::2]]
        sw = float(odd.mean() - ev.mean()) if len(odd) and len(ev) else 0
        return '|'.join(' '.join(map(str, f)) for f in filas), float(frac.max()), sw
    v = M.mean(0)
    if v.max() <= 0: return None, 0, 0
    contraste = v.max() / (np.median(v) + 1e-9)
    if contraste < 1.6: return None, contraste, 0     # sin golpes claros: no hay instrumento aquí
    r = (v - v.min()) / (v.max() - v.min() + 1e-9)
    base = [k for k in range(16) if r[k] > corte]
    filas = [base]
    if len(M) >= 4:
        vr = M[3::4].mean(0); rr = (vr - vr.min()) / (vr.max() - vr.min() + 1e-9)
        rem = [k for k in range(16) if rr[k] > corte]
        if rem and rem != base and len(set(rem) ^ set(base)) >= 2: filas = [base, base, base, rem]
    th = np.percentile(M, 70)
    odd = D[:, 1::2][M[:, 1::2] > th]; ev = D[:, 0::2][M[:, 0::2] > th]
    sw = float(odd.mean() - ev.mean()) if len(odd) and len(ev) else 0
    return '|'.join(' '.join(map(str, f)) for f in filas), contraste, sw


# ---------------- 4b. detalle de cada paso: fuerza, corrimiento y nota ----------------
def detalle_pasos(env, steps, fase, segs, secs, base, umbral=None):
    """para cada paso del patrón: fuerza media (0..1 relativa) y corrimiento medio (fracción de paso)"""
    Ms, Ds = [], []
    for i in secs:
        M, D = matriz(env, steps, fase, segs[i][0], segs[i][1]); Ms.append(M); Ds.append(D)
    if not Ms: return {}, {}
    M = np.concatenate(Ms); D = np.concatenate(Ds)
    ref = M[:, base].max() if len(base) else 0
    if ref <= 0: return {}, {}
    hit = M >= (umbral if umbral else .35 * ref)
    fu, co = {}, {}
    for k in base:
        h = hit[:, k]
        if h.sum() < max(1, .25 * len(M)): continue
        fu[k] = float(M[h, k].mean()); co[k] = float(np.median(D[h, k]))
    if fu:
        mx = max(fu.values()); fu = {k: max(.15, v / mx) for k, v in fu.items()}
    return fu, co


def altura_bajo(x):
    """f0 del bajo en el tiempo: torchcrepe si está (más preciso en graves), si no pyin. Devuelve (tiempos, midi o nan)"""
    y = librosa.resample(np.asarray(x, dtype=np.float32), orig_sr=SR, target_sr=16000)
    try:
        import torch, torchcrepe
        f0, per = torchcrepe.predict(torch.tensor(y)[None], 16000, 160, 30., 400., 'tiny', batch_size=1024, device='cpu', return_periodicity=True)
        f0 = f0[0].numpy(); per = per[0].numpy(); f0[per < .5] = np.nan
        t = np.arange(len(f0)) * 160 / 16000
    except Exception:
        f0, vo, _ = librosa.pyin(y, fmin=30, fmax=400, sr=16000, frame_length=2048, hop_length=256)
        f0 = np.where(vo, f0, np.nan); t = np.arange(len(f0)) * 256 / 16000
    with np.errstate(invalid='ignore', divide='ignore'):
        return t, 69 + 12 * np.log2(f0 / 440.)


def notas_bajo(x):
    """el bajo nota por nota, medido en su propia pista (también sub-bajos de 35-60 Hz, que los otros medidores no oyen):
    [(inicio, fin, midi, fuerza)]"""
    y = sosfiltfilt(butter(4, 320, 'lowpass', fs=SR, output='sos'), np.asarray(x, dtype=np.float64))
    y = librosa.resample(y.astype(np.float32), orig_sr=SR, target_sr=2000); r = 2000; hop = 10
    f0, vo, _ = librosa.pyin(y, fmin=27, fmax=280, sr=r, frame_length=256, hop_length=hop, resolution=.2)
    e = librosa.feature.rms(y=y, frame_length=100, hop_length=hop)[0]; ec = librosa.feature.rms(y=y, frame_length=40, hop_length=hop)[0]
    n = min(len(f0), len(e), len(ec)); f0, vo, e, ec = f0[:n], vo[:n], e[:n], ec[:n]
    t = np.arange(n) * hop / r
    fuerte = np.percentile(e, 95) + 1e-9; son = (e > .18 * fuerte) & vo & np.isfinite(f0)
    with np.errstate(invalid='ignore', divide='ignore'):
        midi = np.where(son, 69 + 12 * np.log2(np.where(son, f0, 440.) / 440.), np.nan)
    le = np.log(e + .02 * fuerte); de = np.convolve(np.maximum(0, np.diff(le, prepend=le[0])), np.ones(4), 'same')
    notas = []; i = 0
    while i < n:
        if not son[i]: i += 1; continue
        j = i; m0 = []
        while j < n and son[j]:
            m0.append(midi[j])
            if j + 6 < n and son[j:j + 6].all() and len(m0) > 8 and abs(np.median(midi[j:j + 6]) - np.median(m0[:-1][-10:])) >= .8: break   # cambia de nota sin soltar
            if j > i + 8 and de[j] > .45 and e[min(n - 1, j + 4)] > 1.25 * e[max(0, j - 4)]: break   # vuelve a atacar la misma nota
            j += 1
        if j - i >= 6:
            mm = midi[i:j]; mm = mm[np.isfinite(mm)]; cola = mm[len(mm) // 3:]
            # el inicio real: donde el volumen (ventana corta) llega a la mitad del de la nota
            a = max(0, i - 8); b = min(n, i + 10); pk = np.max(ec[i:j]); q = np.nonzero(ec[a:b] >= .5 * pk)[0]
            ini = t[a + q[0]] if (len(q) and not (notas and notas[-1][1] >= t[i] - .02)) else t[i]
            notas.append((float(ini), float(t[j - 1]), int(round(float(np.median(cola)))), float(np.percentile(e[i:j], 90) / fuerte)))
        i = max(j, i + 1)
    # un bajo con golpe empieza más agudo y baja a su nota: ese arranque corto es parte de la nota, no otra nota
    out = []
    for q in notas:
        if out and out[-1][1] - out[-1][0] < .09 and q[0] - out[-1][1] < .03 and abs(out[-1][2] - q[2]) <= 3 and (len(out) < 2 or out[-1][0] - out[-2][1] > .03):
            out[-1] = (out[-1][0], q[1], q[2], max(out[-1][3], q[3]))
        else: out.append(q)
    return out


def frase_bajo(pista, steps, fase, segs, secs, giro=None):
    """la frase del bajo (1, 2, 4 u 8 compases) con sus notas reales. Devuelve None si no hay una frase clara.
    {'L', 'giro', 'filas': [ {paso: (midi, corrimiento, fuerza)} ], 'notas': eventos, 'acierto'}"""
    ns = notas_bajo(pista)
    if len(ns) < 8: return None
    ts = np.asarray(steps); st = float(np.median(np.diff(ts))); ev = []
    bars = [b for i in secs for b in range(segs[i][0], segs[i][1])]
    if not bars: return None
    en = set(bars)
    for q, (a, b, m, v) in enumerate(ns):
        j = int(np.argmin(np.abs(ts - a))); tau = (a - ts[j]) / st; jj = j - fase * 4
        if jj < 0 or abs(tau) > .6: continue
        bar, k = divmod(jj, 16)
        if bar not in en: continue
        sig = ns[q + 1][0] if q + 1 < len(ns) else b
        ev.append((bar, k, m, float(tau), v, float(min(b - a, max(.06, sig - a - .01))), a))
    if len(ev) < 6: return None
    mejor = {}
    for L in (1, 2, 4, 8):
        for off in range(L):
            nb = collections.Counter((b - off) % L for b in bars); sl = collections.defaultdict(list)
            for e_ in ev: sl[((e_[0] - off) % L, e_[1])].append(e_)
            tp = fp = 0; filas = [dict() for _ in range(L)]
            for (r_, k), es in sl.items():
                if len(es) < .5 * nb[r_]: continue
                m, c = collections.Counter(x_[2] for x_ in es).most_common(1)[0]
                tp += c; fp += nb[r_] - c
                bu = [x_ for x_ in es if x_[2] == m]
                filas[r_][k] = (m, float(np.median([x_[3] for x_ in bu])), float(np.median([x_[4] for x_ in bu])))
            f1 = 2 * tp / (2 * tp + fp + (len(ev) - tp) + 1e-9)
            if L not in mejor or f1 > mejor[L][0]: mejor[L] = (f1, off, filas)
    top = max(v[0] for v in mejor.values())
    if top < .6: return None
    L = min(l for l, v in mejor.items() if v[0] >= top - .04); f1, off, filas = mejor[L]
    if giro is None: giro = segs[max(secs, key=lambda i: segs[i][1] - segs[i][0])][0]
    filas = [filas[(giro + q - off) % L] for q in range(L)]   # la fila 0 es el primer compás de la sección más larga
    return {'L': L, 'giro': giro, 'filas': filas, 'notas': ev, 'acierto': round(f1, 2)}


def corte_bajo(pista, tiempos, largos):
    """una nota real del bajo, entera (la de largo más típico), con entrada y salida suaves para que un grave no haga clic"""
    if not len(tiempos): return None
    L = float(np.clip(np.median(largos), .08, .6)); i = int(np.argmin(np.abs(np.asarray(largos) - L)))
    a = int(max(0, tiempos[i] - .006) * SR); x = np.array(pista[a:a + int((L + .02) * SR)], dtype=np.float32)
    if len(x) < .06 * SR or rms(x) < 1e-4: return None
    n = len(x); k = np.arange(n); x = x * np.minimum(1, np.minimum(k / (.008 * SR), (n - k) / (.035 * SR)))
    return x / (np.max(np.abs(x)) + 1e-9) * .9


def bucles(pista, steps, fase, segs, secs, max_filas=4, giro=None):
    """música hecha de vueltas (lo normal en house/techno): la pista se repite cada 1, 2 o 4 compases.
    Devuelve los compases reales que mejor representan cada vuelta, para usarlos enteros como sonido.
    {'P', 'giro', 'grupos': [(filas, compás)]} o None si la pista no se repite con claridad."""
    ts = np.asarray(steps); x = np.asarray(pista, dtype=np.float32)
    def t_bar(b):
        j = fase * 4 + b * 16
        return float(ts[j]) if 0 <= j < len(ts) else None
    bars = [b for i in secs for b in range(segs[i][0], segs[i][1]) if t_bar(b) is not None and t_bar(b + 1) is not None]
    if len(bars) < 8: return None
    hop = 512; M = np.log1p(200 * librosa.feature.melspectrogram(y=x, sr=SR, n_fft=2048, hop_length=hop, n_mels=40, fmax=8000))
    tm = np.arange(M.shape[1]) * hop / SR; V = {}; E = {}
    for b in bars:
        a, z = t_bar(b), t_bar(b + 1)
        cols = np.clip(np.searchsorted(tm, a + (z - a) * (np.arange(32) + .5) / 32), 0, M.shape[1] - 1)
        v = M[:, cols].ravel(); V[b] = v - v.mean(); E[b] = rms(x[int(a * SR):int(z * SR)])
    fuerte = np.percentile(list(E.values()), 90) + 1e-9; act = [b for b in bars if E[b] > .25 * fuerte]
    if len(act) < 8: return None
    sim = lambda a, b: float(V[a] @ V[b] / (np.linalg.norm(V[a]) * np.linalg.norm(V[b]) + 1e-9))
    sa = set(act); sP = {}
    for P in (1, 2, 4):
        q = [sim(b, b + P) for b in act if b + P in sa]
        sP[P] = float(np.mean(q)) if len(q) >= 4 else -1
    top = max(sP.values())
    if top < .45: return None
    P = min(p_ for p_ in sP if sP[p_] >= top - .08)
    while P > max_filas: P //= 2
    if giro is None: giro = segs[max(secs, key=lambda i: segs[i][1] - segs[i][0])][0]
    elegido = {}
    for r in range(P):
        todos = [b for b in bars if (b - giro) % P == r]; cand = [b for b in todos if b in sa]
        if len(cand) < max(2, .3 * len(todos)): continue
        c2 = cand[::max(1, len(cand) // 40)]
        elegido[r] = max(cand, key=lambda b: np.mean([sim(b, o) for o in c2 if o != b] or [0]))
    if not elegido: return None
    grupos = []   # dos vueltas casi iguales comparten sonido
    for r, b in elegido.items():
        for g in grupos:
            if sim(g[1], b) >= .85: g[0].append(r); break
        else: grupos.append([[r], b])
    return {'P': P, 'giro': giro, 'grupos': [(g[0], g[1]) for g in grupos], 'parecido': round(top, 2), 't': (lambda b: (t_bar(b), t_bar(b + 1)))}


def texturas(pista, barras, segs, secs, corte=.85):
    """escenas que suenan distinto en la misma pista (p. ej. una parte con un bajo de sinte fuerte): 1 o 2 grupos de escenas"""
    if len(secs) < 2: return [list(secs)]
    hop = 1024; M = np.log1p(200 * librosa.feature.melspectrogram(y=np.asarray(pista, dtype=np.float32), sr=SR, n_fft=2048, hop_length=hop, n_mels=40, fmax=8000))
    t = np.arange(M.shape[1]) * hop / SR; V = {}
    for i in secs:
        a = barras[segs[i][0]]; b = barras[segs[i][1]] if segs[i][1] < len(barras) else t[-1]
        i0, i1 = np.searchsorted(t, [a, b]); V[i] = M[:, i0:max(i1, i0 + 1)].mean(1)
    c = lambda a, b: float(np.corrcoef(V[a], V[b])[0, 1])
    gr = [[i] for i in secs]
    while len(gr) > 2:   # juntar los grupos más parecidos (promedio)
        best = max(((u, w) for u in range(len(gr)) for w in range(u + 1, len(gr))), key=lambda q: np.mean([c(a, b) for a in gr[q[0]] for b in gr[q[1]]]))
        u, w = best; gr[u] = gr[u] + gr[w]; del gr[w]
    if np.mean([c(a, b) for a in gr[0] for b in gr[1]]) >= corte: return [sorted(secs)]
    peso = lambda g: sum(segs[i][1] - segs[i][0] for i in g)
    gr = sorted((sorted(g) for g in gr), key=lambda g: -peso(g))
    if peso(gr[1]) < 8: return [sorted(secs)]   # una diferencia de menos de 8 compases no merece sonidos propios
    return gr


def vueltas_escenas(pista, steps, fase, segs, secs, tope=4, cupo=8, fin_ok=True):
    """cada escena con sus propias vueltas (la canción evoluciona) y su compás final si es una transición.
    Los compases que suenan igual en varias escenas comparten sonido (cupo = sonidos como máximo).
    Devuelve {'sonidos': [compás], 'escenas': {i: {'P', 'filas': [sonido o None], 'fin': sonido o None}}, 'parecido'}"""
    ts = np.asarray(steps)
    def t_bar(b):
        j = fase * 4 + b * 16
        return float(ts[j]) if 0 <= j < len(ts) else None
    bars = [b for i in secs for b in range(segs[i][0], segs[i][1]) if t_bar(b) is not None and t_bar(b + 1) is not None]
    if len(bars) < 4: return None
    x = np.asarray(pista, dtype=np.float32); hop = 512
    M = np.log1p(200 * librosa.feature.melspectrogram(y=x, sr=SR, n_fft=2048, hop_length=hop, n_mels=40, fmax=8000))
    tm = np.arange(M.shape[1]) * hop / SR; V = {}; En = {}
    for b in bars:
        a, z = t_bar(b), t_bar(b + 1)
        cols = np.clip(np.searchsorted(tm, a + (z - a) * (np.arange(32) + .5) / 32), 0, M.shape[1] - 1)
        v = M[:, cols].ravel(); V[b] = v - v.mean(); En[b] = rms(x[int(a * SR):int(z * SR)])
    fuerte = np.percentile(list(En.values()), 90) + 1e-9
    act = {b for b in bars if En[b] > .05 * fuerte}
    for i in secs:   # dentro de cada escena: lo que suena para esa escena (un intro suave también cuenta)
        eb = [En[b] for b in range(*segs[i]) if b in En]
        if eb: act -= {b for b in range(*segs[i]) if b in En and En[b] < .25 * max(eb)}
    sim = lambda a, b: float(V[a] @ V[b] / (np.linalg.norm(V[a]) * np.linalg.norm(V[b]) + 1e-9))
    pedidos = []   # (escena, fila o 'fin', compás medoide, cuánto pesa)
    plan = {}; sims = []
    for i in secs:
        a0, a1 = segs[i]; bs = [b for b in range(a0, a1) if b in V]
        if not bs: continue
        tiene_fin = fin_ok and a1 - a0 >= 4 and (a1 - 1) in act and i != secs[-1]
        cuerpo = [b for b in bs if not (tiene_fin and b == a1 - 1)]
        sP = {}
        for P in (1, 2, 4, 8):
            if P > tope or P > len(cuerpo) // 2: continue
            q = [sim(b, b + P) for b in cuerpo if b + P in V and b + P in cuerpo and b in act and b + P in act]
            sP[P] = float(np.mean(q)) if len(q) >= 2 else -1
        top = max(sP.values()); P = min(p_ for p_ in sP if sP[p_] >= top - .05) if top > -1 else 1
        if top > -1: sims.append(top)
        filas = []
        for r in range(P):
            cand = [b for b in cuerpo if (b - a0) % P == r and b in act]
            if not cand: filas.append(None); continue
            med = max(cand, key=lambda b: np.mean([sim(b, o) for o in cand if o != b] or [0]))
            filas.append(len(pedidos)); pedidos.append((i, r, med, len(cand)))
        fin = None
        if tiene_fin:
            ref = filas[(a1 - 1 - a0) % P]
            if ref is None or sim(a1 - 1, pedidos[ref][2]) < .8:
                fin = len(pedidos); pedidos.append((i, 'fin', a1 - 1, 1))
        plan[i] = {'P': P, 'filas': filas, 'fin': fin}
    if not pedidos: return None
    # sonidos: primero los compases que más suenan; uno que se parece a otro ya elegido (≥ .9) usa ese
    sonidos = []; asigna = {}
    for q in sorted(range(len(pedidos)), key=lambda q: -pedidos[q][3]):
        b = pedidos[q][2]; best = max(range(len(sonidos)), key=lambda j: sim(b, sonidos[j]), default=None)
        if best is not None and (sim(b, sonidos[best]) >= .9 or len(sonidos) >= cupo): asigna[q] = best
        else: asigna[q] = len(sonidos); sonidos.append(b)
    for i, pl in plan.items():
        pl['filas'] = [None if f_ is None else asigna[f_] for f_ in pl['filas']]
        pl['fin'] = None if pl['fin'] is None else asigna[pl['fin']]
    return {'sonidos': sonidos, 'escenas': plan, 'parecido': round(float(np.mean(sims)) if sims else 0, 2), 't': (lambda b: (t_bar(b), t_bar(b + 1)))}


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


def notas_pasos(steps, fase, segs, secs, base, notas=None, curva=None):
    """nota (midi) de cada paso: la que más se repite en ese paso a lo largo de los compases"""
    st_ = np.median(np.diff(steps)); por = {k: [] for k in base}
    bs = sorted(base); hueco = {k: ((bs[(i + 1) % len(bs)] - k) % 16 or 16) for i, k in enumerate(bs)}
    for i in secs:
        for bar in range(segs[i][0], segs[i][1]):
            for k in base:
                j = fase * 4 + bar * 16 + k
                if j >= len(steps): continue
                t = steps[j]
                if curva is not None:
                    # la altura estable llega después del ataque (los bajos con golpe empiezan más agudos): mitad final de la nota
                    ct, cm = curva; sel = (ct >= t + .02) & (ct <= t + min(.25, .9 * hueco[k] * st_))
                    v = cm[sel]; v = v[np.isfinite(v)]
                    if len(v) >= 2: por[k].append(int(round(np.median(v[len(v) // 2:]))))
                elif notas:
                    cand = [n for n in notas if abs(n[0] - t) < .5 * st_]
                    if cand: por[k].append(max(cand, key=lambda n: n[3])[2])
    out = {}
    for k, v in por.items():
        if len(v) >= 2:
            m, c = collections.Counter(v).most_common(1)[0]
            if c >= .4 * len(v): out[k] = m
    return out


def pasos_con_detalle(p, fu, co, nt, ref):
    """reescribe '0 4 8|…' como '0/v/n/t …' (campos vacíos si no hay dato)"""
    filas = []
    for fila in p.split('|'):
        toks = []
        for q in fila.split():
            k = int(q); v = (('1' if fu[k] >= .95 else f'{fu[k]:.2f}') if k in fu else '')   # siempre explícita: si no, el Lienzo pone sus propios acentos
            n = str(int(nt[k] - ref)) if (k in nt and ref is not None) else ''
            t = f'{co[k]:.2f}' if k in co and abs(co[k]) >= .06 else ''
            toks.append(q if not (v or n or t) else f'{k}/{v}/{n}/{t}'.rstrip('/'))
        filas.append(' '.join(toks))
    return '|'.join(filas)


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


def sinte_bajo(f, cola, brillo, desliz, drive=1.6, sr=SRH):
    while f > 120: f /= 2
    while f < 55: f *= 2
    dur = float(np.clip(cola * 1.3, .3, .95)); t = np.arange(int(sr * dur)) / sr
    fr = f * (1 + desliz * np.exp(-t / .006))
    ph = 2 * np.pi * np.cumsum(fr) / sr
    y = np.sin(ph) + brillo * .35 * np.sin(2 * ph) + brillo * .15 * np.sin(3 * ph)
    env = np.exp(-t / max(.08, cola * .6)) * np.minimum(1, t / .002)
    return np.tanh((drive + 2 * brillo) * y * env) * np.minimum(1, (dur - t) / .03)


def sinte_linea(f, cola, brillo, ataque=.006, nasal=0., sr=SRH):
    while f > 600: f /= 2
    while f < 150: f *= 2
    dur = float(np.clip(cola * 1.4, .25, .9)); t = np.arange(int(sr * dur)) / sr
    ph = 2 * np.pi * f * t
    nh = int(4 + brillo * 16)
    y = sum(np.sin(k * ph) / (k ** (1.6 - brillo)) * (1 + nasal * (3 <= k <= 6)) for k in range(1, nh + 1) if k * f < sr / 2)
    env = np.minimum(1, t / ataque) * np.exp(-t / max(.06, cola * .5))
    return y * env * np.minimum(1, (dur - t) / .03)


# ---------------- 5b. elegir por timbre ----------------
_CAT = None


def catalogo():
    global _CAT
    if _CAT is None:
        ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'catalogo.json')
        _CAT = json.load(open(ruta, encoding='utf-8')) if os.path.exists(ruta) else {'roles': {}}
        for rol, L in _CAT['roles'].items():
            H = np.array([c['h'] for c in L], dtype=np.float32)
            _CAT.setdefault('_H', {})[rol] = (H, H.mean(0), H.std(0) + 1e-3)
    return _CAT


def distancias(rol, h):
    import timbre
    H, mu, sd = catalogo()['_H'][rol]; w = timbre.pesos(rol)
    return np.sqrt((((H - h) / sd) ** 2 * w).sum(1) / w.sum()), sd, w


def elegir_sonido(rol, h):
    """el sonido del Lienzo que más se parece. parecido: 100 = igual; 0 = tan lejos como uno cualquiera"""
    c = catalogo()
    if rol not in c['roles'] or h is None: return None, 0, None
    d, _, _ = distancias(rol, h)
    i = int(np.argmin(d)); par = float(np.clip(1 - d[i] / (np.median(d) + 1e-9), 0, 1))
    return c['roles'][rol][i], round(par * 100), float(d[i])


def huella_track(x, tiempos, rol, largo=.6, hasta=None):
    """huella mediana de varios golpes; 'hasta' = cuándo entra el siguiente golpe (para no medir lo que viene después)"""
    import timbre
    hs = []
    paso = max(1, len(tiempos) // 16)
    for t in list(tiempos)[::paso][:16]:
        L = largo
        if hasta is not None:
            sig = hasta[hasta > t + .03]
            if len(sig): L = float(np.clip(sig[0] - t - .005, .06, largo))
        a = int(max(0, t - .005) * SR); seg = x[a:a + int(L * SR)]
        if len(seg) < 2048 or rms(seg) < 1e-4: continue
        h = timbre.huella(seg, rol)
        if h is not None and np.all(np.isfinite(h)): hs.append(h)
    return np.median(np.array(hs), 0) if len(hs) >= 2 else None


def ajustar_sinte(rol, h, f, semilla=7, pruebas=48):
    """busca los parámetros del sinte nuevo que más se parecen al sonido del track"""
    import timbre
    _, sd, w = distancias(rol, h)
    r = np.random.default_rng(semilla); mejor = (1e9, None)
    for _ in range(pruebas):
        if rol == 'bajo':
            pr = dict(cola=r.uniform(.12, .9), brillo=r.uniform(0, 1), desliz=r.uniform(0, .8), drive=r.uniform(1, 3.5))
            x = sinte_bajo(f, sr=SR, **pr)
        else:
            pr = dict(cola=r.uniform(.08, .8), brillo=r.uniform(0, 1), ataque=r.uniform(.002, .06), nasal=r.uniform(0, 1.5))
            x = sinte_linea(f, sr=SR, **pr)
        hs = timbre.huella(x, rol)
        if hs is None: continue
        d = float(np.sqrt((((hs - h) / sd) ** 2 * w).sum() / w.sum()))
        if d < mejor[0]: mejor = (d, pr)
    return mejor


# ---------------- 6. armar el paquete ----------------
def limpiar_nombre(t):
    t = re.sub(r'[_]+', ' ', t)
    t = re.sub(r'[\(\[].*?[\)\]]', ' ', t)          # (Official Video), [Remix]…
    t = re.sub(r'(?i)\b(official|music|lyrics?|video|audio|visualizer|hd|4k)\b', ' ', t)
    if ' - ' in t: t = t.split(' - ', 1)[1]           # 'Artista - Título' → título
    t = re.sub(r'\s+', ' ', t).strip(' -')
    return t[:20].strip() or 'CANCIÓN'


def traducir(ruta, nombre=None, aviso=nada, archivo=None):
    archivo = archivo or os.path.basename(ruta)
    nombre = limpiar_nombre(nombre or os.path.splitext(archivo)[0])
    aviso('leyendo el audio', 5)
    y2, _ = librosa.load(ruta, sr=SR, mono=False)
    if y2.ndim == 1: y2 = y2[None]
    y = y2.mean(0); dur = len(y) / SR

    pistas, metodo = separar(y2, lambda m: aviso(m, 15))
    # copia de las pistas separadas de la última canción (carpeta 'ultima' junto al Traductor): sirven para revisar a fondo
    if nombre != 'AUTOPRUEBA':
      try:
        import soundfile as sf
        d_ult = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ultima'); os.makedirs(d_ult, exist_ok=True)
        for k_, v_ in pistas.items():
            v_ = ESTEREO.get(k_, v_)
            sf.write(os.path.join(d_ult, k_ + '.wav'), librosa.resample(np.asarray(v_, dtype=np.float32), orig_sr=SR, target_sr=22050, axis=-1).T, 22050, subtype='PCM_16')
        with open(os.path.join(d_ult, 'cancion.txt'), 'w', encoding='utf-8') as f_: f_.write(str(archivo or nombre))
      except Exception:
        pass
    aviso('midiendo tempo y compases', 45)
    fase_modelo = None; pulso_de = 'cálculo propio'
    pm = pulso_modelo(y, len(y) / SR)
    if pm:
        tempo, bts, fase_modelo = pm; pulso_de = 'beat_this'
    else:
        tempo, bts = pulso(pistas['bateria'] if rms(pistas['bateria']) > .01 else y, y)
        if tempo < 85:   # la música de baile no va tan lento: tomó un pulso de cada dos
            bts = np.sort(np.concatenate([bts, (np.asarray(bts[:-1]) + np.asarray(bts[1:])) / 2])); tempo = tempo * 2
    steps = grilla(bts)

    aviso('buscando el tono', 50)
    pc, mayor = tonalidad(pistas['bajo'] + pistas['resto'])

    # golpes por familia
    aviso('escuchando la batería', 55)
    B = pistas['bateria']
    G = {'kick': envolvente(B, hi=110), 'clap': envolvente(B, 1200, 5000), 'hats': envolvente(B, lo=7000),
         'perc': envolvente(B, 300, 1100)}
    umbrales = None; bateria_de = 'plantillas'
    bm = bateria_modelo(y, len(G['kick']))   # ADTOF se entrenó con canciones completas: escucha la mezcla
    if bm:
        kick_pista = G['kick']
        G.update(bm[0]); umbrales = bm[1]; bateria_de = 'ADTOF'
        # el modelo a veces no reconoce un kick (sintético, 808 muy grave): solo lo ve cuando coincide con la caja.
        # Los golpes graves fuertes de la pista de batería también cuentan como kick.
        if 'kick' in umbrales and np.any(kick_pista):
            n_ = min(len(kick_pista), len(G['kick']))
            kp = kick_pista[:n_] / (np.percentile(kick_pista[:n_], 99.5) + 1e-9)
            extra = np.where(kp > .4, umbrales['kick'] * 1.5 * np.clip(kp, 0, 1.5), 0)
            G['kick'] = np.maximum(G['kick'][:n_], extra)
    # control final: el kick y el clap tienen que caer sobre los pasos, no entre dos. Si la grilla quedó corrida, se mueve.
    DIAG = {'pulso': pulso_de, 'bateria': bateria_de, 'separacion': metodo, 'grilla_corrida': 0.0, 'fase_beat_this': fase_modelo}
    try:
        E = sum(G[r] / (G[r].max() + 1e-9) for r in ('kick', 'clap') if r in G and G[r].max() > 0)
        if not isinstance(E, int):
            st0 = float(np.median(np.diff(steps))); w = max(1, int(st0 * .5 * SR / 256)); dv, fu = [], []
            for t in steps[:-1]:
                c = int(round(t * SR / 256)); seg = E[max(0, c - w):c + w + 1]
                if len(seg) < 3: continue
                i = int(np.argmax(seg)); dv.append(((max(0, c - w) + i) - c) * 256 / SR / st0); fu.append(seg[i])
            dv = np.array(dv); fu = np.array(fu); sel = fu >= np.percentile(fu, 80)
            if sel.sum() >= 16:
                o_ = np.argsort(dv[sel]); cw = np.cumsum(fu[sel][o_] ** 2); corr = float(dv[sel][o_][np.searchsorted(cw, cw[-1] / 2)])
                if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] grilla corrida', round(corr, 2), 'de paso', flush=True)
                DIAG['grilla_corrida'] = round(corr, 3)
                if abs(corr) > .08:   # 0,08 de paso ≈ 10 ms: más que eso ya cambia qué paso detecta cada papel
                    bts = np.asarray(bts) + corr * st0
                    while len(bts) > 8 and bts[0] < 0: bts = bts[4:]   # de a un compás: no cambia en qué pulso cae el tiempo 1
                    steps = grilla(bts)
                # y cuál de las 4 semicorcheas es el pulso: en la música de baile el kick y el clap caen en los pulsos, no entre ellos.
                # (el detector de compás a veces deja los pulsos una semicorchea antes o después: todo el patrón sale corrido 1 paso)
                st0 = float(np.median(np.diff(steps)))
                def en_pulsos(sh):
                    t_ = np.asarray(bts) + sh * st0
                    ix = np.clip(np.round(t_ * SR / 256).astype(int), 0, len(E) - 1)
                    return float(np.sum([E[np.clip(ix + d, 0, len(E) - 1)].max() if False else E[np.clip(ix + d, 0, len(E) - 1)] for d in (-1, 0, 1)], axis=0).sum())
                pun = {sh: en_pulsos(sh) for sh in (-1, 0, 1, 2)}
                mejor = max(pun, key=pun.get)
                DIAG['semicorchea_corrida'] = mejor; DIAG['energia_en_pulsos'] = {str(k_): round(v_, 1) for k_, v_ in pun.items()}
                if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] pulsos corridos', mejor, 'semicorcheas', {k_: round(v_, 1) for k_, v_ in pun.items()}, flush=True)
                if mejor != 0 and pun[mejor] > 1.15 * pun[0]:
                    bts = np.asarray(bts) + mejor * st0
                    while len(bts) > 8 and bts[0] < 0: bts = bts[4:]
                    steps = grilla(bts)
    except Exception:
        if os.environ.get('TRADUCTOR_DEBUG'): traceback.print_exc()
    plant = catalogo().get('plantillas'); kick_fuerte = None
    if plant and not bm:   # mejor: en cada paso de la grilla, qué papel acaba de entrar (plantillas de los sonidos del Lienzo)
        import timbre
        roles_b, fuerza = timbre.golpes_por_papel(B, steps, plant)
        n = len(G['kick'])
        parte = fuerza / (fuerza.sum(1, keepdims=True) + 1e-9)
        for k, r in enumerate(roles_b):
            e = np.zeros(n); ix = np.round(steps * SR / 256).astype(int); ok_ = ix < n
            v = fuerza[:, k] * (parte[:, k] >= .3) if r == 'perc' else fuerza[:, k]   # la perc es el cajón de sastre: solo cuenta si el golpe es suyo
            e[ix[ok_]] = v[ok_]; G[r] = e
        kfz = fuerza[:, roles_b.index('kick')]
        kick_fuerte = (parte[:, roles_b.index('kick')] > .5) & (kfz > np.percentile(kfz, 70))
    hop_t = lambda e: np.arange(len(e)) * 256 / SR
    # fase del compás: el clap/caja en los tiempos 2 y 4
    def en(e, t):
        i = int(round(t * SR / 256)); return e[i] if 0 <= i < len(e) else 0
    def contra(o): return sum(en(G['clap'], bts[i]) for i in range(len(bts)) if (i - o) % 4 in (1, 3)) - sum(en(G['clap'], bts[i]) for i in range(len(bts)) if (i - o) % 4 in (0, 2))
    def kick1(o): return sum(en(G['kick'], bts[i]) for i in range(len(bts)) if (i - o) % 4 == 0)
    fase = max(range(4), key=lambda o: (contra(o), kick1(o)))
    total_clap = sum(en(G['clap'], t) for t in bts)
    if fase_modelo is not None:
        # el tiempo 1 que encontró beat_this manda, salvo que deje el clap en 1 y 3: entonces está corrido un pulso
        # (el clap en 2 y 4 no distingue entre dos fases a 2 pulsos de distancia: eso sí lo decide beat_this)
        if contra(fase_modelo) < 0 and total_clap > 0 and -contra(fase_modelo) > .15 * total_clap:
            fase = max([(fase_modelo + 1) % 4, (fase_modelo + 3) % 4], key=kick1); fase_de = 'beat_this corregido por el clap'
        else:
            fase = fase_modelo
    DIAG.update(fase=fase, clap_2y4=round(float(contra(fase) / (total_clap + 1e-9)), 2))
    if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] fase', fase, 'beat_this', fase_modelo, 'clap 2y4 vs 1y3', round(contra(fase), 2), 'de', round(total_clap, 2), flush=True)

    aviso('dividiendo en partes', 60)
    segs, barras = secciones(pistas, bts, fase)
    # tono por sección: si la canción cambia de tono, gana el que dura más (empate → el del principio)
    arm = pistas['bajo'] + pistas['resto']; votos = collections.Counter(); primero = {}
    for i, (a, b) in enumerate(segs):
        t0, t1 = barras[a], (barras[b] if b < len(barras) else len(y) / SR)
        tramo_ = arm[int(t0 * SR):int(t1 * SR)]
        if len(tramo_) < SR * 4 or rms(tramo_) < 1e-4: continue
        k_ = tonalidad(tramo_); votos[k_] += (t1 - t0); primero.setdefault(k_, i)
    if votos:
        pc, mayor = max(votos, key=lambda k_: (round(votos[k_], 1), -primero[k_]))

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
            import contextlib, io
            with contextlib.redirect_stdout(io.StringIO()):
                _, _, ns = predict(tmp.name, modelo, onset_threshold=.5, frame_threshold=.3, minimum_note_length=80,
                                   minimum_frequency=lo, maximum_frequency=hi)
            os.unlink(tmp.name)
            notas[k] = [(float(s), float(e), int(p), float(a)) for s, e, p, a, _ in ns]
    except Exception:
        aviso('Basic Pitch no está: uso golpes en vez de notas', 65)
    def env_notas(ns, n):
        e = np.zeros(n)
        for s0, e0, p, *_ in ns:
            i = int(round(s0 * SR / 256))
            if 0 <= i < n: e[i] += 1
        return np.convolve(e, np.ones(3), 'same')
    nE = len(G['kick'])
    # el ritmo sale de los ataques (más fiable en lo grave); las notas sirven para el tono y el timbre
    G['bajo'] = envolvente(pistas['bajo'])
    G['linea'] = envolvente(pistas['resto'], 300, 3000)
    if metodo == 'filtros' and kick_fuerte is not None:
        # sin Demucs, la cola del kick se cuela en el bajo y en la línea: se apaga ahí donde pega el kick
        ixs = np.round(steps * SR / 256).astype(int)
        for j in np.where(kick_fuerte)[0]:
            i0 = ixs[j]
            for k_ in ('bajo', 'linea'):
                if i0 < len(G[k_]): G[k_][max(0, i0 - 4):i0 + 8] *= .15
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
    figs = {}; meta = {}; esc = [[] for _ in segs]; sw_tot = []
    ids_nuevos = []
    nuevos = []
    total_energia = {k: max(max(v), 1e-9) for k, v in E.items()}
    fam_pista = {'kick': 'bateria', 'clap': 'bateria', 'hats': 'bateria', 'perc': 'bateria', 'bajo': 'bajo', 'linea': 'resto', 'voz': 'voz'}
    # variantes por sección: una figura por patrón distinto (máx. 2 por rol)
    for clave, rol, ty, v, x, yy, fx in ROL:
        env = G[rol]
        if not np.any(env): continue
        if fam_pista[rol] != 'bateria' and rms(pistas[fam_pista[rol]]) < .025 * (rms(y) + 1e-9): continue   # pista casi vacía: es lo que se coló de otros instrumentos
        patrones = {}
        for i, s in enumerate(segs):
            # bajo y línea solo donde de verdad suenan (lo que se cuela en un intro de batería no cuenta)
            if E[fam_pista[rol]][i] < (.35 if rol in ('bajo', 'linea') else .2) * total_energia[fam_pista[rol]]: continue
            p, pres, sw = pasos_seccion(env, steps, fase, s[0], s[1], .3 if (rol in ('kick', 'clap', 'hats', 'perc') and plant) else .5,
                                       umbrales.get(rol) if umbrales else None)   # con la batería separada por papel, los golpes suaves también cuentan
            if os.environ.get('TRADUCTOR_DEBUG'): print('[debug]', rol, 'sección', i, 'compases', s, '→', p, 'contraste', round(float(pres), 2), flush=True)
            if not p: continue
            if rol == 'hats': sw_tot.append(sw)
            patrones.setdefault(p, []).append(i)
        if not patrones: continue
        conj = lambda p: set(int(q) for q in p.split('|')[0].split())
        orden = sorted(patrones.items(), key=lambda kv: -sum(segs[i][1] - segs[i][0] for i in kv[1]))
        kept = [orden[0][0]]
        for p, secs2 in orden[1:]:
            a, b = conj(p), conj(kept[0])
            largo2 = sum(segs[i][1] - segs[i][0] for i in secs2)
            # un segundo patrón solo si es bastante distinto Y suena un buen rato (no por un ruido de una sección)
            if len(a ^ b) / max(1, len(a | b)) > .45 and len(secs2) >= 2 and largo2 >= 16: kept.append(p); break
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
            figs[kk] = [ty or 'pad', v, 5, 0, vol, round(x + dx, 2), round(yy - dx, 2), p, fr, fx]
            meta[kk] = {'rol': rol, 'secs': secs, 'base': [int(q) for q in p.split('|')[0].split()]}
            for i in secs: esc[i].append(kk)
    # una figura de batería que repite exacto los pasos de otra más importante (en las mismas escenas) es un eco de esa: fuera
    prioridad = {'kick': 0, 'clap': 1, 'hats': 2, 'perc': 3}
    bat = sorted([k for k, m in meta.items() if m['rol'] in prioridad], key=lambda k: (prioridad[meta[k]['rol']], k))
    for i, a in enumerate(bat):
        for b in bat[i + 1:]:
            if b in meta and a in meta and meta[a]['rol'] != meta[b]['rol'] and set(meta[a]['base']) == set(meta[b]['base']) and set(meta[b]['secs']) <= set(meta[a]['secs']):
                figs.pop(b, None); meta.pop(b, None); esc = [[k for k in e if k != b] for e in esc]
    # timbre: cada figura toma el sonido del Lienzo que más se parece a lo que suena en el track
    aviso('comparando timbres con los sonidos del lienzo', 82)
    base = slug(nombre, 9); elegidos = {}
    pista_de = {'kick': 'bateria', 'clap': 'bateria', 'hats': 'bateria', 'perc': 'bateria', 'bajo': 'bajo', 'linea': 'resto', 'voz': 'voz'}
    for kk, m in meta.items():
        rol = m['rol']
        if rol in ('kick', 'clap', 'hats', 'perc'):
            otros = {q for k2, m2 in meta.items() if k2 != kk and m2['rol'] in ('kick', 'clap', 'hats', 'perc') and set(m2['secs']) & set(m['secs']) for q in m2['base']}
            solos = [k for k in m['base'] if k not in otros] or m['base']   # golpes donde suena solo, si hay
            tiempos = [steps[fase * 4 + bar * 16 + k] for i in m['secs'] for bar in range(segs[i][0], segs[i][1]) for k in solos if fase * 4 + bar * 16 + k < len(steps)]
            todos = sorted({q for k2, m2 in meta.items() if m2['rol'] in ('kick', 'clap', 'hats', 'perc') and set(m2['secs']) & set(m['secs']) for q in m2['base']})
            hasta = np.array(sorted(steps[fase * 4 + bar * 16 + k] for i in m['secs'] for bar in range(segs[i][0], segs[i][1]) for k in todos if fase * 4 + bar * 16 + k < len(steps)))
            largo_h = .45
        else:
            ns = notas['bajo' if rol == 'bajo' else 'resto'] if rol in ('bajo', 'linea') else []
            def dentro(t): return any(barras[segs[i][0]] <= t < (barras[segs[i][1]] if segs[i][1] < len(barras) else dur) for i in m['secs'])
            tiempos = [n[0] for n in ns if dentro(n[0])] or [t for t in librosa.onset.onset_detect(y=pistas[pista_de[rol]], sr=SR, units='time') if dentro(t)]
            largo_h = .8; hasta = None
        # con filtros, la batería separada pierde el cuerpo del kick: se escucha en la mezcla (cada papel en su zona)
        fuente = y if (metodo == 'filtros' and rol in ('kick', 'clap', 'hats', 'perc')) else pistas[pista_de[rol]]
        h = huella_track(fuente, tiempos, rol, largo_h, None if rol == 'kick' else hasta)   # el kick se escucha entero: debajo de 110 Hz no lo pisa nadie
        m.update(tiempos=tiempos, hasta=hasta, h=h, fuente=fuente)
        son, par, dist = elegir_sonido(rol, h)
        if son: figs[kk][0], figs[kk][1] = son['ty'], son['v']
        elegidos[kk] = {'sonido': (son['ty'] + ' · ' + son['n']) if son else figs[kk][0], 'parecido': par}
        # bajo y línea: si nada del Lienzo se parece, se crea un sonido nuevo a la medida
        if rol in ('bajo', 'linea') and h is not None and par < 55:
            f = medir_tono(pistas[pista_de[rol]], [n for n in notas['bajo' if rol == 'bajo' else 'resto']])
            d_nuevo, pr = ajustar_sinte(rol, h, f)
            if pr and (dist is None or d_nuevo < dist):
                sid = 's' + base + ('b' if rol == 'bajo' else 'l') + (kk[-1] if kk.endswith('2') else '')
                x = sinte_bajo(f, **pr) if rol == 'bajo' else sinte_linea(f, **pr)
                if not any(n['id'] == sid for n in nuevos):
                    nuevos.append({'id': sid, 'n': (('BAJO ' if rol == 'bajo' else 'LÍNEA ') + nombre.upper())[:20], 'b': enc(x)})
                figs[kk] = figs[kk][:10] + [''] * (10 - len(figs[kk][:10])) + [sid]
                figs[kk][0], figs[kk][1] = 'tuvoz', 0
                _, sdv, wv = distancias(rol, h)
                elegidos[kk] = {'sonido': 'nuevo · ' + nuevos[-1]['n'], 'parecido': round(float(np.clip(1 - d_nuevo / (np.median(distancias(rol, h)[0]) + 1e-9), 0, 1)) * 100)}

    # recortes del propio track: el golpe o la nota más limpia de cada instrumento (promedio de varios). Se usa si se parece más que el sonido del Lienzo
    aviso('recortando los sonidos del track', 85)
    import timbre, escucha as ES
    muestras = {}   # clave de figura → (audio a 44100, f0)
    def golpe_de(kk, m):
        rol = m['rol']; tiempos = np.asarray(m.get('tiempos') or [])
        if not len(tiempos): return None, 0, 0
        if rol in ('kick', 'clap', 'hats', 'perc'):
            hasta = m.get('hasta'); tope = {'kick': .45, 'clap': .4, 'hats': .16, 'perc': .3}[rol]
            largos = [float(np.clip((hasta[hasta > t + .03][0] - t - .006) if hasta is not None and np.any(hasta > t + .03) else tope, .05, tope)) for t in tiempos]
            otros = [r for r in ('kick', 'clap', 'hats', 'perc') if r != rol]
            ix = np.clip((tiempos * SR / 256).astype(int), 0, len(G[rol]) - 1)
            peso = G[rol][ix] / (sum(G[r][ix] for r in otros) + .05 * (G[rol].max() + 1e-9))
            x, cons = ES.recorte(m['fuente'], tiempos, largos, peso, grave=(rol == 'kick'))
            if x is not None and (rol == 'kick' or (rol == 'clap' and len(x) < .15 * SR)):
                # el golpe se corta antes del siguiente; el kick recupera su cola grave y un clap muy cortado su cuerpo (debajo de los hats)
                lt = tope if rol == 'kick' else .25
                xl, _ = ES.recorte(m['fuente'], tiempos, [lt] * len(tiempos), peso); x = ES.con_cola(x, xl, 180 if rol == 'kick' else 3500)
            return x, 0, cons
        ns = notas['bajo' if rol == 'bajo' else 'resto'] if rol in ('bajo', 'linea') else []
        def dentro(t): return any(barras[segs[i][0]] <= t < (barras[segs[i][1]] if segs[i][1] < len(barras) else dur) for i in m['secs'])
        ns = [n for n in ns if dentro(n[0]) and n[1] - n[0] >= .1]
        if not ns: return None, 0, 0
        moda = collections.Counter(n[2] for n in ns).most_common(1)[0][0]
        sel = [n for n in ns if n[2] == moda]
        sig = sorted(n[0] for n in ns)
        # el bajo dura lo que dura su nota (aunque otra nota más débil empiece encima): un bajo sostenido no queda en un golpecito
        largos = [min(n[1] - n[0], .6) if rol == 'bajo' else min(n[1] - n[0], .9, next((q - n[0] - .005 for q in sig if q > n[0] + .05), .9)) for n in sel]
        x, cons = ES.recorte(pistas[pista_de[rol]], [n[0] for n in sel], largos, [n[3] for n in sel])
        return x, (ES.f0_de(x) if x is not None else 0), cons
    BANCO_BR = []
    for kk, m in list(meta.items()):
        if kk not in figs or m['rol'] == 'voz': continue
        try:
            x, f0, cons = golpe_de(kk, m)
        except Exception:
            x, f0, cons = None, 0, 0
        if x is None or len(x) < 1500:
            if os.environ.get("TRADUCTOR_DEBUG"): print("[debug] sin recorte", kk, flush=True)
            continue
        hs = timbre.huella(x, m['rol']); h = m.get('h')
        par_s = None
        if hs is not None and h is not None and m['rol'] in catalogo()['roles']:
            d, sd, w = distancias(m['rol'], h); ds = float(np.sqrt((((hs - h) / sd) ** 2 * w).sum() / w.sum()))
            par_s = round(float(np.clip(1 - ds / (np.median(d) + 1e-9), 0, 1)) * 100)
        par_c = elegidos.get(kk, {}).get('parecido') or 0
        if os.environ.get("TRADUCTOR_DEBUG"): print("[debug] recorte", kk, "constancia", round(cons, 2), "parecido recorte", par_s, "lienzo", par_c, "largo", round(len(x) / SR, 2), flush=True)
        DIAG.setdefault('recortes', {})[kk] = {'constancia': round(float(cons), 2), 'largo': round(len(x) / SR, 2)}
        nom_rol = {'kick': 'KICK', 'clap': 'CLAP', 'hats': 'HATS', 'perc': 'PERC', 'bajo': 'BAJO', 'linea': 'LÍNEA'}.get(m['rol'], kk.upper()) + ('2' if kk.endswith('2') else '')
        if cons < (.3 if m['rol'] == 'kick' else .55):
            if cons >= .35: BANCO_BR.append({'id': 's' + base + kk[:3], 'n': (nom_rol + ' ' + nombre.upper())[:20], 'b': enc(ES.para_lienzo(x)), 'c': 1, 'r': 44100, 'f0': round(float(f0), 2)})   # no sirve para la canción, pero se puede escuchar en el BANCO 2
            continue   # los golpes no se parecen entre sí: el recorte trae mucho de otros instrumentos → queda el sonido del Lienzo (el kick se mide en sus graves: casi siempre sirve)
        sid = 's' + base + kk[:3]
        nuevos = [n for n in nuevos if n['id'] != sid]
        nuevos.append({'id': sid, 'n': (nom_rol + ' ' + nombre.upper())[:20], 'b': enc(ES.para_lienzo(x)), 'c': 1, 'r': 44100, 'f0': round(float(f0), 2)})
        figs[kk] = figs[kk][:10] + [''] * (10 - len(figs[kk][:10])) + [sid]
        figs[kk][0], figs[kk][1] = 'tuvoz', 0
        muestras[kk] = [x, f0]
        elegidos[kk] = {'sonido': 'recorte del track', 'parecido': round(cons * 100), 'muestra': True}   # en un recorte el % es qué tan limpio salió
    giro0 = segs[max(range(len(segs)), key=lambda i: (segs[i][1] - segs[i][0]) * E['total'][i])][0]   # todas las frases cuentan sus vueltas desde el mismo compás: quedan alineadas entre sí
    # bajo: la frase entera con sus notas reales. Cada nota principal es un recorte propio (suena tal cual, sin estirarla)
    try:
        kb = [k for k in ('b', 'b2') if k in meta and k in figs]
        fb = frase_bajo(pistas['bajo'], steps, fase, segs, sorted({i for k in kb for i in meta[k]['secs']}), giro0) if (kb and metodo != 'filtros') else None
        if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] frase bajo', fb and {q: fb[q] for q in ('L', 'giro', 'acierto', 'filas')}, flush=True)
        if fb:
            secs_b = sorted({i for k in kb for i in meta[k]['secs']} | {i for i in range(len(segs)) if E['bajo'][i] >= .35 * total_energia['bajo']}); vol_b = figs[kb[0]][4]; xb, yb = figs[kb[0]][5], figs[kb[0]][6]
            peso = collections.Counter()
            for fila in fb['filas']:
                for k, (m, tau, v) in fila.items(): peso[m] += v
            centros = []
            for m, _ in peso.most_common():
                if len(centros) < 3 and all(abs(m - c) > 2 for c in centros): centros.append(m)
            hechas = []
            for ci, c in enumerate(centros):
                es = [e_ for e_ in fb['notas'] if e_[2] == c]
                x = corte_bajo(pistas['bajo'], [e_[6] for e_ in es], [e_[5] for e_ in es])
                if x is None: continue
                mias = {m for m in peso if min(centros, key=lambda q: abs(q - m)) == c}
                f0 = 0. if mias == {c} else float(440. * 2 ** ((c - 69) / 12))
                ref = ES.raiz_lienzo(f0, key_lienzo(pc)) if f0 else None
                vmax = max([v for fila in fb['filas'] for k, (m, tau, v) in fila.items() if m in mias] or [1.])
                filas = []
                for fila in fb['filas']:
                    toks = []
                    for k in sorted(fila):
                        m, tau, v = fila[k]
                        if m not in mias: continue
                        vv = float(np.clip(v / vmax, .3, 1)); vt = '1' if vv >= .95 else f'{vv:.2f}'
                        nt_ = str(int(m - ref)) if ref is not None else ''; tt = f'{np.clip(tau, -.45, .45):.2f}' if abs(tau) >= .06 else ''
                        toks.append(f'{k}/{vt}/{nt_}/{tt}'.rstrip('/'))
                    filas.append(' '.join(toks))
                if not any(filas): continue
                hechas.append((('b', 'b2', 'b3')[len(hechas)], x, f0, '|'.join(filas) if fb['L'] > 1 else filas[0]))
            if hechas:
                DIAG['bajo_frase'] = {'compases': fb['L'], 'acierto': fb['acierto'], 'filas': [{str(k): int(v[0]) for k, v in sorted(f_.items())} for f_ in fb['filas']]}
                for k in kb:
                    figs.pop(k, None); meta.pop(k, None); muestras.pop(k, None); elegidos.pop(k, None); esc = [[q for q in e if q != k] for e in esc]
                nuevos = [n for n in nuevos if n['id'] not in ('s' + base + 'b', 's' + base + 'b2', 's' + base + 'b3')]
                for qi, (kk, x, f0, patron) in enumerate(hechas):
                    sid = 's' + base + kk
                    nuevos.append({'id': sid, 'n': ('BAJO' + ('' if qi == 0 else str(qi + 1)) + ' ' + nombre.upper())[:20], 'b': enc(ES.para_lienzo(x)), 'c': 1, 'r': 44100, 'f0': round(f0, 2)})
                    figs[kk] = ['tuvoz', 0, 5, 0, vol_b, round(xb + .12 * qi, 2), round(yb - .12 * qi, 2), patron, fb['L'], '', sid]
                    meta[kk] = {'rol': 'bajo', 'secs': secs_b, 'base': sorted({int(q.split('/')[0]) for q in patron.replace('|', ' ').split()}), 'hecho': True, 'giro': fb['giro']}
                    muestras[kk] = [x, f0]; elegidos[kk] = {'sonido': 'recorte del track', 'parecido': round(fb['acierto'] * 100), 'muestra': True}
                    for i in secs_b: esc[i].append(kk)
    except Exception as e:
        if os.environ.get('TRADUCTOR_DEBUG'): import traceback; traceback.print_exc()
    # melodía/acordes y voz: si la pista va en vueltas, cada vuelta es un compás real del track, entero (suena tal cual)
    con_bucles = set()
    BANCO_X = list(BANCO_BR)   # recortes del track que la canción ya no usa: igual viajan, para el BANCO 2 del Lienzo
    CRUCE = 150   # Hz: debajo, el kick golpe a golpe; encima, la batería entera tal cual (hats, clap, percusión, con su swing)
    if metodo != 'filtros' and 'bateria' in pistas:
        pistas['bateria_arriba'] = sosfiltfilt(butter(4, CRUCE, 'highpass', fs=SR, output='sos'), pistas['bateria'])
        if 'bateria' in ESTEREO: ESTEREO['bateria_arriba'] = sosfiltfilt(butter(4, CRUCE, 'highpass', fs=SR, output='sos'), ESTEREO['bateria'], axis=-1)
        E['bateria_arriba'] = [rms(pistas['bateria_arriba'][int(barras[a] * SR):int((barras[b] if b < len(barras) else dur) * SR)]) for a, b in segs]
        total_energia['bateria_arriba'] = max(max(E['bateria_arriba']), 1e-9)
    # (clave, rol, pista, vueltas de hasta, sonidos como máximo, nombre, x, y)
    for clave, rol_, pista_, tope, cupo, nomb, px, py in (('bt', 'arriba', 'bateria_arriba', 2, 7, 'BATERÍA', .62, .02), ('bj', 'bajo', 'bajo', 4, 8, 'BAJO', -.06, .72), ('ln', 'linea', 'resto', 4, 16, 'MÚSICA', -.3, -.48), ('vz', 'voz', 'voz', 4, 12, 'VOZ', .5, -.68)):
        try:
            if pista_ not in pistas or metodo == 'filtros' or rms(pistas[pista_]) < .025 * (rms(y) + 1e-9): continue
            secs_ = [i for i in range(len(segs)) if E[pista_][i] >= .12 * total_energia[pista_]]
            if not secs_: continue
            ve = vueltas_escenas(pistas[pista_], steps, fase, segs, secs_, tope, cupo)
            if os.environ.get('TRADUCTOR_DEBUG'): print('[debug] vueltas por escena', pista_, ve and (len(ve['sonidos']), {i: (p_['P'], p_['filas'], p_['fin']) for i, p_ in ve['escenas'].items()}), flush=True)
            if not ve: continue
            # sonidos (un compás real cada uno, en estéreo si se puede)
            sids = []
            for qi, bar in enumerate(ve['sonidos']):
                a, z = ve['t'](bar); a0 = int(max(0, a - .004) * SR); a1 = a0 + int(min(z - a + .016, 2.95) * SR); x = np.array(pistas[pista_][a0:a1], dtype=np.float32)
                n_ = len(x); q_ = np.arange(n_); fade = np.minimum(1, np.minimum(q_ / (.006 * SR), (n_ - q_) / (.014 * SR))); x = x * fade
                xs = np.array(ESTEREO[pista_][:, a0:a1], dtype=np.float32) * fade if pista_ in ESTEREO and ESTEREO[pista_].shape[1] >= a1 else None
                pk = (np.max(np.abs(xs)) if xs is not None else np.max(np.abs(x))) + 1e-9
                x = x / pk * .9; xs = xs / pk * .9 if xs is not None else None
                sid = 's' + base + clave + str(qi)
                nv = {'id': sid, 'n': (nomb + ' ' + str(qi + 1) + ' ' + nombre.upper())[:20], 'b': enc(ES.para_lienzo(x)), 'c': 1, 'r': 44100, 'f0': 0, 'k': 'compas', 'nb': 1, 'bpm': round(240 / (z - a), 3)}
                if xs is not None: nv.update(b=enc2(xs[0], xs[1]), s=2)
                sids.append((sid, nv, x))
            ks = [k for k in figs if meta.get(k, {}).get('rol') == rol_ or (rol_ == 'arriba' and meta.get(k, {}).get('rol') in ('clap', 'hats', 'perc'))]
            vol_ = figs[ks[0]][4] if (ks and rol_ != 'arriba') else .5
            if rol_ == 'arriba':   # la batería entera reemplaza al clap, los hats y la percusión golpe a golpe; el kick queda solo con su cuerpo
                DIAG['pasos_detectados'] = {meta[k]['rol']: figs[k][7] for k in ks if k in meta}
                if 'k' in muestras and len(figs.get('k', [])) > 10:
                    BANCO_X.append({'id': 's' + base + 'kf', 'n': 'KICK ENTERO', 'b': enc(ES.para_lienzo(muestras['k'][0])), 'c': 1, 'r': 44100, 'f0': 0})
                    xk = sosfiltfilt(butter(4, CRUCE, 'lowpass', fs=SR, output='sos'), muestras['k'][0]); xk = xk / (np.max(np.abs(xk)) + 1e-9) * .9
                    muestras['k'][0] = xk
                    for n_ in nuevos:
                        if n_['id'] == figs['k'][10]: n_['b'] = enc(ES.para_lienzo(xk))
            for k in ks:
                figs.pop(k, None); meta.pop(k, None); muestras.pop(k, None); elegidos.pop(k, None); esc = [[q for q in e if q != k] for e in esc]
            pref = 's' + base + clave
            fuera = lambda n: (clave == 'ln' and n['id'].startswith('s' + base + 'l')) or (clave == 'bj' and n['id'] in ('s' + base + 'b', 's' + base + 'b2', 's' + base + 'b3'))
            BANCO_X += [n for n in nuevos if fuera(n)]
            nuevos = [n for n in nuevos if not (n['id'].startswith(pref) or fuera(n))]
            # figuras: una por (sonido, dibujo de vueltas, transición); la misma combinación en varias escenas es la misma figura
            combos = {}; usados = set()
            for i, pl in sorted(ve['escenas'].items()):
                P = pl['P']; pre = 'EN:' if pl['fin'] is not None else 'E:'
                for sn in sorted({f_ for f_ in pl['filas'] if f_ is not None}):
                    pat = pre + '|'.join('0/1' if f_ == sn else '' for f_ in pl['filas']) if P > 1 else pre + '0/1'
                    combos.setdefault((sn, pat, P), []).append(i)
                if pl['fin'] is not None: combos.setdefault((pl['fin'], 'EF:0/1', 1), []).append(i)
            orden = sorted(combos.items(), key=lambda kv: (kv[0][1].startswith('EF'), -len(kv[1]), kv[0][0]))
            for ci, ((sn, pat, P), escs) in enumerate(orden):
                kk = clave + format(ci, 'x'); sid, nv, x = sids[sn]
                if sid not in usados: usados.add(sid); nuevos.append(nv)
                figs[kk] = ['tuvoz', 0, 5, 0, vol_, round(px + .06 * (ci % 6), 2), round(py + .06 * (ci // 6), 2), pat, P, '', sid]
                meta[kk] = {'rol': rol_, 'secs': escs, 'base': [0], 'hecho': True, 'giro': 0}
                muestras[kk] = [x, 0]; elegidos[kk] = {'sonido': 'transición del track' if pat.startswith('EF') else 'compás entero del track', 'parecido': round(ve['parecido'] * 100), 'muestra': True}
                for i in escs: esc[i].append(kk)
            con_bucles.add(pista_)
            if rol_ in ('bajo', 'linea', 'voz'):
                cands = [i for i, pl in ve['escenas'].items() if pl['P'] >= 2 and segs[i][1] - segs[i][0] >= 4]
                if cands:
                    i = max(cands, key=lambda i: E[pista_][i]); a0_, a1_ = segs[i]
                    ini = max(range(a0_, a1_ - 2, 2), key=lambda b: rms(pistas[pista_][int((ve['t'](b)[0] or 0) * SR):int((ve['t'](b + 1)[1] or 0) * SR)]) if ve['t'](b)[0] is not None and ve['t'](b + 1)[1] is not None else -1)
                    a, _ = ve['t'](ini); _, z = ve['t'](ini + 1)
                    if a is not None and z is not None and z - a < 5.5:
                        b0 = int(max(0, a - .004) * SR); b1 = b0 + int((z - a + .016) * SR); xf = np.array(pistas[pista_][b0:b1], dtype=np.float32); nf_ = len(xf); qf = np.arange(nf_)
                        fd = np.minimum(1, np.minimum(qf / (.006 * SR), (nf_ - qf) / (.014 * SR))); xf = xf * fd
                        xsf = np.array(ESTEREO[pista_][:, b0:b1], dtype=np.float32) * fd if pista_ in ESTEREO and ESTEREO[pista_].shape[1] >= b1 else None
                        pkf = (np.max(np.abs(xsf)) if xsf is not None else np.max(np.abs(xf))) + 1e-9
                        nvf = {'id': 's' + base + clave + 'f2', 'n': nomb + ' · 2 COMPASES', 'b': enc(ES.para_lienzo(xf / pkf * .9)), 'c': 1, 'r': 44100, 'f0': 0, 'k': 'compas', 'nb': 2, 'bpm': round(480 / (z - a), 3)}
                        if xsf is not None: nvf.update(b=enc2(xsf[0] / pkf * .9, xsf[1] / pkf * .9), s=2)
                        BANCO_X.append(nvf)
            DIAG.setdefault('vueltas', {})[pista_] = {'sonidos': len(sids), 'figuras': len(orden), 'transiciones': sum(1 for p_ in ve['escenas'].values() if p_['fin'] is not None)}
        except Exception:
            if os.environ.get('TRADUCTOR_DEBUG'): import traceback; traceback.print_exc()
    # voz: un pedazo de la frase más fuerte, una vez por compás donde canta
    if 'vz' in figs and 'vz' in meta and not meta['vz'].get('hecho') and rms(pistas['voz']) > .01:
        m = meta['vz']; mejor = None
        for i in m['secs']:
            for bar in range(segs[i][0], segs[i][1]):
                a_ = int(barras[bar] * SR); b_ = int((barras[bar + 1] if bar + 1 < len(barras) else dur) * SR)
                e = rms(pistas['voz'][a_:b_])
                if mejor is None or e > mejor[0]: mejor = (e, bar)
        if mejor:
            bar = mejor[1]; k0 = min(m['base']) if m['base'] else 0; j = fase * 4 + bar * 16 + k0
            if j < len(steps):
                t0 = steps[j]; t1 = barras[bar + 1] if bar + 1 < len(barras) else t0 + 2
                x = np.array(pistas['voz'][int(t0 * SR):int(min(t1, t0 + 2.9) * SR)])
                if len(x) > SR * .3:
                    x = x * np.minimum(1, np.minimum(np.arange(len(x)) / 64, (len(x) - np.arange(len(x))) / (.05 * SR)))
                    sid = 's' + base + 'vz'
                    nuevos.append({'id': sid, 'n': ('VOZ ' + nombre.upper())[:20], 'b': enc(ES.para_lienzo(x)), 'c': 1, 'r': 44100, 'f0': 0})
                    figs['vz'] = ['tuvoz', 0, 5, 0, figs['vz'][4], figs['vz'][5], figs['vz'][6], str(k0), 1, figs['vz'][9] if len(figs['vz']) > 9 else '', sid]
                    meta['vz']['base'] = [k0]; muestras['vz'] = [x, 0]
                    elegidos['vz'] = {'sonido': 'recorte de la voz', 'parecido': None, 'muestra': True}

    # colchón armónico y efectos de arreglo
    for i, s in enumerate(segs):
        if 'resto' not in con_bucles and E['resto'][i] > .3 * total_energia['resto'] and E['bateria'][i] < .55 * total_energia['bateria']:
            figs.setdefault('pd', ['pad', 6, 5, 0, .38, .45, -.68, '0']); esc[i].append('pd')
    if 'INTRO' in nom and not esc[0]:
        figs.setdefault('dr', ['drone', 3, 5, 0, .32, .05, .86]); esc[0].append('dr')
    for i in range(len(segs) - 1):
        if nom[i + 1].startswith('DROP'):
            figs.setdefault('rs', ['riser', 17, 5, 0, .42, -.45, .4, '0', 4]); esc[i].append('rs')
            figs.setdefault('im', ['impacto', 0, 5, 0, .5, .36, .36, '0|||||||', 8]); esc[i + 1].append('im')
    # detalle de cada paso: fuerza y corrimiento (batería) y nota exacta (bajo y línea)
    aviso('midiendo acentos, corrimientos y notas', 90)
    bat_det, bias = {}, []
    for kk, m in meta.items():
        if kk not in figs or m.get('hecho'): continue
        rol = m['rol']
        fu, co = detalle_pasos(G[rol], steps, fase, segs, m['secs'], m['base'], umbrales.get(rol) if (umbrales and rol in umbrales) else None)
        bat_det[kk] = [fu, co]; bias += list(co.values())
    b0 = float(np.median(bias)) if bias else 0   # el retraso fijo de la medición no es groove: se descuenta
    curva_b = None
    for kk, (fu, co) in bat_det.items():
        m = meta[kk]; rol = m['rol']; co = {k: v - b0 for k, v in co.items()}
        nt, ref = {}, None
        if rol in ('bajo', 'linea'):
            if rol == 'bajo':
                if curva_b is None: curva_b = altura_bajo(pistas['bajo'])
                nt = notas_pasos(steps, fase, segs, m['secs'], m['base'], curva=curva_b)
                if not nt: nt = notas_pasos(steps, fase, segs, m['secs'], m['base'], notas=notas['bajo'])
            else:
                nt = notas_pasos(steps, fase, segs, m['secs'], m['base'], notas=notas['resto'])
            if os.environ.get("TRADUCTOR_DEBUG"): print("[debug] notas", kk, nt, flush=True)
            if rol == 'linea' and nt and len(set(nt.values())) == 1: nt = {}   # misma nota siempre: es el acorde o el tono del sonido, no una melodía
            if kk in muestras:
                if nt and muestras[kk][1]: ref = ES.raiz_lienzo(muestras[kk][1], key_lienzo(pc))   # la tónica donde el Lienzo pone el recorte
                else: nt = {}; muestras[kk][1] = 0   # sin melodía: el recorte suena tal cual, en su altura real
            if not nt and not (kk in muestras and not muestras[kk][1]):   # sin melodía medida: la tónica fija (si no, el Lienzo la mueve según dónde está la figura)
                nt = {k: 0 for k in m['base']}; ref = 0
            if nt and ref is None:   # referencia: la tónica de la canción más cerca de donde suena la línea
                med = float(np.median(list(nt.values())))
                ref = min((pc + 12 * o for o in range(0, 10)), key=lambda r_: abs(r_ - med))
        figs[kk][7] = pasos_con_detalle(figs[kk][7], fu, co, nt, ref)

    for n_ in nuevos:   # el tono final de cada recorte (0 = suena tal cual)
        for kk, (x, f0) in muestras.items():
            if len(figs.get(kk, [])) > 10 and figs[kk][10] == n_['id'] and n_.get('c'): n_['f0'] = round(float(f0), 2)

    # tope del Lienzo: 20 figuras por escena. Si una escena se pasa, salen primero las transiciones y lo que menos escenas ocupa
    uso = collections.Counter(k for e in esc for k in e); quita = set()
    prio = lambda k: (str(figs[k][7]).startswith('EF:'), meta.get(k, {}).get('rol') == 'voz', -uso[k])
    for i, e in enumerate(esc):
        e = list(dict.fromkeys(q for q in e if q in figs)); esc[i] = e
        if len(e) > MAXF:
            sobra = sorted(e, key=prio)[MAXF:]; esc[i] = [q for q in e if q not in sobra]
    for kk in [k for k in figs if not any(k in e for e in esc)]:
        figs.pop(kk, None); muestras.pop(kk, None)
    for kk, m_ in meta.items():
        if kk in figs: m_['secs'] = [i for i in m_['secs'] if kk in esc[i]] if m_.get('hecho') else m_['secs']

    # escucharse: tocar la traducción como el Lienzo, compararla con la original y ajustar el volumen de cada recorte
    aviso('escuchando la traducción y comparándola con la original', 93)
    parecido_total = None; mezcla_t = None
    try:
        partes = {}
        for kk, (x, f0) in muestras.items():
            if kk not in figs: continue
            secs = [i for i, e in enumerate(esc) if kk in e]
            partes[kk] = ES.tocar_figura(figs[kk], ES.nivel_lienzo(x), steps, fase, segs, secs, len(y), f0, key_lienzo(pc), meta.get(kk, {}).get('giro', 0))
        if partes:
            fam_de = {k: {'kick': 'bateria', 'clap': 'bateria', 'hats': 'bateria', 'perc': 'bateria', 'bajo': 'bajo', 'linea': 'resto', 'voz': 'voz', 'arriba': 'bateria'}.get(meta.get(k, {}).get('rol')) for k in partes}
            if metodo != 'filtros' and all(fam_de.values()):
                gan, parecido_total, mezcla_t = ES.ajustar_familias(y, pistas, partes, fam_de, {k: {'kick': (25, 160), 'clap': (700, 5000), 'hats': (5000, 16000), 'perc': (250, 4000), 'arriba': (CRUCE, 16000)}.get(meta.get(k, {}).get('rol'), (20, 16000)) for k in partes})
            else:
                gan, parecido_total, mezcla_t = ES.ajustar(y, partes)
            # mapa de error: cuánto se parece cada familia a su pista, escena por escena
            if metodo != 'filtros':
                fam = {'bateria': ('kick', 'clap', 'hats', 'perc', 'arriba'), 'bajo': ('bajo',), 'resto': ('linea',), 'voz': ('voz',)}
                mapa = {}
                for pf, roles in fam.items():
                    ks_ = [k for k in partes if meta.get(k, {}).get('rol') in roles and k in gan]
                    fila_ = []
                    mz = sum(partes[k] * gan[k] for k in ks_) if ks_ else np.zeros_like(y)
                    if rms(pistas[pf]) < .03 * (rms(y) + 1e-9): mapa[pf] = [None] * len(segs); continue   # la canción no la tiene
                    for i in range(len(segs)):
                        a_ = int(barras[segs[i][0]] * SR); b_ = int((barras[segs[i][1]] if segs[i][1] < len(barras) else dur) * SR)
                        if rms(pistas[pf][a_:b_]) < .12 * (rms(pistas[pf]) + 1e-9): fila_.append(None); continue   # aquí casi no suena
                        fila_.append(ES.parecido(pistas[pf][a_:b_], mz[a_:b_]) if np.any(mz[a_:b_]) else 0)
                    mapa[pf] = fila_
                    if os.environ.get('TRADUCTOR_DEBUG') and ks_:
                        print('[debug] familia', pf, len(ks_), 'figuras · nivel', round(rms(mz) / (rms(pistas[pf]) + 1e-9), 2), '· parecido', ES.parecido(pistas[pf], mz), '· por escena', fila_, flush=True)
                DIAG['mapa'] = mapa
            gmax = max(gan.values()) if gan else 0
            if gmax > 0:
                for kk, g in gan.items():   # el Lienzo: ganancia = vol^1.5 → vol = ganancia^(2/3)
                    figs[kk][4] = round(float(np.clip((g / gmax) ** (2 / 3), .03, 1.6)), 3)   # sin piso alto: una voz muy baja en el track queda baja en el Lienzo
            del partes
    except Exception as e:
        aviso('no pude escuchar la traducción (' + type(e).__name__ + ')', 93)

    if False:
        uso = collections.Counter(k for e in esc for k in e)
        quedan = set(sorted(figs, key=lambda k: -uso[k])[:MAXF])
        figs = {k: v for k, v in figs.items() if k in quedan}
        esc = [[k for k in e if k in quedan] for e in esc]
    usados = {f[10] for f in figs.values() if f[0] == 'tuvoz' and len(f) > 10}
    extra = {}
    for n_ in BANCO_X + nuevos:   # BANCO 2: golpes y compases del track que la canción no usa, para escucharlos y elegir en el Lienzo
        if n_.get('c') and n_['id'] not in usados and n_['id'] not in extra: extra[n_['id']] = n_
    nuevos = [n for n in nuevos if n['id'] in usados] + list(extra.values())
    import hashlib
    cambio = {}
    for n_ in nuevos:
        h_ = hashlib.md5(n_['b'].encode()).hexdigest(); h3 = ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[int(h_[q:q + 2], 16) % 36] for q in (0, 2, 4))
        nid = ('s' + base[:7] + n_['id'][len('s' + base):][:3] + h3)[:15]; cambio[n_['id']] = nid; n_['id'] = nid
    for f_ in figs.values():
        if f_[0] == 'tuvoz' and len(f_) > 10 and f_[10] in cambio: f_[10] = cambio[f_[10]]
    etiquetar(nuevos, nombre)

    # suelo: el más parecido en tempo y swing
    sw = float(np.clip(np.mean(sw_tot) if sw_tot else 0, 0, .4))
    def costo(k):
        bpm, s = SUELOS[k]; t = tempo
        d = min(abs(bpm - t), abs(bpm - t * 2), abs(bpm - t / 2))
        return d / max(t, 1) * 100 + abs(s - sw) * 40
    su = min(SUELOS, key=costo)

    aviso('listo', 100)
    pq = {'formato': 'lienzo-paquete', 'v': 1,
          'origen': 'traducido de "' + archivo + '" con el Traductor (' + metodo + '): groove, tempo, tono y estructura; sonidos propios',
          'cancion': {'n': nombre.upper()[:20], 'g': SUELO_NOM[su], 'su': su, 'bpm': round(float(tempo), 1), 'key': key_lienzo(pc), 'maj': bool(mayor),
                      'f': figs, 'esc': [' '.join(dict.fromkeys(e)) for e in esc], 'nom': nom, 'len': lens},
          'instrumentos': nuevos}
    # diagnóstico: lo que midió, para revisar con datos reales (el Lienzo lo ignora)
    try:
        st0 = float(np.median(np.diff(steps)))
        DIAG.update(version='1.14', tempo=round(float(tempo), 2), duracion=round(dur, 1), tono=NOMBRES_ES[pc] + (' mayor' if mayor else ' menor'),
                    parecido=parecido_total, compases=len(barras), paso_s=round(st0, 4))
        dd = {}
        for kk, m in meta.items():
            if kk not in figs: continue
            r = m['rol']; e = G.get(r)
            if e is None or not m['secs']: continue
            Ms, Ds = [], []
            for i in m['secs']:
                M_, D_ = matriz(e, steps, fase, segs[i][0], segs[i][1]); Ms.append(M_); Ds.append(D_)
            M_ = np.concatenate(Ms); D_ = np.concatenate(Ds); h = M_ >= .35 * (M_.max() + 1e-9)
            dd[kk] = {'rol': r, 'golpes_por_paso': [round(float(h[:, k].mean()), 2) for k in range(16)],
                      'desvio_por_paso': [round(float(np.median(D_[h[:, k], k])), 2) if h[:, k].any() else None for k in range(16)],
                      'pasos': figs[kk][7], 'sonido': elegidos.get(kk, {}).get('sonido', figs[kk][0])}
        DIAG['instrumentos'] = dd
        pq['diagnostico'] = DIAG
    except Exception as e:
        pq['diagnostico'] = {'error': str(e)}
    # audio para escuchar la traducción al lado de la original (dentro del Traductor)
    audio = None
    try:
        import tempfile, soundfile as sf
        d_ = tempfile.mkdtemp(prefix='traductor_')
        a22 = lambda x: librosa.resample(np.asarray(x, dtype=np.float32), orig_sr=SR, target_sr=22050)
        o_ = a22(y); o_ = o_ / (np.max(np.abs(o_)) + 1e-9) * .9; sf.write(os.path.join(d_, 'orig.wav'), o_, 22050, subtype='PCM_16')
        if mezcla_t is not None:
            t_ = a22(mezcla_t); t_ = t_ / (np.max(np.abs(t_)) + 1e-9) * .9; sf.write(os.path.join(d_, 'trad.wav'), t_, 22050, subtype='PCM_16')
            audio = {'dir': d_, 'suenan': [k for k in muestras if k in figs]}
    except Exception:
        audio = None
    resumen = {'nombre': nombre, 'duracion': round(dur, 1), 'tempo': tempo, 'suelo': SUELO_NOM[su], 'tempo_suelo': SUELOS[su][0],
               'swing': round(sw, 2), 'parecido': parecido_total, 'pulso': pulso_de, 'bateria': bateria_de, 'tono': NOMBRES_ES[pc] + (' mayor' if mayor else ' menor'), 'metodo': metodo,
               'escenas': [{'n': nom[i], 'compases': segs[i][1] - segs[i][0], 'largo': lens[i],
                            'desde': round(float(barras[segs[i][0]]), 1), 'energia': round(E['total'][i] / total_energia['total'], 2),
                            'figuras': len(set(esc[i]))} for i in range(len(segs))],
               'instrumentos': [{'k': k, 'tipo': f[0], 'nuevo': f[0] == 'tuvoz', 'pasos': f[7] if len(f) > 7 else '',
                                 'sonido': elegidos.get(k, {}).get('sonido', f[0]), 'parecido': elegidos.get(k, {}).get('parecido'),
                                 'escenas': sum(1 for e in esc if k in e), 'muestra': bool(elegidos.get(k, {}).get('muestra')), 'rol': meta.get(k, {}).get('rol', f[0])} for k, f in figs.items()],
               'mapa': DIAG.get('mapa'),
               'sonidos_nuevos': [n['n'] for n in nuevos], 'audio': audio}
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
