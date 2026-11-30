import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    # canción a mano + armar escenas
    await pg.evaluate(f"{L}.setNueva ? {L}.setNueva('tech') : 0")
    await pg.wait_for_timeout(1000)
    for ty in ['hat','perc','acorde','stab','ruido']: await pg.evaluate(f"{L}.addFig('{ty}')")
    r1=await pg.evaluate(f"{L}.armar()"); r2=await pg.evaluate(f"{L}.escInfo()"); print('armar',r1,r2)
    # demo + arreglo con largos
    z=await pg.evaluate(f"{L}.demo('berlin')"); await pg.wait_for_timeout(1200)
    print('demo escenas',await pg.evaluate(f"{L}.escInfo('{z}')"))
    await pg.evaluate("document.querySelector('#esc button em').click()"); await pg.wait_for_timeout(200)
    await pg.evaluate("document.querySelector('#esc button em').click()"); await pg.wait_for_timeout(200)
    print('largo esc1 tras 2 toques',await pg.evaluate(f"{L}.escInfo('{z}')[0]"))
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(11000)
    print('esc tras 11 s', await pg.evaluate(f"{L}.esc()"))
    if errs: print('ERR',errs)
    await b.close()
asyncio.run(main())
