import asyncio, json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for nom,vp,mob in [('pc',{'width':1440,'height':900},False),('tel',{'width':390,'height':844},True)]:
      ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; cons=[]
      pg.on('pageerror',lambda e:errs.append(str(e)[:120])); pg.on('console',lambda m: cons.append(m.text[:100]) if m.type in('error','warning') else None)
      await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800); L='window.__lienzo'
      for k in await pg.evaluate(f"{L}.demos()"):
        await pg.evaluate(f"{L}.demo('{k}')"); await pg.wait_for_timeout(650)
      await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(2500)
      r=await pg.evaluate("""new Promise(ok=>{let n=0,t0=performance.now(),mx=0,l=t0;function f(){const t=performance.now();mx=Math.max(mx,t-l);l=t;n++;if(t-t0<4000)requestAnimationFrame(f);else{let ls=0;for(const k in localStorage)if(localStorage.hasOwnProperty(k))ls+=localStorage[k].length;const big=Object.keys(localStorage).map(k=>[k,localStorage[k].length]).sort((a,b)=>b[1]-a[1]).slice(0,4);ok({fps:Math.round(n/4),peorCuadro:Math.round(mx),lsKB:Math.round(ls/1024),big,tarde:window.__tarde||0,dom:document.querySelectorAll('*').length,botones:[...document.querySelectorAll('button')].filter(x=>x.offsetWidth>0).length,chicos:[...document.querySelectorAll('button')].filter(x=>x.offsetWidth>0&&(x.offsetHeight<28||x.offsetWidth<28)).length})}}requestAnimationFrame(f)})""")
      print(nom,json.dumps(r,ensure_ascii=False))
      # recarga: ¿vuelve todo?
      await pg.reload(); await pg.wait_for_timeout(2500)
      print(nom,'tras recargar', await pg.evaluate(f"({L}.cam().length)"), 'escenas guardadas', await pg.evaluate(f"{L}.esc().zonas.length"))
      # overflow horizontal / elementos fuera de pantalla
      print(nom,'desborde', await pg.evaluate("[document.documentElement.scrollWidth-innerWidth, document.documentElement.scrollHeight-innerHeight]"))
      await pg.screenshot(path=f'/tmp/t/audit_{nom}.png')
      print(nom,'errores',errs[:3],'consola',cons[:4])
      await ctx.close()
    await b.close()
asyncio.run(main())
