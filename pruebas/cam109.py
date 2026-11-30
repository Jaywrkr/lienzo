import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    for k in await pg.evaluate(f"{L}.demos()"):
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(900)
    c0=await pg.evaluate(f"{L}.cam()"); print('camelot',c0)
    await pg.evaluate(f"{L}.nav({{todo:1}})"); await pg.wait_for_timeout(800)
    await pg.screenshot(path='/tmp/t/cam_mapa.png')
    # real drag of the first barrio by its ring: find screen position
    pos=await pg.evaluate("""(()=>{const c=document.querySelector('canvas'); const r=c.getBoundingClientRect(); const L=window.__lienzo; const s=L.nav(); return {r:[r.left,r.top,r.width,r.height], s}})()""")
    print('nav',str(pos)[:300])
    if errs: print('ERR',errs)
    await b.close()
asyncio.run(main())
async def drag():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    for k in ['berlin','melodico']:
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.nav({{todo:1}})"); await pg.wait_for_timeout(800)
    c=await pg.evaluate(f"{L}.cam()"); n=await pg.evaluate(f"{L}.nav()")
    S=n['S']; cl,ct,cw,ch=298,62,804,754
    sx=lambda x: cl+cw/2+(x-n['x'])*S; sy=lambda y: ct+ch/2+(y-n['y'])*S
    B=c[0]; x0=sx(B['x']+B['r']); y0=sy(B['y'])  # right edge of ring
    print('antes',c[0], 'pantalla',round(x0),round(y0))
    await pg.mouse.move(x0,y0); await pg.mouse.down(); 
    for i in range(1,11): await pg.mouse.move(x0+i*8,y0+i*12); await pg.wait_for_timeout(16)
    await pg.mouse.up(); await pg.wait_for_timeout(300)
    c2=await pg.evaluate(f"{L}.cam()"); print('después',c2[0], 'otra', c2[1])
    await pg.screenshot(path='/tmp/t/cam_drag.png')
    if errs: print('ERR',errs)
    await b.close()
asyncio.run(drag())
