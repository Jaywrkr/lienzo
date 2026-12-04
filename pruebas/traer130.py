import asyncio, os
from playwright.async_api import async_playwright
# Traductor 2 (v130): el archivo de «solo sonidos» (los ★) entra directo a CANCIONES, sin preguntar ni agregar canción.
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'estrellas.sonidos.json')
async def una(b, vp, mob):
    pg = await (await b.new_context(viewport=vp, is_mobile=mob, has_touch=mob)).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
    c0 = len((await pg.evaluate("window.__lienzo.lzSnap()"))['bar'])
    async with pg.expect_file_chooser() as fc: await pg.evaluate("window.__bibTab('lienzo'); document.querySelector('#banco2 .bnt').click()")
    await (await fc.value).set_files(P); await pg.wait_for_timeout(2500)
    assert not await pg.evaluate("!!document.querySelector('#pqask')"), 'ERR preguntó con un archivo de solo sonidos'
    c1 = len((await pg.evaluate("window.__lienzo.lzSnap()"))['bar']); assert c1 == c0, 'ERR agregó canción'
    t = await pg.evaluate("document.querySelector('#masg .bt3 button[aria-pressed=true]').dataset.bib"); assert t == 'canciones', f'ERR pestaña {t}'
    n = await pg.evaluate("[...document.querySelectorAll('#banco2 .bnf .bnn')].map(x => x.firstChild.textContent)"); assert len(n) == 2, f'ERR sonidos {n}'
    print('ok', 'celu' if mob else 'compu', n, 'errores', errs)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); await una(b, {'width': 1440, 'height': 900}, False); await una(b, {'width': 390, 'height': 844}, True); await b.close()
asyncio.run(main())
