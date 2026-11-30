import asyncio, sys
from playwright.async_api import async_playwright
PORT=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(f'http://localhost:{PORT}/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()")
    zs=[]
    for k in ['berlin','melodico','neon','raiz']:
      zs.append(await pg.evaluate(f"{L}.demo('{k}')")); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.cad(0)")
    await pg.evaluate("""window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({entryTypes:['longtask']})""")
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(800)
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    st=lambda: pg.evaluate("({tarde:window.__tarde||0, renders:window.__renders||0, lt:window.__lt.length, ltMax:Math.round(Math.max(0,...window.__lt)), ltSum:Math.round(window.__lt.reduce((a,b)=>a+b,0))})")
    async def drop(k):
      await pg.evaluate(f"window.__lienzo.escTap(3,'{k}')")
    for i,(k,v) in enumerate([('b',1),('xf',1),('a',2),('xf',0),('b',3),('xf',1),('a',0),('xf',0),('b',1),('xf',1)]):
      if k=='xf':
        for j in range(11): await pg.evaluate(f"(()=>{{const x=document.getElementById('mzxf'); x.value={(j*10 if v else 100-j*10)}; x.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); await pg.wait_for_timeout(150)
      else:
        await pg.evaluate(f"{L}.cdj({{cargar:['{k}',{v}]}})"); await pg.wait_for_timeout(300); await drop(k)
      await pg.wait_for_timeout(2500)
    print(PORT, await st())
    if errs: print('ERR',errs[:2])
    await b.close()
asyncio.run(main())
