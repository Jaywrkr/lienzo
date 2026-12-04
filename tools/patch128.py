"""v128: biblioteca única. Un panel SONIDOS con buscador y tres pestañas: LIENZO (fábrica), MÍOS (grabados) y CANCIONES (del Traductor).
Filas iguales (▶ · nombre · ★ · + LIENZO · ×), favoritos, un solo IMPORTAR que pregunta «solo sonidos» o «sonidos + canción»."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'; H = 'src/page.html'

# 1. panel: pestañas y contenedores
rep(M, """    const snd = document.createElement('div'); snd.id = 'snd'; snd.innerHTML = '<div class="sndh"><span>MIS SONIDOS</span><input id="sndn" type="text" maxlength="20" placeholder="nombre (opcional)" autocomplete="off" spellcheck="false"><button id="sndg">● GRABAR 2 s</button></div><div id="sndl"></div><div id="banco2"></div>';
    gr.append(bus, snd, rec, tabs, grid); paintRec();""",
"""    const snd = document.createElement('div'); snd.id = 'snd'; snd.innerHTML = '<div class="sndh"><span>GRABA UN SONIDO</span><input id="sndn" type="text" maxlength="20" placeholder="nombre (opcional)" autocomplete="off" spellcheck="false"><button id="sndg">● GRABAR 2 s</button></div><div id="sndl"></div>';
    const b2 = document.createElement('div'); b2.id = 'banco2'; const bres = document.createElement('div'); bres.id = 'bres'; const lz = document.createElement('div'); lz.id = 'biblz';
    const bt3 = document.createElement('div'); bt3.className = 'bt3'; bt3.setAttribute('role', 'tablist'); bt3.setAttribute('aria-label', 'De dónde vienen los sonidos');
    for (const [k, t, d] of [['lienzo', 'LIENZO', 'los sonidos que trae el Lienzo'], ['mios', 'MÍOS', 'los que grabas tú'], ['canciones', 'CANCIONES', 'los que vienen del Traductor']]) { const b = document.createElement('button'); b.dataset.bib = k; b.setAttribute('role', 'tab'); b.title = d; b.innerHTML = '<span></span><i></i>'; b.firstChild.textContent = t; b.addEventListener('click', () => bibTab(k)); bt3.append(b); }
    lz.append(rec, tabs, grid); gr.append(bus, bt3, bres, snd, b2, lz); paintRec();
    let BIBT = 'lienzo'; try { const v = localStorage.getItem('lienzo-bib'); if (['lienzo', 'mios', 'canciones'].includes(v)) BIBT = v; } catch (e) {}
    function bibTab(k) { BIBT = k; try { localStorage.setItem('lienzo-bib', k); } catch (e) {} const q = bus.value.trim(); [...bt3.children].forEach((b) => { b.setAttribute('aria-pressed', b.dataset.bib === k ? 'true' : 'false'); b.setAttribute('aria-selected', b.dataset.bib === k ? 'true' : 'false'); });
      bt3.hidden = !!q; bres.hidden = !q; snd.hidden = !!q || k !== 'mios'; b2.hidden = !!q || k !== 'canciones'; lz.hidden = !q && k !== 'lienzo'; }
    window.__bibTab = (k) => { if (bus.value) { bus.value = ''; buscar(); } bibTab(k); };
    window.__bibAbre = (k) => { window.__bibTab(k); if (!gr.classList.contains('on') && !document.querySelector('.app').classList.contains('est')) pl.click(); };
    window.__bibCuenta = (m, c) => { const b = bt3.children; b[1].lastChild.textContent = m || ''; b[2].lastChild.textContent = c || ''; };""")
# buscador: también busca en MÍOS y CANCIONES
rep(M, """    function buscar() { const q = norm(bus.value.trim()); if (!q) { tabs.style.display = ''; return showFam(fam); } tabs.style.display = 'none'; grid.textContent = ''; let n = 0;
      for (const [fn, grs] of FAM) for (const [gn, tys] of grs) for (const ty of tys) if (norm(LBL[ty]).includes(q) || norm(ty).includes(q) || norm(gn).includes(q) || norm(fn).includes(q)) { grid.append(mbBtn(ty)); n++; }
      if (!n) { const e = document.createElement('div'); e.className = 'mgl'; e.textContent = 'nada con "' + bus.value.trim() + '"'; grid.append(e); } }""",
"""    function buscar() { const q = norm(bus.value.trim()); if (typeof bibTab === 'function') bibTab(BIBT); if (!q) { tabs.style.display = ''; return showFam(fam); } tabs.style.display = 'none'; grid.textContent = ''; let n = 0;
      const ns = paintRes(bres, q, norm);
      for (const [fn, grs] of FAM) for (const [gn, tys] of grs) for (const ty of tys) if (norm(LBL[ty]).includes(q) || norm(ty).includes(q) || norm(gn).includes(q) || norm(fn).includes(q)) { if (!n) { const gl = document.createElement('div'); gl.className = 'mgl'; gl.textContent = 'DEL LIENZO'; grid.append(gl); } grid.append(mbBtn(ty)); n++; }
      if (!n && !ns) { const e = document.createElement('div'); e.className = 'mgl'; e.textContent = 'nada con "' + bus.value.trim() + '"'; grid.append(e); } }
    window.__bibRe = () => { if (bus.value.trim()) paintRes(bres, norm(bus.value.trim()), norm); };""")
rep(M, """FAM.forEach(([n], k) => { const t = document.createElement('button'); t.textContent = n; t.addEventListener('click', () => showFam(k)); tabs.append(t); }); showFam(0);""",
       """FAM.forEach(([n], k) => { const t = document.createElement('button'); t.textContent = n; t.addEventListener('click', () => showFam(k)); tabs.append(t); }); showFam(0); bibTab(BIBT);""")

# 2. filas iguales, favoritos, resultados de búsqueda, CANCIONES
rep(M, """  function bancoFila(s) { const c = document.createElement('div'); c.className = 'bnf';""",
       """  function bancoFila(s, conO) { const c = document.createElement('div'); c.className = 'bnf';""")
rep(M, """    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; n.title = s.n + (s.k === 'compas' ? ' · compás entero, suena tal cual' : ' · golpe suelto');""",
       """    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; n.dataset.smp = s.id; n.draggable = true; n.title = s.n + (s.o ? (s.k === 'compas' ? ' · compás entero, suena tal cual' : ' · golpe suelto') : ' · grabado por ti') + ' · arrástralo al lienzo o toca + LIENZO';
    if (conO && s.o) { const o = document.createElement('i'); o.textContent = s.o; n.append(o); }
    const v = document.createElement('button'); v.className = 'bnv'; v.textContent = s.fav ? '★' : '☆'; v.setAttribute('aria-pressed', s.fav ? 'true' : 'false'); v.setAttribute('aria-label', (s.fav ? 'Quitar de favoritos ' : 'Marcar como favorito ') + s.n); v.addEventListener('click', () => { s.fav = s.fav ? 0 : 1; smpGuarda(); paintSnd(); });""")
rep(M, """SMPL = SMPL.filter((q) => q.id !== s.id); delete SMPA[s.id]; delete SMPR[s.id]; smpGuarda(); paintSnd(); });
    c.append(p, n, a, x); return c; }""", """SMPL = SMPL.filter((q) => q.id !== s.id); delete SMPA[s.id]; delete SMPR[s.id]; smpGuarda(); paintSnd(); });
    c.append(p, n, v, a, x); return c; }
  function paintRes(el, q, norm) { el.textContent = ''; const hay = SMPL.filter((s) => norm(s.n + ' ' + (s.o || 'mío grabado') + ' ' + (ROLN[s.rol] || '')).includes(q)).slice(0, 60);
    for (const [t, l] of [['MÍOS', hay.filter((s) => !s.o)], ['DE CANCIONES', hay.filter((s) => s.o)]]) { if (!l.length) continue; const r = document.createElement('div'); r.className = 'bnr'; r.textContent = t; el.append(r); for (const s of l) el.append(bancoFila(s, true)); }
    return hay.length; }""")
rep(M, """  function paintSnd() { const l = $('sndl'); if (!l) return; l.textContent = ''; const mias = SMPL.filter((s) => !s.o), banco = SMPL.filter((s) => s.o);
    if (!mias.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'graba lo que tengas cerca: la calle, un pájaro, tu voz'; l.append(e); }
    const b2 = $('banco2'); if (b2) paintBanco(b2, banco);
    for (const s of mias) { const c = document.createElement('span'); c.className = 'sndc'; const b = document.createElement('button'); b.textContent = s.n; b.dataset.smp = s.id; b.draggable = true; b.addEventListener('click', () => window.__addSmp(s.id)); const x = document.createElement('button'); x.className = 'sndx'; x.textContent = '×'; x.setAttribute('aria-label', 'Borrar ' + s.n); x.addEventListener('click', () => { if (F.some((f) => f.smp === s.id)) return toast(s.n, 'lo usa una figura: quítala primero', 1); SMPL = SMPL.filter((q) => q.id !== s.id); delete SMPA[s.id]; smpGuarda(); paintSnd(); }); c.append(b, x); l.append(c); } }""",
"""  function paintSnd() { const l = $('sndl'); if (!l) return; l.textContent = ''; const mias = SMPL.filter((s) => !s.o), banco = SMPL.filter((s) => s.o);
    if (!mias.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'graba lo que tengas cerca: la calle, un pájaro, tu voz. Queda aquí para usarlo en cualquier canción.'; l.append(e); }
    for (const s of mias) l.append(bancoFila(s));
    const b2 = $('banco2'); if (b2) paintBanco(b2, banco);
    if (window.__bibCuenta) window.__bibCuenta(mias.length, banco.length); if (window.__bibRe) window.__bibRe(); }""")
rep(M, """  function paintBanco(el, banco) { el.textContent = ''; const h = document.createElement('div'); h.className = 'bnh'; const tt = document.createElement('span'); tt.textContent = 'BANCO 2 · DE CANCIONES'; const tr = document.createElement('button'); tr.className = 'bnt'; tr.textContent = '↓ TRAER SONIDOS'; tr.title = 'trae los sonidos de un paquete del Traductor (sin agregar la canción)'; tr.addEventListener('click', () => window.__pqSolo()); h.append(tt, tr); el.append(h);
    if (!banco.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'trae un paquete del Traductor: sus golpes y compases quedan aquí para escucharlos uno por uno'; el.append(e); return; }
    const fl = document.createElement('div'); fl.className = 'bnfl'; for (const [k, t] of [['todo', 'TODO'], ['golpe', 'GOLPES'], ['compas', 'COMPASES']]) { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', BANCOT === k ? 'true' : 'false'); b.addEventListener('click', () => { BANCOT = k; paintSnd(); }); fl.append(b); } el.append(fl);
    const orden = [...new Set(banco.map((s) => s.o))];
    for (const o of orden) { const de = banco.filter((s) => s.o === o), ve = de.filter((s) => BANCOT === 'todo' || s.k === BANCOT); const g = document.createElement('div'); g.className = 'bng'; const ab = BANCOA === o;""",
"""  function paintBanco(el, banco) { el.textContent = ''; const h = document.createElement('div'); h.className = 'bnh'; const tr = document.createElement('button'); tr.className = 'bnt'; tr.textContent = '↓ IMPORTAR DEL TRADUCTOR'; tr.title = 'trae un paquete del Traductor: eliges si solo sus sonidos o también la canción'; tr.addEventListener('click', () => pqElegir(null)); h.append(tr); el.append(h);
    if (!banco.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'trae un paquete del Traductor: sus golpes y compases quedan aquí, por canción, para escucharlos uno por uno'; el.append(e); return; }
    const fl = document.createElement('div'); fl.className = 'bnfl'; for (const [k, t] of [['todo', 'TODO'], ['golpe', 'GOLPES'], ['compas', 'COMPASES'], ['fav', '★']]) { const b = document.createElement('button'); b.textContent = t; if (k === 'fav') b.setAttribute('aria-label', 'Solo favoritos'); b.setAttribute('aria-pressed', BANCOT === k ? 'true' : 'false'); b.addEventListener('click', () => { BANCOT = k; paintSnd(); }); fl.append(b); } el.append(fl);
    if (BANCOT === 'fav') { const fv = banco.filter((s) => s.fav); if (!fv.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'toca ☆ en los sonidos que te gusten: aquí quedan juntos, de todas las canciones'; el.append(e); } for (const s of fv) el.append(bancoFila(s, true)); return; }
    const orden = [...new Set(banco.map((s) => s.o))];
    for (const o of orden) { const de = banco.filter((s) => s.o === o), ve = de.filter((s) => BANCOT === 'todo' || s.k === BANCOT); const g = document.createElement('div'); g.className = 'bng'; const ab = BANCOA === o;""")
rep(M, """for (const s of rs) g.append(bancoFila(s)); } }
      el.append(g); } }""", """for (const s of rs) g.append(bancoFila(s)); }
        const qx = document.createElement('button'); qx.className = 'bnq'; qx.textContent = 'QUITAR ESTA CANCIÓN DE LA BIBLIOTECA'; qx.addEventListener('click', () => { if (qx.dataset.ok !== '1') { qx.dataset.ok = '1'; qx.textContent = '¿SEGURO? TOCA OTRA VEZ'; setTimeout(() => { if (qx.isConnected) { qx.dataset.ok = ''; qx.textContent = 'QUITAR ESTA CANCIÓN DE LA BIBLIOTECA'; } }, 3000); return; }
          const usa = new Set(F.map((f) => f.smp)), van = de.filter((s) => !usa.has(s.id)); if (ESCU && van.some((s) => s.id === ESCU.id)) escuchaPara(); SMPL = SMPL.filter((s) => !van.includes(s)); for (const s of van) { delete SMPA[s.id]; delete SMPR[s.id]; } smpGuarda(); paintSnd(); toast(o, van.length + ' sonidos quitados' + (van.length < de.length ? ' · ' + (de.length - van.length) + ' siguen porque los usa una figura' : ''), 1); }); g.append(qx); }
      el.append(g); } }""")

# 3. un solo IMPORTAR que pregunta
rep(M, """function pqArchivo(file, solo) { if (!file) return; toast(solo ? 'BANCO 2' : 'IMPORTAR', 'leyendo el paquete…', 1); file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) return pqImportar(o, solo);""",
       """function pqArchivo(file, solo) { if (!file) return; toast('IMPORTAR', 'leyendo el paquete…', 1); file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) return solo === null || solo === undefined ? pqPregunta(o) : pqImportar(o, solo);""")
rep(M, """  let PQSOLO = false; function pqElegir(solo) { PQSOLO = !!solo;""",
       """  function pqPregunta(o) { const v = $('pqask'); if (v) v.remove(); const c = o.cancion, ns = (Array.isArray(o.instrumentos) ? o.instrumentos : []).filter((q) => q && typeof q.b === 'string').length, ne = c.esc.length;
    const w = document.createElement('div'); w.id = 'pqask'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Qué traer del paquete');
    w.innerHTML = '<div class="pqa"><span>IMPORTAR DEL TRADUCTOR</span><b></b><i></i><button data-v="s">SOLO SONIDOS</button><small>quedan en CANCIONES para escucharlos y elegir</small><button data-v="c">SONIDOS + CANCIÓN</button><small>además agrega la canción al set, sin borrar nada</small><button data-v="x" class="pqx">CANCELAR</button></div>';
    w.querySelector('b').textContent = String(c.n || 'CANCIÓN').toUpperCase(); w.querySelector('i').textContent = ns + ' sonidos · ' + ne + ' escenas';
    const fin = (vv) => { w.remove(); if (vv === 's') { if (pqImportar(o, true) !== null && window.__bibAbre) window.__bibAbre('canciones'); } else if (vv === 'c') pqImportar(o, false); };
    w.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) fin(b.dataset.v); else if (e.target === w) fin('x'); });
    w.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') fin('x'); });
    document.body.append(w); w.querySelector('button').focus(); }
  window.__pqPregunta = pqPregunta;
  let PQSOLO = false; function pqElegir(solo) { PQSOLO = solo;""")
rep(M, """x.textContent = '↓ IMPORTAR CANCIÓN'; x.title = 'agrega una canción desde un paquete (.json) sin borrar nada'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); pqElegir(); });""",
       """x.textContent = '↓ IMPORTAR DEL TRADUCTOR'; x.title = 'trae un paquete del Traductor: eliges si solo sus sonidos o también la canción'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); pqElegir(null); });""")
rep(M, """e.preventDefault(); pqArchivo(fl); });""", """e.preventDefault(); pqArchivo(fl, null); });""")
# 4. arrastrar desde cualquier fila
rep(M, """const b = e.target.closest && e.target.closest('.mb, #sndl .sndc button:first-child'); if (!b) return; const id = b.closest('.sndc') ? '#' + b.dataset.smp : b.dataset.t;""",
       """const b = e.target.closest && e.target.closest('.mb, .bnn[data-smp]'); if (!b) return; const id = b.dataset.smp ? '#' + b.dataset.smp : b.dataset.t;""")
# 5. sonidos que llegan: el mensaje habla de CANCIONES
rep(M, """toast('BANCO 2', nuevos ? nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' de ' + String(c.n || 'la canción').toUpperCase() + ': tócalos con ▶ y sube con +' : (ya ? 'ya tenías estos sonidos' : 'no trae sonidos'), 1);""",
       """toast('SONIDOS', nuevos ? nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' de ' + String(c.n || 'la canción').toUpperCase() + ' en CANCIONES: tócalos con ▶ y sube con + LIENZO' : (ya ? 'ya tenías estos sonidos' : 'no trae sonidos'), 1);""")

# 6. estilos
s = open(H).read(); s = s.replace('#banco2 .bn', '#masg .bn').replace('#banco2 .sndx', '#masg .bnf .sndx').replace('#banco2 .snde', '#masg .snde'); open(H, 'w').write(s)
rep(H, "#sndl{display:flex;flex-wrap:wrap;gap:4px}", "#sndl{display:flex;flex-direction:column;gap:4px}")
rep(H, "#banco2{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--line);padding-top:7px;margin-top:3px}",
"""#banco2,#bres{display:flex;flex-direction:column;gap:4px}
#masg [hidden]{display:none!important}
#biblz{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0}
#snd,#banco2,#bres{flex:1;min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
#snd::-webkit-scrollbar,#banco2::-webkit-scrollbar,#bres::-webkit-scrollbar{width:3px}
#snd::-webkit-scrollbar-thumb,#banco2::-webkit-scrollbar-thumb,#bres::-webkit-scrollbar-thumb{background:var(--line)}
#masg .bt3{display:flex;border:1px solid var(--line)}
#masg .bt3 button{flex:1;height:32px;display:flex;align-items:center;justify-content:center;gap:5px;font-size:9.5px;letter-spacing:.12em;color:var(--mute)}
#masg .bt3 button+button{border-left:1px solid var(--line)}
#masg .bt3 button i{font-style:normal;font-size:8px;color:var(--mute)}
#masg .bt3 button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
#masg .bt3 button[aria-pressed=true] i{color:var(--bg);opacity:.6}
#masg .bnn i{font-style:normal;font-size:7.5px;letter-spacing:.1em;color:var(--mute);margin-left:6px}
#masg .bnn{cursor:grab}
#masg .bnv{flex:none;width:28px;color:var(--mute);border-left:1px solid var(--line);font-size:11px}
#masg .bnv[aria-pressed=true]{color:var(--hot)}
#masg .bnq{margin-top:4px;height:28px;border:1px solid var(--line);color:var(--mute);font-size:8.5px;letter-spacing:.1em}
#pqask{position:fixed;inset:0;z-index:50;background:rgba(11,11,10,.82);display:flex;align-items:center;justify-content:center;padding:20px}
#pqask .pqa{width:100%;max-width:340px;display:flex;flex-direction:column;gap:6px;padding:18px;background:var(--bg);border:1px solid var(--line)}
#pqask .pqa span{font-size:8px;letter-spacing:.16em;color:var(--mute)}
#pqask .pqa b{font-weight:400;font-size:13px;letter-spacing:.08em;color:var(--ink);margin-top:4px}
#pqask .pqa i{font-style:normal;font-size:9.5px;color:var(--mute);margin-bottom:10px}
#pqask .pqa button{height:40px;border:1px solid var(--ink);color:var(--ink);font-size:10px;letter-spacing:.12em}
#pqask .pqa button[data-v=s]{background:var(--ink);color:var(--bg)}
#pqask .pqa small{font-size:9px;color:var(--mute);margin-bottom:6px}
#pqask .pqa .pqx{border-color:var(--line);color:var(--mute);height:32px;margin-top:4px}""")

rep(H, "#masg [hidden]{display:none!important}", "#masg [hidden]{display:none!important}\n.app:not(.est) #masg{max-height:100%}\n.app:not(.est) #masg #biblz{min-height:min(320px,60%)}")
