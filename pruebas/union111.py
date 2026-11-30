import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    for k in ['berlin','melodico']:
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.vista('cabina')"); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.cdj({{cargar:['b',0]}})"); await pg.wait_for_timeout(500)
    q=lambda: pg.evaluate(f"(()=>{{const c={L}.cdj(); return [c.unido, [c.a.x,c.a.y,c.a.w], [c.mx.x,c.mx.y,c.mx.w], [c.b.x,c.b.y,c.b.w]]}})()")
    print('separados', await q())
    await pg.evaluate("document.querySelector('#mz .mzun').click()"); await pg.wait_for_timeout(300)
    print('unidos', await q()); await pg.screenshot(path='/tmp/t/u1_unidos.png')
    g=await pg.evaluate("(()=>{const r=document.querySelector('#mz .mzp[data-p=b] .mzgr').getBoundingClientRect();return [r.left+40,r.top+12]})()")
    await pg.mouse.move(*g); await pg.mouse.down(); await pg.mouse.move(g[0]-200,g[1]-300,steps=8); await pg.mouse.up(); await pg.wait_for_timeout(300)
    print('grupo movido', await q()); await pg.screenshot(path='/tmp/t/u2_movido.png')
    await pg.evaluate("document.querySelector('#mz .mzun').click()"); await pg.wait_for_timeout(300)
    # separate: drag B near A's right edge to test magnet
    c=await q(); ax,ay,aw=c[1]; 
    g=await pg.evaluate("(()=>{const r=document.querySelector('#mz .mzp[data-p=b] .mzgr').getBoundingClientRect();return [r.left+40,r.top+12,r.left,r.top]})()")
    tx=ax+aw+10; ty=ay+7
    await pg.mouse.move(g[0],g[1]); await pg.mouse.down(); await pg.mouse.move(tx+40,ty+12,steps=10); await pg.mouse.up(); await pg.wait_for_timeout(300)
    print('imán B junto a A', await q())
    await pg.reload(); await pg.wait_for_timeout(2200); print('tras recargar', await q())
    if errs: print('ERR',errs)
    await b.close()
asyncio.run(main())
