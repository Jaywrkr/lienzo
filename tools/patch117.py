import pathlib, re
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---------- identidad fija de cada figura (k): las escenas saben qué figura es cuál
R("const mk = (ty, x, y, v, s, r, vol = 1) => ({ id: ty + '_' + (uid++) + Math.random().toString(36).slice(2, 6), ty, x, y, v, s, r, vol, au: null, sd: (Math.random() * 1e9) | 0 });",
  "const mk = (ty, x, y, v, s, r, vol = 1) => ({ id: ty + '_' + (uid++) + Math.random().toString(36).slice(2, 6), k: 'k' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 7), ty, x, y, v, s, r, vol, au: null, sd: (Math.random() * 1e9) | 0 });\n  const kOk = (k) => (typeof k === 'string' && /^[a-z0-9:_-]{2,40}$/i.test(k) ? k : null); // identidad de la figura: la misma en todas las escenas")
# load from localStorage
R("tz: tzLoad(f.tz), ed: edLoad(f.ed), sd: sdOk(f.sd), smp: smpOk(f.smp) }));\n  } catch (e) {}",
  "tz: tzLoad(f.tz), ed: edLoad(f.ed), sd: sdOk(f.sd), smp: smpOk(f.smp) }, kOk(f.k) ? { k: f.k } : {}));\n  } catch (e) {}")
# save + histSnap include k
R("const save = () => { try { localStorage.setItem(KEY, JSON.stringify(F.map((f) => ({ ty: f.ty,","const save = () => { try { localStorage.setItem(KEY, JSON.stringify(F.map((f) => ({ k: f.k, ty: f.ty,")
R("const histSnap = () => JSON.stringify(F.filter((f) => !f.in).map((f) => ({ ty: f.ty,","const histSnap = () => JSON.stringify(F.filter((f) => !f.in).map((f) => ({ k: f.k, ty: f.ty,")
# deshacer + lzApply keep k
R("Object.assign(f, { fx: q.fx || '', mu: !!q.mu, col: colOk(q.col), fr: q.fr || 1, tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp) }); if (ctx) { build(f); startDrone(f); } return f; });\n    computeK(); save(); after();",
  "Object.assign(f, { fx: q.fx || '', mu: !!q.mu, col: colOk(q.col), fr: q.fr || 1, tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp) }); if (kOk(q.k)) f.k = q.k; if (ctx) { build(f); startDrone(f); } return f; });\n    computeK(); save(); after();")
R("Object.assign(f, { fx: typeof q.fx === 'string' ? q.fx.slice(0, 120) : '', mu: !!q.mu, col: colOk(q.col), fr: [1, 2, 4, 8].includes(q.fr) ? q.fr : 1, tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp) }); if (ctx) { build(f); startDrone(f); } return f; });",
  "Object.assign(f, { fx: typeof q.fx === 'string' ? q.fx.slice(0, 120) : '', mu: !!q.mu, col: colOk(q.col), fr: [1, 2, 4, 8].includes(q.fr) ? q.fr : 1, tz: tzLoad(q.tz), ed: edLoad(q.ed), sd: sdOk(q.sd), smp: smpOk(q.smp) }); if (kOk(q.k)) f.k = q.k; if (ctx) { build(f); startDrone(f); } return f; });")
# escSnap: include k, use tween target
R("F: F.filter((f) => enZ(f, z)).map((f) => { const o = { ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, vol: f.vol,",
  "F: F.filter((f) => enZ(f, z)).map((f0) => { const f = f0.tw ? Object.assign({}, f0, { x: f0.tw.x1, y: f0.tw.y1, vol: f0.tw.v1 }) : f0; const o = { k: f.k, ty: f.ty, x: f.x, y: f.y, v: f.v, s: f.s, r: f.r, vol: f.vol,")
# escApply: match by k, write k back into the scene
R("let f = old.find((o) => o.ty === q.ty && !used.has(o));","let f = (kOk(q.k) && old.find((o) => o.k === q.k && !used.has(o))) || old.find((o) => o.ty === q.ty && !used.has(o) && !(kOk(q.k) && sc.F.some((w) => w.k === o.k)));")
R("else { f = mk(q.ty, P[0], P[1], q.v, q.s, q.r, q.vol); f.tz = tzLoad(q.tz);","else { f = mk(q.ty, P[0], P[1], q.v, q.s, q.r, q.vol); if (kOk(q.k)) f.k = q.k; f.tz = tzLoad(q.tz);")
R("      next.push(f);\n    }\n    for (const o of old) if (!used.has(o)) unbuild(o);",
  "      q.k = f.k; next.push(f); // la escena queda enlazada a esta figura\n    }\n    for (const o of old) if (!used.has(o)) unbuild(o);")
