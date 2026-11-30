import asyncio, sys, json
from playwright.async_api import async_playwright
TAG=sys.argv[1] if len(sys.argv)>1 else 'x'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for nom,vp,mob in [('pc',{'width':1440,'height':900},False),('tel',{'width':390,'height':844},True)]:
      ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
      await pg.evaluate(f"{L}.mapaAgranda()")
      for k in await pg.evaluate(f"{L}.demos()"):
        await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(900)
      await pg.wait_for_timeout(600)
      await pg.screenshot(path=f'/tmp/t/{TAG}_estudio_{nom}.png')
      if not mob:
        for v in ['set','cabina']:
          await pg.evaluate(f"document.querySelector('#uso [data-u={v}]').click()"); await pg.wait_for_timeout(1300)
          await pg.screenshot(path=f'/tmp/t/{TAG}_{v}_{nom}.png')
        await pg.evaluate("document.querySelector('#uso [data-u=estudio]').click()"); await pg.wait_for_timeout(800)
        await pg.evaluate(f"{L}.sel && 0")
        await pg.screenshot(path=f'/tmp/t/{TAG}_estudio2_{nom}.png')
      else:
        await pg.evaluate("document.querySelector('#set .cpn').click()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/t/{TAG}_nueva_{nom}.png')
        await pg.evaluate("document.querySelector('#set .cpn').click()"); await pg.evaluate("document.querySelector('#ctab [data-c=esc]').click()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/t/{TAG}_esc_{nom}.png')
      if errs: print(nom,'ERR',errs)
      await ctx.close()
    await b.close()
asyncio.run(main())
