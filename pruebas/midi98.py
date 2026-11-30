import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.evaluate(f"{L}.camZoom(2.2, innerWidth/2, innerHeight/2)")
    for dx,su in ((400,'tech'),(-800,'melodico'),(0,'techno')):
      if dx==0: await pg.evaluate(f"{L}.camMueve(400,-500)")
      else: await pg.evaluate(f"{L}.camMueve({dx},0)")
      await pg.evaluate(f"{L}.barrios('nuevo')"); await pg.evaluate(f"{L}.suelo('{su}')")
      for ty in ['kick','bajo','hat']: await pg.evaluate(f"{L}.addFig('{ty}')")
      await pg.wait_for_timeout(300)
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(600)
    await pg.evaluate(f"(()=>{{const c={L}.cdj(); if(!c.B) {L}.cdj({{cargar:['b', c.A==={L}.cam()[0].n?1:0]}})}})()"); await pg.wait_for_timeout(400)
    print('boton midi visible', await pg.evaluate("getComputedStyle(document.getElementById('mzmi')).display"))
    # aprender: crossfader <- CC 74 ; filtro A <- CC 71 ; graves B <- pad nota 36 ; siguiente A <- pad 37
    await pg.evaluate(f"{L}.midi(null, true)"); await pg.wait_for_timeout(300)
    await pg.click('#mzxf'); await pg.wait_for_timeout(200); print('sel', (await pg.evaluate(f"{L}.midi()"))['sel'])
    await pg.screenshot(path='/tmp/t/k1_aprender.png')
    await pg.evaluate(f"{L}.midi([0xB0,74,0])")
    await pg.click('.mzd[data-k=a] [data-fl]'); await pg.evaluate(f"{L}.midi([0xB0,71,64])")
    await pg.click('.mzd[data-k=b] [data-q=\"0\"]'); await pg.evaluate(f"{L}.midi([0x99,36,100])")
    await pg.evaluate("document.querySelector('.mzd[data-k=a] .mzs').click()"); await pg.evaluate(f"{L}.midi([0x99,37,100])")
    r=await pg.evaluate(f"{L}.midi(null,false)"); print('mapa', r['map'])
    m0=await pg.evaluate(f"{L}.mezcla()"); print('antes', m0['xf'], m0['a'], m0['b'])
    await pg.evaluate(f"{L}.midi([0xB0,74,127])"); await pg.evaluate(f"{L}.midi([0xB0,71,20])"); await pg.evaluate(f"{L}.midi([0x99,36,90])"); await pg.evaluate(f"{L}.midi([0x89,36,0])")
    await pg.evaluate(f"{L}.midi([0x99,37,90])"); await pg.wait_for_timeout(500)
    m=await pg.evaluate(f"{L}.mezcla()"); print('despues xf', m['xf'], 'A', m['a'], 'B', m['b'], 'esp', m['esp'])
    print('figs', [(f['bar'],f['lo'],f['fq']) for f in m['figs'] if f['au']])
    print('corte B graves:', await pg.evaluate("document.querySelector('.mzd[data-k=b] [data-q=\"0\"]').classList.contains('off')"))
    await pg.screenshot(path='/tmp/t/k2_tocando.png')
    await pg.reload(); await pg.wait_for_timeout(2500); print('mapa guardado tras recargar', len((await pg.evaluate(f"{L}.midi()"))['map']))
    print('errores', errs); await b.close()
asyncio.run(main())
