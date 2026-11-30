# Limpia el CSS de src/page.html sin cambiar cómo se ve: prueba cada declaración en todos los estados
# y la quita (o le quita el !important) solo si nada cambia en ninguno. Lo que no se puede probar, queda.
import asyncio, json, re, sys, pathlib, copy, os
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from estados import ESTADOS, BASE
ROOT=pathlib.Path(__file__).resolve().parents[2]; PAGE=ROOT/'src/page.html'
URL='http://localhost:8797/'  # copia congelada: el trabajo en paralelo no la toca
def parse(css):
  # devuelve lista de items: ('raw',texto) | ('rule',media,selector,[decls]) ; decl=[prop,valor,imp]
  items=[]; i=0; n=len(css)
  def rules(block, media):
    out=[]; j=0
    while j<len(block):
      m=re.match(r'\s*(/\*.*?\*/)', block[j:], re.S)
      if m: j+=m.end(); continue
      k=block.find('{',j)
      if k<0: break
      sel=block[j:k].strip(); e=block.find('}',k)
      body=block[k+1:e]; ds=[]
      for d in [x for x in re.split(r';(?![^(]*\))', body) if x.strip()]:
        if ':' not in d: continue
        p,v=d.split(':',1); v=v.strip(); imp=v.endswith('!important')
        if imp: v=v[:-10].strip()
        ds.append([p.strip(),v,imp,True])
      out.append(['rule',media,sel,ds]); j=e+1
    return out
  while i<n:
    m=re.match(r'\s*(/\*.*?\*/)', css[i:], re.S)
    if m: i+=m.end(); continue
    if not css[i:].strip(): break
    m=re.match(r'\s*(@(media|supports)[^{]+)\{', css[i:])
    if m:
      start=i+m.end(); depth=1; j=start
      while depth: 
        if css[j]=='{': depth+=1
        elif css[j]=='}': depth-=1
        j+=1
      items += rules(css[start:j-1], m.group(1).strip()); i=j; continue
    m=re.match(r'\s*(@keyframes[^{]+)\{', css[i:])
    if m:
      start=i+m.end(); depth=1; j=start
      while depth:
        if css[j]=='{': depth+=1
        elif css[j]=='}': depth-=1
        j+=1
      items.append(['raw', css[i:j].strip()]); i=j; continue
    items += rules(css[i:css.find('}',i)+1], None)
    i=css.find('}',i)+1
  return items
def ser(items, skip=(), deimp=()):
  out=[]
  for ii,it in enumerate(items):
    if it[0]=='raw': out.append(it[1]); continue
    _,media,sel,ds=it; dd=[]
    for di,d in enumerate(ds):
      if not d[3] or (ii,di) in skip: continue
      imp=d[2] and (ii,di) not in deimp
      dd.append(f"{d[0]}:{d[1]}{'!important' if imp else ''}")
    if not dd: continue
    r=f"{sel}{{{';'.join(dd)}}}"
    out.append(f"{media}{{{r}}}" if media else r)
  return '\n'.join(out)
PROPS="font-family border-top-left-radius border-top-right-radius border-bottom-left-radius border-bottom-right-radius background-size background-position fill stroke filter mix-blend-mode clip-path outline-width outline-color outline-offset list-style-type vertical-align object-fit aspect-ratio column-gap row-gap justify-self align-self justify-items align-content scrollbar-width scrollbar-color text-shadow word-break overflow-wrap appearance font-variant-numeric border-right-color border-bottom-style border-right-style border-left-style inset-inline backdrop-filter text-underline-offset tab-size display position top left right bottom margin-top margin-left margin-right margin-bottom padding-top padding-left padding-right padding-bottom border-top-width border-left-width border-top-color border-left-color border-top-style border-bottom-width border-right-width border-bottom-color color background-color background-image font-size font-weight font-style letter-spacing line-height text-align opacity visibility z-index flex-direction flex-wrap flex-grow flex-shrink flex-basis align-items justify-content gap grid-template-columns grid-template-rows grid-column grid-row overflow-x overflow-y transform box-shadow text-decoration-line white-space cursor pointer-events order text-overflow text-transform box-sizing min-width max-width min-height max-height width height transition-duration animation-name outline-style accent-color touch-action user-select".split()
SIGJS="""(sels)=>{ const all=document.querySelectorAll('body *'); let r=''; for(const e of all){const b=e.getBoundingClientRect(); r+=Math.round(b.x)+','+Math.round(b.y)+','+Math.round(b.width)+','+Math.round(b.height)+'|'}
 const props=%s; let p=''; const seen=new Set(); for(const s of sels){ let els=[]; try{els=document.querySelectorAll(s)}catch(e){} for(const e0 of els){ for(const e of [e0, ...e0.querySelectorAll('*')]){ if(seen.has(e)) continue; seen.add(e); const c=getComputedStyle(e); p+=props.map(k=>c.getPropertyValue(k)).join(';')+'#'; } } } return r+'@'+p; }""" % json.dumps(PROPS)
