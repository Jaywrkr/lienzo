"""Huella de timbre: la misma medida para los sonidos del Lienzo y para los golpes y notas de un track.
Así el Traductor elige el sonido del Lienzo que más se parece a lo que suena, no solo por su papel."""
import numpy as np
import librosa
from scipy.signal import butter, sosfiltfilt

SR = 44100
BANDAS = [20, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000]

# qué sonidos del Lienzo pueden hacer cada papel (todos aceptan pasos)
ROLES = {
    'kick': 'kick ktechno krumble khouse kminimal kclasico kduro bombo surdo taiko latido',
    'clap': 'palmada clap808 clapgrande palmas clapgate clapseco palmasflam claptrap clapsnare chasquido snarebreak gated80 tr909',
    'hats': 'hat tr909 shaker pandereta ride crash maracas guira guacharaca tamburello castanuelas',
    'perc': 'perc rimshot cencerro tom claves conga bongo timbales djembe darbuka tabla agogo cajon cununo madera bambu metal vidrio piedra talkingdrum dhol bodhran logdrum gong campana cuica',
    'bajo': 'sub moog sh101 reese wobble tr808 bajo80 fretless dub slap super didgeridoo',
    'linea': ('stab bleep zap prophet dx7 arpegiador piano rhodes clavinet organo hammond super synthwave rave garage psy campana '
              'kalimba marimba marimbae flauta sitar koto oud erhu guzheng kora ney bansuri steel handpan saxo trompeta metales '
              'armonica llorona surf funkgtr skank mandolina charango shamisen quena rondador pingullo zampona gaita shakuhachi tinwhistle hoover sirena'),
    'pad': 'pad cuerdas drone acorde tanpura vocoder vozcoro fisarmonica bandoneon zampogna',
    'voz': 'voz vozji vozgrito vozopera vozulula vozlamento vozscat vozcoro vozyeah speak talkbox grito',
}
ROLES = {k: v.split() for k, v in ROLES.items()}
TONALES = {'bajo', 'linea', 'pad', 'voz'}
# nombres de cada medida (el orden importa: catálogo y track usan el mismo)
NOMBRES = (['ataque', 'cola', 'centro', 'corte', 'plano', 'armonico', 'tono'] + [f'b{i}' for i in range(len(BANDAS) - 1)] +
           [f'c{i}' for i in range(7)] + [f'm{i}' for i in range(1, 13)] + ['centro_rel', 'corte_rel'] +
           [f'h{i}' for i in range(2, 9)] + ['impar'])


# cada papel se escucha en su zona: así el hat que suena encima no ensucia la huella del kick
FILTRO = {'kick': (None, 1500), 'clap': (400, 9000), 'hats': (4000, None), 'perc': (150, 6000)}


def filtrar(x, rol):
    lo, hi = FILTRO.get(rol, (None, None))
    if not lo and not hi: return x
    if lo and hi: sos = butter(4, [lo, hi], 'bandpass', fs=SR, output='sos')
    elif hi: sos = butter(4, hi, 'lowpass', fs=SR, output='sos')
    else: sos = butter(4, lo, 'highpass', fs=SR, output='sos')
    return sosfiltfilt(sos, x)


