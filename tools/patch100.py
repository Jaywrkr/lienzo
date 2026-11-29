"""v100: PRE-ESCUCHA en audífonos (dividir L/R, interfaz 3-4 u otra salida). El crossfader pasa a ser una ganancia aparte (xg) para poder escuchar un deck que todavía no suena."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


# salida: la sala pasa por CUE.sala para poder repartir canales
rep("escG = ctx.createGain(); an.connect(escG); escG.connect(ctx.destination);", "escG = ctx.createGain(); an.connect(escG); escG.connect(cueIni());")
# por figura: canal (bz) → crossfader (xg) → resto; y una copia antes del crossfader va a los audífonos
rep("a.bz = e; a.bzv = [0, 0, 0, 20000, 'lowpass']; }", "a.bz = e; a.bzv = [0, 0, 0, 20000, 'lowpass']; a.xg = ctx.createGain(); a.xgv = 1; e[3].connect(a.xg); a.cf = ctx.createBiquadFilter(); a.cf.type = 'lowpass'; a.cf.frequency.value = 20000; a.cue = ctx.createGain(); a.cue.gain.value = 0; a.cuev = 0; e[3].connect(a.cf); a.cf.connect(a.cue); if (CUE.bus) a.cue.connect(CUE.bus); }")
rep("a.bz[3].connect(a.flt)", "a.xg.connect(a.flt)")
rep("a.bz[3].connect(a.out)", "a.xg.connect(a.out)")
rep("...(a.bz || [])]) if (n)", "...(a.bz || []), a.xg, a.cf, a.cue]) if (n)")
rep("a.flt.frequency.setTargetAtTime(fr, t, .03); a.lastF = fr;", "a.flt.frequency.setTargetAtTime(fr, t, .03); if (a.cf) a.cf.frequency.setTargetAtTime(fr, t, .03); a.lastF = fr;")
rep("const v2 = Math.min(1.3, v + bzEco(f));", "const v2 = Math.min(1.3, v + bzEco(f)) * bzX(f);")
rep("function bzG(f) { if (f.esp) return 0; const b = barrioDe(f); let g = bVol(b); if (MODO === 'tocar' && BAR.length) { const k = deckDe(b); if (!k || MZ.esp[k]) return 0; g *= k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); if (MZ.ayuda) g *= MZ.ag[k] || 1; } return g; }",
    """function bzG(f) { const b = barrioDe(f); let g = bVol(b); if (MODO === 'tocar' && BAR.length) { const k = deckDe(b); if (!k) return 0; if (MZ.ayuda) g *= MZ.ag[k] || 1; } return g; } // nivel del canal (sin crossfader)
  function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; return k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); } // crossfader y lo que espera la frase
  function cueDe(f) { if (CUE.modo === 'no' || MODO !== 'tocar') return 0; const k = deckDe(barrioDe(f)); return k && CUE.on[k] ? (f.ty === 'acido' ? MIX.acido * Math.pow(f.vol, 1.5) : 1) : 0; }""")
rep("for (let i = 0; i < 3; i++) if (a.bzv[i] !== eq[i])", "{ const x = bzX(f), c = cueDe(f); if (a.xg && a.xgv !== x) { a.xg.gain.setTargetAtTime(x, t, .015); a.xgv = x; } if (a.cue && a.cuev !== c) { a.cue.gain.setTargetAtTime(c, t, .02); a.cuev = c; } }\n    for (let i = 0; i < 3; i++) if (a.bzv[i] !== eq[i])")
# interfaz: botón AUDÍFONOS por deck y la salida de audífonos
rep("""<button class="mzs">SIGUIENTE ▸</button>""", """<div class="mzr"><button class="mzq" aria-label="Escuchar el deck ' + k + ' en audífonos">AUDÍFONOS</button><button class="mzs">SIGUIENTE ▸</button></div>""")
rep("""<span id="mzbpm"></span><button id="mzp1" aria-label="Tempo más">+</button></div>""", """<span id="mzbpm"></span><button id="mzp1" aria-label="Tempo más">+</button></div><div class="mzhp"><button id="mzhpb">AUDÍFONOS: NO ▾</button><span>PRE</span><input id="mzhpm" type="range" min="0" max="100" value="0" aria-label="Audífonos: pre-escucha o sala"><span>SALA</span></div>""")
rep("else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k);", "else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k); else if (x.classList.contains('mzq') && dk) { if (CUE.modo === 'no') { cueMenu(); toast('AUDÍFONOS', 'primero elige cómo escuchas', 1); } else { CUE.on[dk.dataset.k] = !CUE.on[dk.dataset.k]; liveParams(); paintMz(); } } else if (x.id === 'mzhpb') cueMenu(); else if (x.dataset.cm !== undefined) { lista.classList.remove('on'); cueModo(x.dataset.cm); }")
rep("el.classList.toggle('esp', !!MZ.esp[k]);", "el.classList.toggle('esp', !!MZ.esp[k]); el.querySelector('.mzq').classList.toggle('on', CUE.modo !== 'no' && !!CUE.on[k]);")
rep("$('mzay').classList.toggle('on', MZ.ayuda);", "$('mzay').classList.toggle('on', MZ.ayuda); { const hb = $('mzhpb'); if (hb) { hb.textContent = 'AUDÍFONOS: ' + cueNombre() + ' ▾'; p.querySelector('.mzhp').classList.toggle('sin', CUE.modo === 'no'); const hm = $('mzhpm'); if (document.activeElement !== hm) hm.value = Math.round(CUE.mix * 100); } }")
# MIDI aprende también AUDÍFONOS
rep("const MIDN = { e0:", "const MIDN = { cue: 'AUDÍFONOS', e0:")
rep("if (/^e[0-7]$/.test(c)) return d.querySelector('[data-e=\"' + c[1] + '\"]'); return null; }", "if (/^e[0-7]$/.test(c)) return d.querySelector('[data-e=\"' + c[1] + '\"]'); if (c === 'cue') return d.querySelector('.mzq'); return null; }")
rep("if (el.dataset.e !== undefined) return k + '.e' + el.dataset.e; return null; }", "if (el.dataset.e !== undefined) return k + '.e' + el.dataset.e; if (el.classList.contains('mzq')) return k + '.cue'; return null; }")

CUEB = r"""
  /* ---------- PRE-ESCUCHA: oír un deck en audífonos antes de que suene en la sala ---------- */
  const CUE = { modo: 'no', mix: 0, on: { a: false, b: false }, bus: null, sala: null, nodos: [], el: null, devs: [] };
  try { const q = JSON.parse(localStorage.getItem('lienzo-cue') || 'null'); if (q) { if (typeof q.modo === 'string') CUE.modo = q.modo; if (q.mix >= 0 && q.mix <= 1) CUE.mix = +q.mix; } } catch (e) {}
  const cueGuarda = () => { try { localStorage.setItem('lienzo-cue', JSON.stringify({ modo: CUE.modo, mix: CUE.mix })); } catch (e) {} };
  function cueIni() { CUE.sala = ctx.createGain(); CUE.bus = ctx.createGain(); cueRuta(); return CUE.sala; }
  function cueNombre() { const m = CUE.modo; return m === 'no' ? 'NO' : m === 'dividir' ? 'DIVIDIR I/D' : m === '34' ? 'SALIDAS 3-4' : 'OTRA SALIDA'; }
  function cueRuta() { if (!ctx || !CUE.sala) return; for (const n of CUE.nodos) { try { n.disconnect(); } catch (e) {} } CUE.nodos = []; try { CUE.sala.disconnect(); } catch (e) {} try { CUE.bus.disconnect(); } catch (e) {} if (CUE.el) { try { CUE.el.pause(); CUE.el.srcObject = null; } catch (e) {} }
    const d = ctx.destination, m = CUE.modo; if (m === '34' && d.maxChannelCount < 4) CUE.modo = 'dividir';
    const hp = ctx.createGain(), cg = ctx.createGain(), sg = ctx.createGain(); cg.gain.value = 1 - CUE.mix; sg.gain.value = CUE.mix; CUE.bus.connect(cg); CUE.sala.connect(sg); cg.connect(hp); sg.connect(hp); CUE.nodos.push(hp, cg, sg); CUE.cg = cg; CUE.sg = sg; // audífonos = pre-escucha y sala, a tu gusto
    const mono = (src) => { const g = ctx.createGain(); g.channelCount = 1; g.channelCountMode = 'explicit'; g.channelInterpretation = 'speakers'; src.connect(g); CUE.nodos.push(g); return g; };
    try { if (CUE.modo === 'dividir') { d.channelCount = 2; d.channelInterpretation = 'speakers'; const mg = ctx.createChannelMerger(2); mono(CUE.sala).connect(mg, 0, 0); mono(hp).connect(mg, 0, 1); mg.connect(d); CUE.nodos.push(mg); return; } // un solo cable: sala por la izquierda, audífonos por la derecha
      if (CUE.modo === '34') { d.channelCount = 4; d.channelCountMode = 'explicit'; d.channelInterpretation = 'discrete'; const s1 = ctx.createChannelSplitter(2), s2 = ctx.createChannelSplitter(2), mg = ctx.createChannelMerger(4); CUE.sala.connect(s1); hp.connect(s2); s1.connect(mg, 0, 0); s1.connect(mg, 1, 1); s2.connect(mg, 0, 2); s2.connect(mg, 1, 3); mg.connect(d); CUE.nodos.push(s1, s2, mg); return; } // interfaz: sala 1-2, audífonos 3-4
    } catch (e) { CUE.modo = 'no'; }
    try { d.channelCount = 2; d.channelInterpretation = 'speakers'; } catch (e) {} CUE.sala.connect(d);
    if (CUE.modo.startsWith('dev:')) { const ms = ctx.createMediaStreamDestination(); hp.connect(ms); CUE.nodos.push(ms); if (!CUE.el) CUE.el = new Audio(); CUE.el.srcObject = ms.stream; const id = CUE.modo.slice(4); (CUE.el.setSinkId ? CUE.el.setSinkId(id) : Promise.reject(new Error('x'))).then(() => CUE.el.play()).catch(() => toast('AUDÍFONOS', 'no se pudo usar esa salida', 1)); } }
  function cueModo(m) { CUE.modo = m; cueGuarda(); cueRuta(); liveParams(); paintMz(); toast('AUDÍFONOS', m === 'no' ? 'sin pre-escucha' : m === 'dividir' ? 'sala por la izquierda, audífonos por la derecha · usa un cable divisor' : m === '34' ? 'sala por 1-2, audífonos por 3-4' : 'audífonos por la otra salida', 1); }
  async function cueMenu() { const lista = document.querySelector('#mz .mzl'); if (!lista) return; if (lista.dataset.k === 'cue' && lista.classList.contains('on')) { lista.classList.remove('on'); return; } lista.dataset.k = 'cue'; lista.textContent = '';
    const op = (v, t) => { const y = document.createElement('button'); y.dataset.cm = v; y.textContent = t; y.classList.toggle('on', CUE.modo === v); lista.append(y); };
    op('no', 'SIN PRE-ESCUCHA'); op('dividir', 'DIVIDIR · SALA IZQ · AUDÍFONOS DER'); if (ctx && ctx.destination.maxChannelCount >= 4) op('34', 'INTERFAZ · SALA 1-2 · AUDÍFONOS 3-4');
    try { if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices && 'setSinkId' in HTMLMediaElement.prototype) { let n = 0; for (const dv of await navigator.mediaDevices.enumerateDevices()) if (dv.kind === 'audiooutput' && dv.deviceId !== 'default' && dv.deviceId !== 'communications') op('dev:' + dv.deviceId, 'AUDÍFONOS EN: ' + (dv.label || 'SALIDA ' + (++n)).toUpperCase().slice(0, 28)); } } catch (e) {}
    lista.classList.add('on'); }
  { const hm = $('mzhpm'); hm.addEventListener('input', () => { CUE.mix = +hm.value / 100; cueGuarda(); if (CUE.cg) { CUE.cg.gain.setTargetAtTime(1 - CUE.mix, ctx.currentTime, .02); CUE.sg.gain.setTargetAtTime(CUE.mix, ctx.currentTime, .02); } }); }
