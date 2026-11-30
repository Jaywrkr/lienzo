import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=await (await b.new_context(viewport={'width':1440,'height':900})).new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(3000); L='window.__lienzo'
    await pg.evaluate(f"{L}.mapaAgranda()"); await pg.evaluate(f"{L}.camZoom(2.2, innerWidth/2, innerHeight/2)")
    await pg.evaluate(f"{L}.camMueve(400,0)"); await pg.evaluate(f"{L}.barrios('nuevo')")
    for ty in ['kick','bajo']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate(f"{L}.camMueve(-800,0)"); await pg.evaluate(f"{L}.mezcla({{tick:1}})"); await pg.evaluate(f"{L}.barrios('nuevo')")
    for ty in ['kick','pad']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    await pg.evaluate(f"{L}.mezcla({{modo:'tocar'}})"); await pg.wait_for_timeout(500)
    await pg.evaluate(f"(()=>{{const c={L}.cdj(); if(!c.B) {L}.cdj({{cargar:['b', c.A==={L}.cam()[0].n?1:0]}})}})()"); await pg.wait_for_timeout(400)
    await pg.click('.mzd[data-k=b] .mzq'); await pg.wait_for_timeout(500)
    print('lista', await pg.evaluate("[...document.querySelectorAll('#mz .mzl button')].map(b=>b.textContent)"))
    await pg.click('#mz .mzl [data-cm=dividir]'); await pg.wait_for_timeout(300)
    await pg.click('.mzd[data-k=b] .mzq'); await pg.wait_for_timeout(500)
    r=await pg.evaluate(f"{L}.cue()"); m=await pg.evaluate(f"{L}.mezcla()"); print('cue', r['modo'], r['on'], r['ch'], r['max']); print('figs [ty, cue, xfader]', r['figs'], 'decks', m['a'], m['b'], m['xf'])
    # nivel real en la salida principal sigue sonando
    lvl=await pg.evaluate("(()=>{const a=window.__anM; if(!a) return null; const d=new Float32Array(a.fftSize); a.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs));})()"); print('nivel sala', lvl)
    await pg.evaluate(f"{L}.mezcla({{carga:['b',1]}})"); await pg.wait_for_timeout(400); r=await pg.evaluate(f"{L}.cue()"); print('B esperando frase (debe oírse en audífonos):', r['figs'])
    await pg.screenshot(path='/tmp/t/c1_cue.png')
    await pg.evaluate(f"{L}.cue({{modo:'no'}})"); r=await pg.evaluate(f"{L}.cue()"); print('apagado', r['figs'])
    print('errores', errs); await b.close()
asyncio.run(main())
