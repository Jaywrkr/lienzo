import asyncio, json
from playwright.async_api import async_playwright
L='window.__lienzo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.wait_for_timeout(200)
    for su in ['tech','afro']: await pg.evaluate(f"{L}.setNueva('{su}')"); await pg.wait_for_timeout(900); await pg.keyboard.press('Enter')
    await pg.evaluate(f"{L}.nav({{todo:1}})"); await pg.wait_for_timeout(400); n0=await pg.evaluate(f"{L}.nav()"); print('todo', n0)
    box=await pg.evaluate("(()=>{const r=document.getElementById('cv').getBoundingClientRect();return [r.left+r.width/2, r.top+r.height/2]})()")
    await pg.mouse.move(box[0]+100, box[1]); await pg.mouse.wheel(0, -300); await pg.wait_for_timeout(200); print('rueda mouse (zoom)', await pg.evaluate(f"{L}.nav()"))
    await pg.evaluate("(()=>{const cv=document.getElementById('cv');const r=cv.getBoundingClientRect();cv.dispatchEvent(new WheelEvent('wheel',{deltaX:12.5,deltaY:-30.3,deltaMode:0,clientX:r.left+300,clientY:r.top+300,bubbles:true,cancelable:true}))})()")
    print('trackpad (mueve)', await pg.evaluate(f"{L}.nav()"))
    await pg.evaluate("(()=>{const cv=document.getElementById('cv');const r=cv.getBoundingClientRect();cv.dispatchEvent(new WheelEvent('wheel',{deltaY:-8,ctrlKey:true,deltaMode:0,clientX:r.left+300,clientY:r.top+300,bubbles:true,cancelable:true}))})()")
    print('pellizco', await pg.evaluate(f"{L}.nav()"))
    # espacio + arrastrar
    a=await pg.evaluate(f"{L}.nav()"); await pg.keyboard.down('Space'); await pg.mouse.move(box[0], box[1]); await pg.mouse.down(); await pg.mouse.move(box[0]+150, box[1]+80, steps=6); await pg.mouse.up(); await pg.keyboard.up('Space'); await pg.wait_for_timeout(200)
    c=await pg.evaluate(f"{L}.nav()"); print('espacio+arrastrar', a['x'],a['y'],'->',c['x'],c['y'], 'play?', await pg.evaluate("document.getElementById('play').getAttribute('aria-pressed')"))
    await pg.keyboard.press('Space'); await pg.wait_for_timeout(1500); print('espacio solo = play', await pg.evaluate("document.getElementById('play').getAttribute('aria-pressed')"))
    # botón del medio
    a=c; await pg.mouse.move(box[0], box[1]); await pg.mouse.down(button='middle'); await pg.mouse.move(box[0]-120, box[1]-60, steps=5); await pg.mouse.up(button='middle'); c=await pg.evaluate(f"{L}.nav()"); print('medio', a['x'],'->',c['x'])
    # botones
    await pg.click('#znt'); await pg.wait_for_timeout(400); print('ver todo', await pg.evaluate(f"{L}.nav()"))
    await pg.evaluate("document.getElementById('zns').click()"); await pg.wait_for_timeout(600); print('canción', await pg.evaluate(f"{L}.nav()"), (await pg.evaluate(f"{L}.setInfo()"))['cur'])
    await pg.keyboard.press('Shift+Digit1'); await pg.wait_for_timeout(400); print('shift1', (await pg.evaluate(f"{L}.nav()"))['fit'])
    await pg.screenshot(path='/tmp/t/n1.png')
    # celular: un dedo en el vacío mueve
    tel=await (await b.new_context(viewport={'width':390,'height':760},is_mobile=True,has_touch=True)).new_page(); tel.on('pageerror',lambda e:errs.append(str(e)))
    await tel.goto('http://localhost:8796/'); await tel.wait_for_timeout(2500); await tel.evaluate(f"{L}.mapaAgranda()"); await tel.evaluate(f"{L}.nav({{zoom:2.5}})"); await tel.wait_for_timeout(300)
    a=await tel.evaluate(f"{L}.nav()")
    await tel.evaluate("""(()=>{const cv=document.getElementById('cv');const r=cv.getBoundingClientRect();let x=r.left+20,y=r.top+r.height-40;const ev=(t,xx,yy)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',isPrimary:true,clientX:xx,clientY:yy,bubbles:true,cancelable:true}));ev('pointerdown',x,y);for(let i=1;i<=8;i++)ev('pointermove',x+i*10,y-i*6);ev('pointerup',x+80,y-48);})()""")
    c=await tel.evaluate(f"{L}.nav()"); print('dedo en el vacío', a['x'],a['y'],'->',c['x'],c['y'])
    await tel.screenshot(path='/tmp/t/n2_tel.png')
    print('errores', errs); await b.close()
asyncio.run(main())
