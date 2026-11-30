"""v105: COPILOTO DE TRANSICIÓN en TOCAR — plan calculado (largo según tono y tempo, banda a cortar donde más chocan),
MEZCLAR ▸ hace la transición sola desde el inicio de la frase, y CADENA arma el set completo solo."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


rep("""<div class="mzm"><span>A</span><input id="mzxf" type="range" min="0" max="100" value="0" aria-label="Crossfader"><span>B</span></div>""",
    """<div class="mzm"><span>A</span><input id="mzxf" type="range" min="0" max="100" value="0" aria-label="Crossfader"><span>B</span></div><div class="mzcp" id="mzcp"><span class="cpb" id="cpb"></span><span class="cpc" id="cpc"></span><span class="cpi" id="cpi"></span><button id="mzcpb">MEZCLAR ▸</button><button id="mzcad">CADENA</button></div>""")
rep("mzxf').addEventListener('input', (e) => { MZ.xf = +e.target.value / 100;", "mzxf').addEventListener('input', (e) => { if (CP.on) cpParar('a mano'); MZ.xf = +e.target.value / 100;")
rep("function mzCompas(bar, when) { MZ.bar = bar; if (bar % 8) return;", "function mzCompas(bar, when) { MZ.bar = bar; try { cpCompas(bar); } catch (e) {} if (bar % 8) return;")
rep("if (b && dom !== MZ.dom) { const primera = MZ.dom === null; MZ.dom = dom;", "if (b && dom !== MZ.dom) { const primera = MZ.dom === null; MZ.dom = dom; MZ.domBar = MZ.bar;")
rep("    if (!BAR.length) return mzModo('crear'); mzAuto();", "    if (!BAR.length) return mzModo('crear'); mzAuto(); try { cpTick(); } catch (e) {}")
rep("$('mzay').classList.toggle('on', MZ.ayuda);", "$('mzay').classList.toggle('on', MZ.ayuda); try { cpPinta(); } catch (e) {}")

CP = r"""
  /* ---------- COPILOTO: calcula la transición y, si quieres, la hace sola ---------- */
  const CP = { on: false, de: 'a', a: 'b', t0: 0, bar0: 0, n: 16, corte: -1, fase: 0, cad: 0 }; const CADS = [0, 16, 32, 64];
  function deckBandas(b) { const e = [0, 0, 0]; if (!b) return e; for (const f of F) { if (f.in || f.mu || barrioDe(f) !== b) continue; const g = MIX[f.ty] * Math.pow(f.vol, 1.5);
      if (f._rx && f._rx.n > 5) { const t = [0, 0, 0]; for (let k = 0; k < 24; k++) { const c = Math.sqrt(RXB[k] * RXB[k + 1]); t[c < 250 ? 0 : c < 4000 ? 1 : 2] += f._rx.b[k]; } const T = t[0] + t[1] + t[2] || 1; for (let i = 0; i < 3; i++) e[i] += g * t[i] / T; } // medido por la radiografía
      else { const fa = famF(f), pr = fa === 'kick' || fa === 'baj' || f.ty === 'bajo' ? [.8, .18, .02] : /hat|shaker|ride|crash|clap|palm|pander/.test(f.ty) ? [.02, .28, .7] : fa === 'per' ? [.15, .6, .25] : [.12, .75, .13]; for (let i = 0; i < 3; i++) e[i] += g * pr[i]; } } // si no, estimado por familia
    return e; }
  function cpPlan() { const de = MZ.xf < .5 ? 'a' : 'b', a = de === 'a' ? 'b' : 'a', A = mzBar(de), B = mzBar(a); if (!A || !B) return null; const da = setDatos(A), db = setDatos(B), dk = dTono(da, db), dt = dTempo(da, db);
    const ea = deckBandas(A), eb = deckBandas(B), ch = [0, 1, 2].map((i) => Math.min(ea[i], eb[i]) * (i === 0 && MZ.ayuda ? .5 : 1)), corte = ch.indexOf(Math.max(...ch)); // la banda donde más se pisan
    const n = dk <= 1 && dt <= 2 ? 8 : dk > 2 || dt > 6 ? 32 : 16; // más lejos en tono o tempo = transición más larga
    return { de, a, A, B, n, corte: Math.max(...ch) > 1e-6 ? corte : -1, dk, dt, bpm: [da.bpm, db.bpm] }; }
  function cpMezclar() { if (CP.on) return cpParar('cancelada'); if (!playing) return toast('MEZCLAR', 'dale PLAY primero', 1); const p = cpPlan(); if (!p) return toast('MEZCLAR', 'carga una canción en cada deck', 1);
    const nb = MZ.bar - (MZ.bar % 8) + 8; Object.assign(CP, { on: true, de: p.de, a: p.a, n: p.n, corte: p.corte, bar0: nb, t0: start + nb * 16 * STEP, fase: 0, xf0: MZ.xf }); // empieza en el 1 de la próxima frase
    toast('COPILOTO', 'de ' + bNombre(p.A) + ' a ' + bNombre(p.B) + ' en ' + p.n + ' compases' + (p.corte >= 0 ? ' · cortando ' + ['graves', 'medios', 'agudos'][p.corte] : ''), 1); paintMz(); }
  function cpParar(por) { if (!CP.on) return; CP.on = false; for (const k of ['a', 'b']) if (CP.corte > 0) MZ.d[k].eq[CP.corte] = 1; liveParams(); paintMz(); if (por) toast('COPILOTO', por, 1); }
  function cpTick() { if (!CP.on || !ctx || !playing) return; const dur = CP.n * 16 * STEP, u = (ctx.currentTime - CP.t0) / dur; if (u < 0) return; const v = Math.min(1, u), to = CP.a === 'b' ? 1 : 0;
    MZ.xf = CP.xf0 + (to - CP.xf0) * v; const xi = $('mzxf'); if (xi) xi.value = Math.round(MZ.xf * 100);
    if (CP.corte > 0) { const k = CP.corte; MZ.d[CP.a].eq[k] = v < .5 ? 0 : 1; MZ.d[CP.de].eq[k] = v >= .5 && v < 1 ? 0 : 1; } // la que entra sin esa banda hasta la mitad; después se la quita a la que sale
    if (u >= 1) { CP.on = false; MZ.d[CP.a].eq = [1, 1, 1]; MZ.d[CP.de].eq = [1, 1, 1]; mzGuarda(); toast('COPILOTO', 'listo: manda ' + bNombre(mzBar(CP.a)), 1); } liveParams(); }
  function cpCompas(bar) { if (!CP.cad || CP.on || !playing || MODO !== 'tocar' || bar % 8 || BAR.length < 2) return; const de = MZ.xf < .5 ? 'a' : 'b', a = de === 'a' ? 'b' : 'a', A = mzBar(de); if (!A) return;
    if (bar - (MZ.domBar || 0) < CP.cad) return; const i = BAR.indexOf(A); if (i >= BAR.length - 1) { CP.cad = 0; toast('CADENA', 'fin del set', 1); return paintMz(); } // la canción ya sonó lo suyo: viene la siguiente
    const sig = BAR[i + 1]; if (MZ[a] !== sig.id) mzCarga(a, sig.id); setTimeout(cpMezclar, 30); }
  function cpPinta() { const p = cpPlan(), bx = $('cpb'), cx = $('cpc'), ix = $('cpi'); if (!bx) return; const n = CP.on ? CP.n : p ? p.n : 16, u = CP.on && ctx ? Math.max(0, Math.min(1, (ctx.currentTime - CP.t0) / (CP.n * 16 * STEP))) : 0;
    bx.innerHTML = Array.from({ length: 16 }, (_, i) => '<i class="' + (CP.on && (i + 1) / 16 <= u + 1e-6 ? 'on' : '') + '"></i>').join('') + '<small>' + n + '</small>'; bx.title = 'plan: ' + n + ' compases';
    const corte = CP.on ? CP.corte : p ? p.corte : -1; cx.innerHTML = ['G', 'M', 'A'].map((t, i) => '<i class="' + (i === corte ? 'x' : '') + '">' + t + '</i>').join('');
    ix.innerHTML = p ? '<i class="' + (p.dk <= 1 ? '' : 'x') + '"></i><i class="' + (p.dt <= 4 ? '' : 'x') + '"></i>' : ''; ix.title = p ? 'tono ' + (p.dk <= 1 ? 'vecino' : 'lejos') + ' · tempo ' + p.bpm.join(' → ') : '';
    $('mzcpb').textContent = CP.on ? (u > 0 ? 'CANCELAR' : 'EN EL 1 ·') : 'MEZCLAR ▸'; $('mzcpb').classList.toggle('on', CP.on); $('mzcad').textContent = CP.cad ? 'CADENA ' + CP.cad : 'CADENA'; $('mzcad').classList.toggle('on', !!CP.cad); }
  { $('mzcpb').addEventListener('click', cpMezclar); $('mzcad').addEventListener('click', () => { CP.cad = CADS[(CADS.indexOf(CP.cad) + 1) % CADS.length]; MZ.domBar = MZ.bar; paintMz(); toast('CADENA', CP.cad ? 'cada canción suena ' + CP.cad + ' compases y pasa sola a la siguiente del set' : 'apagada', 1); }); }
