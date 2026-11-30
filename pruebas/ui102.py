import asyncio, json, sys
from playwright.async_api import async_playwright
VP=json.loads(sys.argv[1]) if len(sys.argv)>1 else {'width':1440,'height':900}; TAG=sys.argv[2] if len(sys.argv)>2 else 'pc'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); m=VP['width']<500
    pg=await (await b.new_context(viewport=VP,is_mobile=m,has_touch=m,device_scale_factor=2 if m else 1)).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000); L='window.__lienzo'
    await pg.screenshot(path=f'/tmp/t/u0_{TAG}.png')
    # nueva canción por la interfaz
    await pg.click('#set .scn'); await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'/tmp/t/u1_{TAG}_generos.png')
    await pg.click('#set .scg:not(.sco) button:nth-child(3)'); await pg.wait_for_timeout(900)
    await pg.keyboard.type('NOCHE LARGA'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(300)
    await pg.evaluate(f"{L}.setNueva('techno')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter')
    await pg.evaluate(f"{L}.setNueva('afro')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter')
    print('set', await pg.evaluate(f"{L}.setInfo()"))
    print('mezcla', [(f['ty'],f['bar']) for f in (await pg.evaluate(f"{L}.mezcla()"))['figs']])
    # ir a la primera
    await pg.click('#set .sc:nth-child(1)'); await pg.wait_for_timeout(800); print('cam en', (await pg.evaluate(f"{L}.setInfo()"))['cur'])
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(600)
    await pg.evaluate(f"{L}.rx(true)"); await pg.wait_for_timeout(4500)
    await pg.screenshot(path=f'/tmp/t/u2_{TAG}_crear.png')
    # ayuda
    a=await pg.evaluate(f"{L}.ayuda(true)"); print('ayuda', a)
    await pg.hover('#set .sc') if not m else await pg.tap('#set .sc')
    await pg.wait_for_timeout(300); print('hlp:', await pg.evaluate("document.getElementById('hlp').textContent"))
    await pg.click('#hlp button'); await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'/tmp/t/u3_{TAG}_ayuda.png')
    await pg.evaluate(f"{L}.ayuda(false)"); await pg.evaluate("document.getElementById('ley').classList.remove('on')")
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f'/tmp/t/u4_{TAG}_tocar.png')
    print('errores', errs); await b.close()
asyncio.run(main())
