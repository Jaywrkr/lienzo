"""TRADUCTOR · app local. Abre http://localhost:8797 en tu navegador. Todo corre en tu compu.
Uso: python servidor.py   (o doble clic en abrir.bat / abrir.command)"""
import json, os, sys, threading, tempfile, webbrowser, uuid, traceback, re, warnings, logging
# la ventana negra solo muestra lo útil (los avisos de las librerías no son errores)
warnings.filterwarnings('ignore')
logging.basicConfig(level=logging.ERROR)
for _n in ('', 'root', 'huggingface_hub', 'numba', 'basic_pitch', 'librosa'): logging.getLogger(_n).setLevel(logging.ERROR)
os.environ.setdefault('HF_HUB_DISABLE_PROGRESS_BARS', '1'); os.environ.setdefault('HF_HUB_VERBOSITY', 'error'); os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '3')
os.environ.setdefault('PYTHONWARNINGS', 'ignore')
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

AQUI = os.path.dirname(os.path.abspath(__file__))
PUERTO = int(os.environ.get('TRADUCTOR_PUERTO', '8797'))
TRABAJOS = {}   # id → {estado, avance, mensaje, resumen, paquete, error}
LOCK = threading.Lock()
VERSION = '2.0.0'
HIST = os.path.join(AQUI, 'traducciones')   # cada canción traducida queda aquí: se vuelve a abrir sin esperar otra vez


def guardar_historial(tid, res, pq):
    try:
        os.makedirs(os.path.join(HIST, tid), exist_ok=True)
        r = {k: v for k, v in res.items() if k != 'escuchar'}
        with open(os.path.join(HIST, tid, 'resumen.json'), 'w', encoding='utf-8') as f: json.dump(r, f, ensure_ascii=False)
        with open(os.path.join(HIST, tid, 'paquete.json'), 'w', encoding='utf-8') as f: json.dump(pq, f, ensure_ascii=False)
    except Exception as e: print('  no se pudo guardar en el historial:', e, flush=True)


def historial():
    out = []
    if os.path.isdir(HIST):
        for d in os.listdir(HIST):
            f = os.path.join(HIST, d, 'resumen.json')
            if re.match(r'^[a-f0-9]{32}$', d) and os.path.exists(f):
                try: r = json.load(open(f, encoding='utf-8')); out.append({'id': d, 'nombre': r.get('nombre', ''), 'tempo': r.get('tempo'), 'tono': r.get('tono'), 't': os.path.getmtime(f)})
                except Exception: pass
    return sorted(out, key=lambda q: -q['t'])[:40]


def abrir(tid):
    with LOCK:
        if tid in TRABAJOS and TRABAJOS[tid].get('estado') == 'listo': return True
    d = os.path.join(HIST, tid)
    try:
        r = json.load(open(os.path.join(d, 'resumen.json'), encoding='utf-8')); pq = json.load(open(os.path.join(d, 'paquete.json'), encoding='utf-8'))
    except Exception: return False
    r['escuchar'] = None
    with LOCK: TRABAJOS[tid] = {'estado': 'listo', 'avance': 100, 'mensaje': 'listo', 'resumen': r, 'paquete': pq}
    return True


def pcm(n):
    """un sonido del paquete como arreglo int16 (canales, muestras)"""
    import base64
    import numpy as np
    q = np.frombuffer(base64.b64decode(n['b']), dtype='<i2')
    return q.reshape(-1, 2).T if n.get('s') == 2 else q[None, :]


def wav(n):
    import struct
    x = pcm(n); ch, m = x.shape; datos = x.T.astype('<i2').tobytes(); r = int(n.get('r') or 44100)
    return b'RIFF' + struct.pack('<I', 36 + len(datos)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, ch, r, r * ch * 2, ch * 2, 16) + b'data' + struct.pack('<I', len(datos)) + datos


def sonidos(pq):
    """los sonidos de la canción para elegir: familia, si es golpe o compás, si es propuesto, y su forma (48 barras)"""
    import numpy as np
    usa = {f[10] for f in pq['cancion']['f'].values() if len(f) > 10}; out = []
    for n in pq.get('instrumentos', []):
        try:
            x = np.abs(pcm(n).astype(np.float32)).max(0) / 32767; b = np.array_split(x, 48); onda = [round(float(q.max()) if len(q) else 0, 2) for q in b]
            out.append({'id': n['id'], 'n': n.get('n', 'SONIDO'), 'rol': n.get('rol', ''), 'k': n.get('k', 'golpe'), 'p': bool(n.get('p')), 'nb': n.get('nb'),
                        'dur': round(x.size / float(n.get('r') or 44100), 2), 'onda': onda, 'cancion': n['id'] in usa})
        except Exception: pass
    return out


