# Verificación "de cero": abre la página nueva (CSS limpio) y la original, cada una recién cargada, en todos los estados,
# y compara posición, tamaño y estilo de cada elemento. Si algo cambia, busca qué cambio de CSS lo causa y lo devuelve.
# Uso: python3 tools/css/verificar.py ORIGINAL.css NUEVO.css SALIDA.css   (sirve la app vieja en :8797)
import asyncio, json, re, sys, pathlib
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from estados import ESTADOS, BASE
src=(pathlib.Path(__file__).parent/'limpiar.py').read_text().replace("asyncio.run(main())","")
G={'__file__':str(pathlib.Path(__file__).parent/'limpiar.py')}; exec(compile(src,'limpiar','exec'),G)
parse, ser, PROPS = G['parse'], G['ser'], G['PROPS']
URL='http://localhost:8797/'
orig_css, new_css, salida = [pathlib.Path(x) for x in sys.argv[1:4]]
O=parse(orig_css.read_text()); N=parse(new_css.read_text())
# alinear: qué declaración original se quitó o perdió el !important
cambios=[]; j=0
Nr=[x for x in N if x[0]=='rule']
for ii,it in enumerate(O):
  if it[0]!='rule': continue
  _,m,s,ds=it
  if j<len(Nr) and Nr[j][1]==m and Nr[j][2]==s:
    nd=[(d[0],d[1]) for d in Nr[j][3]]; ni={(d[0],d[1]):d[2] for d in Nr[j][3]}; k=0
    for di,d in enumerate(ds):
      if k<len(nd) and nd[k]==(d[0],d[1]):
        if d[2] and not ni[(d[0],d[1])]: cambios.append((ii,di,'sin'))
        k+=1
      else: cambios.append((ii,di,'quitar'))
    j+=1
  else:
    for di,_ in enumerate(ds): cambios.append((ii,di,'quitar'))
print('cambios encontrados', len(cambios), 'reglas nuevas sin alinear', len(Nr)-j, flush=True)
def css_de(cs):
  sk={(a,b) for a,b,k in cs if k=='quitar'}; di={(a,b) for a,b,k in cs if k=='sin'}
  return ser(O,sk,di)
SIG="""()=>{const props=%s;let o='';for(const e of document.querySelectorAll('body *')){const b=e.getBoundingClientRect(),c=getComputedStyle(e);o+=Math.round(b.x)+','+Math.round(b.y)+','+Math.round(b.width)+','+Math.round(b.height)+':'+props.map(k=>c.getPropertyValue(k)).join(';')+'|'}return o}""" % json.dumps(PROPS)
async def cargar(br, est, css):
  nom,(vp,mob),acts=est
  ctx=await br.new_context(viewport=vp,is_mobile=mob,has_touch=mob,service_workers='block'); pg=await ctx.new_page()  # sin service worker: si no, la página sale de la caché y no se ve el CSS nuevo
  html0=None
  async def ruta(route):
    nonlocal html0
    r=await route.fetch(); h=await r.text()
    if css is not None:
      a=h.find('<style>')+7; b=h.find('</style>'); h=h[:a]+css+h[b:]
    await route.fulfill(response=r, body=h, headers={**r.headers,'content-type':'text/html; charset=utf-8'})
  await pg.route(URL, ruta)
  await pg.goto(URL); await pg.wait_for_timeout(800); await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(1500)
  if css is not None:
    got=await pg.evaluate("document.querySelector('style').textContent.length")
    if abs(got-len(css))>5: raise SystemExit('la página no trae el CSS nuevo: '+str(got)+' vs '+str(len(css)))
  await pg.evaluate(BASE); await pg.wait_for_timeout(500)
  for a_ in acts:
    try: await pg.evaluate(a_)
    except Exception: pass
    await pg.wait_for_timeout(450)
  await pg.wait_for_timeout(3500)
  await pg.add_style_tag(content="*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important} #toast{display:none!important}")
  await pg.wait_for_timeout(250)
  s=await pg.evaluate(SIG); await ctx.close(); return s
async def main():
  global cambios
  orig=ser(O)
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for est in ESTADOS:
      s0=await cargar(br, est, None)
      if s0!=await cargar(br, est, None): print('  ',est[0],'inestable: se salta', flush=True); continue
      async def ok(cs): return await cargar(br, est, css_de(cs))==s0
      vueltas=0
      while not await ok(cambios):
        lo,hi=0,len(cambios)
        while hi-lo>1:
          mid=(lo+hi)//2
          if await ok(cambios[:mid]): lo=mid
          else: hi=mid
        c=cambios[hi-1]; it=O[c[0]]
        print(f'   {est[0]}: se devuelve {it[2][:45]} {{{it[3][c[1]][0]}}} ({c[2]})', flush=True)
        cambios=[x for x in cambios if x!=c]; vueltas+=1
      print(f'  {est[0]} ok ({vueltas} devueltas)', flush=True)
    await br.close()
  out=css_de(cambios); salida.write_text(out)
  print('final: cambios', len(cambios), '!important', orig.count('!important'),'→',out.count('!important'), 'bytes', len(orig),'→',len(out))
asyncio.run(main())
