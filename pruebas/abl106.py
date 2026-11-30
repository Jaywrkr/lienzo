import asyncio, zipfile, io, mido
from playwright.async_api import async_playwright
L='window.__lienzo'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':1440,'height':900}, accept_downloads=True); pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500); await pg.evaluate(f"{L}.mapaAgranda()")
    await pg.evaluate(f"{L}.setNueva('tech')"); await pg.wait_for_timeout(900); await pg.keyboard.type('NOCHE LARGA'); await pg.keyboard.press('Enter')
    for ty in ['acorde','perc','palmada']: await pg.evaluate(f"{L}.addFig('{ty}')")
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(1500)
    print('boton', await pg.evaluate(f"{L}.abl()"))
    await pg.evaluate("document.getElementById('rec').click()"); await pg.wait_for_timeout(300)
    async with pg.expect_download(timeout=90000) as dl:
      await pg.click('#recabl')
    d=await dl.value; path=await d.path(); print('archivo', d.suggested_filename)
    z=zipfile.ZipFile(path); names=z.namelist(); print(names)
    mid=[n for n in names if n.endswith('.mid')][0]; m=mido.MidiFile(file=io.BytesIO(z.read(mid)))
    print('midi tipo', m.type, 'ppq', m.ticks_per_beat, 'pistas', len(m.tracks), 'largo s', round(m.length,2))
    for t in m.tracks:
      notas=[x for x in t if x.type=='note_on']; nm=[x.name for x in t if x.type=='track_name']; tempo=[x.tempo for x in t if x.type=='set_tempo']
      print(' ', nm[0] if nm else '-', 'notas', len(notas), 'ej', [x.note for x in notas[:6]], ('tempo bpm %.1f'%mido.tempo2bpm(tempo[0])) if tempo else '')
    print(z.read([n for n in names if n.endswith('LEEME.txt')][0]).decode()[-520:])
    print('errores', errs); await b.close()
asyncio.run(main())
