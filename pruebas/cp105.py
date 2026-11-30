import asyncio
from playwright.async_api import async_playwright
L='window.__lienzo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500); await pg.evaluate(f"{L}.mapaAgranda()")
    for su in ['minimal','minimal','techno']: await pg.evaluate(f"{L}.setNueva('{su}')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter')
    await pg.evaluate(f"{L}.setIr(1)"); await pg.wait_for_timeout(500)
    for ty in ['acorde','shaker']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1200)
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(800)
    await pg.evaluate(f"{L}.mezcla({{carga:['a',0]}})"); await pg.evaluate(f"{L}.mezcla({{carga:['b',1]}})"); await pg.wait_for_timeout(500)
    print('plan', await pg.evaluate(f"{L}.cp()"))
    await pg.click('#mzcpb'); await pg.wait_for_timeout(300); r=await pg.evaluate(f"{L}.cp()"); print('arranca', r['on'], 'bar', r['bar'], 'inicio', r['bar0'])
    for i in range(10):
      await pg.wait_for_timeout(4000); r=await pg.evaluate(f"{L}.cp()"); print(' t', (i+1)*4, 's xf', r['xf'], 'on', r['on'], 'bar', r['bar'], 'eq', r['eq'])
      if not r['on'] and r['xf']>0.99: break
    await pg.screenshot(path='/tmp/t/c1.png')
    # cadena
    await pg.evaluate(f"{L}.cp({{cadena:16}})"); m0=await pg.evaluate(f"{L}.cp()"); print('cadena', m0['cad'], m0['A'], m0['B'])
    for i in range(14):
      await pg.wait_for_timeout(5000); r=await pg.evaluate(f"{L}.cp()")
      if r['on'] or r['A']!=m0['A'] or r['B']!=m0['B']: print(' cadena actuó', (i+1)*5,'s', r['on'], r['A'], r['B'], r['xf']); break
    print('errores', errs, 'tarde', await pg.evaluate('window.__tarde||0')); await b.close()
asyncio.run(main())
