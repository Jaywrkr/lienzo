import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for nom,vp,mob in [('pc',{'width':1440,'height':900},False),('tel',{'width':390,'height':844},True)]:
      ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
      await pg.evaluate(f"{L}.mapaAgranda()")
      for k in await pg.evaluate(f"{L}.demos()"):
        await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(900)
      await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(900)
      r=await pg.evaluate(f"{L}.cdj()"); print(nom,'1 entrar',json.dumps(r,ensure_ascii=False)[:600])
      await pg.screenshot(path=f'/tmp/t/cdj1_{nom}.png')
      # load best from list in B
      await pg.evaluate("document.querySelector('#mz .mzd[data-k=b] .mzbi:not(:disabled)').click()"); await pg.wait_for_timeout(700)
      r=await pg.evaluate(f"{L}.cdj()"); print(nom,'2 cargó B',r['A'],r['B'],'sig',r['sig'])
      await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
      await pg.screenshot(path=f'/tmp/t/cdj2_{nom}.png')
      if not mob:
        g=await pg.evaluate("(()=>{const r=document.querySelector('#mz .mzd[data-k=b] .mzgr').getBoundingClientRect();return [r.left+40,r.top+12]})()")
        await pg.mouse.move(*g); await pg.mouse.down(); await pg.mouse.move(g[0]-300,g[1]-350,steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
        r=await pg.evaluate(f"{L}.cdj()"); print('3 movido B',r['b'])
        await pg.evaluate("document.querySelector('#mz .mzmx .mzmin').click()"); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'/tmp/t/cdj3_{nom}.png')
        await pg.reload(); await pg.wait_for_timeout(2200)
        r=await pg.evaluate(f"{L}.cdj()"); print('4 tras recargar B',r['b'],'flot',r['flot'],r['A'],r['B'])
      if errs: print(nom,'ERR',errs)
      await ctx.close()
    await b.close()
asyncio.run(main())
