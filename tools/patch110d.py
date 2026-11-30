import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# big phrase counter + loudness meter in mixer
R("<span id=\"mzf\"></span><button id=\"mzmi\"","<span id=\"mzf\"></span><b id=\"mzfn\" title=\"compases para el próximo 1 de la frase\"></b><button id=\"mzmi\"")
R("<div class=\"mzm\"><span>A</span>","<div class=\"mzlu\" title=\"volumen de la sala: la franja es la zona buena\"><span>SALA</span><div><i></i><u></u></div><b id=\"mzlu\">—</b></div><div class=\"mzk\">teclas · 1 2 3 cortes A · 7 8 9 cortes B · ← → crossfader</div><div class=\"mzm\"><span>A</span>")
R("$('mzay').classList.toggle('on', MZ.ayuda);",
  "$('mzay').classList.toggle('on', MZ.ayuda); { const fn = $('mzfn'); if (fn) { const fb = playing ? 8 - (MZ.bar % 8) : 0; fn.textContent = playing ? String(fb) : ''; fn.classList.toggle('uno', playing && fb === 8); } } mzLoud();")
R("  function paintMz() {",
r"""  let LUD = -60; function mzLoud() { const el = $('mzlu'); if (!el || !an || !playing) { if (el) el.textContent = '—'; return; } const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; const db = 10 * Math.log10(e / d.length + 1e-9); LUD = LUD + (db - LUD) * .25; el.textContent = Math.round(LUD) + ' dB'; const w = Math.max(0, Math.min(1, (LUD + 30) / 30)); const bar = el.parentNode.querySelector('i'); bar.style.width = Math.round(w * 100) + '%'; bar.classList.toggle('alto', LUD > -6); }
  function cabEncuadre() { const bs = [mzBar('a'), mzBar('b')].filter(Boolean); if (!bs.length) return; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of bs) { x0 = Math.min(x0, b.x - b.r); y0 = Math.min(y0, b.y - b.r - 30); x1 = Math.max(x1, b.x + b.r); y1 = Math.max(y1, b.y + b.r); } const s = Math.min(RW / (x1 - x0 + 160), (RH * .62) / (y1 - y0 + 120)); navIr((x0 + x1) / 2, (y0 + y1) / 2 + (y1 - y0) * .25, Math.max(Sfit * .5, Math.min(s, Sfit * 4))); }
  function paintMz() {""")
R("if (v === 'set' && antes !== 'set') { try { setVistaEntra(); } catch (e) {} }","if (v === 'set' && antes !== 'set') { try { setVistaEntra(); } catch (e) {} } if (v === 'cabina') setTimeout(() => { try { cabEncuadre(); } catch (e) {} }, 60);")
R("const b = mzBar(k); if (b) toast('DECK ' + k.toUpperCase(), bNombre(b) + (playing ? ' · entra al inicio de la frase' : ''), 1); }","const b = mzBar(k); if (b) toast('DECK ' + k.toUpperCase(), bNombre(b) + (playing ? ' · entra al inicio de la frase' : ''), 1); if (VISTA === 'cabina') setTimeout(() => { try { cabEncuadre(); } catch (e) {} }, 40); }")
P.write_text(s); print('ok')
