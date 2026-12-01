"""v118: deshacer/rehacer de todo el estudio (figuras + canciones + escenas), borrar canción completa,
borrar figura = se va de todas las escenas de su canción."""
import pathlib, re, sys
P = pathlib.Path('src/main.js'); s = P.read_text()

def rep(a, b, n=1):
    global s
    if s.count(a) < 1: sys.exit('NO ENCONTRADO: ' + a[:90])
    s = s.replace(a, b, n)

# 1) historial nuevo
i = s.index("  const HIST = []; let histTop = '';")
j = s.index("'era el último paso guardado', 1); }\n", i) + len("'era el último paso guardado', 1); }\n")
NUEVO = r"""  /* ---------- HISTORIAL: cada cambio guardado del estudio (figuras, canciones, escenas) es un paso. Un gesto largo (arrastrar, deslizar) cuenta como uno solo. Cambiar de escena o tocar en CABINA no son pasos ---------- */
  const HIST = [], REDO = []; let histCur = null, histT = 0, histIgn = 0, histBase = false;
  const histSnap = () => JSON.stringify(F.filter((f) => !f.in).map((f) => { const t = f.tw && isFinite(f.tw.x1) ? f.tw : null; return { k: f.k, ty: f.ty, x: +(t ? t.x1 : f.x).toFixed(4), y: +(t ? t.y1 : f.y).toFixed(4), v: f.v, s: f.s, r: f.r, vol: +(t && isFinite(t.v1) ? t.v1 : f.vol).toFixed(3), fx: f.fx || '', mu: !!f.mu, col: f.col || null, fr: f.fr || 1, tz: tzSave(f), ed: edSave(f), sd: f.sd, smp: f.smp }; }));
  const estSnap = () => { const o = {}; for (const z in ESCZ) if ((z === '' || BAR.some((b) => b.id === z)) && Array.isArray(ESCZ[z]) && ESCZ[z].some(Boolean)) o[z] = ESCZ[z]; return '{"F":' + histSnap() + ',"bar":' + JSON.stringify(BAR) + ',"esc":' + JSON.stringify(escPack(o)) + ',"escn":' + JSON.stringify(ESCN) + ',"loop":' + JSON.stringify(LOOPZ) + '}'; };
  function histFija(forzar) { clearTimeout(histT); histT = 0; if (histIgn) return; let s; try { s = estSnap(); } catch (e) { return; }
    if (histCur === null || (!forzar && (histBase || MODO === 'tocar' || window.__lzApplying))) { histCur = s; histBase = false; return paintUndo(); }
    histBase = false; if (s === histCur) return; HIST.push(histCur); if (HIST.length > 60) HIST.shift(); REDO.length = 0; histCur = s; paintUndo(); }
  const histMarca = () => { if (histIgn) return; clearTimeout(histT); histT = setTimeout(() => histFija(false), 450); };
  function histPush() { if (histT) histFija(true); } // cierra el cambio anterior para que el nuevo sea su propio paso
  function estApply(s) { const q = JSON.parse(s); histIgn++;
    try { for (const e of F) if (e.in) { try { release(e, false, true); } catch (er) { e.in = null; } }
      BAR = Array.isArray(q.bar) ? q.bar.filter(barOk) : []; BCAM = undefined; BSEL = null; barGuarda();
      ESCZ = {}; { const u = escUnpack(q.esc) || {}; for (const z in u) if (Array.isArray(u[z])) ESCZ[z] = u[z].slice(0, 8); }
      for (const k in ESCN) delete ESCN[k]; Object.assign(ESCN, q.escn || {}); for (const k in ESCP) delete ESCP[k]; for (const k in LOOPZ) delete LOOPZ[k]; Object.assign(LOOPZ, q.loop || {});
      const pool = new Map(); for (const f of F) if (f.k && !pool.has(f.k)) pool.set(f.k, f); const usa = new Set(); sel.clear(); dsel = null;
      F = (q.F || []).filter((e) => e && TY.includes(e.ty)).map((e) => { let f = kOk(e.k) && pool.get(e.k);
        const igual = f && !usa.has(f) && f.ty === e.ty && f.v === e.v && f.s === e.s && f.r === e.r && (f.smp || null) === (e.smp || null) && JSON.stringify(f.sd || null) === JSON.stringify(e.sd || null);
        if (igual) { usa.add(f); const fx0 = f.fx || '', c0 = JSON.stringify(f.col || null); f.tw = null; f.mv = null; f.ob = null; Object.assign(f, { x: e.x, y: e.y, vol: e.vol, mu: !!e.mu, col: colOk(e.col), fr: e.fr || 1, tz: tzLoad(e.tz), ed: edLoad(e.ed), fx: e.fx || '' }); if (f.au && (fx0 !== f.fx || c0 !== JSON.stringify(f.col || null))) { try { applyFx(f.au, fxOf(f)); } catch (er) {} } return f; }
        f = mk(e.ty, e.x, e.y, e.v, e.s, e.r, e.vol); Object.assign(f, { fx: e.fx || '', mu: !!e.mu, col: colOk(e.col), fr: e.fr || 1, tz: tzLoad(e.tz), ed: edLoad(e.ed), sd: sdOk(e.sd), smp: smpOk(e.smp) }); if (kOk(e.k)) f.k = e.k; if (ctx && activo(f)) { build(f); startDrone(f); } return f; });
      for (const f of pool.values()) if (!usa.has(f)) { try { if (f.au) unbuild(f); } catch (er) {} }
      for (const k of ['a', 'b']) if (MZ[k] && !BAR.some((b) => b.id === MZ[k])) MZ[k] = null;
      escGuarda(); mzGuarda(); computeK(); barrioAplica(true); save(); clearTimeout(ESCSYNC); after(); try { paintSet(true); } catch (e) {} escFoco(); paintEsc(); if (ctx) liveParams();
    } finally { histIgn--; }
    clearTimeout(histT); histT = 0; histCur = estSnap(); paintUndo(); }
  function deshacer() { histFija(true); if (!HIST.length) return toast('DESHACER', 'no hay nada más para deshacer', 1); REDO.push(histCur); estApply(HIST.pop()); toast('DESHECHO', HIST.length ? 'quedan ' + HIST.length + ' pasos · ↷ lo rehace' : 'era el último paso · ↷ lo rehace', 1); }
  function rehacer() { histFija(true); if (!REDO.length) return toast('REHACER', 'no hay nada para rehacer', 1); HIST.push(histCur); estApply(REDO.pop()); toast('REHECHO', REDO.length ? 'quedan ' + REDO.length + ' para rehacer' : 'estás en lo último', 1); }
"""
s = s[:i] + NUEVO + s[j:]
rep("function paintUndo() { const b = $('undo'); if (b) { b.disabled = !HIST.length; b.style.opacity = HIST.length ? '' : '.35'; } }",
    "function paintUndo() { const b = $('undo'); if (b) { b.disabled = !HIST.length; b.style.opacity = HIST.length ? '' : '.35'; } const r = $('redo'); if (r) r.hidden = !REDO.length; }")

