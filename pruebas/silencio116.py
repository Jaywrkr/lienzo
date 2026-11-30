# Reproduce la cabina varios minutos mirando el nivel del máster: ¿se queda mudo? ¿aparecen NaN?
import asyncio, sys, json
from playwright.async_api import async_playwright
MIN=float(sys.argv[1]) if len(sys.argv)>1 else 3
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900},service_workers='block')).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1500); L='window.__lienzo'
    for k in ['berlin','melodico','neon','raiz','grano','chicle']:
      await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(650)
    await pg.evaluate(f"{L}.vista('cabina')"); await pg.wait_for_timeout(700)
    await pg.evaluate(f"{L}.cdj({{cargar:['b',1]}})"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    async def nivel():
      rs=[]
      for _ in range(5): rs.append(await pg.evaluate(f"{L}.salida()")); await pg.wait_for_timeout(100)
      r=max(rs,key=lambda q:q['db']); r['nan']=max(q['nan'] for q in rs); return r
    n=int(MIN*60/10); mudo=0
    for i in range(n):
      v=i%2==0
      for j in range(11): await pg.evaluate(f"(()=>{{const x=document.getElementById('mzxf'); x.value={(j*10 if v else 100-j*10)}; x.dispatchEvent(new Event('input',{{bubbles:true}}))}})()"); await pg.wait_for_timeout(150)
      await pg.evaluate(f"{L}.cdj({{cargar:['{'a' if v else 'b'}',{(i+2)%6}]}})")
      await pg.evaluate(f"{L}.escTap({(i*3)%8},'{'a' if v else 'b'}')")
      for k in range(4):
        await pg.wait_for_timeout(2000); r=await nivel()
        if r['nan'] or r['db']<-70: mudo+=1
        if k==3 or r['nan'] or r['db']<-70: print(f"{round((i*10+k*2.5)/60,1)} min", json.dumps(r))
    print('MUDO', mudo)
    if mudo: errs.append('ERR se quedó mudo '+str(mudo))
    # LOOP: tocar la sección 3 del deck que manda y verificar que no avanza
    k='a' if (await pg.evaluate(f"{L}.mezcla({{}}).xf"))<.5 else 'b'
    await pg.evaluate(f"document.querySelector('#mz .mzd[data-k={k}] [data-e=\"2\"]').click()"); await pg.wait_for_timeout(800)
    lp=await pg.evaluate(f"{L}.esc()"); print('loop', lp, 'marca', await pg.evaluate(f"document.querySelector('#mz .mzd[data-k={k}] [data-e=\"2\"]').classList.contains('loop')"), await pg.evaluate(f"document.querySelector('#mz .mzd[data-k={k}] .mzw').textContent"))
    await pg.evaluate(f"{L}.cad(4)")  # arreglo rápido: cada 4 compases querría avanzar
    await pg.wait_for_timeout(20000); e1=await pg.evaluate(f"{L}.esc().now"); print('sigue en la 3 tras 20 s:', e1==2)
    if e1!=2: errs.append('ERR el loop no se sostuvo')
    await pg.screenshot(path='/tmp/t/loop116.png')
    # salvavidas: rompo el audio con un valor NaN y espero que se rearme solo
    await pg.evaluate(f"{L}.romper()"); await pg.wait_for_timeout(1500); print('roto', await pg.evaluate(f"{L}.salida()"))
    await pg.wait_for_timeout(6000); r=await pg.evaluate(f"{L}.salida()"); print('después', r)
    if r['nan'] or r['db']<-70: errs.append('ERR no se recuperó')
    print('errores', errs); await b.close()
asyncio.run(main())
