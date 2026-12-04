import asyncio, sys, json, os
from playwright.async_api import async_playwright
# BANCO 2 (v127): ↓ TRAER SONIDOS trae solo los sonidos de un paquete (no la canción), agrupados por canción;
# ▶ los toca solos, el filtro separa golpes/compases y + LIENZO sube uno como figura. En celular y compu.
PQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toes.paquete.json')
L = 'window.__lienzo'
async def una(b, vp, mob):
    pg = await (await b.new_context(viewport=vp, is_mobile=mob, has_touch=mob)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
    if mob: await pg.click('#mas'); await pg.wait_for_timeout(400)
    can0 = len((await pg.evaluate(f"{L}.lzSnap()"))['bar'])
    async with pg.expect_file_chooser() as fc: await pg.evaluate("document.querySelector('#banco2 .bnt').click()")
    await (await fc.value).set_files(PQ); await pg.wait_for_timeout(3500)
    can1 = len((await pg.evaluate(f"{L}.lzSnap()"))['bar'])
    assert can1 == can0, f'ERR agregó la canción ({can0} → {can1})'
    g = await pg.evaluate("[...document.querySelectorAll('#banco2 .bngh')].map(b => b.getAttribute('aria-expanded'))")
    assert g and g[0] == 'true', f'ERR grupo {g}'
    n = await pg.evaluate("document.querySelectorAll('#banco2 .bnf').length"); assert n > 0, 'ERR sin filas'
    await pg.evaluate("document.querySelector('#banco2 .bnp').click()"); await pg.wait_for_timeout(60)
    on = await pg.evaluate("document.querySelector('#banco2 .bnp').getAttribute('aria-pressed')"); assert on == 'true', 'ERR ▶ no marca'
    await pg.evaluate("document.querySelector('#banco2 .bnp').click()"); await pg.wait_for_timeout(200)
    off = await pg.evaluate("document.querySelector('#banco2 .bnp').getAttribute('aria-pressed')"); assert off == 'false', 'ERR ■ no para'
    await pg.evaluate("document.querySelector('#banco2 .bnfl button:nth-child(3)').click()"); await pg.wait_for_timeout(200)
    nc = await pg.evaluate("document.querySelectorAll('#banco2 .bnf').length")
    await pg.evaluate("document.querySelector('#banco2 .bnfl button:nth-child(1)').click()"); await pg.wait_for_timeout(200)
    f0 = len(await pg.evaluate(f"{L}.figs()"))
    await pg.evaluate("document.querySelector('#banco2 .bnf .bna').click()"); await pg.wait_for_timeout(700)
    f1 = len(await pg.evaluate(f"{L}.figs()")); assert f1 == f0 + 1, f'ERR + LIENZO ({f0} → {f1})'
    await pg.reload(); await pg.wait_for_timeout(2500)
    if mob: await pg.click('#mas'); await pg.wait_for_timeout(400)
    g2 = await pg.evaluate("[...document.querySelectorAll('#banco2 .bngh')].map(b => b.textContent)")
    assert g2, 'ERR el banco no quedó guardado'
    print('ok', 'celu' if mob else 'compu', 'filas', n, 'compases', nc, 'grupos', g2, 'errores', errs)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        await una(b, {'width': 1440, 'height': 900}, False); await una(b, {'width': 390, 'height': 844}, True)
        await b.close()
asyncio.run(main())