# 2) marcar pasos al guardar figuras, canciones y escenas
rep("const save = () => { GUARD_ST.t = Date.now(); try { escSyncPronto(); } catch (e) {}",
    "const save = () => { GUARD_ST.t = Date.now(); try { escSyncPronto(); } catch (e) {} try { histMarca(); } catch (e) {}")
rep("const escGuarda = () => { try {", "const escGuarda = () => { try { histMarca(); } catch (e) {} try {")
rep("const barGuarda = () => { BARV++;", "const barGuarda = () => { try { histMarca(); } catch (e) {} BARV++;")

# 3) cambiar de escena no es un paso: cierra lo pendiente antes y marca la escena como base
rep("const sc = escArr(z)[i]; if (!sc) return; ESCAPLICA = Date.now(); const b = z && BAR.find((q) => q.id === z); if (z && !b) return;\n    histPush();",
    "const sc = escArr(z)[i]; if (!sc) return; histPush(); ESCAPLICA = Date.now(); const b = z && BAR.find((q) => q.id === z); if (z && !b) return;")
rep("    ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc(); try { paintMz(); } catch (e) {}",
    "    ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc(); try { paintMz(); } catch (e) {} histBase = true;")

# 4) borrar figuras: también salen de todas las escenas de su canción
rep("    histPush(); const gone = F.filter((f) => sel.has(f.id)); for (const e of F) if (e.in && sel.has(e.in)) release(e, false, true); for (const f of gone) unbuild(f);\n    F = F.filter((f) => !sel.has(f.id)); sel.clear(); after(); toast('QUITADAS', String(gone.length));",
    "    histPush(); const gone = F.filter((f) => sel.has(f.id)); for (const e of F) if (e.in && sel.has(e.in)) release(e, false, true); for (const f of gone) unbuild(f);\n    F = F.filter((f) => !sel.has(f.id)); sel.clear(); escOlvida(new Set(gone.map((f) => f.k).filter(Boolean))); save(); after(); toast('BORRADAS', gone.length + (gone.length === 1 ? ' figura' : ' figuras') + ' · también de sus escenas · ↶ las devuelve', 1);")
