"""v127: BANCO 2. Los sonidos de las canciones traducidas (golpes y compases) quedan agrupados por canción;
cada uno se escucha solo (▶) y se sube al Lienzo (+). Un paquete se puede traer solo por sus sonidos."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'; H = 'src/page.html'
# 1. importar: guarda de qué canción viene cada sonido, si es golpe o compás y qué es; opción de traer solo los sonidos
rep(M, "function pqImportar(o) { if (!pqEs(o)) { toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); return null; } if (BAR.length >= MAXB) {",
       "function pqImportar(o, solo) { if (!pqEs(o)) { toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); return null; } if (!solo && BAR.length >= MAXB) {")
rep(M, "SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now() }, q.c ?",
       "SMPL.unshift(Object.assign({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now(), o: String(q.o || c.n || 'CANCIÓN').toUpperCase().slice(0, 30), k: q.k === 'compas' ? 'compas' : 'golpe', rol: String(q.rol || '').toLowerCase().slice(0, 10) }, q.c ?")
rep(M, "    if (nuevos) { smpGuarda(); paintSnd(); }\n    const f = {};",
       "    if (nuevos) { BANCOA = String(c.n || '').toUpperCase().slice(0, 30); smpGuarda(); paintSnd(); }\n    if (solo) { toast('BANCO 2', nuevos ? nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' de ' + String(c.n || 'la canción').toUpperCase() + ': tócalos con ▶ y sube con +' : (ya ? 'ya tenías estos sonidos' : 'no trae sonidos'), 1); return nuevos; }\n    const f = {};")
rep(M, "function pqArchivo(file) { if (!file) return; file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) return pqImportar(o);",
       "function pqArchivo(file, solo) { if (!file) return; toast(solo ? 'BANCO 2' : 'IMPORTAR', 'leyendo el paquete…', 1); file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) return pqImportar(o, solo);")
rep(M, "function pqElegir() { let i = $('pqfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'pqfile'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); i.addEventListener('change', () => { const f = i.files && i.files[0]; i.value = ''; pqArchivo(f); }); } i.click(); }",
       "let PQSOLO = false; function pqElegir(solo) { PQSOLO = !!solo; let i = $('pqfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'pqfile'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); i.addEventListener('change', () => { const f = i.files && i.files[0]; i.value = ''; pqArchivo(f, PQSOLO); }); } i.click(); }\n  window.__pqSolo = () => pqElegir(true);")
# 2. lista: MIS GRABACIONES arriba; BANCO 2 por canción, con filtro golpes/compases, ▶ escuchar solo, + al Lienzo, × borrar
rep(M, """  function paintSnd() { const l = $('sndl'); if (!l) return; l.textContent = ''; if (!SMPL.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'graba lo que tengas cerca: la calle, un pájaro, tu voz'; l.append(e); return; }
    for (const s of SMPL) {""", """  let BANCOA = null, BANCOT = 'todo', ESCU = null; const BANCOX = new Set();
  const ROLN = { kick: 'KICK', clap: 'CLAP', hats: 'HATS', perc: 'PERCUSIÓN', bateria: 'BATERÍA', bajo: 'BAJO', musica: 'MÚSICA', voz: 'VOZ' }, ROLO = ['kick', 'clap', 'hats', 'perc', 'bateria', 'bajo', 'musica', 'voz', ''];
  function escuchaPara() { if (!ESCU) return; try { ESCU.src.stop(); } catch (e) {} const id = ESCU.id; ESCU = null; document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'false'); b.textContent = '▶'; } }); }
  async function escucha(id) { const era = ESCU && ESCU.id; escuchaPara(); if (era === id) return; const e = smpE(id); if (!e) return; try { if (!ctx) await initAudio(); if (ctx.state !== 'running') await ctx.resume(); } catch (er) { return toast('ESCUCHAR', 'el audio no arrancó: toca otra vez', 1); }
    const L = smpArr(id); if (!L || !L.length) return toast('ESCUCHAR', 'no se pudo leer ese sonido', 1); const R = SMPR[id] || L, buf = ctx.createBuffer(2, L.length, 44100); buf.copyToChannel(L, 0); buf.copyToChannel(R.length === L.length ? R : L, 1);
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.loop = e.k === 'compas'; g.gain.value = .8; src.connect(g); g.connect(ctx.destination); src.start(); src.onended = () => { if (ESCU && ESCU.src === src) escuchaPara(); }; ESCU = { id, src };
    document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'true'); b.textContent = '■'; } }); }
  window.__escucha = escucha;
  function bancoFila(s) { const c = document.createElement('div'); c.className = 'bnf'; const p = document.createElement('button'); p.className = 'bnp'; p.dataset.esc = s.id; const on = ESCU && ESCU.id === s.id; p.textContent = on ? '■' : '▶'; p.setAttribute('aria-pressed', on ? 'true' : 'false'); p.setAttribute('aria-label', 'Escuchar ' + s.n + ' solo'); p.addEventListener('click', () => escucha(s.id));
    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; const t = document.createElement('i'); t.textContent = s.k === 'compas' ? 'COMPÁS' : 'GOLPE'; n.append(t);
    const a = document.createElement('button'); a.className = 'bna'; a.textContent = '+ LIENZO'; a.title = 'subir este sonido al Lienzo como figura'; a.addEventListener('click', () => { escuchaPara(); window.__addSmp(s.id); toast(s.n, 'en el Lienzo: muévelo y ajústalo como cualquier figura', 1); });
    const x = document.createElement('button'); x.className = 'sndx'; x.textContent = '×'; x.setAttribute('aria-label', 'Borrar ' + s.n); x.addEventListener('click', () => { if (F.some((f) => f.smp === s.id)) return toast(s.n, 'lo usa una figura: quítala primero', 1); if (ESCU && ESCU.id === s.id) escuchaPara(); SMPL = SMPL.filter((q) => q.id !== s.id); delete SMPA[s.id]; delete SMPR[s.id]; smpGuarda(); paintSnd(); });
    c.append(p, n, a, x); return c; }
  function paintSnd() { const l = $('sndl'); if (!l) return; l.textContent = ''; const mias = SMPL.filter((s) => !s.o), banco = SMPL.filter((s) => s.o);
    if (!mias.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'graba lo que tengas cerca: la calle, un pájaro, tu voz'; l.append(e); }
    const b2 = $('banco2'); if (b2) paintBanco(b2, banco);
    for (const s of mias) {""")
# 3. el banco (va debajo de MIS SONIDOS)
rep(M, "  /* ESTUDIO (compu ancha): biblioteca a la izquierda,",
       """  function paintBanco(el, banco) { el.textContent = ''; const h = document.createElement('div'); h.className = 'bnh'; const tt = document.createElement('span'); tt.textContent = 'BANCO 2 · DE CANCIONES'; const tr = document.createElement('button'); tr.className = 'bnt'; tr.textContent = '↓ TRAER SONIDOS'; tr.title = 'trae los sonidos de un paquete del Traductor (sin agregar la canción)'; tr.addEventListener('click', () => window.__pqSolo()); h.append(tt, tr); el.append(h);
    if (!banco.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'trae un paquete del Traductor: sus golpes y compases quedan aquí para escucharlos uno por uno'; el.append(e); return; }
    const fl = document.createElement('div'); fl.className = 'bnfl'; for (const [k, t] of [['todo', 'TODO'], ['golpe', 'GOLPES'], ['compas', 'COMPASES']]) { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', BANCOT === k ? 'true' : 'false'); b.addEventListener('click', () => { BANCOT = k; paintSnd(); }); fl.append(b); } el.append(fl);
    const orden = [...new Set(banco.map((s) => s.o))]; if (BANCOA === null) BANCOA = orden[0];
    for (const o of orden) { const de = banco.filter((s) => s.o === o), ve = de.filter((s) => BANCOT === 'todo' || s.k === BANCOT); const g = document.createElement('div'); g.className = 'bng'; const ab = BANCOA === o;
      const gh = document.createElement('button'); gh.className = 'bngh'; gh.setAttribute('aria-expanded', ab ? 'true' : 'false'); gh.innerHTML = '<b></b><span></span>'; gh.firstChild.textContent = (ab ? '▾ ' : '▸ ') + o; gh.lastChild.textContent = de.length; gh.addEventListener('click', () => { BANCOA = ab ? '' : o; paintSnd(); }); g.append(gh);
      if (ab) { if (!ve.length) { const e = document.createElement('span'); e.className = 'snde'; e.textContent = 'nada de este tipo en esta canción'; g.append(e); }
        for (const r of ROLO) { const rs = ve.filter((s) => (ROLN[s.rol] ? s.rol : '') === r); if (!rs.length) continue; const rl = document.createElement('div'); rl.className = 'bnr'; rl.textContent = ROLN[r] || 'OTROS'; g.append(rl); for (const s of rs) g.append(bancoFila(s)); } }
      el.append(g); } }
  /* ESTUDIO (compu ancha): biblioteca a la izquierda,""")
rep(M, "<div id=\"sndl\"></div>';", "<div id=\"sndl\"></div><div id=\"banco2\"></div>';")
# 4. un compás del track sube como figura que suena una vez por compás, tal cual
rep(M, "add('tuvoz'); const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id;",
       "add('tuvoz'); const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id; const se = smpE(id); if (se && se.k === 'compas') { f.ed = { rows: { 0: { 0: 1 } }, all: true }; f.fr = 1; }", 2)
# 5. estilos
rep(H, "#sndl .sndc .sndx{padding:0 6px;color:var(--mute);border-left:1px solid var(--line)}",
       """#sndl .sndc .sndx{padding:0 6px;color:var(--mute);border-left:1px solid var(--line)}
#banco2{display:flex;flex-direction:column;gap:4px;border-top:1px solid var(--line);padding-top:7px;margin-top:3px}
#banco2 .bnh{display:flex;align-items:center;gap:6px}
#banco2 .bnh span{font-size:8px;letter-spacing:.14em;color:var(--mute);white-space:nowrap}
#banco2 .bnt{margin-left:auto;height:28px;padding:0 8px;border:1px solid var(--ink);color:var(--ink);font-size:9.5px;letter-spacing:.08em;white-space:nowrap}
#banco2 .snde{font-size:9.5px;color:var(--mute);line-height:1.5}
#banco2 .bnfl{display:flex;gap:4px}
#banco2 .bnfl button{flex:1;height:26px;border:1px solid var(--line);color:var(--mute);font-size:9px;letter-spacing:.1em}
#banco2 .bnfl button[aria-pressed=true]{border-color:var(--ink);color:var(--ink)}
#banco2 .bng{display:flex;flex-direction:column;gap:3px}
#banco2 .bngh{display:flex;justify-content:space-between;align-items:center;height:30px;padding:0 8px;border:1px solid var(--line);font-size:9.5px;letter-spacing:.08em;color:var(--ink);text-align:left}
#banco2 .bngh b{font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#banco2 .bngh span{color:var(--mute);margin-left:8px}
#banco2 .bnr{font-size:8px;letter-spacing:.14em;color:var(--mute);padding:6px 0 1px}
#banco2 .bnf{display:flex;align-items:stretch;border:1px solid var(--line);min-height:30px}
#banco2 .bnp{width:32px;flex:none;color:var(--ink);font-size:10px;border-right:1px solid var(--line)}
#banco2 .bnp[aria-pressed=true]{background:var(--hot);color:var(--bg)}
#banco2 .bnn{flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:0 8px;font-size:9.5px;letter-spacing:.06em;overflow:hidden;white-space:nowrap}
#banco2 .bnn i{font-style:normal;font-size:7.5px;letter-spacing:.12em;color:var(--mute)}
#banco2 .bna{flex:none;padding:0 8px;font-size:9px;letter-spacing:.08em;color:var(--hot);border-left:1px solid var(--line)}
#banco2 .sndx{flex:none;padding:0 8px;color:var(--mute);border-left:1px solid var(--line)}""")

# ajustes después de probarlo: escuchar sin carreras, filas más limpias, grupos cerrados al abrir, orden natural
rep(M, "  function escuchaPara() { if (!ESCU) return; try { ESCU.src.stop(); } catch (e) {} const id = ESCU.id; ESCU = null; document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'false'); b.textContent = '▶'; } }); }\n  async function escucha(id) { const era = ESCU && ESCU.id; escuchaPara(); if (era === id) return; const e = smpE(id); if (!e) return; try { if (!ctx) await initAudio(); if (ctx.state !== 'running') await ctx.resume(); } catch (er) { return toast('ESCUCHAR', 'el audio no arrancó: toca otra vez', 1); }\n    const L = smpArr(id); if (!L || !L.length) return toast('ESCUCHAR', 'no se pudo leer ese sonido', 1); const R = SMPR[id] || L, buf = ctx.createBuffer(2, L.length, 44100); buf.copyToChannel(L, 0); buf.copyToChannel(R.length === L.length ? R : L, 1);\n    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.loop = e.k === 'compas'; g.gain.value = .8; src.connect(g); g.connect(ctx.destination); src.start(); src.onended = () => { if (ESCU && ESCU.src === src) escuchaPara(); }; ESCU = { id, src };\n    document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'true'); b.textContent = '■'; } }); }", "  function escuchaPara() { if (!ESCU) return; try { if (ESCU.src) ESCU.src.stop(); } catch (e) {} const id = ESCU.id; ESCU = null; document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'false'); b.textContent = '▶'; } }); }\n  async function escucha(id) { const era = ESCU && ESCU.id; escuchaPara(); if (era === id) return; const e = smpE(id); if (!e) return; const yo = { id, src: null }; ESCU = yo;\n    document.querySelectorAll('[data-esc]').forEach((b) => { if (b.dataset.esc === id) { b.setAttribute('aria-pressed', 'true'); b.textContent = '■'; } });\n    try { if (!ctx) await initAudio(); if (ctx.state !== 'running') await ctx.resume(); } catch (er) { if (ESCU === yo) escuchaPara(); return toast('ESCUCHAR', 'el audio no arrancó: toca otra vez', 1); }\n    if (ESCU !== yo) return; const L = smpArr(id); if (!L || !L.length) { escuchaPara(); return toast('ESCUCHAR', 'no se pudo leer ese sonido', 1); } const R = SMPR[id] || L, buf = ctx.createBuffer(2, L.length, 44100); buf.copyToChannel(L, 0); buf.copyToChannel(R.length === L.length ? R : L, 1);\n    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.loop = e.k === 'compas'; g.gain.value = .8; src.connect(g); g.connect(ctx.destination); src.start(); yo.src = src; src.onended = () => { if (ESCU === yo) escuchaPara(); }; }")
rep(M, "    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; const t = document.createElement('i'); t.textContent = s.k === 'compas' ? 'COMPÁS' : 'GOLPE'; n.append(t);", "    const n = document.createElement('span'); n.className = 'bnn'; n.textContent = s.n; n.title = s.n + (s.k === 'compas' ? ' · compás entero, suena tal cual' : ' · golpe suelto');")
rep(M, '    const orden = [...new Set(banco.map((s) => s.o))]; if (BANCOA === null) BANCOA = orden[0];', '    const orden = [...new Set(banco.map((s) => s.o))];')
rep(M, "        for (const r of ROLO) { const rs = ve.filter((s) => (ROLN[s.rol] ? s.rol : '') === r); if (!rs.length) continue; const rl = document.createElement('div'); rl.className = 'bnr'; rl.textContent = ROLN[r] || 'OTROS'; g.append(rl); for (const s of rs) g.append(bancoFila(s)); } }", "        for (const r of ROLO) { const rs = ve.filter((s) => (ROLN[s.rol] ? s.rol : '') === r).sort((a, b) => a.n.localeCompare(b.n, 'es', { numeric: true })); if (!rs.length) continue; const rl = document.createElement('div'); rl.className = 'bnr'; rl.textContent = ROLN[r] || 'OTROS'; g.append(rl); for (const s of rs) g.append(bancoFila(s)); } }")
rep(H, '#banco2 .bnh{display:flex;align-items:center;gap:6px}', '#banco2 .bnh{display:flex;flex-direction:column;align-items:stretch;gap:5px}')
rep(H, '#banco2 .bnt{margin-left:auto;height:28px;padding:0 8px;border:1px solid var(--ink);color:var(--ink);font-size:9.5px;letter-spacing:.08em;white-space:nowrap}', '#banco2 .bnt{height:30px;padding:0 8px;border:1px solid var(--ink);color:var(--ink);font-size:9.5px;letter-spacing:.08em;white-space:nowrap}')
rep(H, '#banco2 .bnn{flex:1;min-width:0;display:flex;align-items:center;gap:6px;padding:0 8px;font-size:9.5px;letter-spacing:.06em;overflow:hidden;white-space:nowrap}\n#banco2 .bnn i{font-style:normal;font-size:7.5px;letter-spacing:.12em;color:var(--mute)}\n#banco2 .bna{flex:none;padding:0 8px;font-size:9px;letter-spacing:.08em;color:var(--hot);border-left:1px solid var(--line)}', '#banco2 .bnn{flex:1;min-width:0;display:block;align-self:center;padding:0 8px;font-size:9.5px;letter-spacing:.06em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}\n#banco2 .bna{flex:none;padding:0 7px;font-size:9px;letter-spacing:.08em;color:var(--hot);border-left:1px solid var(--line)}')
