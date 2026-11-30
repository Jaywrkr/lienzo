import asyncio, json
from playwright.async_api import async_playwright
U='http://localhost:8796/'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    tel=await b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True)
    pc=await b.new_context(viewport={'width':1440,'height':900})
    errs=[]
    for c,n in ((tel,'tel'),(pc,'pc')):
      c.on('weberror', lambda e,n=n: errs.append((n,str(e.error))))
    t=await tel.new_page(); await t.goto(U); await t.wait_for_timeout(2500)
    await t.evaluate("document.getElementById('mis').click()"); await t.wait_for_timeout(400)
    await t.screenshot(path='/tmp/t/a_tel_sin_codigo.png')
    await t.click('#nbnew'); await t.wait_for_timeout(800)
    code=await t.evaluate("localStorage.getItem('lienzo-codigo')"); print('codigo',code)
    await t.fill('#lzn','PRUEBA UNO'); await t.click('#lzg'); await t.wait_for_timeout(1200)
    await t.screenshot(path='/tmp/t/b_tel_guardada.png')
    print('blobs', await (await t.request.get(U+'__blobs')).text())
    st=await t.evaluate("window.__lienzo.canciones()"); print('tel',st)
    d=await pc.new_page(); await d.goto(U); await d.wait_for_timeout(2500)
    await d.evaluate("document.getElementById('mis').click()"); await d.wait_for_timeout(400)
    await d.fill('#nbin', code[:4].lower()+'-'+code[4:8]+'-'+code[8:]); await d.click('#nbok'); await d.wait_for_timeout(1500)
    st=await d.evaluate("window.__lienzo.canciones()"); print('pc',st)
    await d.screenshot(path='/tmp/t/c_pc_llego.png')
    # editar en pc: abrir y guardar cambio, ver que llega al tel
    nF=st['lista'][0][3] if st['lista'] else None
    await d.evaluate("[...document.querySelectorAll('#lzlist .lzr')].find(r=>r.textContent.includes('PRUEBA UNO')).querySelector('button').click()"); await d.wait_for_timeout(600)
    await d.evaluate("window.__lienzo.add && window.__lienzo.add('kick',.3,.3)")
    await d.evaluate("document.getElementById('mis').click()"); await d.wait_for_timeout(300)
    await d.fill('#lzn',''); await d.click('#lzg'); await d.wait_for_timeout(1200)
    await t.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await t.evaluate("window.__lienzo.lzSync()"); await t.wait_for_timeout(1200)
    print('tel2', await t.evaluate("window.__lienzo.canciones()"))
    # sin conexión
    await t.context.set_offline(True); await t.fill('#lzn','SIN RED'); await t.click('#lzg'); await t.wait_for_timeout(800)
    print('offline', await t.evaluate("window.__lienzo.canciones().st"))
    await t.context.set_offline(False); await t.evaluate("window.__lienzo.lzSync()"); await t.wait_for_timeout(1200)
    print('blobs2', await (await t.request.get(U+'__blobs')).text())
    await t.reload(); await t.wait_for_timeout(2500); print('tras recargar', await t.evaluate("window.__lienzo.canciones()"))
    print('errores', errs)
    await b.close()
asyncio.run(main())
