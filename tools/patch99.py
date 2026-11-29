"""v99: escenas por canción (cada barrio tiene sus 8), viajan con la canción; en TOCAR cada deck dispara las suyas."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


i0 = s.index("  let ESC = [], escNow = -1, escPend = -1, CAD = 0, cadBar = -1;")
i1 = s.index("  /* ===== AUTO: el lienzo arma y cambia la música solo")
old = s[i0:i1]
assert 'function escTap(i)' in old and old.count('function escApply(i)') == 1
NEW = r"""  /* ---------- ESCENAS: cada canción (barrio) tiene sus 8; fuera de los barrios hay otras 8. Viajan con la canción ---------- */
  let ESCZ = {}, ESC = [], escNow = -1, escPend = -1, CAD = 0, cadBar = -1; const CADN = [0, 8, 16, 32]; try { const c = +localStorage.getItem('lienzo-cadena'); if (CADN.includes(c)) CAD = c; } catch (e) {}
  try { const q = JSON.parse(localStorage.getItem('lienzo-escenas') || '[]'); if (Array.isArray(q)) ESCZ = { '': q.slice(0, 8) }; else if (q && typeof q === 'object') for (const z in q) if (Array.isArray(q[z])) ESCZ[z] = q[z].slice(0, 8); } catch (e) {}
  const ESCN = {}, ESCP = {}; // por canción: la escena que suena y la que espera el compás
  const escArr = (z) => { if (!ESCZ[z]) ESCZ[z] = []; const a = ESCZ[z]; while (a.length < 8) a.push(null); return a; };
  function focoZ() { try { if (MODO === 'tocar' && BAR.length) return (MZ.xf < .5 ? MZ.a : MZ.b) || ''; return zonaId(barrioCam()); } catch (e) { return ''; } }
  function escFoco() { const z = focoZ(); ESC = escArr(z); escNow = ESCN[z] === undefined ? -1 : ESCN[z]; escPend = ESCP[z] === undefined ? -1 : ESCP[z]; return z; }
  const escGuarda = () => { try { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; localStorage.setItem('lienzo-escenas', JSON.stringify(o)); } catch (e) {} };
  const enZ = (f, z) => !f.in && (BAR.length ? zonaId(barrioDe(f)) : '') === z;
  const escSnap = (z) => { const b = z && BAR.find((q) => q.id === z); return { mo: MOT, su: BR.su, z, F: F.filter((f) => enZ(f, z)).map((f) => { const o = { ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, vol: f.vol, fx: f.fx || '', mu: !!f.mu, col: f.col || null, fr: f.fr || 1, tz: tzSave(f), ed: edSave(f), sd: f.sd, smp: f.smp }; if (b) { const [x, y] = px(f); o.rx = +(x - b.x).toFixed(1); o.ry = +(y - b.y).toFixed(1); } return o; }), D: z ? [] : DU.map(({ ch, x, y, vol, or }) => ({ ch, x, y, vol, or })) }; };
  function escSave(i, z) { if (z === undefined) z = focoZ(); escArr(z)[i] = escSnap(z); ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); paintEsc(); toast('ESCENA ' + (i + 1), 'guardada' + (z ? ' en ' + bNombre(BAR.find((b) => b.id === z)) : '') + ' · tócala después para volver aquí', 1); }
  function escApply(i, z) {
    if (z === undefined) z = focoZ(); const sc = escArr(z)[i]; if (!sc) return; const b = z && BAR.find((q) => q.id === z); if (z && !b) return;
    histPush();
    for (const e of F) if (e.in) { try { release(e, false, true); } catch (er) { e.in = null; } }
    const old = F.filter((f) => enZ(f, z)), keep = F.filter((f) => !old.includes(f)), used = new Set(), next = [];
    const pos = (q) => (b && isFinite(q.rx) && isFinite(q.ry) ? [c01((b.x + q.rx - A.x) / A.w), c01((b.y + q.ry - A.y) / A.h)] : [q.x, q.y]);
    for (const q of sc.F.slice(0, MAXF)) {
      if (!TY.includes(q.ty)) continue; const P = pos(q);
      let f = old.find((o) => o.ty === q.ty && !used.has(o));
      if (f) { used.add(f); const v0 = f.v, fx0 = f.fx || '', col0 = JSON.stringify(f.col || null); f.tw = { x0: f.x, y0: f.y, v0: f.vol, x1: P[0], y1: P[1], v1: q.vol, t0: performance.now() / 1000, dur: playing ? STEP * 32 : .6 }; f.mv = null; f.ob = null; Object.assign(f, { tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp), v: q.v, s: q.s, r: q.r, fx: q.fx || '', col: colOk(q.col), fr: [1, 2, 4, 8].includes(q.fr) ? q.fr : 1, mu: !!q.mu, wk: false, in: null });
        if (f.au) { if (v0 !== f.v) { if (f.ty === 'acido') acidPreset(f); else if (f.ty === 'drone') startDrone(f); } if (fx0 !== f.fx || col0 !== JSON.stringify(f.col || null)) { try { applyFx(f.au, fxOf(f)); } catch (er) {} } } }
      else { f = mk(q.ty, P[0], P[1], q.v, q.s, q.r, q.vol); f.tz = tzLoad(q.tz); f.ed = edLoad(q.ed); f.sd = sdOk(q.sd); f.smp = smpOk(q.smp); f.fx = q.fx || ''; f.col = colOk(q.col); f.fr = [1, 2, 4, 8].includes(q.fr) ? q.fr : 1; f.mu = !!q.mu; if (ctx && activo(f)) { build(f); startDrone(f); } }
      next.push(f);
    }
    for (const o of old) if (!used.has(o)) unbuild(o);
    F = keep.concat(next); sel.clear(); dsel = null;
    if (!z) DU = (DUON ? sc.D || [] : []).filter((d) => DCH[d.ch]).slice(0, MAXD).map((d) => mkDu(d.ch, d.x, d.y, d.vol || 1, d.or));
    if (z === focoZ()) { if (SUELOS[sc.su] && sc.su !== BR.su) applySuelo(sc.su); if (MOTORES.includes(sc.mo) && sc.mo !== MOT) { MOT = sc.mo; MOTpend = null; paintMotor(); } }
    ESCN[z] = i; delete ESCP[z]; escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc(); try { paintMz(); } catch (e) {}
  }
  function escClear(i, z) { if (z === undefined) z = focoZ(); escArr(z)[i] = null; if (ESCN[z] === i) delete ESCN[z]; if (ESCP[z] === i) delete ESCP[z]; escGuarda(); escFoco(); paintEsc(); toast('ESCENA ' + (i + 1), 'vacía', 1); }
  function escTap(i, z) {
    if (z === undefined) z = focoZ(); if (!escArr(z)[i]) return escSave(i, z);
    if (playing) { if (ESCP[z] === i) delete ESCP[z]; else ESCP[z] = i; escFoco(); paintEsc(); try { paintMz(); } catch (e) {} if (ESCP[z] === i) toast('ESCENA ' + (i + 1), 'entra al próximo compás', 1); }
    else { escApply(i, z); liveParams(); toast('ESCENA ' + (i + 1), 'cargada', 1); }
  }
  function escCarga(q) { for (const k of Object.keys(ESCN)) delete ESCN[k]; for (const k of Object.keys(ESCP)) delete ESCP[k]; ESCZ = {}; if (q && typeof q === 'object' && !Array.isArray(q)) for (const z in q) if (Array.isArray(q[z])) ESCZ[z] = q[z].slice(0, 8); escGuarda(); escFoco(); paintEsc(); }
