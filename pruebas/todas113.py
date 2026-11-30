import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    for k in await pg.evaluate(f"{L}.demos()"):
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(700)
    c=await pg.evaluate(f"{L}.cam()"); print(len(c), [x['c'] for x in c])
    print('figs por canción', [x['figs'] for x in c])
    await pg.evaluate(f"{L}.vista('set')"); await pg.wait_for_timeout(1200); await pg.screenshot(path='/tmp/t/todas113.png')
    if errs: print('ERR',errs[:2])
    await b.close()
asyncio.run(main())
