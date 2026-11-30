import asyncio, json, sys
from playwright.async_api import async_playwright
ESC=[('solo kick',['kick']),('graves chocan',['kick','bajo','tr808','sub']),('completo',['kick','bajo','hat','perc','acorde','pad']),('melodias',['kick','organo','pad','piano','cuerdas']),('percusion llena',['kick','hat','perc','shaker','conga','bongo','pandereta','claves','ride'])]
async def uno(b, nom, tys, shot=None):
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.evaluate(f"{L}.camZoom(3, innerWidth/2, innerHeight/2)"); await pg.evaluate(f"{L}.camMueve(2200,0)")
    await pg.evaluate(f"{L}.barrios('nuevo')")
    for ty in tys: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(800)
    await pg.evaluate(f"{L}.rx(true)"); await pg.wait_for_timeout(5000)
    r=await pg.evaluate(f"{L}.rx()"); print('\n##',nom,'n',r['n']); print(' choques',r['choques'],'| tension',r['tension'],r['tpar'][:3]); print(' ritmo',r['ritmo']); print(' bal',r['bal'],'| issues',r['issues'])
    if shot: await pg.screenshot(path=shot)
    if nom=='graves chocan' and r['choques']:
        await pg.evaluate(f"{L}.rxAcc(0,0)"); await pg.wait_for_timeout(4000); r=await pg.evaluate(f"{L}.rx()"); print(' tras BAJAR', r['choques'])
    if errs: print('ERRORES', errs)
    await pg.context.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for i,(n,t) in enumerate(ESC): await uno(b,n,t,'/tmp/t/r_%d.png'%i)
    await b.close()
asyncio.run(main())
