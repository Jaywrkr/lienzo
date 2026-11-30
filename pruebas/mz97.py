import asyncio, json, sys
from playwright.async_api import async_playwright
U='http://localhost:8796/'
VP=json.loads(sys.argv[1]) if len(sys.argv)>1 else {'width':1440,'height':900}
TAG=sys.argv[2] if len(sys.argv)>2 else 'pc'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    c=await b.new_context(viewport=VP, is_mobile=VP['width']<500, has_touch=VP['width']<500)
    pg=await c.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U); await pg.wait_for_timeout(3200)
    L="window.__lienzo"
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.wait_for_timeout(300)
    # zoom y barrio 1 a la izquierda
    await pg.evaluate(f"{L}.camZoom(2.2, innerWidth/2, innerHeight/2)")
    m=await pg.evaluate(f"{L}.mapa()"); print('mapa',m)
    await pg.evaluate(f"{L}.camMueve(400,0)"); await pg.evaluate(f"{L}.barrios('nuevo')")
    await pg.evaluate(f"{L}.suelo('tech')")
    for ty in ['kick','bajo','hat','acorde']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate(f"{L}.camMueve(-800,0)"); await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.evaluate(f"{L}.barrios('nuevo')")
    await pg.evaluate(f"{L}.suelo('melodico')")
    for ty in ['kick','bajo','perc','pad']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.wait_for_timeout(300)
    r=await pg.evaluate(f"{L}.mezcla()"); print('crear sin audio', r['cam'], r['barrios'], [(f['ty'],f['bar'],f['off']) for f in r['figs']])
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(2500)
    r=await pg.evaluate(f"{L}.mezcla()"); print('crear play', r['su'], r['bpm'], [(f['ty'],f['bar'],f['au'],f['g']) for f in r['figs']])
    # volver al barrio 1: debe cambiar suelo
    await pg.evaluate(f"{L}.camMueve(800,0)"); await pg.wait_for_timeout(2600)
    r=await pg.evaluate(f"{L}.mezcla()"); print('barrio1', r['cam'], r['su'], r['pend'], r['bpm'], [(f['ty'],f['bar'],f['au']) for f in r['figs']])
    await pg.screenshot(path=f'/tmp/t/m1_{TAG}_crear.png')
    # TOCAR
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(1500)
    r=await pg.evaluate(f"{L}.mezcla()"); print('tocar', r['a'], r['b'], r['xf'], r['su'], r['bpm'], r['meta'], r['ag'], [(f['bar'],f['au'],f['g'],f['lo']) for f in r['figs']])
    await pg.screenshot(path=f'/tmp/t/m2_{TAG}_tocar.png')
    await pg.evaluate(f"{L}.mezcla({{xf:.4}})"); await pg.wait_for_timeout(600)
    r=await pg.evaluate(f"{L}.mezcla()"); print('xf .4 choque',r['choque'],'debil',r['debil'], [(f['ty'],f['bar'],f['g'],f['lo']) for f in r['figs']])
    await pg.evaluate(f"{L}.mezcla({{xf:.7}})"); await pg.wait_for_timeout(900)
    r=await pg.evaluate(f"{L}.mezcla()"); print('xf .7', r['su'], r['pend'], r['bpm'], r['meta'], 'debil', r['debil'], [(f['bar'],f['g'],f['lo']) for f in r['figs']])
    await pg.evaluate(f"{L}.mezcla({{corte:['a',2], fl:['b',-.6]}})"); await pg.wait_for_timeout(300)
    r=await pg.evaluate(f"{L}.mezcla()"); print('corte/filtro', [(f['bar'],f['fq']) for f in r['figs']])
    # recargar A con el mismo barrio -> swap; carga en esp
    await pg.evaluate(f"{L}.mezcla({{carga:['a',1]}})"); r=await pg.evaluate(f"{L}.mezcla()"); print('swap', r['a'], r['b'], r['esp'], r['bar'])
    await pg.wait_for_timeout(8000); r=await pg.evaluate(f"{L}.mezcla()"); print('tras 8s', r['esp'], r['bar'], r['bpm'])
    await pg.evaluate(f"{L}.mezcla({{tempo:2}})"); await pg.wait_for_timeout(5000); r=await pg.evaluate(f"{L}.mezcla()"); print('tempo+2', r['bpm'], r['meta'])
    await pg.screenshot(path=f'/tmp/t/m3_{TAG}_tocar2.png')
    print('tarde', await pg.evaluate("window.__tarde||0"), 'errores', errs)
    await b.close()
asyncio.run(main())