"""
s = s[:i0] + NEW + s[i1:]
rep("""    if (CAD && escPend < 0) { if (cadBar < 0) cadBar = bar; else if ((bar - cadBar) % CAD === 0) { const full = ESC.map((s, i) => (s ? i : -1)).filter((i) => i >= 0); if (full.length >= 2) escPend = full[(full.indexOf(escNow) + 1) % full.length]; } } // set en cadena: pasa sola a la siguiente escena
    if (escPend >= 0) escApply(escPend);""",
"""    { const z = focoZ(); if (CAD && ESCP[z] === undefined) { if (cadBar < 0) cadBar = bar; else if ((bar - cadBar) % CAD === 0) { const full = escArr(z).map((s, i) => (s ? i : -1)).filter((i) => i >= 0); if (full.length >= 2) ESCP[z] = full[(full.indexOf(ESCN[z] === undefined ? -1 : ESCN[z]) + 1) % full.length]; } } } // set en cadena: la canción que suena pasa sola a su siguiente escena
    for (const z of Object.keys(ESCP)) { const i = ESCP[z]; delete ESCP[z]; escApply(i, z); }""")
rep("try { localStorage.setItem('lienzo-cadena', String(CAD)); } catch (e) {} const n = ESC.filter(Boolean).length;", "try { localStorage.setItem('lienzo-cadena', String(CAD)); } catch (e) {} escFoco(); const n = ESC.filter(Boolean).length;")
rep("function paintEsc() { const el = $('esc'); if (!el) return;", "function paintEsc() { escFoco(); const el = $('esc'); if (!el) return;")
# AUTO trabaja solo en la canción donde estás
rep("vivas = F.filter((f) => !f.in), cnt", "vivas = F.filter((f) => enZ(f, focoZ())), cnt")
# las escenas viajan con la canción
rep("const lzSnap = (n, id) => ({ v: 1, id: id || 'lz' + Date.now().toString(36),", "const lzSnap = (n, id) => ({ v: 1, esc: (() => { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return o; })(), id: id || 'lz' + Date.now().toString(36),")
rep("lzActual(s.id && s.n ? s.id : null); computeK();", "escCarga(s.esc); lzActual(s.id && s.n ? s.id : null); computeK();")
# la barra de escenas sigue a la canción donde estás
rep("  function mzTick() { activos();", "  function mzTick() { activos(); paintEsc();")
# TOCAR: cada deck dispara sus escenas
rep("""<button class="mzs">SIGUIENTE ▸</button>""", """<div class="mze">' + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => '<button data-e="' + i + '" aria-label="Escena ' + (i + 1) + ' del deck ' + k + '">' + (i + 1) + '</button>').join('') + '</div><button class="mzs">SIGUIENTE ▸</button>""")
rep("else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k); });", "else if (x.classList.contains('mzs') && dk) mzSig(dk.dataset.k); else if (x.dataset.e !== undefined && dk) { const z = MZ[dk.dataset.k]; if (z) { if (escArr(z)[+x.dataset.e]) escTap(+x.dataset.e, z); else toast('ESCENA ' + (+x.dataset.e + 1), 'vacía · guárdala en CREAR, dentro de ' + bNombre(mzBar(dk.dataset.k)), 1); } } });")
rep("el.classList.toggle('esp', !!MZ.esp[k]); }", "el.classList.toggle('esp', !!MZ.esp[k]); { const z = MZ[k], ar = z ? escArr(z) : []; el.querySelectorAll('[data-e]').forEach((x) => { const i = +x.dataset.e; x.classList.toggle('full', !!ar[i]); x.classList.toggle('now', z && ESCN[z] === i); x.classList.toggle('pend', z && ESCP[z] === i); }); } }")
# MIDI: las escenas de cada deck también se aprenden
rep("const MIDN = { xf: 'CROSSFADER',", "const MIDN = { e0: 'ESCENA 1', e1: 'ESCENA 2', e2: 'ESCENA 3', e3: 'ESCENA 4', e4: 'ESCENA 5', e5: 'ESCENA 6', e6: 'ESCENA 7', e7: 'ESCENA 8', xf: 'CROSSFADER',")
rep("if (/^q[0-2]$/.test(c)) return d.querySelector('[data-q=\"' + c[1] + '\"]'); return null; }", "if (/^q[0-2]$/.test(c)) return d.querySelector('[data-q=\"' + c[1] + '\"]'); if (/^e[0-7]$/.test(c)) return d.querySelector('[data-e=\"' + c[1] + '\"]'); return null; }")
rep("if (el.classList.contains('mzs')) return k + '.sig'; return null; }", "if (el.classList.contains('mzs')) return k + '.sig'; if (el.dataset.e !== undefined) return k + '.e' + el.dataset.e; return null; }")
# prueba
rep("esc: () => ({ cad: CAD, now: escNow, pend: escPend, llenas: ESC.map((s) => !!s) }),", "esc: () => { const z = escFoco(); return { z, cad: CAD, now: escNow, pend: escPend, llenas: ESC.map((s) => !!s), zonas: Object.keys(ESCZ).filter((q) => ESCZ[q].some(Boolean)) }; }, escTap: (i, k) => escTap(i, k ? MZ[k] : undefined),")
rep("const NOV = [['v98',", "const NOV = [['v99', 'ESCENAS POR CANCIÓN: cada barrio tiene sus propias 8 escenas (intro, drop, pausa…). La barra de escenas muestra las de la canción donde estás y solo cambia esa canción, no todo el mapa. CADENA y AUTO también trabajan solo en esa canción. En TOCAR cada deck tiene sus 8 escenas para dispararlas en vivo (entran en el próximo compás) y se pueden asignar al MiniLab. Las escenas ahora viajan con la canción y se sincronizan.'], ['v98',")
P.write_text(s)
print('ok')
