"""v103: navegar el lienzo como Figma / TouchDesigner — rueda = zoom (mouse) o mover (trackpad), pellizco, espacio o botón del medio
para arrastrar, un dedo en el vacío mueve el mapa en el celular, doble toque entra a la canción o ve todo, y barra de zoom."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


# rueda: mouse = zoom al cursor (como TouchDesigner); trackpad = mover, pellizco = zoom (como Figma); Alt = tamaño de la figura
i0 = s.index("  cv.addEventListener('wheel', (e) => { const [x, y] = local(e), f = pick(x, y);")
i1 = s.index("\n", i0)
s = s[:i0] + r"""  cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (e.altKey) { const [x, y] = local(e), f = pick(x, y); if (!f) return; if (!sel.has(f.id)) { sel.clear(); sel.add(f.id); } const dir = e.deltaY > 0 ? -1 : 1; if (e.shiftKey) turn(dir); else grow(dir); return; } // Alt + rueda: tamaño (Shift: giro)
    const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), dx = e.deltaX * (e.deltaMode === 1 ? 33 : 1), pad = e.deltaMode === 0 && (Math.abs(e.deltaX) > .5 || !Number.isInteger(e.deltaY) || Math.abs(e.deltaY) < 40);
    if (e.ctrlKey || e.metaKey) camZoom(Math.exp(-dy * (pad ? .012 : .0025)), mx, my); // pellizco del trackpad o Ctrl + rueda
    else if (pad) camMueve(-dx, -dy); // dos dedos en el trackpad: mover
    else if (e.shiftKey) camMueve(-dy, 0); else camZoom(Math.exp(-dy * .0022), mx, my); // rueda del mouse: acercar / alejar donde está el puntero
    navPinta(); }, { passive: false });""" + s[i1:]
# espacio: toque = PLAY; mantener y arrastrar = mover el mapa
rep("    if (k === ' ') { e.preventDefault(); $('play').click(); }", "    if (k === ' ') { e.preventDefault(); if (!e.repeat) NAV.esp = { usado: false }; cv.classList.add('mano'); return; }")
rep("    if ((k === 'g' || k === 'G') && !e.metaKey && !e.ctrlKey) {", """    if ((e.metaKey || e.ctrlKey) && (k === '=' || k === '+' || k === '-' || k === '0')) { e.preventDefault(); if (k === '0') navIr(null, null, 1); else navPaso(k === '-' ? 1 / 1.5 : 1.5); return; }
    if (e.shiftKey && (k === '!' || e.code === 'Digit1')) { e.preventDefault(); navTodo(); return; }
    if (e.shiftKey && (k === '@' || k === '"' || e.code === 'Digit2')) { e.preventDefault(); navCancion(); return; }
    if ((k === 'h' || k === 'H') && !e.metaKey && !e.ctrlKey) { navMano(); return; }
    if ((k === 'g' || k === 'G') && !e.metaKey && !e.ctrlKey) {""")
NAV = r"""
  /* ---------- NAVEGAR: como Figma o TouchDesigner ---------- */
  const NAV = { esp: null, pan: null, mano: false, tap: { t: 0, x: 0, y: 0 } };
  function navIr(x, y, s1, ms) { const s0 = { x: CAM.x, y: CAM.y, s: S }, smax = Math.max(Sfit * 4, 2.5), t1 = { x: x == null ? CAM.x : x, y: y == null ? CAM.y : y, s: Math.max(Sfit, Math.min(smax, s1)) }, t0 = performance.now(), dur = ms || 260;
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - u, 3); CAM.fit = false; CAM.x = s0.x + (t1.x - s0.x) * e; CAM.y = s0.y + (t1.y - s0.y) * e; CAM.s = s0.s + (t1.s - s0.s) * e; camAplica(); camCambio(); navPinta(); if (u < 1) requestAnimationFrame(paso); else if (t1.s <= Sfit * 1.002) { CAM.fit = true; camAplica(); } }; requestAnimationFrame(paso); }
  const navPaso = (k) => navIr(CAM.x, CAM.y, S * k);
  function navTodo() { navIr(W / 2, H / 2, Sfit); }
  function navCancion() { let b = barrioCam(); if (!b && BAR.length) { let bd = 1e18; for (const q of BAR) { const d = Math.hypot(q.x - CAM.x, q.y - CAM.y); if (d < bd) { bd = d; b = q; } } } if (b) camVuela(b); else navTodo(); }
  function navMano(on) { NAV.mano = on === undefined ? !NAV.mano : on; cv.classList.toggle('mano', NAV.mano); const b = $('znm'); if (b) b.classList.toggle('on', NAV.mano); toast('MOVER', NAV.mano ? 'arrastra para mover el mapa · H otra vez para volver' : 'listo: arrastrar vuelve a mover figuras', 1); }
  function navPinta() { const z = $('znp'); if (z) z.textContent = Math.round(S * 100) + '%'; }
  // mover el mapa: botón del medio, espacio + arrastrar, modo MOVER, o un dedo que arrastra en el vacío
  cv.addEventListener('pointerdown', (e) => { if (AY && AY.on) return; const mouse = e.pointerType === 'mouse';
    if (mouse && (e.button === 1 || (e.button === 0 && (NAV.esp || NAV.mano)))) { e.preventDefault(); e.stopImmediatePropagation(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} if (NAV.esp) NAV.esp.usado = true; NAV.pan = { id: e.pointerId, x: e.clientX, y: e.clientY, on: true }; cv.classList.add('arrastra'); return; }
    if (!mouse && PTS.size === 0 && vacio(e) && MODO !== 'tocar') NAV.pan = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, on: false }; // dedo en el vacío: si se mueve, es mover el mapa
  }, true);
  cv.addEventListener('pointermove', (e) => { const p = NAV.pan; if (!p || p.id !== e.pointerId) return; if (CAMG) { NAV.pan = null; return; }
    if (!p.on) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 9) return; p.on = true; p.x = e.clientX; p.y = e.clientY; try { boxStop(); box = null; } catch (er) {} try { cv.setPointerCapture(e.pointerId); } catch (er) {} cv.classList.add('arrastra'); }
    e.stopImmediatePropagation(); const q = PTS.get(e.pointerId); if (q) { q.x = e.clientX; q.y = e.clientY; } camMueve(e.clientX - p.x, e.clientY - p.y); p.x = e.clientX; p.y = e.clientY; }, true);
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { const p = NAV.pan; if (!p || p.id !== e.pointerId) return; NAV.pan = null; cv.classList.remove('arrastra'); if (p.on) { e.stopImmediatePropagation(); PTS.delete(e.pointerId); camGuarda(); return; }
    if (e.pointerType !== 'mouse' && ev === 'pointerup') { const t = performance.now(), T = NAV.tap; if (t - T.t < 320 && Math.hypot(e.clientX - T.x, e.clientY - T.y) < 34) { T.t = 0; navDoble(e); } else { T.t = t; T.x = e.clientX; T.y = e.clientY; } } }, true);
  function navDoble(e) { const [x, y] = local(e), b = barrioEn(x, y); if (b && (barrioCam() !== b || S < Math.min(RW, RH) * .6 / (2 * b.r))) camVuela(b); else if (S > Sfit * 1.05) navTodo(); else navIr(x, y, S * 2.2); } // doble toque: entra a la canción · otra vez: ve todo
  cv.addEventListener('dblclick', (e) => { if (AY && AY.on) return; if (!vacio(e)) return; e.preventDefault(); navDoble(e); });
  document.addEventListener('keyup', (e) => { if (e.key !== ' ' || !NAV.esp) return; const u = NAV.esp.usado; NAV.esp = null; if (!NAV.mano) cv.classList.remove('mano'); if (!u && !(e.target && e.target.tagName === 'INPUT')) $('play').click(); });
  { const z = document.createElement('div'); z.id = 'zoom'; z.setAttribute('role', 'toolbar'); z.setAttribute('aria-label', 'Zoom');
    z.innerHTML = '<button id="znm" aria-label="Mover el mapa (H)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1 V13 M1 7 H13 M7 1 L5 3 M7 1 L9 3 M7 13 L5 11 M7 13 L9 11 M1 7 L3 5 M1 7 L3 9 M13 7 L11 5 M13 7 L11 9" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg></button><button id="znl" aria-label="Alejar">−</button><button id="znp" aria-label="Zoom 100%">100%</button><button id="znc" aria-label="Acercar">+</button><button id="znt" aria-label="Ver todo el set (Shift 1)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 5 V1 H5 M9 1 H13 V5 M13 9 V13 H9 M5 13 H1 V9" fill="none" stroke="currentColor" stroke-width="1.4"></path></svg></button><button id="zns" aria-label="Ir a la canción (Shift 2)"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="2.5" width="9" height="9" fill="none" stroke="currentColor" stroke-width="1.4"></rect><rect x="5.5" y="5.5" width="3" height="3" fill="currentColor"></rect></svg></button>';
    $('stage').append(z); $('znm').addEventListener('click', () => navMano()); $('znl').addEventListener('click', () => navPaso(1 / 1.5)); $('znc').addEventListener('click', () => navPaso(1.5)); $('znp').addEventListener('click', () => navIr(null, null, 1)); $('znt').addEventListener('click', navTodo); $('zns').addEventListener('click', navCancion); setTimeout(navPinta, 0); }
