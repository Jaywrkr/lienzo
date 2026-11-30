import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)

# ---- arreglo: largo propio por escena
R("if (CAD && ESCP[z] === undefined) { if (cadBar < 0) cadBar = bar; else if ((bar - cadBar) % CAD === 0) { const full = escArr(z).map((s, i) => (s ? i : -1)).filter((i) => i >= 0); if (full.length >= 2) ESCP[z] = full[(full.indexOf(ESCN[z] === undefined ? -1 : ESCN[z]) + 1) % full.length]; } }",
  "if (CAD && ESCP[z] === undefined) { const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD; if (cadBar < 0) cadBar = bar; else if (bar - cadBar >= Lc) { cadBar = bar; const full = escArr(z).map((s, i) => (s ? i : -1)).filter((i) => i >= 0); if (full.length >= 2) ESCP[z] = full[(full.indexOf(ESCN[z] === undefined ? -1 : ESCN[z]) + 1) % full.length]; } }")
R("function escSave(i, z) { if (z === undefined) z = focoZ(); escArr(z)[i] = escSnap(z);",
  "function escSave(i, z) { if (z === undefined) z = focoZ(); { const o = escArr(z)[i], nw = escSnap(z); if (o) { if (o.n) nw.n = o.n; if (o.len) nw.len = o.len; } else nw.len = ESCLEN[i]; escArr(z)[i] = nw; }")
R("  const escSnap = (z) =>",
  "  const ESCNOM = ['INTRO', 'GROOVE', 'SUBIDA', 'DROP', 'DROP B', 'BREAK', 'DROP FINAL', 'SALIDA'], ESCLEN = [16, 16, 8, 16, 16, 8, 16, 16]; // el arreglo de una canción de club: cada parte con su largo\n  const escSnap = (z) =>")
# cadTap: on/off
R("CAD = CADN[(CADN.indexOf(CAD) + 1) % CADN.length]; cadBar = -1;","CAD = CAD ? 0 : 16; cadBar = -1;")
R("toast('CADENA', !CAD ? 'apagada' : n < 2 ? 'guarda al menos 2 escenas con +' : 'pasa a la siguiente escena cada ' + CAD + ' compases', 1);",
  "toast('ARREGLO', !CAD ? 'apagado: las escenas cambian cuando tú las tocas' : n < 2 ? 'guarda al menos 2 escenas con +' : 'la canción avanza sola: cada escena dura lo que dice su número chico', 1);")
# paintEsc with names/lengths
R("[...el.children].filter((b) => b.id !== 'cad' && b.id !== 'autob').forEach((b, i) => { b.textContent = ESC[i] ? String(i + 1) : '+'; b.classList.toggle('full', !!ESC[i]); b.classList.toggle('now', i === escNow); b.classList.toggle('pend', i === escPend); }); }",
  "const est = document.querySelector('.app').classList.contains('est'), bs = [...el.children].filter((b) => b.id !== 'cad' && b.id !== 'autob'); bs.forEach((b, i) => { const q = ESC[i], k = q ? (q.n || '') + '|' + (q.len || '') + est : '+'; if (b.dataset.k !== k) { b.dataset.k = k; if (!q) b.textContent = '+'; else if (!est) b.textContent = String(i + 1); else { b.innerHTML = '<b>' + (i + 1) + '</b><span></span><em title=\"compases: toca para cambiar\">' + (q.len || CAD || 16) + '</em>'; b.querySelector('span').textContent = q.n || ''; } } b.classList.toggle('full', !!q); b.classList.toggle('now', i === escNow); b.classList.toggle('pend', i === escPend); });\n    if (est) el.style.gridTemplateColumns = bs.map((b, i) => (ESC[i] ? (ESC[i].len || CAD || 16) : 8) + 'fr').join(' ') + ' auto auto'; else el.style.gridTemplateColumns = ''; { const c = $('cad'); if (c) c.textContent = CAD ? '▶ ARREGLO' : 'ARREGLO'; } }")
# length cycling: capture click on em
R("  paintEsc(); $('stage').append($('esc'));",
  "  $('esc').addEventListener('click', (e) => { const m = e.target.closest('em'); if (!m) return; e.stopPropagation(); e.preventDefault(); const b = m.closest('button'), i = [...$('esc').children].indexOf(b), q = ESC[i]; if (!q) return; const L = [4, 8, 16, 32], c = q.len || CAD || 16; q.len = L[(L.indexOf(c) + 1) % L.length]; escGuarda(); paintEsc(); }, true);\n  paintEsc(); $('stage').append($('esc'));")
# demos: names and lengths
R("a[i] = { mo: MOT, su: d.su, z, F: lst.split(' ').filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x])), D: [] };",
  "a[i] = { mo: MOT, su: d.su, z, n: ESCNOM[i], len: ESCLEN[i], F: lst.split(' ').filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x])), D: [] };")
