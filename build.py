"""Arma public/index.html desde src/ (página + motor + núcleo del ácido) y agrega lo de app instalable.
Uso: python3 build.py   (sube VERSION y la caché del service worker en cada cambio)"""
import re, pathlib
VERSION = 'v103'
R = pathlib.Path(__file__).parent
page = (R / 'src/page.html').read_text()
page = re.sub(r'LIENZO <span>· v[0-9]+[^<]*</span>', f'LIENZO <span>· {VERSION}</span>', page, count=1)
assert page.count('/*MAIN*/') == 1
out = page.replace('/*ENGINE*/', (R / 'src/engine.js').read_text()).replace('/*CORE*/', (R / 'src/acid-core.js').read_text())
out = out.replace('/*MAIN*/\n', (R / 'src/main.js').read_text(), 1)
head = '''<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icon-180.png">
<meta name="theme-color" content="#0b0b0a">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Lienzo">
<link rel="icon" href="/icon-192.png">
'''
out = out.replace('<title>Lienzo sonoro</title>', '<title>Lienzo sonoro</title>\n' + head, 1)
pwa = '''<script>
// app instalada: funciona sin internet y pide al navegador que no borre lo guardado
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
</script>
</body>'''
assert out.count('</body>') == 1
out = out.replace('</body>', pwa, 1)
(R / 'public/index.html').write_text(out)
sw = (R / 'public/sw.js').read_text()
(R / 'public/sw.js').write_text(re.sub(r"const V = 'lienzo-[^']*';", f"const V = 'lienzo-{VERSION}';", sw))
(R / 'public/acid-worklet.js').write_text((R / 'src/acid-worklet.js').read_text())
print('public/index.html', VERSION, len(out), 'bytes')
