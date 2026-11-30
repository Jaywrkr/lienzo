import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for nom,vp,mob in [('pc',{'width':1440,'height':900},False),('tel',{'width':390,'height':844},True)]:
      ctx=await b.new_context(viewport=vp,is_mobile=mob,has_touch=mob); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2000)
      await pg.evaluate("window.__lienzo.setInfo && window.__lienzo.setInfo(true)")
      ok=await pg.evaluate("(()=>{const s=document.getElementById('set'); if(s&&getComputedStyle(s).display==='none'){} const nu=[...document.querySelectorAll('#set button')].find(x=>/NUEVA/.test(x.textContent)); if(nu) nu.click(); return !!nu})()")
      await pg.wait_for_timeout(400)
      demos=await pg.evaluate("[...document.querySelectorAll('#set .scg button.demo')].map(x=>x.textContent+':'+(x.offsetWidth>0))")
      print(nom,'nueva',ok,'demos',demos)
      await pg.screenshot(path=f'/tmp/t/g108_{nom}.png')
      d=await pg.evaluate("(()=>{const x=document.querySelector('#set .scg button.demo'); if(x){x.click();return true} return false})()")
      await pg.wait_for_timeout(1500)
      print(nom,'clic demo',d,'barrios',await pg.evaluate("window.__lienzo.setInfo? JSON.stringify(window.__lienzo.setInfo()).slice(0,200):''"))
      await pg.screenshot(path=f'/tmp/t/h108_{nom}.png')
      if errs: print('ERR',errs)
      await ctx.close()
    await b.close()
asyncio.run(main())