"""
rep("  const barHit = (e) => {", NAV + "  const barHit = (e) => {")
# el % se actualiza cuando la cámara cambia por cualquier camino
rep("  function camCambio() { clearTimeout(camT);", "  function camCambio() { try { navPinta(); } catch (e) {} clearTimeout(camT);")
# la ayuda sabe qué es cada cosa nueva
rep("['#mzbpm', 'TEMPO', '− / + con rampa suave'],", "['#mzbpm', 'TEMPO', '− / + con rampa suave'], ['#znm', 'MOVER', 'arrastrar mueve el mapa · H · también espacio + arrastrar o el botón del medio'], ['#znl', 'ALEJAR', 'Ctrl/Cmd −'], ['#znc', 'ACERCAR', 'Ctrl/Cmd +'], ['#znp', 'ZOOM', 'toca para 100% · rueda del mouse acerca donde apuntas · trackpad: dos dedos mueven, pellizco acerca'], ['#znt', 'VER TODO', 'todo el set · Shift 1 · doble toque en el vacío'], ['#zns', 'IR A LA CANCIÓN', 'acerca la canción donde estás · Shift 2 · doble toque dentro de una canción'],")
rep("    navPinta(); }, { passive: false });", "    navPinta(); }, { passive: false });", 1)
rep("    setInfo: () =>", "    nav: (o) => { if (o) { if (o.zoom) navIr(null, null, S * o.zoom, 1); if (o.todo) navTodo(); if (o.cancion) navCancion(); } return { S: +S.toFixed(3), Sfit: +Sfit.toFixed(3), x: Math.round(CAM.x), y: Math.round(CAM.y), fit: CAM.fit, pct: $('znp').textContent, mano: NAV.mano }; },\n    setInfo: () =>")
rep("const NOV = [['v102',", "const NOV = [['v103', 'NAVEGAR COMO FIGMA: rueda del mouse = acercar o alejar donde apuntas · trackpad: dos dedos mueven, pellizco acerca · espacio + arrastrar, el botón del medio o MOVER (H) arrastran el mapa · en el celular un dedo en el vacío mueve el mapa y dos dedos acercan · doble toque en una canción entra a ella, otra vez ve todo · abajo a la derecha: − % + VER TODO y CANCIÓN · Ctrl/Cmd + y −, Shift 1 todo, Shift 2 canción. El tamaño de una figura ahora va con Alt + rueda.'], ['v102',")
P.write_text(s)
print('ok')