R("toast(d.n, 'toca ▶ · 8 escenas, cambia sola cada 16 compases', 1);","toast(d.n, 'toca ▶ · intro → drop → salida, avanza sola', 1);")

# ---- ARMAR ESCENAS + panel de canción + vista SET: insert before setNombre helper block start (paintSetCel)
R("  /* celular: una sola línea para cambiar de canción",
r"""  /* ARMAR ESCENAS: lo que hay en la canción es el drop; de ahí salen intro, groove, subida, break y salida quitando familias */
  let ARMQ = 0;
  function escArmar(z) { if (z === undefined) z = focoZ(); const b = z && BAR.find((q) => q.id === z); if (!b) { toast('ESCENAS', 'entra a una canción primero', 1); return false; }
    const fs = F.filter((f) => enZ(f, z) && !f.mu); if (fs.length < 3) { toast('ESCENAS', 'pon al menos 3 figuras: kick, algo de percusión y una melodía', 1); return false; }
    if (escArr(z).some(Boolean) && Date.now() - ARMQ > 4000) { ARMQ = Date.now(); toast('ESCENAS', 'ya tiene escenas · toca otra vez para reemplazarlas', 1); return false; } ARMQ = 0;
    const fam = (f) => famF(f), per = fs.filter((f) => fam(f) === 'per'), q = (fn) => fs.filter(fn), drop = fs.filter((f) => fam(f) !== 'otro' || f.ty === 'impacto'), pocos = per.slice(0, Math.max(1, Math.ceil(per.length / 2)));
    const ps = [q((f) => fam(f) === 'kick' || pocos.includes(f)), q((f) => ['kick', 'per', 'baj'].includes(fam(f)) && f.ty !== 'impacto'), q((f) => fam(f) !== 'baj' && f.ty !== 'impacto'), drop, drop.filter((f) => f !== pocos[0] || per.length < 2), q((f) => ['aco', 'mel', 'otro'].includes(fam(f)) && f.ty !== 'impacto').concat(pocos.slice(0, 1)), fs, q((f) => fam(f) === 'kick' || fam(f) === 'per')];
    const snap = (lst) => { const o = escSnap(z); o.F = o.F.filter((x, k) => lst.includes(fs[k]) || false); return o; };
    const todo = escSnap(z), idx = F.filter((f) => enZ(f, z)); ESCZ[z] = ps.map((lst, i) => ({ mo: todo.mo, su: todo.su, z, n: ESCNOM[i], len: ESCLEN[i], D: [], F: todo.F.filter((x, k) => lst.includes(idx[k])) })).map((s) => (s.F.length ? s : null));
    escGuarda(); ESCN[z] = 3; escFoco(); paintEsc(); toast('ESCENAS', '8 partes armadas desde lo que hay · ▶ ARREGLO las pasa solas', 1); return true; }
  /* ESTUDIO en la compu: si no hay figura elegida, el panel de la derecha muestra la canción */
  function paintCanc() { const ins = $('insp'); if (!ins) return; let p = $('cancp'); if (!p) { p = document.createElement('div'); p.id = 'cancp'; ins.prepend(p); p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; const c = x.dataset.c, b = barrioCam();
        if (c === 'gen') $('sub').click(); else if (c === 'ton') { const t = $('ton'); if (t) t.click(); } else if (c === 'edi' && b) { BSEL = b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } else if (c === 'arm') escArmar(); else if (c === 'arr') cadTap(); else if (c === 'rx') rxPon(); else if (c === 'nue') { SETG = true; paintSet(true); } }); }
    const b = barrioCam(), z = b ? b.id : '', n = F.filter((f) => !f.in && (BAR.length ? zonaId(barrioDe(f)) : '') === z).length, rs = b ? RXS[b.id] : undefined, sg = [z, b && b.n, b && b.key, b && b.maj, b && b.su, n, CAD, RX.on, rs, b ? bEnergia(b) : 0, escArr(z).filter(Boolean).length].join('|'); if (p.dataset.sg === sg) return; p.dataset.sg = sg;
    if (!b) { p.innerHTML = '<div class="cpt">FUERA DE LAS CANCIONES</div><p>Entra a una canción del set o crea una nueva.</p><button data-c="nue">＋ NUEVA CANCIÓN</button>'; return; }
    const cm = camelot(b), d = setDatos(b), ne = escArr(z).filter(Boolean).length, dur = escArr(z).reduce((a, q) => a + (q ? q.len || CAD || 16 : 0), 0);
    p.innerHTML = '<div class="cpt"><b></b><button data-c="edi" aria-label="Editar la canción">EDITAR</button></div><div class="cpd"><i style="background:' + cm.col + '">' + cm.code + '</i><button data-c="ton">' + NOMBRES[pcDe(b.key)] + (b.maj ? ' mayor' : ' menor') + ' ▾</button><button data-c="gen">' + (SUELOS[b.su] ? SUELOS[b.su].n : '') + ' · ' + d.bpm + ' ▾</button></div>'
      + '<div class="cpr"><span>ENERGÍA</span><span class="cpe">' + [1, 2, 3, 4, 5].map((k) => '<i class="' + (k <= d.e ? 'on' : '') + '" style="height:' + (k * 3 + 3) + 'px"></i>').join('') + '</span><span>FIGURAS</span><b>' + n + '/' + MAXF + '</b></div>'
      + '<div class="cps">ESCENAS · ' + ne + '/8' + (dur ? ' · ' + dur + ' COMPASES ≈ ' + Math.round(dur * 4 * 60 / d.bpm / 6) / 10 + ' MIN' : '') + '</div><div class="cpb"><button data-c="arm">ARMAR ESCENAS</button><button data-c="arr" class="' + (CAD ? 'on' : '') + '">' + (CAD ? '▶ ARREGLO' : 'ARREGLO') + '</button></div>'
      + '<div class="cps">SALUD</div><div class="cpb"><button data-c="rx" class="' + (RX.on ? 'on' : '') + '">' + (RX.on ? '◉ RADIOGRAFÍA' : '○ RADIOGRAFÍA') + '</button><span class="cph ' + (rs === undefined ? '' : rs ? 'x' : 'ok') + '">' + (rs === undefined ? 'sin medir' : rs ? rs + ' por revisar' : 'limpia') + '</span></div>'
      + '<p class="cpa">toca una figura para ver sus pasos, sonido y color</p>';
    p.querySelector('.cpt b').textContent = bNombre(b); }
  /* SET: el lienzo visto como set. Rueda, orden de las canciones y curva de energía */
  let SETVU = null;
  function setEncuadre() { if (!BAR.length) return navTodo(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const b of BAR) { x0 = Math.min(x0, b.x - b.r); y0 = Math.min(y0, b.y - b.r - 30); x1 = Math.max(x1, b.x + b.r); y1 = Math.max(y1, b.y + b.r); } const s = Math.min(RW / (x1 - x0 + 120), RH / (y1 - y0 + 120)); navIr((x0 + x1) / 2, (y0 + y1) / 2, Math.max(Sfit * .6, Math.min(s, Sfit * 4))); }
  function setVistaEntra() { const b = barrioCam(); SETVU = b ? b.id : null; setEncuadre(); paintSetP(); }
  function setVistaSale() { const b = BAR.find((q) => q.id === SETVU); if (b) camVuela(b); }
  function ordenDibuja() { if (VISTA !== 'set' || BAR.length < 2) return; g2.save(); for (let i = 0; i + 1 < BAR.length; i++) { const p = BAR[i], q = BAR[i + 1], ok = pasoBien(setDatos(p), setDatos(q)).every(Boolean), dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, ax = p.x + ux * (p.r + 14 / S), ay = p.y + uy * (p.r + 14 / S), bx = q.x - ux * (q.r + 14 / S), by = q.y - uy * (q.r + 14 / S); if (d < p.r + q.r + 30 / S) continue;
      g2.strokeStyle = ok ? INK : HOT; g2.fillStyle = g2.strokeStyle; g2.globalAlpha = .8; g2.lineWidth = 2 / S; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(bx, by); g2.stroke(); const h = 9 / S; g2.beginPath(); g2.moveTo(bx, by); g2.lineTo(bx - ux * h - uy * h * .6, by - uy * h + ux * h * .6); g2.lineTo(bx - ux * h + uy * h * .6, by - uy * h - ux * h * .6); g2.closePath(); g2.fill(); }
    g2.globalAlpha = 1; g2.font = FONT.replace(/[\d.]+px/, (22 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle'; BAR.forEach((b, i) => { g2.fillStyle = BG; g2.fillRect(b.x - 18 / S, b.y - 18 / S, 36 / S, 36 / S); g2.strokeStyle = camelot(b).col; g2.lineWidth = 2 / S; g2.strokeRect(b.x - 18 / S, b.y - 18 / S, 36 / S, 36 / S); g2.fillStyle = INK; g2.fillText(String(i + 1), b.x, b.y + 1 / S); }); g2.restore(); }
  function paintSetP() { const ins = $('insp'); if (!ins) return; let p = $('setp'); if (!p) { p = document.createElement('div'); p.id = 'setp'; ins.prepend(p); p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; if (x.dataset.o === 'rueda') { setRueda(); setTimeout(setEncuadre, 60); } else if (x.dataset.o) setOrdenar(x.dataset.o); else if (x.dataset.p !== undefined) setPuente(+x.dataset.p); paintSetP(); }); }
    if (VISTA !== 'set') return; const D = BAR.map(setDatos), sg = BAR.map((b, i) => b.id + D[i].a + D[i].maj + D[i].bpm + D[i].e).join() + (MAPA && MAPA.rueda); if (p.dataset.sg === sg) return; p.dataset.sg = sg;
    const flu = setFluidez(), w = 260, h = 96, n = BAR.length, X = (i) => (n < 2 ? w / 2 : 14 + i * (w - 28) / (n - 1)), Y = (e) => h - 14 - (e - 1) / 4 * (h - 30);
    const dur = BAR.reduce((a, b) => { const L = escArr(b.id).reduce((t, q) => t + (q ? q.len || CAD || 16 : 0), 0) || 128; return a + L * 4 * 60 / setDatos(b).bpm; }, 0);
    let svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" aria-label="Curva de energía del set"><path d="M14 ' + (h - 14) + ' H' + (w - 14) + '" stroke="#2a2a28" stroke-width="1"/>' + (n > 1 ? '<polyline fill="none" stroke="#efece4" stroke-width="1.5" points="' + D.map((d, i) => X(i) + ',' + Y(d.e)).join(' ') + '"/>' : '') + D.map((d, i) => '<rect x="' + (X(i) - 5) + '" y="' + (Y(d.e) - 5) + '" width="10" height="10" fill="' + camelot(BAR[i]).col + '"/><text x="' + X(i) + '" y="' + (h - 2) + '" fill="#8a877f" font-size="8" text-anchor="middle" font-family="Geist Mono, monospace">' + camelot(BAR[i]).code + '</text>').join('') + '</svg>';
    let tr = ''; for (let i = 1; i < n; i++) { const ok = pasoBien(D[i - 1], D[i]); tr += '<div class="spt"><span></span><span class="ok">' + ['TONO', 'TEMPO', 'ENERGÍA'].map((t, k) => '<i class="' + (ok[k] ? '' : 'x') + '" title="' + t + '"></i>').join('') + '</span>' + (!ok[0] || !ok[1] ? '<button data-p="' + (i - 1) + '">+ PUENTE</button>' : '') + '</div>'; }
    p.innerHTML = '<div class="cpt">SET · ' + n + (n === 1 ? ' CANCIÓN' : ' CANCIONES') + '</div><div class="spf"><b class="' + (flu !== null && flu < 60 ? 'x' : '') + '">' + (flu === null ? '—' : flu + '%') + '</b><span>FLUIDEZ<br>≈ ' + Math.round(dur / 60) + ' MIN</span></div><div class="cps">ENERGÍA</div>' + svg + '<div class="cps">ORDENAR</div><div class="cpb spo"><button data-o="ola">OLA ▁▃▇▃</button><button data-o="subir">SUBIR ▁▃▅▇</button><button data-o="meseta">MESETA ▃▇▇▇</button><button data-o="rueda">◎ RUEDA</button></div><div class="cps">TRANSICIONES</div><div class="sptl">' + tr + '</div><p class="cpa">toca una canción para entrar a crearla</p>';
    p.querySelectorAll('.spt').forEach((el, k) => { el.firstChild.textContent = bNombre(BAR[k]) + ' → ' + bNombre(BAR[k + 1]); }); }
  /* celular: una sola línea para cambiar de canción""")
