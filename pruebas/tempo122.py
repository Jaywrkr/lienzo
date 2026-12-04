import asyncio, sys, json
from playwright.async_api import async_playwright
# v122: una canción importada con su tempo (127) suena a 127 aunque su suelo (garage) sea 132; las demás siguen con el de su suelo.
VP = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {'width': 1440, 'height': 900}
L = 'window.__lienzo'
PQ = {'formato': 'lienzo-paquete', 'v': 1, 'cancion': {'n': 'A 127', 'su': 'garage', 'bpm': 127, 'key': 0, 'maj': False,
      'f': {'k': ['kick', 0, 5, 0, .9, 0, .5, '0 4 8 12']}, 'esc': ['k'] * 8, 'nom': ['A'] * 8, 'len': [16] * 8}, 'instrumentos': []}
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = await (await b.new_context(viewport=VP, is_mobile=VP['width'] < 500, has_touch=VP['width'] < 500)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000)
    await pg.evaluate(f"(o) => {L}.pq(o)", PQ); await pg.wait_for_timeout(1500)
    await pg.evaluate("window.__fireLog = []"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(9000)
    log = await pg.evaluate("window.__fireLog || []"); await pg.evaluate("document.getElementById('play').click()")
    k = sorted(e['t'] for e in log if e['ty'] == 'kick'); k = k[len(k) // 2:]   # ya llegó al tempo
    d = [k[i + 1] - k[i] for i in range(len(k) - 1)]; d = sorted(d)[len(d) // 2] if d else 0
    bpm = 60 / d if d else 0; print('kick cada', round(d, 4), 's →', round(bpm, 1), 'BPM')
    if abs(bpm - 127) > 1: print('ERR la canción no suena a su tempo (127)')
    print('errores', errs)
    if errs: print('ERR errores en la página')
    await b.close()
asyncio.run(main())