rep("  function borrarTodo() {",
    """  function escOlvida(ks) { if (!ks.size) return; let n = 0; for (const z in ESCZ) for (const sc of ESCZ[z] || []) if (sc && Array.isArray(sc.F)) { const a = sc.F.length; sc.F = sc.F.filter((q) => !ks.has(q.k)); n += a - sc.F.length; } if (n) escGuarda(); }
  function borrarCancion(b) { if (!b) return; histPush(); const z = b.id, gone = F.filter((f) => enZ(f, z)); for (const e of F) if (e.in && gone.some((g) => g.id === e.in)) { try { release(e, false, true); } catch (er) { e.in = null; } }
    for (const f of gone) { try { if (f.au) unbuild(f); } catch (er) {} } F = F.filter((f) => !gone.includes(f)); sel.clear(); dsel = null;
    BAR = BAR.filter((q) => q !== b); delete ESCZ[z]; delete ESCN[z]; delete ESCP[z]; delete LOOPZ[z]; for (const k of ['a', 'b']) if (MZ[k] === z) MZ[k] = null; BCAM = undefined; BSEL = null;
    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); save(); after(); try { paintSet(true); } catch (e) {} paintEsc(); toast('CANCIÓN BORRADA', bNombre(b) + ' y sus ' + gone.length + ' figuras · ↶ la devuelve', 1); }
  function borrarTodo() {""")
rep("    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); after(); paintSet(true); paintEsc(); if (MODO === 'tocar')",
    "    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); save(); after(); paintSet(true); paintEsc(); if (MODO === 'tocar')")

# 5) BORRAR BARRIO: borra la canción entera, con confirmación de dos toques
rep("else if (x.id === 'barx') { BAR = BAR.filter((q) => q !== b); BSEL = null; cambia(); p.classList.remove('on'); }",
    "else if (x.id === 'barx') { if (Date.now() - (+x.dataset.arm || 0) > 3000) { x.dataset.arm = Date.now(); x.textContent = '¿BORRAR ' + bNombre(b) + ' ENTERA?'; setTimeout(() => { x.textContent = 'BORRAR CANCIÓN'; }, 3000); return; } x.dataset.arm = 0; x.textContent = 'BORRAR CANCIÓN'; p.classList.remove('on'); borrarCancion(b); }")
rep('<button id="barx">BORRAR BARRIO</button>', '<button id="barx">BORRAR CANCIÓN</button>')

# 6) botón ↷ (solo aparece si hay algo que rehacer), teclas y base inicial
rep("b.addEventListener('click', deshacer); $('mot').after(b); paintUndo(); }",
    "b.addEventListener('click', deshacer); $('mot').after(b); const r = document.createElement('button'); r.id = 'redo'; r.textContent = '↷'; r.hidden = true; r.setAttribute('aria-label', 'Rehacer (Ctrl/Cmd + Shift + Z): vuelve a lo que deshiciste'); r.addEventListener('click', rehacer); b.after(r); paintUndo(); setTimeout(() => { clearTimeout(histT); histT = 0; histCur = estSnap(); HIST.length = 0; REDO.length = 0; paintUndo(); }, 1200); }")
rep("if ((k === 'z' || k === 'Z') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); deshacer(); return; }",
    "if ((k === 'z' || k === 'Z') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (e.shiftKey) rehacer(); else deshacer(); return; } if ((k === 'y' || k === 'Y') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); rehacer(); return; }")

# 7) ganchos de prueba
rep("deshacer: () => { deshacer(); return { pasos: HIST.length, n: F.length }; }, hist: () => HIST.length,",
    "deshacer: () => { deshacer(); return { pasos: HIST.length, n: F.length }; }, rehacer: () => { rehacer(); return REDO.length; }, hist: () => HIST.length, estado: () => { histFija(true); return histCur; }, fija: () => histFija(true), borrarCancion: (i) => borrarCancion(BAR[i]),")
P.write_text(s); print('ok')