"""
rep("\n  /* ---------- PRE-ESCUCHA:", CP + "\n  /* ---------- PRE-ESCUCHA:")
# MIDI aprende MEZCLAR
rep("const MIDN = { cue: 'AUDÍFONOS',", "const MIDN = { cpm: 'MEZCLAR', cue: 'AUDÍFONOS',")
rep("function midiEl(id) { if (id === 'xf') return $('mzxf');", "function midiEl(id) { if (id === 'cpm') return $('mzcpb'); if (id === 'xf') return $('mzxf');")
rep("function midiId(el) { if (!el) return null; if (el.id === 'mzxf') return 'xf';", "function midiId(el) { if (!el) return null; if (el.id === 'mzcpb') return 'cpm'; if (el.id === 'mzxf') return 'xf';")
# ayuda
rep("['#mzxf', 'CROSSFADER',", "['#cpb', 'PLAN', 'cuántos compases dura la transición: 8 si tono y tempo están cerca, 32 si están lejos · se llena mientras pasa'], ['#cpc', 'CORTE CALCULADO', 'la banda donde las dos canciones más se pisan: la que entra llega sin ella hasta la mitad y después se le quita a la que sale'], ['#cpi', 'TONO · TEMPO', 'blanco = cerca · naranja = lejos'], ['#mzcpb', 'MEZCLAR', 'el copiloto hace la transición solo desde el 1 de la próxima frase · tócalo otra vez para cancelar · mover el crossfader también cancela'], ['#mzcad', 'CADENA', 'el set se arma solo: cada canción suena 16, 32 o 64 compases y pasa a la siguiente del set con el copiloto'], ['#mzxf', 'CROSSFADER',")
rep("    rueda: (o) => {", "    cp: (o) => { if (o) { if (o.mezclar) cpMezclar(); if (o.cadena !== undefined) { CP.cad = o.cadena; MZ.domBar = MZ.bar; } if (o.tick) cpTick(); } const p = cpPlan(); return { on: CP.on, n: CP.n, corte: CP.corte, cad: CP.cad, xf: +MZ.xf.toFixed(3), bar: MZ.bar, bar0: CP.bar0, plan: p && { n: p.n, corte: p.corte, dk: p.dk, dt: +p.dt.toFixed(1), de: bNombre(p.A), a: bNombre(p.B) }, eq: { a: MZ.d.a.eq.slice(), b: MZ.d.b.eq.slice() }, A: bNombre(mzBar('a')), B: bNombre(mzBar('b')) }; },\n    rueda: (o) => {")
rep("const NOV = [['v104',", "const NOV = [['v105', 'COPILOTO EN TOCAR: debajo del crossfader está el plan de la transición: cuántos compases dura (8 si tono y tempo están cerca, 16 o 32 si están lejos), qué banda cortar (G, M o A: donde las dos canciones más se pisan) y si tono y tempo están cerca. MEZCLAR ▸ hace la transición sola desde el 1 de la próxima frase: mueve el crossfader de a poco y corta la banda calculada (la que entra llega sin ella hasta la mitad, después se le quita a la que sale). CADENA arma el set solo: cada canción suena 16, 32 o 64 compases y pasa sola a la siguiente del orden del set. Mover el crossfader a mano cancela. MEZCLAR se puede asignar al MiniLab.'], ['v104',")
P.write_text(s)
print('ok')