# hook drawing
R("    ruedaDibuja(); camLineas();","    ruedaDibuja(); camLineas(); ordenDibuja();")
# periodic refresh of panels
R("  function mzTick() { activos(); paintEsc(); paintSet();","  function mzTick() { activos(); paintEsc(); paintSet(); try { if (document.querySelector('.app').classList.contains('est')) { if (VISTA === 'set') paintSetP(); else paintCanc(); } } catch (e) {}")
# card click in SET view: enter studio at that song
R("x.addEventListener('click', () => { if (MODO === 'tocar') { if (!dk) mzCarga(MZ.xf < .5 ? 'b' : 'a', b.id); return; }",
  "x.addEventListener('click', () => { if (MODO === 'tocar') { if (!dk) mzCarga(MZ.xf < .5 ? 'b' : 'a', b.id); return; } if (VISTA === 'set') { SETVU = b.id; vista('estudio'); return; }")
# hooks for tests
R("demos: () => Object.keys(DEMOS),","demos: () => Object.keys(DEMOS), vista: (v) => { if (v) vista(v); return VISTA; }, armar: () => escArmar(), escInfo: (z) => (ESCZ[z || focoZ()] || []).map((q) => (q ? [q.n || '', q.len || 0, q.F.length] : null)),")
P.write_text(s); print('ok')