CORTAS={'margin','padding','border','border-top','border-right','border-bottom','border-left','border-color','border-width','border-style','border-radius','background','flex','flex-flow','grid-template','grid-area','gap','inset','font','overflow','text-decoration','outline','place-items','place-self','place-content','list-style','grid-column','grid-row','border-image'}
def medible(prop):
  prop=prop.strip().lower()
  if prop.startswith('--'): return False  # variables: se usan en otro lado
  if re.match(r'(transition|animation|will-change|content|counter|quotes|-webkit-(?!tap))',prop): return False
  return prop in CORTAS or prop in PROPS
def base_sel(sel):
  # selector para encontrar elementos: sin pseudo-elementos ni estados de puntero
  parts=[]
  for s in sel.split(','):
    if re.search(r'::|:(before|after|placeholder|selection|marker|-webkit-|-moz-|hover|focus|active|focus-visible|focus-within|checked|first-line|first-letter)',s): return None
    parts.append(s.strip() or '*')
  return ','.join(parts)
async def abrir(br, est, orig):
  nom,(vp,mob),acts=est
  ctx=await br.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
  await pg.goto(URL); await pg.wait_for_timeout(1200)
  await pg.evaluate("localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(1500)
  await pg.evaluate(BASE); await pg.wait_for_timeout(500)
  for a_ in acts:
    try: await pg.evaluate(a_)
    except Exception as e: print('  acción falló',nom,str(e)[:80])
    await pg.wait_for_timeout(450)
  await pg.wait_for_timeout(3500)
  # congela la app: sin temporizadores ni cuadros, nada cambia solo mientras se compara
  await pg.evaluate("()=>{ const m=setTimeout(()=>{},0); for(let i=0;i<=m+50;i++){clearTimeout(i);clearInterval(i);} window.requestAnimationFrame=()=>0; window.setInterval=()=>0; window.setTimeout=()=>0; window.addEventListener('resize',e=>e.stopImmediatePropagation(),true); }")
  await pg.evaluate("(css)=>{ window.__st=document.querySelector('style'); window.__st.textContent=css; }", orig)
  await pg.add_style_tag(content="*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important} #toast{display:none!important}")
  await pg.wait_for_timeout(300)
  return ctx,pg
async def main():
  html=PAGE.read_text(); a=html.find('<style>')+7; b=html.find('</style>'); css=html[a:b]
  items=parse(css); orig=ser(items)
  cands=[(ii,di) for ii,it in enumerate(items) if it[0]=='rule' for di,_ in enumerate(it[3])]
  print('declaraciones',len(cands),'reglas',sum(1 for x in items if x[0]=='rule'), flush=True)
  rule_sel={ii:base_sel(it[2]) for ii,it in enumerate(items) if it[0]=='rule'}
  nivel={c:2 for c in cands}  # 2 = quitar, 1 = sin !important, 0 = dejar
  toca_alguno=set(); probado=set()
  for c in cands:
    if not items[c[0]][3][c[1]][2]: pass
  def conjunto(n):
    sk={c for c,v in n.items() if v==2}; di={c for c,v in n.items() if v==1 and items[c[0]][3][c[1]][2]}
    return sk,di
  async with async_playwright() as p:
    br=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    estables=[]
    for est in ESTADOS:
      nom=est[0]; ctx,pg=await abrir(br, est, orig)
      toca={ii:(await pg.evaluate("(s)=>{try{return document.querySelectorAll(s).length}catch(e){return 0}}", s) if s else 0) for ii,s in rule_sel.items()}
      sels=[s for ii,s in rule_sel.items() if s and toca[ii]]
      s0=await pg.evaluate(SIGJS, sels)
      INFO0=await pg.evaluate("()=>{const e=document.querySelector('#sub');if(!e)return '';const c=getComputedStyle(e);return e.textContent+'|'+c.fontSize+'|'+c.letterSpacing+'|'+c.fontFamily+'|'+c.paddingLeft}")
      if s0!=await pg.evaluate(SIGJS, sels): print('  ',nom,'INESTABLE: se ignora', flush=True); await ctx.close(); continue
      base={}
      for ii,sl in rule_sel.items():
        if sl and toca[ii]: base[ii]=await pg.evaluate(SIGJS,[sl])
      estables.append(nom)
      # empieza con lo ya aceptado (solo lo que toca este estado se vuelve a probar)
      cur={c:v for c,v in nivel.items()}
      for c in cands:
        if toca[c[0]]: toca_alguno.add(c)
      sk,di=conjunto({c:(v if (not toca[c[0]] and c in probado) else 0) for c,v in cur.items()})
      n=0; recargas=0
      for c in cands:
        if not toca[c[0]] or cur[c]==0: continue
        if not medible(items[c[0]][3][c[1]][0]): cur[c]=0; continue
        for lv in (2,1):
          if cur[c]<lv: continue
          if lv==1 and not items[c[0]][3][c[1]][2]: cur[c]=0; break
          probado.add(c)
          tsk=sk|{c} if lv==2 else sk; tdi=di|{c} if lv==1 else di
          await pg.evaluate("(css)=>{window.__st.textContent=css}", ser(items,tsk,tdi)); n+=1
          if await pg.evaluate(SIGJS,[rule_sel[c[0]]])==base[c[0]]: cur[c]=lv; sk,di=tsk,tdi; break
          cur[c]=lv-1
          # al volver atrás, ¿la página quedó igual? si la app se reacomodó, se recarga el estado
          await pg.evaluate("(css)=>{window.__st.textContent=css}", ser(items,sk,di))
          if (await pg.evaluate(SIGJS, [])).split('@')[0]!=s0.split('@')[0]:
            await ctx.close(); ctx,pg=await abrir(br, est, ser(items,sk,di)); recargas+=1
            r1=(await pg.evaluate(SIGJS, [])).split('@')[0]
            if r1!=s0.split('@')[0]:
              x=s0.split('@')[0].split('|'); y=r1.split('|'); d=[i for i in range(min(len(x),len(y))) if x[i]!=y[i]]
              nm=await pg.evaluate("(ix)=>{const a=[...document.querySelectorAll('body *')];return ix.map(i=>a[i]?(a[i].id||a[i].className||a[i].tagName):'?')}", d[:6])
              print('    no vuelve igual tras recargar', items[c[0]][2][:40], len(x),len(y),len(d), list(zip(nm,[x[i] for i in d[:6]],[y[i] for i in d[:6]])), flush=True)
              print('     antes', INFO0, '\n     ahora', await pg.evaluate("()=>{const e=document.querySelector('#sub');const c=getComputedStyle(e);return e.textContent+'|'+c.fontSize+'|'+c.letterSpacing+'|'+c.fontFamily+'|'+c.paddingLeft}"), '\n     aceptadas', [(items[q[0]][2][:30],items[q[0]][3][q[1]][0]) for q in sorted(sk)][:40])
              if os.environ.get('DEBUG'): raise SystemExit
      nivel=cur
      await pg.evaluate("(css)=>{window.__st.textContent=css}", orig)
      print(f'  {nom}: {n} pruebas · {recargas} recargas · quitar {sum(1 for c in toca_alguno if nivel[c]==2)} · sin! {sum(1 for c in toca_alguno if nivel[c]==1 and items[c[0]][3][c[1]][2])}', flush=True)
      await ctx.close()
    # lo que nunca tocó nada en ningún estado no se toca
    for c in cands:
      if c not in probado or not medible(items[c[0]][3][c[1]][0]): nivel[c]=0
    # verificación: todo junto en todos los estados; si algo cambia, se busca el culpable y se deja
    for vuelta in range(6):
      sk,di=conjunto(nivel); nuevo=ser(items,sk,di); malos=0
      for est in ESTADOS:
        if est[0] not in estables: continue
        ctx,pg=await abrir(br, est, orig)
        sels=[s for ii,s in rule_sel.items() if s]
        sels=[s for s in sels if await pg.evaluate("(s)=>{try{return document.querySelectorAll(s).length}catch(e){return 0}}", s)]
        sig=lambda: pg.evaluate(SIGJS, sels)
        s0=await sig()
        async def ok(sk_,di_):
          await pg.evaluate("(css)=>{window.__st.textContent=css}", ser(items,sk_,di_)); return await sig()==s0
        if await ok(sk,di): await ctx.close(); continue
        malos+=1
        lst=sorted(sk|di)
        # bisección: encontrar cambios que, aplicados solos con el resto, rompen
        while True:
          sk2={c for c in sk if nivel[c]==2}; di2={c for c in di if nivel[c]==1}
          if await ok(sk2,di2): break
          act=[c for c in lst if nivel[c]>0]; lo,hi=0,len(act)
          # menor prefijo que rompe
          while hi-lo>1:
            mid=(lo+hi)//2; pre=set(act[:mid])
            if await ok({c for c in pre if nivel[c]==2},{c for c in pre if nivel[c]==1}): lo=mid
            else: hi=mid
          culp=act[hi-1] if hi>0 else act[0]
          nivel[culp]=nivel[culp]-1 if nivel[culp]==2 and items[culp[0]][3][culp[1]][2] else 0
          print('    culpable',est[0],items[culp[0]][2][:50],items[culp[0]][3][culp[1]][0],'→',nivel[culp], flush=True)
        sk,di=conjunto(nivel)
        await ctx.close()
      print('  verificación',vuelta,'estados con diferencias',malos, flush=True)
      if not malos: break
    await br.close()
  sk,di=conjunto(nivel); new=ser(items,sk,di)
  (pathlib.Path('/tmp/t')/'css_nuevo.css').write_text(new)
  print('quitadas',len(sk),'sin !important',len(di),'bytes',len(orig),'→',len(new),'!important',orig.count('!important'),'→',new.count('!important'))
asyncio.run(main())
