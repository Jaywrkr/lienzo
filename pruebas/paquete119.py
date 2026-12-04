import asyncio, sys, json
from playwright.async_api import async_playwright
# Importar paquete (v119): agrega canciones sin borrar lo que hay, instala sonidos sin duplicar, botón en NUEVA CANCIÓN y en SUBIR ARCHIVO.
VP = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {'width': 1440, 'height': 900}
TAG = sys.argv[2] if len(sys.argv) > 2 else 'pc'
import os; PQ = sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toes.paquete.json')
L = 'window.__lienzo'
async def main():
  pq = json.load(open(PQ))
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg = await (await b.new_context(viewport=VP, is_mobile=VP['width'] < 500, has_touch=VP['width'] < 500)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000)
    await pg.evaluate(f"{L}.demo('berlin')"); await pg.wait_for_timeout(1200)
    s0 = await pg.evaluate(f"{L}.lzSnap()"); n0 = len(s0['bar']); z0 = s0['bar'][0]['id']; e0 = await pg.evaluate(f"{L}.escDe('{z0}')")
    print('antes: canciones', n0, 'escenas berlin', e0)
    a = await pg.evaluate(f"(o) => {L}.pq(o)", pq); await pg.wait_for_timeout(1300)
    son1 = await pg.evaluate(f"{L}.sonidos()")
    c = await pg.evaluate(f"(o) => {L}.pq(o)", pq); await pg.wait_for_timeout(1300)
    son2 = await pg.evaluate(f"{L}.sonidos()")
    s1 = await pg.evaluate(f"{L}.lzSnap()")
    print('después de 2 importaciones: canciones', [x['n'] for x in s1['bar']])
    print('berlin intacta', await pg.evaluate(f"{L}.escDe('{z0}')") == e0)
    print('escenas TOES', await pg.evaluate(f"{L}.escDe('{a}')"))
    print('sonidos', son1, '→', son2, 'sin duplicar', len(son1) == len(son2))
    # figuras con sonido propio en la escena GROOVE
    esc = s1.get('esc', {}).get('z', {}).get(a, {})
    t = esc.get('t', [])
    print('figuras con sonido propio', sorted(set((q.get('ty'), q.get('smp')) for q in t if q.get('ty') == 'tuvoz')))
    print('total figuras únicas TOES', len(t))
    # botón en NUEVA CANCIÓN
    if VP['width'] < 500:
      await pg.click('#set .cpn')
    else:
      await pg.click('#set .scn')
    await pg.wait_for_timeout(300)
    btn = pg.locator('#set .scg button', has_text='IMPORTAR DEL TRADUCTOR')
    print('botón visible', await btn.is_visible())
    await pg.screenshot(path=f'/tmp/t/pq-menu-{TAG}.png')
    async with pg.expect_file_chooser() as fc:
      await btn.click()
    await (await fc.value).set_files(PQ); await pg.wait_for_timeout(1500)
    await pg.click('#pqask button[data-v=c]'); await pg.wait_for_timeout(1800)
    s2 = await pg.evaluate(f"{L}.lzSnap()")
    print('por el botón: canciones', len(s2['bar']))
    await pg.screenshot(path=f'/tmp/t/pq-final-{TAG}.png')
    print('errores', errs)
    await b.close()
asyncio.run(main())
