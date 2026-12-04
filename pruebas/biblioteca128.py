import asyncio, sys, json, os
from playwright.async_api import async_playwright
# Biblioteca única (v128): pestañas LIENZO / MÍOS / CANCIONES, un solo IMPORTAR que pregunta (solo sonidos o también la canción),
# filas iguales con ▶ ★ + LIENZO ×, filtro de favoritos, buscador en todo, quitar una canción completa. En celular y compu.
PQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toes.paquete.json')
L = 'window.__lienzo'
J = lambda q: f"document.querySelector({json.dumps(q)})"
async def una(b, vp, mob):
    pg = await (await b.new_context(viewport=vp, is_mobile=mob, has_touch=mob)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
    if mob: await pg.click('#mas'); await pg.wait_for_timeout(400)
    tabs = await pg.evaluate("[...document.querySelectorAll('#masg .bt3 button')].map(b => b.firstChild.textContent + ':' + b.getAttribute('aria-pressed'))")
    assert tabs == ['LIENZO:true', 'MÍOS:false', 'CANCIONES:false'], f'ERR pestañas {tabs}'
    vis = await pg.evaluate("[!document.querySelector('#biblz').hidden, !document.querySelector('#snd').hidden, !document.querySelector('#banco2').hidden]")
    assert vis == [True, False, False], f'ERR visibles {vis}'
    await pg.evaluate(J('#masg .bt3 button[data-bib=canciones]') + '.click()'); await pg.wait_for_timeout(200)
    vis = await pg.evaluate("[!document.querySelector('#biblz').hidden, !document.querySelector('#snd').hidden, !document.querySelector('#banco2').hidden]")
    assert vis == [False, False, True], f'ERR visibles canciones {vis}'
    can0 = len((await pg.evaluate(f"{L}.lzSnap()"))['bar'])
    # un solo IMPORTAR: pregunta
    async with pg.expect_file_chooser() as fc: await pg.evaluate(J('#banco2 .bnt') + '.click()')
    await (await fc.value).set_files(PQ); await pg.wait_for_timeout(1500)
    q = await pg.evaluate("[...document.querySelectorAll('#pqask button')].map(b => b.textContent)")
    assert q[:2] == ['SOLO SONIDOS', 'SONIDOS + CANCIÓN'], f'ERR pregunta {q}'
    await pg.screenshot(path=f"/tmp/t/bib-pregunta-{'cel' if mob else 'pc'}.png")
    await pg.evaluate(J('#pqask button[data-v=s]') + '.click()'); await pg.wait_for_timeout(2500)
    assert await pg.evaluate("!document.querySelector('#pqask')"), 'ERR la pregunta no se cerró'
    can1 = len((await pg.evaluate(f"{L}.lzSnap()"))['bar']); assert can1 == can0, f'ERR solo sonidos agregó canción ({can0} → {can1})'
    g = await pg.evaluate("[...document.querySelectorAll('#banco2 .bngh')].map(b => b.getAttribute('aria-expanded'))")
    assert g and g[0] == 'true', f'ERR grupo {g}'
    n = await pg.evaluate("document.querySelectorAll('#banco2 .bnf').length"); assert n > 0, 'ERR sin filas'
    cuenta = await pg.evaluate(J('#masg .bt3 button[data-bib=canciones] i') + '.textContent'); assert cuenta == str(n), f'ERR cuenta {cuenta} vs {n}'
    await pg.screenshot(path=f"/tmp/t/bib-canciones-{'cel' if mob else 'pc'}.png")
    # escuchar
    await pg.evaluate(J('#banco2 .bnp') + '.click()'); await pg.wait_for_timeout(60)
    assert await pg.evaluate(J('#banco2 .bnp') + ".getAttribute('aria-pressed')") == 'true', 'ERR ▶ no marca'
    await pg.evaluate(J('#banco2 .bnp') + '.click()'); await pg.wait_for_timeout(200)
    assert await pg.evaluate(J('#banco2 .bnp') + ".getAttribute('aria-pressed')") == 'false', 'ERR ■ no para'
    # favorito y filtro ★
    await pg.evaluate(J('#banco2 .bnf .bnv') + '.click()'); await pg.wait_for_timeout(200)
    await pg.evaluate(J('#banco2 .bnfl button:nth-child(4)') + '.click()'); await pg.wait_for_timeout(200)
    nf = await pg.evaluate("document.querySelectorAll('#banco2 .bnf').length"); assert nf == 1, f'ERR favoritos {nf}'
    await pg.evaluate(J('#banco2 .bnfl button:nth-child(1)') + '.click()'); await pg.wait_for_timeout(200)
    # buscar en todo
    nom = await pg.evaluate(J('#banco2 .bnf .bnn') + '.firstChild.textContent')
    await pg.fill('#busca', nom.lower()[:5]); await pg.wait_for_timeout(300)
    r = await pg.evaluate("[!document.querySelector('#bres').hidden, document.querySelectorAll('#bres .bnf').length, document.querySelector('#masg .bt3').hidden]")
    assert r[0] and r[1] >= 1 and r[2], f'ERR buscar {r}'
    await pg.fill('#busca', ''); await pg.wait_for_timeout(300)
    assert not await pg.evaluate("document.querySelector('#banco2').hidden"), 'ERR al borrar la búsqueda no vuelve a CANCIONES'
    # subir al lienzo
    f0 = len(await pg.evaluate(f"{L}.figs()"))
    await pg.evaluate(J('#banco2 .bnf .bna') + '.click()'); await pg.wait_for_timeout(700)
    f1 = len(await pg.evaluate(f"{L}.figs()")); assert f1 == f0 + 1, f'ERR + LIENZO ({f0} → {f1})'
    # recargar: pestaña, sonidos y favorito guardados
    await pg.reload(); await pg.wait_for_timeout(2500)
    if mob: await pg.click('#mas'); await pg.wait_for_timeout(400)
    t2 = await pg.evaluate(J('#masg .bt3 button[aria-pressed=true]') + '.dataset.bib'); assert t2 == 'canciones', f'ERR pestaña guardada {t2}'
    await pg.evaluate(J('#banco2 .bngh') + '.click()'); await pg.wait_for_timeout(200)
    fv = await pg.evaluate("document.querySelectorAll('#banco2 .bnv[aria-pressed=true]').length"); assert fv == 1, f'ERR favorito guardado {fv}'
    # quitar la canción: lo que usa una figura se queda
    await pg.evaluate(J('#banco2 .bnq') + '.click()'); await pg.wait_for_timeout(100); await pg.evaluate(J('#banco2 .bnq') + '.click()'); await pg.wait_for_timeout(400)
    queda = await pg.evaluate("document.querySelectorAll('#banco2 .bngh').length"); usados = await pg.evaluate(f"{L}.figs().filter(f => f.ty === 'tuvoz').length")
    # MÍOS
    await pg.evaluate(J('#masg .bt3 button[data-bib=mios]') + '.click()'); await pg.wait_for_timeout(200)
    assert not await pg.evaluate("document.querySelector('#snd').hidden"), 'ERR MÍOS no se ve'
    await pg.screenshot(path=f"/tmp/t/bib-mios-{'cel' if mob else 'pc'}.png")
    await pg.evaluate(J('#masg .bt3 button[data-bib=lienzo]') + '.click()'); await pg.wait_for_timeout(200)
    await pg.screenshot(path=f"/tmp/t/bib-lienzo-{'cel' if mob else 'pc'}.png")
    print('ok', 'celu' if mob else 'compu', 'filas', n, 'tras quitar quedan grupos', queda, 'figuras con sonido', usados, 'errores', errs)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        await una(b, {'width': 1440, 'height': 900}, False); await una(b, {'width': 390, 'height': 844}, True)
        await b.close()
asyncio.run(main())
