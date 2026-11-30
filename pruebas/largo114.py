# prueba larga: CABINA con CADENA automática unos minutos; mide golpes tarde, tareas largas y memoria
import asyncio, sys
from playwright.async_api import async_playwright
MIN=float(sys.argv[1]) if len(sys.argv)>1 else 4
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    for k in ['grano','madera','lupa','hilo','pulso','chicle','surco','hongo']:
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(650)
    await pg.evaluate("""window.__lt=[];new PerformanceObserver(l=>{for(const e of l.getEntries())window.__lt.push(e.duration)}).observe({entryTypes:['longtask']})""")
    await pg.evaluate(f"{L}.vista('cabina')"); await pg.wait_for_timeout(800)
    await pg.evaluate(f"{L}.cdj({{cargar:['b',1]}})"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    n=int(MIN*60/20)
    for i in range(n):
      # cada 20 s: cruza al otro deck y carga la siguiente canción en el que quedó libre
      v = i%2==0
      for j in range(11): await pg.evaluate(f"(()=>{{const x=document.getElementById('mzxf'); x.value={(j*10 if v else 100-j*10)}; x.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); await pg.wait_for_timeout(200)
      await pg.evaluate(f"{L}.cdj({{cargar:['{'a' if v else 'b'}',{(i+2)%8}]}})")
      await pg.wait_for_timeout(17500)
      if i%3==2 or i==n-1:
        print(f'min {round((i+1)*20/60,1)}', await pg.evaluate("({tarde:window.__tarde||0, largas:window.__lt.length, peor:Math.round(Math.max(0,...window.__lt)), heapMB: performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):0, au:window.__lienzo.debugAu().au})"))
    print('errores', errs); await b.close()
asyncio.run(main())
