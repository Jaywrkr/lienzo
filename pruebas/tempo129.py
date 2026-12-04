import asyncio, json, os, base64, numpy as np
from playwright.async_api import async_playwright
# Compases de canción al tempo y al tono (v129): un compás a 138 BPM en un set a 124 se estira al largo de un compás a 124;
# los golpes de batería caen en la grilla de 124 y el bajo no cambia de tono; AJUSTAR TONO lo lleva al tono del set.
SR = 44100; BPM0 = 138.0; BAR0 = 240 / BPM0
def b64(x): return base64.b64encode((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()).decode()
n = int(BAR0 * SR); t = np.arange(n) / SR
click = np.zeros(n)
for k in range(4):
    a = int(k * BAR0 / 4 * SR); m = int(.03 * SR); click[a:a + m] += np.random.RandomState(k).randn(m) * np.exp(-np.arange(m) / (.006 * SR)) * .8
sine = .5 * np.sin(2 * np.pi * 220 * t)
PQ = {'formato': 'lienzo-paquete', 'v': 1, 'cancion': {'n': 'PRUEBA TEMPO', 'bpm': BPM0, 'key': 6, 'maj': True, 'f': {}, 'esc': [''], 'nom': ['A'], 'len': [16]},
      'instrumentos': [{'id': 'stclick', 'n': 'BATERÍA 1', 'b': b64(click), 'c': 1, 'r': 44100, 'f0': 0, 'k': 'compas', 'rol': 'bateria', 'o': 'PRUEBA TEMPO', 'bpm': BPM0, 'nb': 1},
                       {'id': 'stsine', 'n': 'BAJO 1', 'b': b64(sine), 'c': 1, 'r': 44100, 'f0': 0, 'k': 'compas', 'rol': 'bajo', 'o': 'PRUEBA TEMPO', 'bpm': BPM0, 'nb': 1}]}
P = '/tmp/t/tempo129.json'; os.makedirs('/tmp/t', exist_ok=True); json.dump(PQ, open(P, 'w'))
async def graba(pg, s):
    await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(400)
    await pg.evaluate("window.__lienzo.grabaPCM(true)"); await pg.wait_for_timeout(int(s * 1000))
    r = await pg.evaluate("window.__lienzo.grabaPCM(false)"); await pg.evaluate("document.getElementById('play').click()"); await pg.wait_for_timeout(400)
    x = np.array(await pg.evaluate("window.__lienzo.pcmTrozo(0, window.__pcmOut.length)"), dtype=np.float32).reshape(-1, 2).mean(1); return x, r['sr']
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        pg = await (await b.new_context(viewport={'width': 1440, 'height': 900})).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8796/'); await pg.wait_for_timeout(2500)
        await pg.evaluate("window.__lienzo.selTodo()"); await pg.evaluate("window.__lienzo.borrar()"); await pg.wait_for_timeout(300)
        async with pg.expect_file_chooser() as fc: await pg.evaluate("window.__pqSolo()")
        await (await fc.value).set_files(P); await pg.wait_for_timeout(1500)
        # 1) batería: golpes en la grilla de 124
        await pg.evaluate("window.__addSmp('stclick')"); await pg.wait_for_timeout(500)
        x, sr = await graba(pg, 9)
        e = np.convolve(np.abs(x), np.ones(64) / 64, 'same'); thr = .3 * e.max(); on = []
        for i in range(1, len(e)):
            if e[i] > thr and e[i - 1] <= thr and (not on or i - on[-1] > .15 * sr): on.append(i)
        d = np.diff(np.array(on) / sr); beat = 60 / 124
        print('golpes', len(on), 'intervalos (ms)', [round(v * 1000) for v in d[:12]])
        mal = [v for v in d if abs(v - beat) > .012]
        if len(on) < 10 or mal: print('ERR golpes fuera de la grilla de 124:', [round(v * 1000) for v in mal][:8])
        bufs = await pg.evaluate("window.__lienzo.bufs()"); print('buffers', bufs)
        # 2) bajo: mismo tono estirado; AJUSTAR TONO lo baja 3 semitonos (Mi♭ mayor → La menor)
        await pg.evaluate("window.__lienzo.selTodo()"); await pg.evaluate("window.__lienzo.borrar()"); await pg.wait_for_timeout(200)
        await pg.evaluate("window.__addSmp('stsine')"); await pg.wait_for_timeout(500)
        def tono(x):
            seg = x[int(.3 * sr):int(1.5 * sr)]; F = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); return np.fft.rfftfreq(len(seg), 1 / sr)[F.argmax()]
        x, sr = await graba(pg, 3); f1 = tono(x)
        await pg.evaluate("window.__lienzo.elegir(0)"); await pg.wait_for_timeout(200)
        tb = await pg.evaluate("[getComputedStyle(document.getElementById('tonb')).display, document.getElementById('tonb').textContent]"); print('botón', tb)
        if tb[0] == 'none' or 'AJUSTAR TONO -3' not in tb[1]: print('ERR botón de tono', tb)
        await pg.evaluate("document.getElementById('tonb').click()"); await pg.wait_for_timeout(300)
        x, sr = await graba(pg, 3); f2 = tono(x)
        print('tono antes', round(f1, 1), 'Hz · ajustado', round(f2, 1), 'Hz (esperado 220 y', round(220 * 2 ** (-3 / 12), 1), ')')
        if abs(f1 - 220) > 4 or abs(f2 - 220 * 2 ** (-3 / 12)) > 4: print('ERR tono')
        await pg.reload(); await pg.wait_for_timeout(2500)
        st = await pg.evaluate("JSON.parse(localStorage.getItem('lienzo')||'[]').filter(f=>f.ty==='tuvoz').map(f=>f.st)") if False else None
        print('errores', errs)
        await b.close()
asyncio.run(main())
