import asyncio, sys, json, math, base64, struct
from playwright.async_api import async_playwright
# v121: recortes de un track en MIS SONIDOS. Sin tono suenan tal cual (sin tono de la canción ni altura por posición); con tono siguen la nota de cada paso.
# Y MIS SONIDOS ya no tiene tope de 24: se guardan en IndexedDB y siguen ahí al recargar.
VP = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {'width': 1440, 'height': 900}
L = 'window.__lienzo'
def b64(f, n):
    return base64.b64encode(b''.join(struct.pack('<h', int(max(-1, min(1, f(i))) * 30000)) for i in range(n))).decode()
GOLPE = b64(lambda i: math.sin(i * 1.7) * math.exp(-i / 1500), 6000)
BAJO = b64(lambda i: math.sin(2 * math.pi * 110 * i / 22050) * min(1, (8000 - i) / 500), 8000)
PQ = {'formato': 'lienzo-paquete', 'v': 1, 'cancion': {'n': 'RECORTES', 'su': 'minimal', 'key': 3, 'maj': False,
      'f': {'k': ['tuvoz', 0, 5, 0, .9, .3, -.6, '0/1 4/0.5 8 12', 1, '', 'sprueba121k'],
            'b': ['tuvoz', 0, 5, 0, .8, -.4, .7, '2//0 6//7 10//-5 14//12', 1, '', 'sprueba121b']},
      'esc': ['k b'] * 8, 'nom': ['A'] * 8, 'len': [16] * 8},
      'instrumentos': [{'id': 'sprueba121k', 'n': 'GOLPE', 'b': GOLPE, 'c': 1, 'f0': 0}, {'id': 'sprueba121b', 'n': 'BAJO', 'b': BAJO, 'c': 1, 'f0': 110}]}
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = await (await b.new_context(viewport=VP, is_mobile=VP['width'] < 500, has_touch=VP['width'] < 500)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000)
    await pg.evaluate(f"(o) => {L}.pq(o)", PQ); await pg.wait_for_timeout(1500)
    await pg.evaluate("window.__fireLog = []"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(5000)
    log = await pg.evaluate("window.__fireLog"); await pg.evaluate("document.getElementById('play').click()")
    k = [e for e in log if e['ty'] == 'tuvoz' and e['step'] % 16 in (0, 4, 8, 12)]; m = [e for e in log if e['ty'] == 'tuvoz' and e['step'] % 16 in (2, 6, 10, 14)]
    rk = sorted({e['r'] for e in k}); print('golpe sin tono: velocidades', rk)
    if not k or any(abs(r - 1) > 1e-3 for r in rk): print('ERR el recorte sin tono cambió de altura')
    rb = {}
    for e in m: rb.setdefault(e['step'] % 16, e['r'])
    semis = {s: round(12 * math.log2(r / rb[2]), 2) for s, r in sorted(rb.items())} if 2 in rb else {}
    print('bajo con tono (semitonos vs paso 2)', semis)
    if semis != {2: 0.0, 6: 7.0, 10: -5.0, 14: 12.0}: print('ERR las notas del recorte con tono no son las del paquete')
    # 30 sonidos más: pasan el viejo tope de 24 y siguen al recargar
    big = {'formato': 'lienzo-paquete', 'v': 1, 'cancion': {'n': 'MUCHOS', 'su': 'minimal', 'key': 0, 'maj': False, 'f': {'k': ['kick', 0, 5, 0, .9, 0, .5, '0 4 8 12']}, 'esc': ['k'] * 8, 'nom': ['A'] * 8, 'len': [16] * 8},
           'instrumentos': [{'id': 'sprueba121m%02d' % i, 'n': 'M%d' % i, 'b': GOLPE, 'c': 1, 'f0': 0} for i in range(30)]}
    await pg.evaluate(f"(o) => {L}.pq(o)", big); await pg.wait_for_timeout(1500)
    await pg.reload(); await pg.wait_for_timeout(3500)
    n = len((await pg.evaluate(f"{L}.sonidos()"))['lista']); print('MIS SONIDOS tras recargar', n)
    if n < 32: print('ERR se perdieron sonidos o sigue el tope de 24')
    print('errores', errs)
    await b.close()
asyncio.run(main())