def trabajar(tid, ruta, nombre, archivo=None):
    def aviso(m, p=None):
        with LOCK:
            TRABAJOS[tid]['mensaje'] = m
            if p is not None: TRABAJOS[tid]['avance'] = p
        print(f'  {TRABAJOS[tid].get("avance", 0):>3}%  {m}', flush=True)
    try:
        import traductor
        print(f'\nTraduciendo: {archivo or nombre}', flush=True)
        pq, res = traductor.traducir(ruta, nombre, aviso, archivo)
        print(f'  listo: {res["nombre"]} · {res["tempo"]} BPM · {res["tono"]} · compás: {res.get("pulso")} · batería: {res.get("bateria")}', flush=True)
        audio = res.pop('audio', None)
        res['escuchar'] = audio['suenan'] if audio else None
        with LOCK: TRABAJOS[tid].update(estado='listo', avance=100, resumen=res, paquete=pq, mensaje='listo', audio=audio)
        guardar_historial(tid, res, pq)
    except Exception as e:
        traceback.print_exc()
        print('  ERROR:', e, flush=True)
        with LOCK: TRABAJOS[tid].update(estado='error', error=str(e), mensaje='no se pudo traducir: ' + str(e))
    finally:
        try: os.unlink(ruta)
        except Exception: pass


def autoprobar(tid):
    def aviso(m, p=None):
        with LOCK:
            TRABAJOS[tid]['mensaje'] = m
            if p is not None: TRABAJOS[tid]['avance'] = p
        print(f'  {TRABAJOS[tid].get("avance", 0):>3}%  {m}', flush=True)
    try:
        import autoprueba
        print('\nAUTOPRUEBA: una canción con respuesta conocida por el Traductor completo', flush=True)
        r = autoprueba.correr(aviso)
        for q in r['pruebas']: print(('  OK   ' if q['ok'] else '  FALLA ') + q['n'] + ': ' + q['detalle'], flush=True)
        with LOCK: TRABAJOS[tid].update(estado='listo', avance=100, autoprueba=r, mensaje='listo')
    except Exception as e:
        traceback.print_exc()
        with LOCK: TRABAJOS[tid].update(estado='error', error=str(e), mensaje='la autoprueba no pudo correr: ' + str(e))


