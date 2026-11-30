import asyncio, json, sys
from playwright.async_api import async_playwright
K=sys.argv[1] if len(sys.argv)>1 else 'berlin'
ESCS=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '0,3,5,6').split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2000); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    z=await pg.evaluate(f"{L}.demo('{K}')"); await pg.wait_for_timeout(1200)
    print('barrio',z, 'escenas', await pg.evaluate(f"{L}.escDe('{z}')"), 'cad', await pg.evaluate(f"{L}.cad()"))
    await pg.evaluate(f"{L}.cad(0)")
    await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(600)
    await pg.evaluate(f"{L}.rx(true)")
    for i in ESCS:
      await pg.evaluate(f"{L}.escTap({i})"); await pg.wait_for_timeout(5500)
      r=await pg.evaluate(f"{L}.rx()")
      print(f'\n## esc {i+1} n',r['n'],'sonando',r.get('sonando')); print(' choques',r['choques']); print(' tension',r['tension'],r['tpar'][:3]); print(' ritmo',r['ritmo']); print(' bal',r['bal'],'| issues',r['issues'])
      await pg.screenshot(path=f'/tmp/t/club_{K}_{i}.png')
    if errs: print('ERRORES', errs)
    await b.close()
asyncio.run(main())
