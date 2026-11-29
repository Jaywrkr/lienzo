"""v98: MiniLab (o cualquier MIDI) en TOCAR con APRENDER, y botón SIGUIENTE por deck."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


rep("""$('mzf').textContent = playing ? 'FRASE ' + ((MZ.bar % 8) + 1) + '/8' : 'dale PLAY'; }""",
    """$('mzf').textContent = MIDI.learn ? midiTexto() : playing ? 'FRASE ' + ((MZ.bar % 8) + 1) + '/8' : 'dale PLAY'; paintMidi(); }""")
rep("""<span id="mzf"></span><button id="mzay\"""", """<span id="mzf"></span><button id="mzmi" aria-label="MiniLab u otro control MIDI">MIDI</button><button id="mzay\"""")
rep("""<div class="mzc"><button data-q="0">GRAVES</button><button data-q="1">MEDIOS</button><button data-q="2">AGUDOS</button></div>""",
    """<div class="mzc"><button data-q="0">GRAVES</button><button data-q="1">MEDIOS</button><button data-q="2">AGUDOS</button></div><button class="mzs">SIGUIENTE ▸</button>""")
rep("""lista.append(y); } lista.classList.add('on'); } });""", """lista.append(y); } lista.classList.add('on'); } else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k); });""")

MIDI = r"""
  /* ---------- MIDI (MiniLab u otro): APRENDER une un control de la mezcla con una perilla o un pad ---------- */
  const MIDI = { acc: null, ins: 0, nom: '', learn: false, sel: null, map: {}, btn: {} };
  try { MIDI.map = JSON.parse(localStorage.getItem('lienzo-midi') || '{}') || {}; } catch (e) {}
  const midiGuarda = () => { try { localStorage.setItem('lienzo-midi', JSON.stringify(MIDI.map)); } catch (e) {} };
  const MIDN = { xf: 'CROSSFADER', m1: 'TEMPO −', p1: 'TEMPO +', ay: 'AYUDA', fl: 'FILTRO', vol: 'VOL', eco: 'ECO', q0: 'GRAVES', q1: 'MEDIOS', q2: 'AGUDOS', sig: 'SIGUIENTE' };
  const midiNombre = (id) => { const [k, c] = id.includes('.') ? id.split('.') : [null, id]; return (MIDN[c] || c) + (k ? ' ' + k.toUpperCase() : ''); };
  function midiEl(id) { if (id === 'xf') return $('mzxf'); if (id === 'm1' || id === 'p1' || id === 'ay') return $('mz' + id); const [k, c] = id.split('.'), d = document.querySelector('#mz .mzd[data-k=' + k + ']'); if (!d) return null;
    if (c === 'fl' || c === 'vol' || c === 'eco') return d.querySelector('[data-' + c + ']'); if (c === 'sig') return d.querySelector('.mzs'); if (/^q[0-2]$/.test(c)) return d.querySelector('[data-q="' + c[1] + '"]'); return null; }
  function midiId(el) { if (!el) return null; if (el.id === 'mzxf') return 'xf'; if (el.id === 'mzm1' || el.id === 'mzp1' || el.id === 'mzay') return el.id.slice(2); const d = el.closest('.mzd'); if (!d) return null; const k = d.dataset.k;
    if (el.dataset.fl !== undefined) return k + '.fl'; if (el.dataset.vol !== undefined) return k + '.vol'; if (el.dataset.eco !== undefined) return k + '.eco'; if (el.dataset.q !== undefined) return k + '.q' + el.dataset.q; if (el.classList.contains('mzs')) return k + '.sig'; return null; }
  const midiTexto = () => (MIDI.sel ? 'mueve una perilla o toca un pad para ' + midiNombre(MIDI.sel) : 'APRENDER: toca un control de aquí');
  function midiMsg(d) { const st = d[0] & 0xf0, ch = d[0] & 15; let key, val, press;
    if (st === 0xb0) { key = 'c' + ch + ':' + d[1]; val = d[2]; press = d[2] >= 64; } else if (st === 0x90 && d[2] > 0) { key = 'n' + ch + ':' + d[1]; val = 127; press = true; } else return;
    if (MIDI.learn && MIDI.sel) { for (const q in MIDI.map) if (MIDI.map[q] === MIDI.sel) delete MIDI.map[q]; MIDI.map[key] = MIDI.sel; midiGuarda(); toast('MIDI', midiNombre(MIDI.sel) + ' ← ' + (key[0] === 'c' ? 'perilla ' + d[1] : 'pad ' + d[1]), 1); MIDI.sel = null; MIDI.btn[key] = press; paintMz(); return; }
    if (MODO !== 'tocar') return; const id = MIDI.map[key], el = id && midiEl(id); if (!el) return;
    if (el.type === 'range') { const mn = +el.min, mx = +el.max; el.value = Math.round(mn + (mx - mn) * val / 127); el.dispatchEvent(new Event('input', { bubbles: true })); return; }
    if (key[0] === 'c') { const era = MIDI.btn[key]; MIDI.btn[key] = press; if (!press || era) return; } el.click(); }
  async function midiCon(callado) { if (!navigator.requestMIDIAccess) return callado || toast('MIDI', 'este navegador no tiene MIDI: usa Chrome en la compu', 1);
    try { MIDI.acc = await navigator.requestMIDIAccess(); } catch (e) { return callado || toast('MIDI', 'sin permiso para MIDI', 1); }
    const ata = () => { let n = 0, nom = ''; for (const i of MIDI.acc.inputs.values()) { i.onmidimessage = (ev) => midiMsg(ev.data); n++; if (!nom) nom = i.name || 'MIDI'; } MIDI.ins = n; MIDI.nom = nom; paintMz(); };
    ata(); MIDI.acc.onstatechange = ata; try { localStorage.setItem('lienzo-midi-on', '1'); } catch (e) {}
    if (!callado) toast('MIDI', MIDI.ins ? 'conectado: ' + MIDI.nom + (Object.keys(MIDI.map).length ? '' : ' · toca MIDI otra vez para APRENDER') : 'no veo ningún equipo · conecta el MiniLab por USB', 1); }
  function paintMidi() { const b = $('mzmi'), p = $('mz'); if (!b || !p) return; b.style.display = navigator.requestMIDIAccess ? '' : 'none'; b.textContent = MIDI.learn ? 'LISTO' : !MIDI.acc ? 'MIDI' : 'MIDI ' + (MIDI.ins ? '●' : '○'); b.classList.toggle('on', MIDI.learn); p.classList.toggle('mllrn', MIDI.learn);
    const usados = new Set(Object.values(MIDI.map)); p.querySelectorAll('input,button').forEach((x) => { const id = midiId(x); x.classList.toggle('mlsel', !!id && id === MIDI.sel); x.classList.toggle('mlmap', !!id && usados.has(id)); }); }
  function mzSig(k) { if (!BAR.length) return; const i = BAR.findIndex((q) => q.id === MZ[k]), o = MZ[k === 'a' ? 'b' : 'a']; for (let j = 1; j <= BAR.length; j++) { const b = BAR[(Math.max(i, 0) + j) % BAR.length]; if (b.id !== o && b.id !== MZ[k]) return mzCarga(k, b.id); } toast('SIGUIENTE', 'no hay otro barrio libre', 1); }
  { const p = $('mz');
    $('mzmi').addEventListener('click', () => { if (!MIDI.acc) return midiCon(); MIDI.learn = !MIDI.learn; MIDI.sel = null; paintMz(); if (MIDI.learn) toast('APRENDER', 'toca un control (filtro, crossfader, corte…) y mueve la perilla o el pad · toca dos veces un control para soltarlo', 1); });
    p.addEventListener('pointerdown', (e) => { if (!MIDI.learn) return; const id = midiId(e.target.closest('input,button')); if (!id) return; e.preventDefault(); e.stopPropagation();
      if (MIDI.sel === id) { let q = 0; for (const k in MIDI.map) if (MIDI.map[k] === id) { delete MIDI.map[k]; q++; } midiGuarda(); MIDI.sel = null; if (q) toast('MIDI', midiNombre(id) + ' quedó sin perilla', 1); } else MIDI.sel = id; paintMz(); }, true);
    for (const ev of ['click', 'input']) p.addEventListener(ev, (e) => { if (MIDI.learn && midiId(e.target.closest('input,button'))) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    setTimeout(() => { let on = false; try { on = localStorage.getItem('lienzo-midi-on') === '1'; } catch (e) {} if (on) midiCon(true); }, 0); }
"""
rep("  { const mx = document.createElement('button'); mx.id = 'mapx';", MIDI + "  { const mx = document.createElement('button'); mx.id = 'mapx';")
rep("    mezcla: (o) => {", "    midi: (d, learn) => { if (learn !== undefined) { MIDI.learn = !!learn; MIDI.sel = typeof learn === 'string' ? learn : null; } if (d) midiMsg(d); return { map: Object.assign({}, MIDI.map), learn: MIDI.learn, sel: MIDI.sel }; },\n    mezcla: (o) => {")
rep("const NOV = [['v97',", "const NOV = [['v98', 'MINILAB EN TOCAR: conecta el MiniLab (o cualquier control MIDI) por USB y toca MIDI en la mezcla. Toca MIDI otra vez para APRENDER: tocas un control de la pantalla (crossfader, filtro, volumen, eco, cortes, tempo, SIGUIENTE) y mueves la perilla o tocas el pad que quieras. Queda guardado en esa compu. Nuevo botón SIGUIENTE ▸ en cada deck: carga el próximo barrio del set. Funciona en Chrome; el iPhone no tiene MIDI.'], ['v97',")
P.write_text(s)
print('ok')
