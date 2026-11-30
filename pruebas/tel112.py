import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    pg=await (await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)).new_page()
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(1800)
    await pg.tap('#set .cpn'); await pg.wait_for_timeout(300)
    print(await pg.evaluate("[...document.querySelectorAll('#set .scg .demo')].filter(x=>x.offsetWidth>0).length"))
    await pg.tap('#set .scg .demo:nth-of-type(n)') if False else None
    await pg.evaluate("[...document.querySelectorAll('#set .scg .demo')].find(x=>/GRANO/.test(x.textContent)).click()"); await pg.wait_for_timeout(1500)
    print(await pg.evaluate("document.querySelector('#set .cpm').textContent"))
    await pg.screenshot(path='/tmp/t/tel112.png'); await b.close()
asyncio.run(main())
