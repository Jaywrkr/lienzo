"""v104: RUEDA DEL SET — ORDENAR (curva de energía + tono en el círculo de quintas + tempo), ACOMODAR EN RUEDA
(ángulo = tono tipo Camelot, distancia al centro = energía), transiciones con signos y PUENTE entre canciones lejanas."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


# setNueva acepta opciones (tono, nombre, lugar en el set, figuras de base)
rep("  function setNueva(su) { if (BAR.length >= MAXB)", "  function setNueva(su, op) { op = op || {}; if (BAR.length >= MAXB)")
rep("n: 'CANCIÓN ' + (BAR.length + 1), su: SUELOS[su] ? su : (BR.pend || BR.su), key: BR.keyPend !== null ? BR.keyPend : BR.key, maj: BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 };\n    histPush(); BAR.push(b);",
    "n: op.n || 'CANCIÓN ' + (BAR.length + 1), su: SUELOS[su] ? su : (BR.pend || BR.su), key: typeof op.key === 'number' ? op.key : BR.keyPend !== null ? BR.keyPend : BR.key, maj: typeof op.maj === 'boolean' ? op.maj : BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 };\n    histPush(); if (op.en >= 0) BAR.splice(op.en, 0, b); else BAR.push(b);")
rep("setTimeout(() => { BCAM = b; if (su !== 'vacia') for (const ty of ['kick', 'bajo', 'hat']) add(ty); sel.clear(); barrioAplica(); save(); after(); paintSet(true); setNombre(b.id); }, 420); }",
    "setTimeout(() => { BCAM = b; tonoKey(b.key); tonoModo(b.maj); if (su !== 'vacia') for (const ty of op.figs || ['kick', 'bajo', 'hat']) add(ty); sel.clear(); barrioAplica(); save(); after(); paintSet(true); if (!op.n) setNombre(b.id); }, 420); return b; }")

RUEDA = r"""
  /* ---------- RUEDA DEL SET: orden con matemática (tono, tempo, energía) y el mapa como rueda de tonos ---------- */
  const pcDe = (k) => (((k | 0) % 12) + 12) % 12, kDe = (pc) => (pc <= 6 ? pc : pc - 12); // tono del lienzo (La = 0) ↔ clase de altura
  function setDatos(b) { const k = typeof b.key === 'number' ? b.key : BR.key, maj = b.maj === true, pc = pcDe(k); return { a: QUINTA(maj ? pc : pc + 3), maj, bpm: SUELOS[b.su] ? SUELOS[b.su].bpm : SU().bpm, e: bEnergia(b) || 1 }; } // a: lugar en la rueda (la menor comparte lugar con su relativa mayor, como Camelot)
  const dTono = (x, y) => { const d = Math.min(Math.abs(x.a - y.a), 12 - Math.abs(x.a - y.a)); return d + (x.maj !== y.maj ? (d ? 1 : .5) : 0); };
  const dTempo = (x, y) => Math.abs(x.bpm - y.bpm) / Math.min(x.bpm, y.bpm) * 100;
  const costoPaso = (x, y) => (dTono(x, y) <= 1 ? dTono(x, y) * .4 : .4 + (dTono(x, y) - 1) * 1.6) + (dTempo(x, y) <= 4 ? dTempo(x, y) * .05 : .2 + (dTempo(x, y) - 4) * .5) + Math.max(0, Math.abs(x.e - y.e) - 1) * .6;
  const pasoBien = (x, y) => [dTono(x, y) <= 1, dTempo(x, y) <= 4, Math.abs(x.e - y.e) <= 1];
  const CURVAS = { ola: (x) => (x < .62 ? 1.5 + 3.5 * x / .62 : 5 - 2.5 * (x - .62) / .38), subir: (x) => 1.5 + 3.5 * x, meseta: (x) => (x < .2 ? 2 + 12.5 * x : 4.5) }; // ola: la cumbre cae en la proporción áurea
  function setFluidez() { if (BAR.length < 2) return null; const D = BAR.map(setDatos); let ok = 0; for (let i = 1; i < D.length; i++) if (pasoBien(D[i - 1], D[i]).every(Boolean)) ok++; return Math.round(ok / (D.length - 1) * 100); }
  function setOrdenar(tipo) { const n = BAR.length; if (n < 3) return toast('ORDENAR', 'hacen falta al menos 3 canciones', 1); const D = BAR.map(setDatos), cur = CURVAS[tipo] || CURVAS.ola;
    const total = (o) => { let t = 0; for (let p = 0; p < n; p++) { if (p) t += costoPaso(D[o[p - 1]], D[o[p]]); t += .35 * Math.pow(D[o[p]].e - cur(n > 1 ? p / (n - 1) : 0), 2); } return t; };
    let best = null, bv = 1e9; for (let r = 0; r < 60; r++) { let o = [...Array(n).keys()]; if (r) o.sort(() => Math.random() - .5); let v = total(o), mejora = true;
      while (mejora) { mejora = false; for (let i = 0; i < n - 1; i++) for (let j = i + 1; j < n; j++) { const a = o.slice(0, i).concat(o.slice(i, j + 1).reverse(), o.slice(j + 1)), va = total(a); if (va < v - 1e-9) { o = a; v = va; mejora = true; } const b2 = o.slice(); [b2[i], b2[j]] = [b2[j], b2[i]]; const vb = total(b2); if (vb < v - 1e-9) { o = b2; v = vb; mejora = true; } } } // 2-opt y cambios: el camino más suave
      if (v < bv) { bv = v; best = o; } }
    histPush(); BAR = best.map((i) => BAR[i]); barGuarda(); save(); paintSet(true); if (MAPA && MAPA.rueda) setRueda(true); toast('SET ORDENADO', { ola: 'sube, cumbre al 62 %, baja', subir: 'siempre subiendo', meseta: 'sube rápido y se queda arriba' }[tipo] + ' · fluidez ' + setFluidez() + '%', 1); }
  function setPuente(i) { const A = BAR[i], B = BAR[i + 1]; if (!A || !B) return; const da = setDatos(A), db = setDatos(B); let mejor = null, mv = 1e9;
    for (let a = 0; a < 12; a++) for (const maj of [false, true]) { const c = { a, maj }, v = Math.max(dTono(c, da), dTono(c, db)) + .1 * (dTono(c, da) + dTono(c, db)); if (v < mv) { mv = v; mejor = c; } } // el tono que queda a un paso de las dos
    const pcM = (mejor.a * 7) % 12, pc = mejor.maj ? pcM : (pcM + 9) % 12;
    const b = setNueva(A.su, { key: kDe(pc), maj: mejor.maj, n: 'PUENTE', en: i + 1, figs: ['kick', 'pad', 'hat'] }); if (b) toast('PUENTE', NOMBRES[pc] + (mejor.maj ? ' mayor' : ' menor') + ': a un paso de ' + bNombre(A) + ' y de ' + bNombre(B), 1); }
  function setRueda(callado) { if (BAR.length < 2) return toast('RUEDA', 'hacen falta al menos 2 canciones', 1); histPush();
    const quiere = (Math.max(...BAR.map((b) => b.r)) * 2 + 40) * Math.min(BAR.length, 12) / Math.PI; for (let i = 0; i < 2 && Math.min(W, H) < quiere && Math.min(W, H) < 3800; i++) mapaAgranda(); // la rueda necesita lugar
    const dentro = new Map(BAR.map((b) => [b, F.filter((f) => !f.in && barrioDe(f) === b)])), D = BAR.map(setDatos), cx = W / 2, cy = H / 2, Rm = Math.min(W, H) / 2;
    const rb = Math.max(60, Math.min(Math.min(...BAR.map((b) => b.r)), Rm * .16)), Rmax = Rm - rb - 24, Rmin = Rmax * .3, P = BAR.map((b, i) => { const dup = BAR.slice(0, i).filter((q, j) => D[j].a === D[i].a).length, th = (D[i].a / 12) * 2 * Math.PI - Math.PI / 2 + (dup ? (dup % 2 ? 1 : -1) * Math.ceil(dup / 2) * .16 : 0), rr = Rmin + (Rmax - Rmin) * (D[i].e - 1) / 4; return { x: cx + Math.cos(th) * rr, y: cy + Math.sin(th) * rr }; });
    for (let it = 0; it < 80; it++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const dx = P[j].x - P[i].x, dy = P[j].y - P[i].y, d = Math.hypot(dx, dy) || .1, m = rb * 2 + 18; if (d < m) { const k = (m - d) / 2 / d; P[i].x -= dx * k; P[i].y -= dy * k; P[j].x += dx * k; P[j].y += dy * k; } } // que no se pisen
    BAR.forEach((b, i) => { const p = P[i], k = rb / b.r, nx = Math.max(rb + 4, Math.min(W - rb - 4, p.x)), ny = Math.max(rb + 4, Math.min(H - rb - 4, p.y)); for (const f of dentro.get(b)) { const [x, y] = px(f); f.x = c01((nx + (x - b.x) * k - A.x) / A.w); f.y = c01((ny + (y - b.y) * k - A.y) / A.h); f.tw = null; f.mv = null; } b.x = nx; b.y = ny; b.r = Math.round(rb); }); // la canción se mueve entera: suena igual
    MAPA.rueda = true; mapaGuarda(); barGuarda(); barrioAplica(true); computeK(); save(); after(); navTodo(); if (!callado) toast('RUEDA', 'ángulo = tono · más afuera = más energía · vecinas mezclan bien', 1); }
  function ruedaDibuja() { if (!MAPA || !MAPA.rueda || BAR.length < 2 || S > Sfit * 1.8) return; const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 10; g2.save(); g2.strokeStyle = LINE; g2.lineWidth = 1 / S; g2.font = FONT.replace(/[\d.]+px/, (11 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle';
    for (let a = 0; a < 12; a++) { const th = a / 12 * 2 * Math.PI - Math.PI / 2, pc = (a * 7) % 12; g2.globalAlpha = .55; g2.beginPath(); g2.moveTo(cx + Math.cos(th) * R * .18, cy + Math.sin(th) * R * .18); g2.lineTo(cx + Math.cos(th) * (R - 28 / S), cy + Math.sin(th) * (R - 28 / S)); g2.stroke(); g2.globalAlpha = .9; g2.fillStyle = MUTE; g2.fillText(NOMBRES[pc] + ' · ' + NOMBRES[(pc + 9) % 12] + 'm', cx + Math.cos(th) * (R - 12 / S), cy + Math.sin(th) * (R - 12 / S)); }
    for (const q of [.3, .65, 1]) { g2.globalAlpha = .35; g2.beginPath(); g2.arc(cx, cy, (R - 40 / S) * q, 0, 2 * Math.PI); g2.stroke(); } g2.restore(); }
"""
rep("\n  /* ---------- AYUDA sutil:", RUEDA + "\n  /* ---------- AYUDA sutil:")
# la rueda se dibuja detrás de los barrios
rep("    for (const b of BAR) { const c = COLS[b.c], on = b.id === BSEL ||", "    ruedaDibuja();\n    for (const b of BAR) { const c = COLS[b.c], on = b.id === BSEL ||")
# encabezado del set: fluidez y ORDENAR; fila de opciones
rep("const h = document.createElement('div'); h.className = 'seth'; h.innerHTML = '<span>SET · ' + BAR.length + '</span>'; el.append(h);",
    """const flu = setFluidez(), h = document.createElement('div'); h.className = 'seth'; h.innerHTML = '<span>SET · ' + BAR.length + (flu === null ? '' : ' · <b class="' + (flu < 60 ? 'x' : '') + '">FLUIDEZ ' + flu + '%</b>') + '</span>'; el.append(h);
    const ob = document.createElement('button'); ob.className = 'sco-b'; ob.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1 V11 M1 9 L3 11 L5 9 M9 11 V1 M7 3 L9 1 L11 3" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg><em>ORDENAR</em>'; ob.setAttribute('aria-label', 'Ordenar el set'); el.append(ob);
    const oo = document.createElement('div'); oo.className = 'scg sco'; for (const [k, t] of [['ola', 'OLA ▁▃▇▃'], ['subir', 'SUBIR ▁▃▅▇'], ['meseta', 'MESETA ▃▇▇▇'], ['rueda', '◎ RUEDA EN EL MAPA']]) { const x = document.createElement('button'); x.textContent = t; x.addEventListener('click', (e) => { e.stopPropagation(); SETO = false; oo.classList.remove('on'); if (k === 'rueda') setRueda(); else setOrdenar(k); }); oo.append(x); } oo.classList.toggle('on', SETO); el.append(oo);
    ob.addEventListener('click', () => { SETO = !SETO; SETG = false; oo.classList.toggle('on', SETO); const g0 = el.querySelector('.scg:not(.sco)'); if (g0) g0.classList.remove('on'); });""")
rep("nu.addEventListener('click', () => { SETG = !SETG; g.classList.toggle('on', SETG); });", "nu.addEventListener('click', () => { SETG = !SETG; SETO = false; g.classList.toggle('on', SETG); const o0 = el.querySelector('.sco'); if (o0) o0.classList.remove('on'); });")
rep("  let SETG = false;", "  let SETG = false, SETO = false;")
# entre canciones: signo de la transición (tono · tempo · energía) y PUENTE si hace falta
rep("""      L.append(x); } }""", """      if (L.children.length) { const i = datos.indexOf(d), prev = datos[i - 1], ok = pasoBien(setDatos(prev.b), setDatos(b)), tr = document.createElement('div'); tr.className = 'tr'; tr.innerHTML = '<i class="' + (ok[0] ? '' : 'x') + '" title="tono"></i><i class="' + (ok[1] ? '' : 'x') + '" title="tempo"></i><i class="' + (ok[2] ? '' : 'x') + '" title="energía"></i>';
        if (!ok[0] || !ok[1]) { const pb = document.createElement('button'); pb.textContent = '+ PUENTE'; pb.setAttribute('aria-label', 'Crear una canción puente entre ' + bNombre(prev.b) + ' y ' + bNombre(b)); pb.addEventListener('click', (e) => { e.stopPropagation(); setPuente(i - 1); }); tr.append(pb); } L.append(tr); }
      L.append(x); } }""")
rep("let sig = (cur ? cur.id : '') + MODO + MZ.a + MZ.b;", "let sig = (cur ? cur.id : '') + MODO + MZ.a + MZ.b + BAR.map((b) => b.id).join('');")
# ayuda
rep("['#set .seth', 'SET',", "['#set .sco-b', 'ORDENAR', 'la app busca el orden más suave: tonos vecinos, tempo parecido y la energía siguiendo una curva (OLA tiene la cumbre al 62 %) · RUEDA acomoda las canciones en el mapa: ángulo = tono, afuera = más energía'], ['#set .tr', 'TRANSICIÓN', 'tres cuadros: tono · tempo · energía · naranja = salto grande · + PUENTE crea una canción corta a un paso de las dos'], ['#set .seth', 'SET',")
rep("    setInfo: () =>", "    rueda: (o) => { if (o) { if (o.ordenar) setOrdenar(o.ordenar); if (o.rueda) setRueda(); if (o.puente !== undefined) setPuente(o.puente); if (o.key !== undefined) { const b = BAR[o.i]; b.key = o.key; b.maj = !!o.maj; if (o.su) b.su = o.su; barGuarda(); } } return { orden: BAR.map((b) => { const d = setDatos(b); return [b.n, d.a, d.maj ? 'M' : 'm', d.bpm, d.e, Math.round(b.x), Math.round(b.y), b.r]; }), fluidez: setFluidez(), rueda: !!(MAPA && MAPA.rueda), W: Math.round(W), H: Math.round(H) }; },\n    setInfo: () =>")
rep("const NOV = [['v103',", "const NOV = [['v104', 'RUEDA DEL SET: entre cada canción del set hay tres cuadritos (tono · tempo · energía); naranja = salto grande. ORDENAR busca el orden más suave con matemática: tonos vecinos en el círculo de quintas, tempo parecido y la energía siguiendo una curva (OLA con la cumbre al 62 %, SUBIR o MESETA), y muestra la FLUIDEZ del set. RUEDA EN EL MAPA acomoda las canciones como una rueda: el ángulo es el tono (la menor junto a su relativa mayor), más afuera es más energía; las vecinas mezclan bien. Cada canción se mueve entera y suena igual. + PUENTE crea una canción corta con el tono que queda a un paso de las dos.'], ['v103',")
P.write_text(s)
print('ok')
