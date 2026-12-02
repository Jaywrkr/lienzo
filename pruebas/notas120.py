import asyncio, sys, json, math
from playwright.async_api import async_playwright
# v120: un paso puede traer fuerza (v), nota exacta (n) y corrimiento (t). Se importa un paquete y se mide lo que suena.
VP = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {'width': 1440, 'height': 900}
L = 'window.__lienzo'
PQ = {'formato': 'lienzo-paquete', 'v': 1, 'cancion': {'n': 'NOTAS', 'su': 'minimal', 'key': 0, 'maj': False,
      'f': {'k': ['kick', 0, 5, 0, .9, 0, .55, '0/1 4/0.4 8/0.7 12/0.2'],
            'b': ['moog', 0, 5, 0, .8, -.3, .7, '2//0/ 6//7/ 10//-5/0.25 14//12/-0.25']},
      'esc': ['k b'] * 8, 'nom': ['A'] * 8, 'len': [16] * 8}, 'instrumentos': []}
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = await (await b.new_context(viewport=VP, is_mobile=VP['width'] < 500, has_touch=VP['width'] < 500)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000)
    z = await pg.evaluate(f"(o) => {L}.pq(o)", PQ); await pg.wait_for_timeout(1500)
    await pg.evaluate("window.__fireLog = []"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(6000)
    log = await pg.evaluate("window.__fireLog")
    await pg.evaluate("document.getElementById('play').click()")
    tys = {}
    for e in log: tys.setdefault(e['ty'], []).append(e)
    k = tys.get('kick', []); m = tys.get('moog', [])
    print('golpes kick', len(k), 'bajo', len(m))
    vk = {}
    for e in k: vk.setdefault(e['step'], []).append(e['v'])
    print('fuerza kick por paso', {s: round(sum(v) / len(v), 2) for s, v in sorted(vk.items())})
    rm = {}
    for e in m: rm.setdefault(e['step'], e['r'])
    base = rm.get(2)
    print('nota bajo por paso (semitonos vs paso 2)', {s: round(12 * math.log2(r / base), 2) for s, r in sorted(rm.items())} if base else rm)
    # corrimiento: tiempo de cada golpe del bajo respecto de su paso ideal (se mide contra el kick del mismo compás)
    k0 = sorted(e['t'] for e in k if e['step'] == 0)
    step = None
    if len(k0) >= 2: step = (k0[1] - k0[0]) / 16
    if step:
      off = {}
      for e in m:
        bar = max([t for t in k0 if t <= e['t'] + 1e-3] or [None]) if k0 else None
        if bar is None: continue
        off.setdefault(e['step'], []).append(round((e['t'] - bar) / step - e['step'], 2))
      print('corrimiento bajo (pasos)', {s: v[:2] for s, v in sorted(off.items())})
    print('errores', errs)
    await b.close()
asyncio.run(main())