def huella(x, rol):
    """x: audio mono a 44.1 kHz que empieza en el golpe/nota. Devuelve un vector de medidas."""
    x = np.asarray(filtrar(np.asarray(x, dtype=np.float64)[:SR], rol), dtype=np.float32)
    if len(x) < 2048: x = np.pad(x, (0, 2048 - len(x)))
    pk = np.max(np.abs(x))
    if pk <= 1e-6: return None
    x = x / pk
    env = librosa.feature.rms(y=x, frame_length=512, hop_length=128)[0]
    ip = int(np.argmax(env)); t = 128 / SR
    ataque = np.log((ip + 1) * t)
    resto = np.where(env[ip:] < env[ip] * .1)[0]
    cola = np.log(((resto[0] if len(resto) else len(env) - ip) + 1) * t)
    S = np.abs(librosa.stft(x, n_fft=2048, hop_length=512)) + 1e-9
    fr = librosa.fft_frequencies(sr=SR, n_fft=2048)
    w = (S ** 2).sum(0); w = np.where(w > w.max() * 1e-3, w, 0); w = w / (w.sum() + 1e-9)   # pesar por energía: lo que más suena, sin la cola de ruido
    cen = librosa.feature.spectral_centroid(S=S, sr=SR)[0]
    rol = librosa.feature.spectral_rolloff(S=S, sr=SR, roll_percent=.85)[0]
    pla = librosa.feature.spectral_flatness(S=S)[0]
    con = librosa.feature.spectral_contrast(S=S, sr=SR, n_bands=6)
    mf = librosa.feature.mfcc(S=librosa.power_to_db(librosa.feature.melspectrogram(S=S ** 2, sr=SR, n_mels=40)), n_mfcc=13)
    P = (S ** 2).sum(1)
    bandas = np.array([P[(fr >= a) & (fr < b)].sum() for a, b in zip(BANDAS[:-1], BANDAS[1:])])
    bandas = np.log(bandas / (bandas.sum() + 1e-12) + 1e-4)
    H, Pp = librosa.decompose.hpss(S)
    arm = float((H ** 2).sum() / ((H ** 2).sum() + (Pp ** 2).sum() + 1e-12))
    try:
        f0 = librosa.yin(x[:min(len(x), SR // 2)], fmin=35, fmax=1200, sr=SR, frame_length=4096)
        f0 = float(np.median(f0))
    except Exception:
        f0 = 100.0
    c = float(np.dot(cen, w)); r = float(np.dot(rol, w))
    v = [ataque, cola, np.log(c), np.log(r), float(np.dot(pla, w)), arm, np.log(f0)]
    v += list(bandas) + list((con * w).sum(1)) + list((mf[1:13] * w).sum(1))
    v += [np.log(c / f0), np.log(r / f0)]
    # perfil de armónicos respecto a la fundamental: el color del sonido sin importar la nota
    Sm = (S * w).sum(1); amp = []
    for k in range(1, 9):
        fk = k * f0
        if fk > SR / 2 - 100: amp.append(1e-6); continue
        sel = (fr > fk * .97) & (fr < fk * 1.03)
        amp.append(float(Sm[sel].max()) if sel.any() else 1e-6)
    amp = np.array(amp) / (amp[0] + 1e-9)
    v += list(np.log(amp[1:] + 1e-3)) + [float(np.log((amp[2::2].sum() + 1e-3) / (amp[1::2].sum() + 1e-3)))]
    return np.array(v, dtype=np.float32)


# cuánto pesa cada medida al comparar, según el papel
def pesos(rol):
    w = np.ones(len(NOMBRES), dtype=np.float32)
    ix = {n: i for i, n in enumerate(NOMBRES)}
    if rol in TONALES:
        # en lo tonal la nota la pone el Lienzo: comparar el color relativo a la nota, no la altura
        for n in ('tono', 'centro', 'corte') + tuple(f'b{i}' for i in range(9)): w[ix[n]] = .15
        for n in ('centro_rel', 'corte_rel', 'armonico', 'plano'): w[ix[n]] = 2.5
        for i in range(2, 9): w[ix[f'h{i}']] = 1.5
        w[ix['impar']] = 2.0
        for i in range(1, 13): w[ix[f'm{i}']] = .3
        w[ix['cola']] = 2.5; w[ix['ataque']] = 1.5
    else:
        for n in ('centro_rel', 'corte_rel'): w[ix[n]] = .2
        for i in range(2, 9): w[ix[f'h{i}']] = .2
        w[ix['impar']] = .2
        w[ix['tono']] = 2.5 if rol == 'kick' else .6
        if rol in ('kick', 'perc'):                      # en lo grave, el contraste y los MFCC se ensucian con lo que suena encima
            for i in range(7): w[ix[f'c{i}']] = .25
            for i in range(1, 13): w[ix[f'm{i}']] = .35
        w[ix['cola']] = 2.0; w[ix['centro']] = 2.0
        for i in range(9): w[ix[f'b{i}']] = 1.2
    return w


# ---------- plantillas para separar la batería por papel (NMF con plantillas fijas) ----------
NMEL = 96


def espectro_golpe(x):
    """espectro mel (magnitud) de los primeros 90 ms de un golpe"""
    x = np.asarray(x, dtype=np.float32)[:int(SR * .09)]
    if len(x) < 1024: x = np.pad(x, (0, 1024 - len(x)))
    M = librosa.feature.melspectrogram(y=x, sr=SR, n_fft=2048, hop_length=256, n_mels=NMEL, power=1.0)
    v = M.mean(1); return v / (v.sum() + 1e-9)


def separar_bateria(x, plantillas, iters=40, hop=256):
    """activación de cada papel (kick, clap, hats, perc) a lo largo del tiempo, con plantillas fijas"""
    V = librosa.feature.melspectrogram(y=np.asarray(x, dtype=np.float32), sr=SR, n_fft=2048, hop_length=hop, n_mels=NMEL, power=1.0) + 1e-9
    roles = list(plantillas); W = np.concatenate([np.array(plantillas[r]).T for r in roles], 1) + 1e-9
    k = [len(plantillas[r]) for r in roles]
    H = np.full((W.shape[1], V.shape[1]), V.mean() / W.sum(0).mean())
    Wt1 = W.sum(0)[:, None]
    for _ in range(iters):
        H *= (W.T @ (V / (W @ H))) / Wt1
    out, i = {}, 0
    for r, n in zip(roles, k):
        out[r] = H[i:i + n].sum(0); i += n
    return out


def golpes_por_papel(x, tiempos, plantillas):
    """para cada instante de la grilla: cuánto de cada papel (kick, clap, hats, perc) acaba de entrar.
    Compara lo nuevo que suena (después menos antes) contra muchas plantillas de sonidos del Lienzo (NNLS)."""
    from scipy.optimize import nnls
    roles = list(plantillas)
    W = np.concatenate([np.array(plantillas[r]) for r in roles], 0).T          # NMEL × átomos
    W = W / (W.sum(0, keepdims=True) + 1e-12)   # cada plantilla suma 1: el coeficiente = cuánta energía aporta ese papel
    dueno = np.concatenate([[i] * len(plantillas[r]) for i, r in enumerate(roles)])
    hop = 256
    M = librosa.feature.melspectrogram(y=np.asarray(x, dtype=np.float32), sr=SR, n_fft=2048, hop_length=hop, n_mels=NMEL, power=1.0)
    out = np.zeros((len(tiempos), len(roles)))
    for j, t in enumerate(tiempos):
        i = int(round(t * SR / hop))
        if i < 3 or i + 15 >= M.shape[1]: continue
        nuevo = np.maximum(0, M[:, i:i + 15].mean(1) - M[:, i - 3:i - 1].mean(1))   # lo que entra en los ~90 ms siguientes (igual que las plantillas)
        if nuevo.sum() <= 1e-9: continue
        c, _ = nnls(W, nuevo)
        for k in range(len(roles)): out[j, k] = c[dueno == k].sum()
    return roles, out
