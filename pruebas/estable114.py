import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
    ids=[]
    for k in await pg.evaluate(f"{L}.demos()"):
      ids.append(await pg.evaluate(f"{L}.demo('{k}')")); await pg.wait_for_timeout(650)
    antes=await pg.evaluate(f"JSON.stringify({L}.escInfo('{ids[0]}'))")
    kb=await pg.evaluate("Math.round(localStorage['lienzo-escenas'].length/1024)"); print('escenas KB', kb, 'compacto', await pg.evaluate("JSON.parse(localStorage['lienzo-escenas'])._p"))
    await pg.reload(); await pg.wait_for_timeout(2200)
    print('igual tras recargar', antes==await pg.evaluate(f"JSON.stringify({L}.escInfo('{ids[0]}'))"))
    # formato viejo → se lee y se convierte
    await pg.evaluate(f"(()=>{{const o={{}}; o['{ids[1]}']=[{{mo:'red',su:'melodico',z:'{ids[1]}',n:'VIEJA',len:8,F:[{{ty:'kick',x:.5,y:.5,v:2,s:5,r:0,vol:1,rx:0,ry:0}}],D:[]}}]; localStorage['lienzo-escenas']=JSON.stringify(o)}})()")
    await pg.reload(); await pg.wait_for_timeout(2200)
    print('formato viejo', await pg.evaluate(f"JSON.stringify({L}.escInfo('{ids[1]}'))"))
    chicos=await pg.evaluate("[...document.querySelectorAll('button')].filter(x=>x.offsetWidth>0&&(x.offsetHeight<28||x.offsetWidth<28)).map(x=>(x.id||x.className||x.parentNode.id||x.parentNode.className)+':'+x.offsetWidth+'x'+x.offsetHeight)")
    print('chicos',len(chicos),chicos)
    # cabezal del arreglo
    await pg.evaluate(f"{L}.demo('grano')"); await pg.wait_for_timeout(1200)
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(9000)
    print('cabezal --p', await pg.evaluate("getComputedStyle(document.querySelector('#esc button.now')).getPropertyValue('--p')"))
    await pg.evaluate(f"{L}.vista('set')"); await pg.wait_for_timeout(1000); await pg.screenshot(path='/tmp/t/e114_set.png')
    print('errores', errs); await b.close()
asyncio.run(main())
