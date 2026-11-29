"""v102: rediseño con signos — SET de canciones (sellos), nueva canción en un toque con base, radiografía en signos,
mezcla con signos, un solo acento (naranja = alerta / en vivo / espera) y ayuda sutil (?) con leyenda."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


# ---------- un solo acento: naranja = alerta, en vivo, espera ----------
rep("const tg = hx3(PAL[BR.su] || PAL.minimal), t = performance.now()", "const tg = hx3(PAL.minimal), t = performance.now()")
rep("document.documentElement.style.setProperty('--hot', PAL[BR.su] || PAL.minimal);", "document.documentElement.style.setProperty('--hot', PAL.minimal);")
# ---------- barrios en blanco; el color del efecto queda como un cuadrito junto al nombre ----------
rep("const c = COLS[b.c], on = b.id === BSEL; g2.save(); g2.strokeStyle = c; g2.fillStyle = c;", "const c = COLS[b.c], on = b.id === BSEL || (MODO === 'tocar' && !!deckDe(b)); g2.save(); g2.strokeStyle = INK; g2.fillStyle = INK;")
rep("const lb = bEtiqueta(b), tw = g2.measureText(lb).width + 10 / S; g2.fillRect(b.x - tw / 2, ly - 8 / S, tw, 16 / S); g2.fillStyle = c; if (MODO === 'tocar' && !deckDe(b)) g2.globalAlpha = .45; g2.fillText(lb, b.x, ly);",
    "const lb = bEtiqueta(b), tw = g2.measureText(lb).width + 22 / S; g2.fillRect(b.x - tw / 2, ly - 8 / S, tw, 16 / S); g2.fillStyle = c; g2.fillRect(b.x - tw / 2 + 4 / S, ly - 3 / S, 6 / S, 6 / S); g2.fillStyle = MODO === 'tocar' && deckDe(b) && MZ.esp[deckDe(b)] ? HOT : INK; if (MODO === 'tocar' && !deckDe(b)) g2.globalAlpha = .45; g2.fillText(lb, b.x + 6 / S, ly);")
# ---------- el panel del barrio vive en la columna derecha en la compu ----------
rep("  function paintBar(sinNombre) { const p = $('barp'); if (!p) return;", "  function paintBar(sinNombre) { const p = $('barp'); if (!p) return; { const ins = $('insp'); if (document.querySelector('.app').classList.contains('est') && ins && p.parentNode !== ins && p.classList.contains('on')) ins.prepend(p); }")
# ---------- mezcla: frase en 8 cuadros y audífonos como signo ----------
rep("$('mzf').textContent = MIDI.learn ? midiTexto() : playing ? 'FRASE ' + ((MZ.bar % 8) + 1) + '/8' : 'dale PLAY';", "if (MIDI.learn || !playing) $('mzf').textContent = MIDI.learn ? midiTexto() : 'dale PLAY'; else { const fb = MZ.bar % 8, k2 = 'f' + fb; if ($('mzf').dataset.k !== k2) { $('mzf').dataset.k = k2; $('mzf').innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<i class=\"' + (i === 0 ? 'f1 ' : '') + (i <= fb ? 'on' : '') + '\"></i>').join(''); } }")
rep("class=\"mzq\" aria-label=\"Escuchar el deck ' + k + ' en audífonos\">AUDÍFONOS</button>", "class=\"mzq\" aria-label=\"Escuchar el deck ' + k + ' en audífonos\"><svg width=\"22\" height=\"18\" viewBox=\"0 0 30 26\" aria-hidden=\"true\"><path d=\"M5 14 V4 H25 V14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"></path><rect x=\"2\" y=\"13\" width=\"7\" height=\"11\" fill=\"currentColor\"></rect><rect x=\"21\" y=\"13\" width=\"7\" height=\"11\" fill=\"currentColor\"></rect></svg></button>")
# ---------- radiografía: guarda lo necesario para dibujarla con signos ----------
rep("const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && enZ(f, z)), sr = ctx ? ctx.sampleRate : 48000, res = { z, n: figs.length,", "const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && enZ(f, z)), sr = ctx ? ctx.sampleRate : 48000, res = { z, figs, barras: [], n: figs.length,")
rep("        let ham = 0, L2 = BT[0] ? BT[0].length : 1;", "        res.barras = bars; let ham = 0, L2 = BT[0] ? BT[0].length : 1;")
rep("    I.sort((a, b) => b.g - a.g); RX.res = res; return res; }", "    I.sort((a, b) => b.g - a.g); RX.res = res; if (res.sonando) RXS[z] = res.choques.length + res.tpar.length; return res; }")
i0 = s.index("  function rxBarra(v, z0, z1) {")
i1 = s.index("  function rxDibuja() {")
s = s[:i0] + r"""  const RXS = {}; // salud por canción: cuántos choques y roces tenía la última vez que se midió
  const GLI = (f) => { const fa = famF(f), ty = f.ty; if (fa === 'kick' || KICKS.has(ty)) return ['M11 2 A9 9 0 1 0 11.01 2 Z', 1]; if (fa === 'baj' || ty === 'bajo') return ['M3 3 H19 V19 H3 Z', 1]; if (/hat|shaker|ride|crash/.test(ty)) return ['M4 4 L18 18 M18 4 L4 18', 0]; if (fa === 'per' || FPER.has(ty)) return ['M11 3 L19 18 H3 Z', 1]; if (ty === 'acido') return ['M11 2 L20 11 L11 20 L2 11 Z', 1]; if (ty === 'drone' || ty === 'pad') return ['M2 9 H20 V13 H2 Z', 1]; return ['M11 3 A8 8 0 1 0 11.01 3 Z', 0]; };
  const gli = (f, sz) => { const [d, fill] = GLI(f); return '<svg width="' + (sz || 12) + '" height="' + (sz || 12) + '" viewBox="0 0 22 22" aria-hidden="true"><path d="' + d + '" fill="' + (fill ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.2"></path></svg>'; };
  function rxPinta() { const p = $('rx'); if (!p || !RX.on) return; const r = RX.res || rxMedir(), b = BAR.find((q) => q.id === r.z), mal = r.issues.length;
    $('rxz').innerHTML = ''; $('rxz').textContent = b ? bNombre(b) : 'fuera de los barrios';
    let h = '';
    if (!r.sonando) h += '<div class="rxs">▶ PLAY para medir</div>';
    else { // FRECUENCIA: filas = figuras, columnas = 24 bandas del oído; naranja = choque
      let mx = 1e-12; for (const f of r.figs) if (f._rx) for (let k = 0; k < 24; k++) mx = Math.max(mx, f._rx.b[k]);
      const cl = new Map(); for (const c of r.choques.slice(0, 3)) for (const f of [c.a, c.b]) { if (!cl.has(f)) cl.set(f, new Set()); cl.get(f).add(c.k); }
      h += '<div class="rxm">'; for (const f of r.figs) { if (!f._rx) continue; h += '<span class="rxgl">' + gli(f) + '</span><span class="rxrow">'; for (let k = 0; k < 24; k++) { const db = 10 * Math.log10(Math.max(1e-14, f._rx.b[k] / mx)), g = Math.round(34 + 221 * Math.max(0, Math.min(1, (db + 42) / 42))); h += cl.has(f) && cl.get(f).has(k) ? '<i class="x"></i>' : '<i style="background:rgb(' + g + ',' + g + ',' + g + ')"></i>'; } h += '</span>'; }
      h += '</div><div class="rxhz"><span>20</span><span>250</span><span>4k</span><span>15k</span></div>';
      // TENSIÓN como onda cuadrada · BALANCE como 3 barras con su meta
      const A = 1.5 + Math.min(1, r.tension / .6) * 9, wv = []; for (let i = 0; i < 12; i++) wv.push('H' + (i * 10 + 5) + ' V' + (12 + (i % 2 ? A : -A)) + ' H' + (i * 10 + 10));
      h += '<div class="rx2"><span class="rxw' + (r.tension >= .55 ? ' mal' : '') + '"><svg width="120" height="24" viewBox="0 0 120 24" aria-hidden="true"><path d="M0 12 ' + wv.join(' ') + '" fill="none" stroke="currentColor" stroke-width="1.5"></path></svg></span>';
      if (r.bal) { const meta = [30, 14, 5]; h += '<span class="rxbal">' + r.bal.map((q, i) => { const hh = Math.max(2, Math.min(34, meta[i] * Math.pow(10, q.db / 20))); return '<b' + (q.db < -9 || q.db > 5 ? ' class="x"' : '') + '><u style="bottom:' + meta[i] + 'px"></u><i style="height:' + Math.round(hh) + 'px"></i></b>'; }).join('') + '</span>'; }
      h += '</div>'; }
    if (r.ritmo && r.barras.length) { const x = r.ritmo; h += '<div class="rxg8">' + r.barras.map((bb) => '<span>' + bb.split('').map((c, i) => '<i class="' + (c === '1' ? (i % 4 ? 'g' : 'w') : '') + '"></i>').join('') + '</span>').join('') + '</div>';
      h += '<div class="rxz"><small>PREDECIBLE</small><span><u></u><em class="' + (x.compl < .25 || x.compl > .72 ? 'x' : '') + '" style="left:' + Math.round(Math.max(0, Math.min(1, x.compl)) * 100) + '%"></em></span><small>CAOS</small></div>'; }
    $('rxg').innerHTML = h; const L = $('rxl'); L.textContent = '';
    if (!mal && r.sonando) { const d = document.createElement('div'); d.className = 'rxs'; d.textContent = '✓ limpio'; L.append(d); }
    const corto = { bajar: 'BAJAR', sonido: 'OTRO', frase: '×4', frase8: '×8', dormir: 'DORMIR' };
    for (const it of r.issues.slice(0, 5)) { const d = document.createElement('div'); d.className = 'rxa'; const g = document.createElement('span'); g.className = 'rxag'; g.innerHTML = (it.f[0] ? gli(it.f[0], 13) : '') + '<i></i>' + (it.f[1] ? gli(it.f[1], 13) : ''); const t = document.createElement('span'); t.className = 'rxat'; t.textContent = it.k || it.t; t.title = it.t + ' · ' + it.s; d.append(g, t);
      if (it.f.length) d.addEventListener('click', (e) => { if (e.target.closest('button')) return; sel.clear(); for (const f of it.f) sel.add(f.id); paintUI(); });
      for (const [txt, q, f] of it.acc.slice(0, 1)) { const x = document.createElement('button'); x.textContent = corto[q] || txt; x.title = txt; x.addEventListener('click', () => rxAccion(q, f)); d.append(x); } L.append(d); }
    $('rxn').className = mal ? 'x' : ''; }
""" + s[i1:]
# textos cortos de cada problema (el largo queda en el título y en la ayuda)
rep("I.push({ t: rxNom(c.a) + ' y ' + rxNom(c.b) + ' chocan en ' + rxHz(c.k),", "I.push({ k: rxHz(c.k), t: rxNom(c.a) + ' y ' + rxNom(c.b) + ' chocan en ' + rxHz(c.k),")
rep("I.push({ t: rxNom(t.a) + ' y ' + rxNom(t.b) + ' raspan',", "I.push({ k: 'raspan', t: rxNom(t.a) + ' y ' + rxNom(t.b) + ' raspan',")
rep("I.push({ t: 'Ritmo muy predecible',", "I.push({ k: 'predecible', t: 'Ritmo muy predecible',")
rep("I.push({ t: 'Ritmo caótico',", "I.push({ k: 'caótico', t: 'Ritmo caótico',")
rep("I.push({ t: 'Los 8 compases son iguales',", "I.push({ k: '8 iguales', t: 'Los 8 compases son iguales',")
rep("I.push({ t: 'Faltan ' + nm[i],", "I.push({ k: 'faltan ' + ['G', 'M', 'A'][i], t: 'Faltan ' + nm[i],")
rep("I.push({ t: 'Sobran ' + nm[i],", "I.push({ k: 'sobran ' + ['G', 'M', 'A'][i], t: 'Sobran ' + nm[i],")
rep("""p.innerHTML = '<div class="rxh"><b>RADIOGRAFÍA</b><span id="rxz"></span><button id="rxx" aria-label="Cerrar radiografía">×</button></div><div id="rxg"></div><div id="rxl"></div>';""",
    """p.innerHTML = '<div class="rxh"><b>RADIOGRAFÍA</b><span id="rxz"></span><i id="rxn"></i><button id="rxx" aria-label="Cerrar radiografía">×</button></div><div id="rxg"></div><div id="rxl"></div>';""")

SET = r"""
  /* ---------- SET: tus canciones como sellos. + crea una canción con base en un toque ---------- */
  const QUINTA = (k) => ((((k | 0) * 7) % 12) + 12) % 12; // tono → lugar en el círculo de quintas
  function bEnergia(b) { const fs = F.filter((f) => !f.in && !f.mu && barrioDe(f) === b); if (!fs.length) return 0; let e = 0; for (const f of fs) e += MIX[f.ty] * Math.pow(f.vol, 1.5); return Math.max(1, Math.min(5, Math.round(e * 1.6))); }
  function camVuela(b) { if (!b) return; const s0 = { x: CAM.x, y: CAM.y, s: S }, s1 = { x: b.x, y: b.y, s: Math.max(Sfit, Math.min(Math.max(Sfit * 4, 2.5), Math.min(RW, RH) * .82 / (2 * b.r))) }, t0 = performance.now();
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / 380), e = 1 - Math.pow(1 - u, 4); CAM.fit = false; CAM.x = s0.x + (s1.x - s0.x) * e; CAM.y = s0.y + (s1.y - s0.y) * e; CAM.s = s0.s + (s1.s - s0.s) * e; camAplica(); camCambio(); if (u < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  function setLugar(r) { const W0 = W, H0 = H; for (let paso = 0; paso < 2; paso++) { const pad = r + 8, step = r * 2.3; for (let y = pad; y <= H - pad; y += step) for (let x = pad; x <= W - pad; x += step) { if (BAR.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + r + 12) && !F.some((f) => { const [fx, fy] = px(f); return Math.hypot(fx - x, fy - y) < r; })) return [x, y]; } if (!paso && MAPA && W0 * 2 <= 5000) { mapaAgranda(); } else break; } return null; }
  function setNueva(su) { if (BAR.length >= MAXB) return toast('SET', 'máximo ' + MAXB + ' canciones', 1); const r = Math.round(Math.min(W, H) * .16), pos = setLugar(r); if (!pos) return toast('SET', 'no hay lugar: agranda el mapa', 1);
    const cs = Object.keys(BARN), c = cs.find((q) => !BAR.some((b) => b.c === q)) || cs[BAR.length % cs.length], b = { id: 'b' + Date.now().toString(36), x: pos[0], y: pos[1], r, c, a: .7, n: 'CANCIÓN ' + (BAR.length + 1), su: SUELOS[su] ? su : (BR.pend || BR.su), key: BR.keyPend !== null ? BR.keyPend : BR.key, maj: BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 };
    histPush(); BAR.push(b); barGuarda(); BCAM = undefined; if (SUELOS[su]) setSuelo(su); camVuela(b);
    setTimeout(() => { BCAM = b; if (su !== 'vacia') for (const ty of ['kick', 'bajo', 'hat']) add(ty); sel.clear(); barrioAplica(); save(); after(); paintSet(true); setNombre(b.id); }, 420); }
  function setNombre(id) { const card = document.querySelector('#set .sc[data-id="' + id + '"]'), b = BAR.find((q) => q.id === id); if (!card || !b) return; const nb = card.querySelector('b'), i = document.createElement('input'); i.value = b.n || ''; i.maxLength = 20; i.setAttribute('aria-label', 'Nombre de la canción'); nb.replaceWith(i); i.focus(); i.select();
    const fin = () => { b.n = (i.value.trim() || b.n || 'CANCIÓN').toUpperCase().slice(0, 20); barGuarda(); save(); paintSet(true); }; i.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') i.blur(); }); i.addEventListener('blur', fin, { once: true }); i.addEventListener('click', (e) => e.stopPropagation()); }
  function paintSet(forzar) { const el = $('set'); if (!el) return; const app = document.querySelector('.app'), est = app.classList.contains('est'), bib = $('bib');
    if (est && bib) { if (el.parentNode !== bib) bib.prepend(el); } else if (el.parentNode !== app || el.previousElementSibling !== app.querySelector('header')) app.querySelector('header').after(el);
    const cur = MODO === 'tocar' ? null : barrioCam(); let sig = (cur ? cur.id : '') + MODO + MZ.a + MZ.b + (el.querySelector('.scg.on') ? 'g' : '');
    const datos = BAR.map((b) => { const k = typeof b.key === 'number' ? b.key : BR.key, e = bEnergia(b), sl = RXS[b.id]; sig += b.id + b.n + (b.su || '') + k + b.maj + e + sl; return { b, bpm: SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm, q: QUINTA(k), maj: b.maj === true, e, sl }; });
    if (!forzar && el.dataset.sig === sig) return; el.dataset.sig = sig; el.textContent = '';
    const h = document.createElement('div'); h.className = 'seth'; h.innerHTML = '<span>SET · ' + BAR.length + '</span>'; el.append(h);
    const nu = document.createElement('button'); nu.className = 'scn'; nu.innerHTML = '<span>+</span><em>NUEVA CANCIÓN</em>'; nu.setAttribute('aria-label', 'Nueva canción'); el.append(nu);
    const g = document.createElement('div'); g.className = 'scg'; for (const k of ['vacia', ...ASUELOS]) { const x = document.createElement('button'); x.textContent = k === 'vacia' ? 'VACÍA' : SUELOS[k].n; x.addEventListener('click', (e) => { e.stopPropagation(); g.classList.remove('on'); setNueva(k); }); g.append(x); } el.append(g);
    nu.addEventListener('click', () => { g.classList.toggle('on'); el.dataset.sig = ''; });
    const L = document.createElement('div'); L.className = 'scl'; el.append(L);
    for (const d of datos) { const b = d.b, x = document.createElement('button'), dk = MODO === 'tocar' ? deckDe(b) : null; x.className = 'sc' + (cur === b || dk ? ' cur' : ''); x.dataset.id = b.id;
      x.innerHTML = '<i class="ss' + (d.sl === undefined ? '' : d.sl ? ' x' : ' ok') + '"></i><b></b><span class="sb">' + (dk ? dk.toUpperCase() + ' · ' : '') + d.bpm + '</span><i></i><span class="st">' + Array.from({ length: 12 }, (_, i) => '<i class="' + (i === d.q ? (d.maj ? 'm' : 'n') : '') + '"></i>').join('') + '</span><span class="se">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= d.e ? 'on' : '') + '" style="height:' + (i * 2 + 2) + 'px"></i>').join('') + '</span>';
      x.querySelector('b').textContent = b.n || BARN[b.c]; x.style.setProperty('--c', COLS[b.c]);
      x.addEventListener('click', () => { if (MODO === 'tocar') { if (!dk) mzCarga(MZ.xf < .5 ? 'b' : 'a', b.id); return; } if (cur === b) { BSEL = b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } else camVuela(b); });
      x.addEventListener('dblclick', (e) => { e.preventDefault(); if (MODO !== 'tocar') setNombre(b.id); });
      L.append(x); } }
  { const el = document.createElement('div'); el.id = 'set'; el.setAttribute('aria-label', 'Set: tus canciones'); document.querySelector('.app header').after(el); setTimeout(() => paintSet(true), 0); }

  /* ---------- AYUDA sutil: ? enciende el modo ayuda; pasas o tocas algo y dice qué es ---------- */
  const AYU = [
    ['#play', 'PLAY', 'arranca o para todo · barra espaciadora'], ['#uso', 'CREAR · TOCAR', 'CREAR: suena la canción donde estás · TOCAR: mezclas dos canciones · tecla G'],
    ['#menu', 'MÁS', 'canciones guardadas, radiografía, VJ, novedades'], ['#set .scn', 'NUEVA CANCIÓN', 'eliges un género y nace con kick, bajo y hat en tiempo'],
    ['#set .sc', 'SELLO DE CANCIÓN', 'número = tempo · 12 celdas = tono en el círculo de quintas (llena mayor, hueca menor) · barras = energía · cuadro = salud: naranja arreglar, blanco limpio · doble toque = nombre'],
    ['#set .seth', 'SET', 'tus canciones · cada una es un barrio del mapa · tócala para ir'], ['#esc', 'ESCENAS', 'momentos de la canción · toque = guardar o cargar · mantener = guardar encima'],
    ['#cad', 'CADENA', 'pasa sola de escena cada 8, 16 o 32 compases'], ['#autob', 'AUTO', 'el lienzo compone solo, sin fin'],
    ['#tray', 'FIGURAS', 'la forma es la familia: círculo lleno kick · cuadrado bajo · triángulo percusión · equis hat · círculo vacío acorde · rombo ácido'],
    ['#sub', 'SUELO', 'género y tempo de la canción · cambia al empezar el compás'], ['#ton', 'TONO', 'nota base de la canción'], ['#mot', 'MOTOR', 'cómo se ordenan los golpes'],
    ['#cv', 'LIENZO', 'dentro de la canción: arriba = más golpes · derecha = más brillo · borde = más espacio · juntas = se mezclan'], ['#mm', 'MAPA', 'dónde estás en el set'], ['#oid', 'OÍDO', 'qué tan lejos escuchas'],
    ['#rx .rxm', 'FRECUENCIA', 'filas = figuras · columnas = 24 bandas del oído, de graves a agudos · más claro = más energía · naranja = dos figuras chocan ahí'],
    ['#rx .rxw', 'TENSIÓN', 'la onda crece cuando los tonos raspan entre sí'], ['#rx .rxbal', 'BALANCE', 'graves, medios y agudos · la raya es la meta de club'],
    ['#rx .rxg8', 'RITMO', '8 compases × 16 pasos · filas iguales = se repite'], ['#rx .rxz', 'PREDECIBLE ↔ CAOS', 'la zona gris es donde engancha · naranja = fuera de la zona'],
    ['#rx .rxa', 'ARREGLO', 'figuras del problema · el botón lo arregla · toca la fila para elegirlas'], ['#rx', 'RADIOGRAFÍA', 'mide la canción mientras suena · tecla X'],
    ['#mz .mzc', 'CORTES', 'apaga graves, medios o agudos del deck · naranja = lo cortó AYUDA · teclas 1 2 3 y 7 8 9'], ['#mz [data-fl]', 'FILTRO', 'izquierda oscuro · derecha fino · doble toque al centro'],
    ['#mz [data-vol]', 'VOLUMEN', 'nivel de la canción en el set'], ['#mz [data-eco]', 'ECO', 'espacio de la canción'], ['#mz .mze', 'ESCENAS DEL DECK', 'dispara la escena de esa canción · entra al compás'],
    ['#mz .mzq', 'AUDÍFONOS', 'escuchas el deck antes que la sala'], ['#mz .mzs', 'SIGUIENTE', 'carga la próxima canción del set'], ['#mz .mzn', 'DECK', 'toca para elegir qué canción va aquí'],
    ['#mzxf', 'CROSSFADER', 'de A a B · en el medio suenan las dos · flechas ← →'], ['#mzay', 'AYUDA DE MEZCLA', 'graves que no chocan, volumen parejo, tempo y tono de la que manda'],
    ['#mzmi', 'MIDI', 'conecta el MiniLab · otra vez = APRENDER'], ['#mzf', 'FRASE', '8 compases · el naranja es el 1: ahí entra lo que espera'], ['#mzhpb', 'SALIDA DE AUDÍFONOS', 'dividir, interfaz 3-4 u otra salida'],
    ['#mzbpm', 'TEMPO', '− / + con rampa suave'], ['#mzx', 'VOLVER A CREAR', ''], ['#barp', 'CANCIÓN', 'nombre, volumen, eco, efecto y tamaño de la canción']];
  const AY = { on: false };
  function ayuMarca() { for (const [q, t, d] of AYU) for (const el of document.querySelectorAll(q)) if (!el.dataset.h) { el.dataset.h = t; el.dataset.hd = d; } }
  function ayuMuestra(el) { const h = $('hlp'), x = el && el.closest('[data-h]'); if (!x) { h.querySelector('b').textContent = '?'; h.querySelector('span').textContent = 'pasa o toca cualquier cosa · ? para salir'; return; } h.querySelector('b').textContent = x.dataset.h; h.querySelector('span').textContent = x.dataset.hd; for (const o of document.querySelectorAll('.hsel')) o.classList.remove('hsel'); x.classList.add('hsel'); }
  function ayuPon(on) { AY.on = on === undefined ? !AY.on : on; document.querySelector('.app').classList.toggle('ayuda', AY.on); $('hlp').classList.toggle('on', AY.on); $('ayu').classList.toggle('on', AY.on); try { localStorage.setItem('lienzo-ayuda-visto', '1'); } catch (e) {} $('ayu').classList.remove('nuevo'); if (AY.on) { ayuMarca(); ayuMuestra(null); } else for (const o of document.querySelectorAll('.hsel')) o.classList.remove('hsel'); }
  function leyenda() { const p = $('ley'); p.classList.toggle('on'); if (!p.classList.contains('on')) return; const sh = [['M11 2 A9 9 0 1 0 11.01 2 Z', 1, 'KICK'], ['M3 3 H19 V19 H3 Z', 1, 'BAJO'], ['M11 3 L19 18 H3 Z', 1, 'PERCUSIÓN'], ['M4 4 L18 18 M18 4 L4 18', 0, 'HAT'], ['M11 3 A8 8 0 1 0 11.01 3 Z', 0, 'ACORDE · TONO'], ['M11 2 L20 11 L11 20 L2 11 Z', 1, 'ÁCIDO'], ['M2 9 H20 V13 H2 Z', 1, 'DRONE · PAD']];
    p.innerHTML = '<div class="lyh"><b>SIGNOS</b><button aria-label="Cerrar">×</button></div><div class="lyg">' + sh.map(([d, f, n]) => '<span><svg width="16" height="16" viewBox="0 0 22 22" aria-hidden="true"><path d="' + d + '" fill="' + (f ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2"></path></svg>' + n + '</span>').join('') + '</div>'
      + '<div class="lyg"><span><i class="lw"></i>SUENA</span><span><i class="lg"></i>APAGADO</span><span><i class="lo"></i>ALERTA · EN VIVO · ESPERA</span></div>'
      + '<div class="lyr"><span class="st"><i></i><i></i><i class="n"></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><small>TONO: 12 celdas del círculo de quintas · llena mayor, hueca menor · cerca = mezclan bien</small></div>'
      + '<div class="lyr"><span class="se"><i class="on" style="height:4px"></i><i class="on" style="height:6px"></i><i class="on" style="height:8px"></i><i style="height:10px"></i><i style="height:12px"></i></span><small>ENERGÍA 1–5</small></div>'
      + '<div class="lyr"><span class="lyf"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i><i></i></span><small>FRASE · escenas: naranja = entra al próximo compás</small></div>'
      + '<div class="lyr"><span class="lyc"><i class="on"></i><i></i><i class="au"></i></span><small>CORTES: lleno suena · hueco cortado · naranja lo cortó AYUDA</small></div>';
    p.querySelector('button').addEventListener('click', () => p.classList.remove('on')); }
  { const b = document.createElement('button'); b.id = 'ayu'; b.textContent = '?'; b.setAttribute('aria-label', 'Ayuda: qué es cada cosa'); let visto = false; try { visto = localStorage.getItem('lienzo-ayuda-visto') === '1'; } catch (e) {} if (!visto) b.classList.add('nuevo'); $('play').after(b); b.addEventListener('click', (e) => { e.stopPropagation(); ayuPon(); });
    const h = document.createElement('div'); h.id = 'hlp'; h.setAttribute('role', 'status'); h.innerHTML = '<b></b><span></span><button>SIGNOS</button>'; document.body.append(h); h.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); leyenda(); });
    const ly = document.createElement('div'); ly.id = 'ley'; ly.setAttribute('role', 'dialog'); ly.setAttribute('aria-label', 'Signos'); document.body.append(ly);
    document.addEventListener('pointerover', (e) => { if (AY.on && e.pointerType === 'mouse' && !e.target.closest('#hlp,#ley,#ayu')) ayuMuestra(e.target); });
    for (const ev of ['pointerdown', 'click', 'dblclick']) document.addEventListener(ev, (e) => { if (!AY.on || e.target.closest('#hlp,#ley,#ayu')) return; e.preventDefault(); e.stopPropagation(); if (ev === 'pointerdown') ayuMuestra(e.target); }, true); // en modo ayuda, tocar explica y no cambia nada
    setInterval(() => { if (AY.on) ayuMarca(); }, 600); }
"""
rep("\n  /* ---------- RADIOGRAFÍA: mide la canción donde estás", SET + "\n  /* ---------- RADIOGRAFÍA: mide la canción donde estás")
# el set se repinta con el reloj de la mezcla; ? también por teclado
rep("  function mzTick() { activos(); paintEsc();", "  function mzTick() { activos(); paintEsc(); paintSet();")
rep("    if ((k === 'x' || k === 'X') && !e.metaKey && !e.ctrlKey) { rxPon(); return; }", "    if ((k === 'x' || k === 'X') && !e.metaKey && !e.ctrlKey) { rxPon(); return; }\n    if (k === '?') { ayuPon(); return; }\n    if (k === 'Escape' && AY.on) { ayuPon(false); return; }")
# el menú ya no crea barrios a mano: la canción nueva sale del set
rep("['barn', 'NUEVO BARRIO', 'una canción del set: su zona, volumen, eco, suelo y tono']", "['barn', 'NUEVA CANCIÓN AQUÍ', 'una canción vacía donde estás mirando']")
rep("    set: () =>", "    set: () =>", 0) if "    set: () =>" not in s else None
rep("    rx: (on) => {", "    setInfo: () => ({ n: BAR.length, cards: [...document.querySelectorAll('#set .sc')].map((c) => c.textContent), cur: (barrioCam() || {}).n || '' }), setNueva: (su) => setNueva(su), setIr: (i) => camVuela(BAR[i]), ayuda: (on) => { ayuPon(on); return { on: AY.on, marcados: document.querySelectorAll('[data-h]').length }; },\n    rx: (on) => {")
rep("const NOV = [['v101',", "const NOV = [['v102', 'REDISEÑO CON SIGNOS: arriba (o a la izquierda en la compu) está tu SET: cada canción es un sello con tempo, tono (12 celdas del círculo de quintas), energía y salud. + NUEVA CANCIÓN: eliges un género y nace en un lugar libre con kick, bajo y hat; le pones nombre ahí mismo. Tocar un sello te lleva volando a esa canción; tocarlo otra vez abre sus ajustes. La radiografía ahora se ve: matriz de frecuencias con los choques en naranja, onda de tensión, cuadrícula del ritmo y barras de balance. Un solo color de acento: naranja = alerta, en vivo o espera. AYUDA sutil: el ? de arriba (o la tecla ?) enciende el modo ayuda; pasas o tocas cualquier cosa y dice qué es, sin cambiar nada; SIGNOS abre la leyenda.'], ['v101',")
P.write_text(s)
print('ok')