class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def enviar(self, cod, cuerpo, tipo='application/json; charset=utf-8', extra=None):
        b = cuerpo if isinstance(cuerpo, bytes) else json.dumps(cuerpo, ensure_ascii=False).encode()
        self.send_response(cod); self.send_header('Content-Type', tipo); self.send_header('Content-Length', str(len(b)))
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        p = self.path.split('?')[0]
        if p in ('/', '/index.html'):
            return self.enviar(200, open(os.path.join(AQUI, 'web', 'index.html'), 'rb').read(), 'text/html; charset=utf-8')
        if p == '/salud':
            return self.enviar(200, {'ok': True, 'version': VERSION, 'demucs': hay('demucs'), 'basic_pitch': hay('basic_pitch'), 'compas': hay('beat_this'), 'bateria': hay('adtof_pytorch')})
        if p == '/historial': return self.enviar(200, historial())
        m = re.match(r'^/abrir/([a-f0-9]{32})$', p)
        if m:
            if not abrir(m.group(1)): return self.enviar(404, {'error': 'esa canción ya no está guardada'})
            with LOCK: t = dict(TRABAJOS[m.group(1)])
            t.pop('paquete', None); t.pop('audio', None); return self.enviar(200, t)
        m = re.match(r'^/sonidos/([a-f0-9]{32})$', p)
        if m:
            with LOCK: t = TRABAJOS.get(m.group(1))
            if not t or t.get('estado') != 'listo': return self.enviar(404, {'error': 'todavía no está'})
            return self.enviar(200, sonidos(t['paquete']))
        m = re.match(r'^/sonido/([a-f0-9]{32})/(s[a-z0-9]{1,14})$', p)
        if m:
            with LOCK: t = TRABAJOS.get(m.group(1))
            n = t and next((q for q in t['paquete'].get('instrumentos', []) if q['id'] == m.group(2)), None)
            if not n: return self.enviar(404, {'error': 'no existe'})
            return self.enviar(200, wav(n), 'audio/wav')
        m = re.match(r'^/estado/([a-f0-9]{32})$', p)
        if m:
            with LOCK: t = dict(TRABAJOS.get(m.group(1)) or {})
            if not t: return self.enviar(404, {'error': 'no existe'})
            t.pop('paquete', None); t.pop('audio', None); return self.enviar(200, t)
        m = re.match(r'^/audio/([a-f0-9]{32})/(orig|trad)$', p)
        if m:
            with LOCK: t = TRABAJOS.get(m.group(1))
            a = t and t.get('audio')
            f = a and os.path.join(a['dir'], m.group(2) + '.wav')
            if not f or not os.path.exists(f): return self.enviar(404, {'error': 'no hay audio'})
            return self.enviar(200, open(f, 'rb').read(), 'audio/wav')
        m = re.match(r'^/paquete/([a-f0-9]{32})$', p)
        if m:
            with LOCK: t = TRABAJOS.get(m.group(1))
            if not t or t.get('estado') != 'listo': return self.enviar(404, {'error': 'todavía no está'})
            nom = re.sub(r'[^a-z0-9]+', '-', t['resumen']['nombre'].lower()).strip('-') or 'cancion'
            return self.enviar(200, json.dumps(t['paquete'], ensure_ascii=False).encode(), 'application/json',
                               {'Content-Disposition': f'attachment; filename="{nom}.paquete.json"'})
        self.enviar(404, {'error': 'no existe'})

    def do_POST(self):
        m = re.match(r'^/paquete/([a-f0-9]{32})/sonidos$', self.path.split('?')[0])
        if m:   # solo los sonidos marcados con ★: un archivo chico que el Lienzo trae directo a CANCIONES
            with LOCK: t = TRABAJOS.get(m.group(1))
            if not t or t.get('estado') != 'listo': return self.enviar(404, {'error': 'todavía no está'})
            try: ids = set(json.loads(self.rfile.read(int(self.headers.get('Content-Length') or 0)) or b'{}').get('ids') or [])
            except Exception: ids = set()
            pq = t['paquete']; sel = [n for n in pq.get('instrumentos', []) if n['id'] in ids]
            if not sel: return self.enviar(400, {'error': 'marca con ★ al menos un sonido'})
            c = pq['cancion']; out = {'formato': 'lienzo-paquete', 'v': 1, 'solo': True, 'origen': pq.get('origen', ''),
                                      'cancion': {'n': c['n'], 'g': c.get('g'), 'su': c.get('su'), 'bpm': c.get('bpm'), 'key': c.get('key'), 'maj': c.get('maj'), 'f': {}, 'esc': [], 'nom': [], 'len': []}, 'instrumentos': sel}
            nom = re.sub(r'[^a-z0-9]+', '-', t['resumen']['nombre'].lower()).strip('-') or 'cancion'
            return self.enviar(200, json.dumps(out, ensure_ascii=False).encode(), 'application/json', {'Content-Disposition': f'attachment; filename="{nom}.sonidos.json"'})
        if self.path.split('?')[0] == '/autoprueba':
            tid = uuid.uuid4().hex
            with LOCK: TRABAJOS[tid] = {'estado': 'trabajando', 'avance': 1, 'mensaje': 'empezando la autoprueba'}
            threading.Thread(target=autoprobar, args=(tid,), daemon=True).start()
            return self.enviar(200, {'id': tid})
        if self.path.split('?')[0] != '/traducir': return self.enviar(404, {'error': 'no existe'})
        n = int(self.headers.get('Content-Length') or 0)
        if n <= 0 or n > 300 * 1024 * 1024: return self.enviar(413, {'error': 'archivo vacío o muy grande (máx. 300 MB)'})
        nombre = self.headers.get('X-Nombre', '')
        try: nombre = bytes(nombre, 'latin-1').decode('utf-8')
        except Exception: pass
        archivo = self.headers.get('X-Archivo', 'cancion.mp3')
        try: archivo = bytes(archivo, 'latin-1').decode('utf-8')
        except Exception: pass
        ext = os.path.splitext(archivo)[1].lower()
        if ext not in ('.mp3', '.wav', '.flac', '.m4a', '.aiff', '.aif', '.ogg'): ext = '.mp3'
        tmp = tempfile.NamedTemporaryFile(suffix=ext, delete=False)
        falta = n
        while falta > 0:
            b = self.rfile.read(min(1 << 20, falta))
            if not b: break
            tmp.write(b); falta -= len(b)
        tmp.close()
        tid = uuid.uuid4().hex
        with LOCK: TRABAJOS[tid] = {'estado': 'trabajando', 'avance': 1, 'mensaje': 'empezando'}
        threading.Thread(target=trabajar, args=(tid, tmp.name, nombre.strip() or None, os.path.basename(archivo)), daemon=True).start()
        self.enviar(200, {'id': tid})


def hay(mod):
    try: __import__(mod); return True
    except Exception: return False


if __name__ == '__main__':
    sys.path.insert(0, AQUI)
    srv = ThreadingHTTPServer(('127.0.0.1', PUERTO), H)
    url = f'http://localhost:{PUERTO}'
    print(f'TRADUCTOR listo en {url}  (cierra esta ventana para apagarlo)', flush=True)
    if '--sin-navegador' not in sys.argv:
        threading.Timer(.8, lambda: webbrowser.open(url)).start()
    try: srv.serve_forever()
    except KeyboardInterrupt: pass