R("    ESCN[z] = i; delete ESCP[z]; escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc();",
  "    ESCN[z] = i; delete ESCP[z]; escGuarda(); escFoco(); computeK(); save(); saveDu(); paintUI(); paintEsc();")
# escApply: flag while applying
R("  function escApply(i, z) {\n    if (z === undefined) z = focoZ(); const sc = escArr(z)[i]; if (!sc) return;",
  "  let ESCAPLICA = 0;\n  function escApply(i, z) {\n    if (z === undefined) z = focoZ(); const sc = escArr(z)[i]; if (!sc) return; ESCAPLICA = Date.now();")
# ---------- guardado automático de escenas: lo que cambias en una figura vale en todas las escenas; la escena que suena se guarda sola
R("  const ESCN = {}, ESCP = {};",
r"""  const ESCN = {}, ESCP = {};
  const GUARD_ST = { t: 0, donde: 'este navegador' }; let ESCSYNC = 0;
  const PROPSYNC = ['ty', 'x', 'y', 'v', 's', 'r', 'vol', 'fx', 'col', 'fr', 'tz', 'ed', 'sd', 'smp', 'rx', 'ry']; // lo que se copia a todas las escenas (todo menos si duerme)
  function escSync() { if (MODO === 'tocar' || window.__lzApplying) return; let z; try { z = zonaId(barrioCam()); } catch (e) { return; } const arr = ESCZ[z]; if (!arr || !arr.some(Boolean)) return;
    const now = escSnap(z), porK = new Map(now.F.map((o) => [o.k, o])); let cambio = false;
    const i = ESCN[z]; if (i !== undefined && arr[i] && Date.now() - ESCAPLICA > 600) { const n = Object.assign(now, { n: arr[i].n, len: arr[i].len }); if (JSON.stringify(n.F) !== JSON.stringify(arr[i].F)) { arr[i] = n; cambio = true; } }
    arr.forEach((sc, j) => { if (!sc || j === i) return; for (const q of sc.F) { const o = porK.get(q.k); if (!o) continue; for (const p of PROPSYNC) if (JSON.stringify(q[p]) !== JSON.stringify(o[p])) { if (o[p] === undefined) delete q[p]; else q[p] = JSON.parse(JSON.stringify(o[p])); cambio = true; } } });
    if (cambio) escGuarda(); }
  const escSyncPronto = () => { clearTimeout(ESCSYNC); ESCSYNC = setTimeout(() => { try { escSync(); } catch (e) {} }, 350); };""")
R("const save = () => { try {","const save = () => { GUARD_ST.t = Date.now(); try { escSyncPronto(); } catch (e) {} try {")
# ---------- demo figures get keys
R("o.x = c01((b.x + o.rx - A.x) / A.w);","o.k = 'd' + q[0].slice(0, 6) + '_' + (DEMOK++).toString(36); o.x = c01((b.x + o.rx - A.x) / A.w);")
R("  const demoEd = ","  let DEMOK = Date.now() % 100000;\n  const demoEd = ")
# ---------- selector de 20 sonidos: se toca el cuadro que está bajo el dedo (en la compu son 2 filas de 10)
R("setSound(Math.max(0, Math.min(19, Math.floor((e.clientX - r.left) / r.width * 20)))); };",
  "{ const cs = [...pal.children]; let i = cs.findIndex((c) => { const q = c.getBoundingClientRect(); return e.clientX >= q.left - 1 && e.clientX <= q.right + 1 && e.clientY >= q.top - 2 && e.clientY <= q.bottom + 2; }); if (i < 0) { let bd = 1e9; cs.forEach((c, j) => { const q = c.getBoundingClientRect(), d = Math.hypot(e.clientX - (q.left + q.width / 2), e.clientY - (q.top + q.height / 2)); if (d < bd) { bd = d; i = j; } }); } if (i >= 0) setSound(Math.min(19, i)); } };")
