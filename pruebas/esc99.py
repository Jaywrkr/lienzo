import asyncio, sys, json
from playwright.async_api import async_playwright
VP=json.loads(sys.argv[1]) if len(sys.argv)>1 else {'width':1440,'height':900}; TAG=sys.argv[2] if len(sys.argv)>2 else 'pc'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await (await b.new_context(viewport=VP,is_mobile=VP['width']<500,has_touch=VP['width']<500)).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000); L='window.__lienzo'
    # sin barrios: escenas como antes
    await pg.evaluate(f"{L}.escGuardar(0)"); print('sin barrios', await pg.evaluate(f"{L}.esc()"))
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.evaluate(f"{L}.camZoom(2.2, innerWidth/2, innerHeight/2)")
    await pg.evaluate(f"{L}.camMueve(400,0)"); await pg.evaluate(f"{L}.barrios('nuevo')")
    for ty in ['kick','bajo']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.wait_for_timeout(400); await pg.evaluate(f"{L}.escGuardar(0)")
    for ty in ['hat','acorde']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate(f"{L}.escGuardar(1)")
    await pg.evaluate(f"{L}.camMueve(-800,0)"); await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.evaluate(f"{L}.barrios('nuevo')")
    for ty in ['kick','perc','pad']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.wait_for_timeout(400); await pg.evaluate(f"{L}.escGuardar(0)")
    e=await pg.evaluate(f"{L}.esc()"); print('barrio2', e)
    cnt=lambda r: {n: sum(1 for f in r['figs'] if f['bar']==n) for n in ('CANCIÓN 1','CANCIÓN 2','')}
    r=await pg.evaluate(f"{L}.mezcla()"); print('antes', cnt(r))
    # volver al barrio 1 y cargar escena 1 (solo kick+bajo): barrio 2 no debe cambiar
    await pg.evaluate(f"{L}.camMueve(800,0)"); await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.wait_for_timeout(300)
    await pg.evaluate(f"{L}.escTap(0)"); await pg.wait_for_timeout(900)
    r=await pg.evaluate(f"{L}.mezcla()"); print('tras escena 1 en barrio1', cnt(r), (await pg.evaluate(f"{L}.esc()"))['now'])
    await pg.evaluate(f"{L}.escTap(1)"); await pg.wait_for_timeout(900); r=await pg.evaluate(f"{L}.mezcla()"); print('escena 2', cnt(r))
    # canción guarda escenas
    await pg.evaluate("document.getElementById('mis').click()"); await pg.fill('#lzn','SET PRUEBA'); await pg.click('#lzg'); await pg.wait_for_timeout(600)
    print('en canción', await pg.evaluate("JSON.parse(localStorage.getItem('lienzo-guardados'))[0].esc ? Object.keys(JSON.parse(localStorage.getItem('lienzo-guardados'))[0].esc).length : 0"))
    await pg.evaluate("document.getElementById('misp').classList.remove('on')")
    # TOCAR: escenas por deck, con play
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(600)
    m=await pg.evaluate(f"{L}.mezcla()"); print('decks', m['a'], m['b'])
    await pg.evaluate(f"{L}.escTap(0,'a')"); await pg.wait_for_timeout(300)
    print('pend A', await pg.evaluate("[...document.querySelectorAll('.mzd[data-k=a] [data-e]')].map(b=>b.className)"))
    await pg.wait_for_timeout(2500); r=await pg.evaluate(f"{L}.mezcla()"); print('tras compás', cnt(r), await pg.evaluate("[...document.querySelectorAll('.mzd[data-k=a] [data-e]')].map(b=>b.className)"))
    await pg.screenshot(path=f'/tmp/t/e1_{TAG}.png')
    print('errores', errs); await b.close()
asyncio.run(main())
