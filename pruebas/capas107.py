import asyncio
from playwright.async_api import async_playwright
L='window.__lienzo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500); await pg.evaluate(f"{L}.mapaAgranda()")
    for su in ['minimal','minimal']: await pg.evaluate(f"{L}.setNueva('{su}')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter')
    for i in (0,1):
      await pg.evaluate(f"{L}.setIr({i})"); await pg.wait_for_timeout(500)
      for ty in ['acorde','shaker']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(800)
    await pg.evaluate(f"{L}.mezcla({{carga:['a',0]}})"); await pg.evaluate(f"{L}.mezcla({{carga:['b',1]}})"); await pg.wait_for_timeout(300)
    await pg.evaluate(f"{L}.cp({{modo:'capas', mezclar:1}})")
    seen=set()
    for i in range(60):
      await pg.wait_for_timeout(600); r=await pg.evaluate(f"{L}.cp()")
      if r['capa'] is None and not r['on']: print('fin xf', r['xf']); break
      if r['capa'] is None: continue
      u=round(r['capa'],2); key=round(u*8)
      if key in seen: continue
      seen.add(key)
      g={}
      for d,c,x in r['gs']:
        if d: g.setdefault(d,{})[c]=x
      print('u',u,'xf',r['xf'],'A',g.get('a'),'B',g.get('b'))
    await pg.screenshot(path='/tmp/t/k107.png')
    print('errores', errs); await b.close()
asyncio.run(main())
