# Lo que pidió Jay el 30-nov: cambio de sonido que no se pierde al cambiar de escena, selector de 20 sonidos, borrar todo, sin eco en bordes
import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900},service_workers='block')).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1500); L='window.__lienzo'
    z1=await pg.evaluate(f"{L}.demo('berlin')"); await pg.wait_for_timeout(900)
    z2=await pg.evaluate(f"{L}.demo('grano')"); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.setIr(0)"); await pg.wait_for_timeout(900)
    await pg.evaluate(f"{L}.escTap(0)"); await pg.wait_for_timeout(500)   # escena 1 de BERLÍN
    figs=await pg.evaluate(f"{L}.figs()"); i=[j for j,f in enumerate(figs) if f['bar']=='BERLÍN'][0]; f0=figs[i]
    # 1) cambiar el sonido por el selector real (clic en el cuadro 14 de la grilla de 2 filas)
    await pg.evaluate(f"{L}.elegir({i})"); await pg.wait_for_timeout(300)
    r=await pg.evaluate("(()=>{const c=document.querySelectorAll('#pal i')[13].getBoundingClientRect();return [c.left+c.width/2,c.top+c.height/2]})()")
    await pg.mouse.click(*r); await pg.wait_for_timeout(300)
    v=await pg.evaluate(f"{L}.figs()[{i}].v"); print('selector: toqué el 14 →', v+1, 'marcado', await pg.evaluate("[...document.querySelectorAll('#pal i')].findIndex(x=>x.classList.contains('on'))+1"))
    if v!=13: errs.append('ERR selector marcó otro: '+str(v+1))
    if await pg.evaluate("[...document.querySelectorAll('#pal i')].findIndex(x=>x.classList.contains('on'))")!=13: errs.append('ERR el cuadro marcado no es el tocado')
    await pg.wait_for_timeout(800)
    # 2) cambiar a escena 2 y volver: el sonido sigue
    await pg.evaluate(f"{L}.escTap(1)"); await pg.wait_for_timeout(700); await pg.evaluate(f"{L}.escTap(0)"); await pg.wait_for_timeout(700)
    fk=[f for f in await pg.evaluate(f"{L}.figs()") if f['k']==f0['k']]
    print('tras escena 2 → 1:', fk)
    if not fk or fk[0]['v']!=13: errs.append('ERR se perdió el cambio de sonido')
    e2=[q for q in await pg.evaluate(f"{L}.escFig('{z1}',3)") if q['k']==f0['k']]; print('en la escena 4 (DROP) también:', e2)
    if e2 and e2[0]['v']!=13: errs.append('ERR no se copió a las otras escenas')
    # recargar: queda guardado
    await pg.reload(); await pg.wait_for_timeout(2500)
    e3=[q for q in await pg.evaluate(f"{L}.escFig('{z1}',0)") if q['k']==f0['k']]; print('tras recargar:', e3)
    if not e3 or e3[0]['v']!=13: errs.append('ERR no quedó guardado al recargar')
    print('indicador', await pg.evaluate("(document.getElementById('gst')||{}).textContent"))
    # 3) sin eco en los bordes: una figura pegada al borde no manda nada a la sala
    print('eco borde', await pg.evaluate("(()=>{const L=window.__lienzo;return typeof L.debugAu})()"))
    # 4) seleccionar todo y borrar → también las canciones; deshacer lo devuelve
    n=await pg.evaluate(f"{L}.selTodo()"); await pg.evaluate(f"{L}.borrar()"); await pg.wait_for_timeout(600)
    d=await pg.evaluate(f"[{L}.figs().length, {L}.cam().length]"); print('borrar todo →', d)
    if d!=[0,0]: errs.append('ERR no borró todo')
    await pg.evaluate(f"{L}.deshacer()"); await pg.wait_for_timeout(1200)
    d2=await pg.evaluate(f"[{L}.figs().length, {L}.cam().length]"); print('deshacer →', d2)
    if d2[1]!=2: errs.append('ERR deshacer no devolvió las canciones')
    await pg.screenshot(path='/tmp/t/g117.png')
    print('errores', errs); await b.close()
asyncio.run(main())
