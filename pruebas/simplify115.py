import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1500); L='window.__lienzo'
    for k in ['berlin','grano','neon']:
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(700)
    # respaldo
    r=await pg.evaluate(f"{L}.rsp('guardar')"); print('respaldo', r['n']>=1)
    orden0=await pg.evaluate(f"{L}.orden()")
    await pg.evaluate("document.getElementById('mis').click()"); await pg.wait_for_timeout(400)
    print('texto respaldo', await pg.evaluate("document.getElementById('lzres').textContent"))
    await pg.evaluate("document.getElementById('lzr').click()"); await pg.wait_for_timeout(400)
    filas=await pg.evaluate("document.querySelectorAll('#lzrl > div').length"); print('filas', filas)
    # cambio y vuelvo al respaldo
    await pg.evaluate(f"{L}.demo('raiz')"); await pg.wait_for_timeout(900); n1=len(await pg.evaluate(f"{L}.orden()"))
    await pg.evaluate("document.getElementById('mis').click()"); await pg.wait_for_timeout(300)
    if not await pg.evaluate("document.getElementById('misp').classList.contains('on')"): await pg.evaluate("document.getElementById('mis').click()")
    await pg.evaluate("document.getElementById('lzrl').classList.remove('on')"); await pg.evaluate("document.getElementById('lzr').click()"); await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelector('#lzrl > div button').click()"); await pg.evaluate("document.querySelector('#lzrl > div button').click()"); await pg.wait_for_timeout(900)
    print('restaurar', n1, '→', len(await pg.evaluate(f"{L}.orden()")))
    # selector de familia
    print('familias', await pg.evaluate("(()=>{const s=document.querySelector('#masg .mtsel'); s.value=3; s.dispatchEvent(new Event('change')); return [s.options.length, document.querySelector('#masg .mt button[aria-pressed=true]').textContent]})()"))
    # SET: arrastrar la curva
    await pg.evaluate(f"{L}.vista('set')"); await pg.wait_for_timeout(900)
    o0=await pg.evaluate(f"{L}.orden()")
    r0=await pg.evaluate("(()=>{const r=document.querySelector('#setp svg [data-i=\"0\"]').getBoundingClientRect(), s=document.querySelector('#setp svg').getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2, s.right-10]})()")
    await pg.mouse.move(r0[0],r0[1]); await pg.mouse.down(); await pg.mouse.move(r0[2],r0[1],steps=8); await pg.mouse.up(); await pg.wait_for_timeout(500)
    o1=await pg.evaluate(f"{L}.orden()"); print('orden', o0, '→', o1, 'cambió', o0!=o1 and o1[-1]==o0[0])
    await pg.screenshot(path='/tmp/t/s115_set.png')
    # CABINA: tira del arreglo
    await pg.evaluate(f"{L}.vista('cabina')"); await pg.evaluate(f"{L}.cdj({{cargar:['b',1]}})"); await pg.wait_for_timeout(800)
    print('tira', await pg.evaluate("[...document.querySelectorAll('#mz .mzd[data-k=a] [data-e]')].map(x=>x.style.flexGrow+'/'+x.style.getPropertyValue('--e'))"))
    await pg.screenshot(path='/tmp/t/s115_cab.png')
    print('fps', await pg.evaluate(f"{L}.fps()")>0)
    # el lienzo tiene que ocupar su escenario (si no, la app se ve rota aunque todo funcione)
    for vp,mob in [({'width':1440,'height':900},False),({'width':390,'height':844},True)]:
      q=await (await b.new_context(viewport=vp,is_mobile=mob,service_workers='block')).new_page(); await q.goto('http://localhost:8796/'); await q.wait_for_timeout(2000)
      c=await q.evaluate("(()=>{const c=document.getElementById('cv').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return [Math.round(c.width),Math.round(s.width),Math.round(c.height),Math.round(s.height)]})()")
      print('lienzo', vp['width'], c)
      if c[0]<c[1]*.95 or c[2]<c[3]*.9: errs.append('ERR lienzo chico '+str(c))
    print('errores', errs); await b.close()
asyncio.run(main())