"""
rep("\n  /* ---------- MIDI (MiniLab u otro)", CUEB + "\n  /* ---------- MIDI (MiniLab u otro)")
rep("    midi: (d, learn) => {", "    cue: (o) => { if (o) { if (o.modo) cueModo(o.modo); if (o.on) { CUE.on[o.on] = !CUE.on[o.on]; liveParams(); } if (o.mix !== undefined) CUE.mix = o.mix; } return { modo: CUE.modo, on: Object.assign({}, CUE.on), ch: ctx ? ctx.destination.channelCount : null, max: ctx ? ctx.destination.maxChannelCount : null, figs: F.filter((f) => f.au && f.au.cue).map((f) => [f.ty, f.au.cuev, f.au.xgv]) }; },\n    midi: (d, learn) => {")
rep("const NOV = [['v99',", "const NOV = [['v100', 'AUDÍFONOS (PRE-ESCUCHA): en TOCAR cada deck tiene un botón AUDÍFONOS para oírlo antes de que suene en la sala, como un DJ. Elige cómo escuchas en AUDÍFONOS ▾: DIVIDIR (un solo cable: sala por la izquierda, audífonos por la derecha, con un cable divisor), INTERFAZ (sala por las salidas 1-2 y audífonos por 3-4, si tu interfaz tiene 4 salidas) u OTRA SALIDA (audífonos USB o bluetooth en Chrome). La perilla PRE ↔ SALA mezcla lo que oyes en los audífonos. Lo que espera la frase ya se puede escuchar antes de que entre.'], ['v99',")
P.write_text(s)
print('ok')
