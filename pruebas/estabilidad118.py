# v118: cada acción del estudio se deshace sola (una por una), se rehace, y borrar quita todo lo que debe
import asyncio, sys
from playwright.async_api import async_playwright
L = 'window.__lienzo'

async def main(cel=False):
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    vp = {'width': 390, 'height': 844} if cel else {'width': 1440, 'height': 900}
    ctx = await b.new_context(viewport=vp, service_workers='block', has_touch=cel, is_mobile=cel)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append('JS ' + str(e)[:150]))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1500)
    z1 = await pg.evaluate(f"{L}.demo('berlin')"); await pg.wait_for_timeout(700)
    await pg.evaluate(f"{L}.demo('grano')"); await pg.wait_for_timeout(700)
    await pg.evaluate(f"{L}.setIr(0)"); await pg.wait_for_timeout(700)
    await pg.evaluate(f"{L}.escTap(0)"); await pg.wait_for_timeout(1500)
    est = lambda: pg.evaluate(f"{L}.estado()")
    hist = lambda: pg.evaluate(f"{L}.hist()")
    berlin = lambda: pg.evaluate(f"{L}.figs().map((f,i)=>[i,f.bar]).filter(q=>q[1]==='BERLÍN').map(q=>q[0])")

    async def paso(nombre, accion, espera=900):
      s0, h0 = await est(), await hist()
      await accion(); await pg.wait_for_timeout(espera)
      s1, h1 = await est(), await hist()
      if s1 == s0: errs.append(f'ERR {nombre}: no cambió nada'); return
      if h1 != h0 + 1: errs.append(f'ERR {nombre}: dejó {h1-h0} pasos (debe ser 1)')
      await pg.evaluate(f"{L}.deshacer()"); await pg.wait_for_timeout(400)
      if await est() != s0: errs.append(f'ERR {nombre}: deshacer no volvió justo al estado anterior')
      await pg.evaluate(f"{L}.rehacer()"); await pg.wait_for_timeout(400)
      if await est() != s1: errs.append(f'ERR {nombre}: rehacer no volvió al cambio')
      print('✓' if not [e for e in errs if nombre in e] else '✗', nombre, [e for e in errs if nombre in e])

    i = (await berlin())[0]
    async def sonido():
      await pg.evaluate(f"{L}.elegir({i})"); await pg.wait_for_timeout(250)
      r = await pg.evaluate("(()=>{const c=document.querySelectorAll('#pal i')[7].getBoundingClientRect();return c.width?[c.left+c.width/2,c.top+c.height/2]:null})()")
      if r: await pg.mouse.click(*r)
      else: await pg.evaluate(f"{L}.setSonido({i},7)")
    await paso('cambiar sonido', sonido)

    async def arrastrar():
      j = (await berlin())[0]; x, y = await pg.evaluate(f"{L}.pos({j})")
      await pg.mouse.move(x, y); await pg.mouse.down()
      for k in range(8): await pg.mouse.move(x + 6*k, y + 4*k); await pg.wait_for_timeout(30)
      await pg.mouse.up()
    await paso('arrastrar figura', arrastrar)

    await paso('agregar figura', lambda: pg.evaluate(f"{L}.addFig('palmada')"))

    async def borrar1():
      j = (await berlin())[1]; await pg.evaluate(f"{L}.elegir({j})"); await pg.evaluate(f"{L}.borrar()")
    k_borrada = await pg.evaluate(f"{L}.figs()[{(await berlin())[1]}].k")
    await paso('borrar una figura', borrar1)
    # la figura borrada no revive en otra escena
    await pg.evaluate(f"{L}.escTap(3)"); await pg.wait_for_timeout(900)
    if any(f['k'] == k_borrada for f in await pg.evaluate(f"{L}.figs()")): errs.append('ERR la figura borrada revivió en la escena 4')
    if any(q.get('k') == k_borrada for q in await pg.evaluate(f"{L}.escFig('{z1}',5)")): errs.append('ERR la figura borrada sigue guardada en la escena 6')
    print('✓ borrada no revive en otras escenas' if not [e for e in errs if 'revivió' in e or 'sigue guardada' in e] else '✗ borrada revive')

    # cambiar de escena NO es un paso de deshacer
    h0 = await hist(); await pg.evaluate(f"{L}.escTap(1)"); await pg.wait_for_timeout(1500); h1 = await hist()
    if h1 != h0:
      errs.append(f'ERR cambiar de escena dejó {h1-h0} pasos'); print('LOG', await pg.evaluate('JSON.stringify((window.__hl||[]).slice(-2))'))
      import json as J; x,y=await pg.evaluate(f"{L}.histPar()"); X,Y=J.loads(x),J.loads(y)
      for k in X:
        if X[k]!=Y[k]: print('  difiere', k, str(X[k])[:150] if k!='F' else [ (a,b) for a,b in zip(X[k],Y[k]) if a!=b][:1], '|', str(Y[k])[:150] if k!='F' else len(Y[k]))
    else: print('✓ cambiar de escena no ensucia el deshacer')

    await paso('canción nueva', lambda: pg.evaluate(f"{L}.demo('neon')"), 1200)
    await paso('borrar canción entera', lambda: pg.evaluate(f"{L}.borrarCancion(0)"), 1200)
    # tras borrar la canción no quedan figuras sueltas ni escenas
    antes = await pg.evaluate(f"{L}.figs().filter(f=>!f.bar).length")
    await pg.evaluate(f"{L}.borrarCancion(0)"); await pg.wait_for_timeout(1200)
    sueltas = await pg.evaluate(f"{L}.figs().filter(f=>!f.bar).length") - antes
    if sueltas: errs.append(f'ERR quedaron {sueltas} figuras sueltas tras borrar la canción')
    print('✓ borrar canción no deja figuras sueltas' if not sueltas else '✗ figuras sueltas')
    await pg.evaluate(f"{L}.deshacer()"); await pg.wait_for_timeout(500)

    # canción mucho más grande con el deslizador TAMAÑO: crece con sus figuras y se deshace en un paso
    r0 = (await pg.evaluate(f"{L}.cam()"))[0]['r']
    async def agrandar():
      await pg.evaluate(f"{L}.barAbre(0)"); await pg.wait_for_timeout(300)
      box = await pg.evaluate("(()=>{const r=document.getElementById('bartam').getBoundingClientRect();return r.width?[r.left,r.top+r.height/2,r.width]:null})()")
      if box:
        await pg.mouse.move(box[0]+box[2]*.4, box[1]); await pg.mouse.down()
        for k in range(10): await pg.mouse.move(box[0]+box[2]*(.4+.05*k), box[1]); await pg.wait_for_timeout(40)
        await pg.mouse.up()
      else: errs.append('ERR no se ve el deslizador TAMAÑO')
    await paso('agrandar canción', agrandar, 1200)
    c = (await pg.evaluate(f"{L}.cam()"))[0]; print('tamaño', r0, '→', c['r'], 'figuras', c['figs'])
    if c['r'] < r0 * 2: errs.append('ERR la canción no creció lo suficiente')
    if await pg.evaluate(f"{L}.figs().filter(f=>!f.bar).length") > sueltas + antes: errs.append('ERR al agrandar quedaron figuras afuera')
    await pg.screenshot(path=f"/tmp/t/tam118{'c' if cel else ''}.png")
    await pg.evaluate("document.querySelectorAll('#barp.on').forEach(p=>p.classList.remove('on'))")
    # quieto 6 s: no aparecen pasos solos
    h0 = await hist(); await pg.wait_for_timeout(6000); await pg.evaluate(f"{L}.fija()")
    if await hist() != h0: errs.append('ERR aparecen pasos de deshacer sin tocar nada')
    else: print('✓ quieto no crea pasos')

    # todo para atrás y todo para adelante
    fin = await est(); n = await hist()
    for _ in range(n): await pg.evaluate(f"{L}.deshacer()")
    await pg.wait_for_timeout(300)
    for _ in range(n): await pg.evaluate(f"{L}.rehacer()")
    await pg.wait_for_timeout(300)
    if await est() != fin: errs.append('ERR deshacer todo + rehacer todo no vuelve igual')
    else: print(f'✓ {n} pasos atrás y adelante')

    # Ctrl+Z / Ctrl+Shift+Z del teclado
    if not cel:
      s0 = await est(); await pg.evaluate(f"{L}.addFig('kick')"); await pg.wait_for_timeout(900); s1 = await est()
      await pg.keyboard.press('Control+z'); await pg.wait_for_timeout(300); a = await est()
      await pg.keyboard.press('Control+Shift+z'); await pg.wait_for_timeout(300); c = await est()
      if a != s0 or c != s1: errs.append('ERR teclas Ctrl+Z / Ctrl+Shift+Z')
      else: print('✓ teclado Ctrl+Z / Ctrl+Shift+Z')
    print('↷ visible:', await pg.evaluate("!document.getElementById('redo').hidden"))
    await pg.screenshot(path=f"/tmp/t/e118{'c' if cel else ''}.png")
    print('errores', errs); await b.close()
    if errs: sys.exit(1)

asyncio.run(main(len(sys.argv) > 1 and sys.argv[1] == 'cel'))