# ---------- sin eco en los bordes
R("  const edge = (f) => { const [x, y] = loc(f); return Math.max(0, (.2 - Math.min(x, 1 - x, y, 1 - y)) / .2); };",
  "  const edge = (f) => 0; // v117: ya no hay eco por estar cerca del borde (lo pidió Jay); el eco se pone a propósito con efectos o el ECO de la canción")
# ---------- borrar todo = todo: figuras y canciones (con respaldo y deshacer)
R("  function removeSel() {\n    histPush();\n    if (dsel) return removeDu();\n    if (!sel.size) return;",
  "  let TODO_ULT = null;\n  function removeSel() {\n    if (dsel) { histPush(); return removeDu(); }\n    if (!sel.size) return;\n    { const vivas = F.filter((f) => !f.in); if (BAR.length && vivas.length && vivas.every((f) => sel.has(f.id))) return borrarTodo(); }\n    histPush();")
R("  function nextSound() {",
r"""  function borrarTodo() { try { TODO_ULT = lzSnap('ANTES DE BORRAR TODO'); rspGuardar(true); } catch (e) {} for (const e of F) { try { if (e.au) unbuild(e); } catch (er) {} } const n = F.length, nb = BAR.length;
    F = []; sel.clear(); dsel = null; BAR = []; BCAM = undefined; BSEL = null; MZ.a = null; MZ.b = null; for (const k in ESCZ) delete ESCZ[k]; for (const k in ESCN) delete ESCN[k]; for (const k in ESCP) delete ESCP[k]; for (const k in LOOPZ) delete LOOPZ[k];
    barGuarda(); escGuarda(); mzGuarda(); barrioAplica(true); after(); paintSet(true); paintEsc(); if (MODO === 'tocar') try { vista('estudio', true); } catch (e) {}
    toast('BORRADO TODO', n + ' figuras y ' + nb + (nb === 1 ? ' canción' : ' canciones') + ' · ↶ lo devuelve · también queda en RESPALDOS', 1); }
  function nextSound() {""")
R("  function deshacer() { const cur = histSnap();","  function deshacer() { if (TODO_ULT && !F.length && !BAR.length) { const s = TODO_ULT; TODO_ULT = null; lzApply(s); return toast('DESHECHO', 'volvió todo lo que borraste', 1); } const cur = histSnap();")
# ---------- indicador de guardado en el panel de la canción
R("+ '<p class=\"cpa\">toca una figura para ver sus pasos, sonido y color</p>';",
  "+ '<p class=\"cpg\" id=\"gst\"></p><p class=\"cpa\">toca una figura para ver sus pasos, sonido y color · todo se guarda solo</p>';")
R("    p.querySelector('.cpt b').textContent = bNombre(b); }",
  "    p.querySelector('.cpt b').textContent = bNombre(b); paintGuardado(); }\n  function paintGuardado() { const el = $('gst'); if (!el) return; const s = Math.round((Date.now() - GUARD_ST.t) / 1000), d = LDB && LUID ? (LDB.nube ? 'en la nube' : 'en tu cuenta') : 'en este navegador'; el.textContent = GUARD_ST.t ? '✓ GUARDADO ' + (s < 3 ? 'ahora' : s < 60 ? 'hace ' + s + ' s' : 'hace ' + Math.round(s / 60) + ' min') + ' · ' + d : ''; }\n  setInterval(() => { try { paintGuardado(); } catch (e) {} }, 2000);")
# hooks
R("demos: () => Object.keys(DEMOS),","demos: () => Object.keys(DEMOS), figs: () => F.filter((f) => !f.in).map((f) => ({ k: f.k, ty: f.ty, v: f.v, bar: (barrioDe(f) || {}).n })), escFig: (z, i) => ((ESCZ[z] || [])[i] || { F: [] }).F.map((q) => ({ k: q.k, ty: q.ty, v: q.v })), setSonido: (i, v) => { sel.clear(); sel.add(F.filter((f) => !f.in)[i].id); setSound(v); }, selTodo: () => { for (const f of F) sel.add(f.id); paintUI(); return sel.size; }, borrar: () => removeSel(), deshacer: () => deshacer(),")
P.write_text(s); print('ok')
