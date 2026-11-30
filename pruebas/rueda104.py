import asyncio, json, sys
from playwright.async_api import async_playwright
L='window.__lienzo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
    await pg.evaluate(f"{L}.mapaAgranda()")
    sus=['minimal','techno','afro','melodico','amapiano','tech']
    for su in sus: await pg.evaluate(f"{L}.setNueva('{su}')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(100)
    keys=[(0,False),(6,True),(2,False),(-5,False),(3,True),(1,False)]
    for i,(k,M) in enumerate(keys): await pg.evaluate(f"{L}.rueda({{i:{i},key:{k},maj:{str(M).lower()}}})")
    # más figuras en algunas para variar energía
    await pg.evaluate(f"{L}.setIr(1)"); await pg.wait_for_timeout(600)
    for ty in ['perc','acorde','shaker','pad']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.wait_for_timeout(300); r=await pg.evaluate(f"{L}.rueda()"); print('antes', r['fluidez'], [x[:5] for x in r['orden']])
    fx=await pg.evaluate("window.__lienzo.F ? 0 : 0")
    await pg.evaluate(f"{L}.rueda({{ordenar:'ola'}})"); r=await pg.evaluate(f"{L}.rueda()"); print('ola', r['fluidez'], [x[:5] for x in r['orden']])
    await pg.screenshot(path='/tmp/t/w1.png')
    loc0=await pg.evaluate("window.__lienzo.mezcla().figs.map(f=>f.bar).join(',')")
    await pg.evaluate(f"{L}.rueda({{rueda:1}})"); await pg.wait_for_timeout(700); r=await pg.evaluate(f"{L}.rueda()"); print('rueda', r['W'], r['H'], [x for x in r['orden']])
    loc1=await pg.evaluate("window.__lienzo.mezcla().figs.map(f=>f.bar).join(',')"); print('mismas figuras por canción tras mover:', loc0==loc1)
    await pg.screenshot(path='/tmp/t/w2.png')
    await pg.evaluate(f"{L}.vista('set')"); await pg.wait_for_timeout(600); n0=len(r['orden']); btn=await pg.query_selector('#setp .spt button')
    if btn: await btn.click(); await pg.wait_for_timeout(900)
    r=await pg.evaluate(f"{L}.rueda()"); print('puente', len(r['orden'])-n0, [x[:3] for x in r['orden']], r['fluidez'])
    await pg.evaluate(f"{L}.nav({{todo:1}})"); await pg.wait_for_timeout(500); await pg.screenshot(path='/tmp/t/w3.png')
    tel=await (await b.new_context(viewport={'width':390,'height':760},is_mobile=True,has_touch=True)).new_page(); tel.on('pageerror',lambda e:errs.append(str(e)))
    await tel.goto('http://localhost:8796/'); await tel.wait_for_timeout(2000)
    for su in ['minimal','techno','afro']: await tel.evaluate(f"{L}.setNueva('{su}')"); await tel.wait_for_timeout(900); await tel.keyboard.press('Enter')
    await tel.screenshot(path='/tmp/t/w4_tel.png')
    print('errores', errs); await b.close()
asyncio.run(main())
