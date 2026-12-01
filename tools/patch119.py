"""v119 · Importar paquete: agrega una canción al set (sin borrar nada) e instala sus sonidos en MIS SONIDOS.
Uso: python3 tools/patch119.py && python3 build.py"""
import pathlib
P = pathlib.Path(__file__).parent.parent / 'src/main.js'
s = P.read_text()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)

# 1) una figura de paquete puede usar un sonido propio (tuvoz + id del sonido en la posición 11)
rep("const [ty, v, s, r, vol, fx0, fy0, pasos, fr, fx] = q, rr = b.r * .7, o = { ty, v, s, r, vol, fx: fx || '', mu: false, col: null, fr: fr || 1, rx: +(fx0 * rr).toFixed(1), ry: +(fy0 * rr).toFixed(1) };",
    "const [ty, v, s, r, vol, fx0, fy0, pasos, fr, fx, smp] = q, rr = b.r * .7, o = { ty, v, s, r, vol, fx: fx || '', mu: false, col: null, fr: fr || 1, rx: +(fx0 * rr).toFixed(1), ry: +(fy0 * rr).toFixed(1) }; if (ty === 'tuvoz' && smpOk(smp)) o.smp = smp;")

# 2) demoCrea → cancionCrea(d): la misma receta sirve para demos y para paquetes
rep("""  function demoCrea(k, en) { const d = DEMOS[k]; if (!d) return null; if (BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en }); if (!b) return null;
    setTimeout(() => histSuma(() => { const z = b.id, a = escArr(z); d.esc.forEach((lst, i) => { a[i] = { mo: MOT, su: d.su, z, n: ESCNOM[i], len: ESCLEN[i], F: lst.split(' ').filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x], x)), D: [] }; }); escGuarda(); BCAM = b; escApply(0, z); CAD = 16; cadBar = -1; try { localStorage.setItem('lienzo-cadena', '16'); } catch (e) {} paintEsc(); paintSet(true); toast(d.n, 'toca ▶ · intro → drop → salida, avanza sola', 1); }), 470);
    return b; }""",
"""  function demoCrea(k, en) { const d = DEMOS[k]; return d ? cancionCrea(d, en) : null; }
  function cancionCrea(d, en, msg) { if (BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en }); if (!b) return null;
    setTimeout(() => histSuma(() => { const z = b.id, a = escArr(z); d.esc.forEach((lst, i) => { if (i > 7) return; const L = Array.isArray(d.len) && [4, 8, 16, 32].includes(d.len[i]) ? d.len[i] : ESCLEN[i], N = Array.isArray(d.nom) && typeof d.nom[i] === 'string' && d.nom[i].trim() ? d.nom[i].trim().toUpperCase().slice(0, 14) : ESCNOM[i]; a[i] = { mo: MOT, su: d.su, z, n: N, len: L, F: String(lst).split(/\\s+/).filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x], x)), D: [] }; }); escGuarda(); BCAM = b; escApply(0, z); CAD = 16; cadBar = -1; try { localStorage.setItem('lienzo-cadena', '16'); } catch (e) {} paintEsc(); paintSet(true); toast(d.n, msg || 'toca ▶ · intro → drop → salida, avanza sola', 1); }), 470);
    return b; }
  /* ---------- PAQUETES: una canción de un set + sus sonidos. Importar SIEMPRE agrega: no borra ni cambia lo que ya está (formato en PAQUETE.md) ---------- */
  const pqEs = (o) => !!(o && o.formato === 'lienzo-paquete' && o.cancion && o.cancion.f && typeof o.cancion.f === 'object' && Array.isArray(o.cancion.esc));
  function pqImportar(o) { if (!pqEs(o)) { toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); return null; } if (BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const c = o.cancion; let nuevos = 0, ya = 0, sin = 0;
    for (const q of Array.isArray(o.instrumentos) ? o.instrumentos : []) { if (!q || !smpOk(q.id) || typeof q.b !== 'string' || q.b.length >= 400000) continue; if (SMPL.some((x) => x.id === q.id)) { ya++; continue; } if (SMPL.length >= 24) { sin++; continue; } SMPL.unshift({ id: q.id, n: String(q.n || 'SONIDO').toUpperCase().slice(0, 20), b: q.b, t: Date.now() }); nuevos++; }
    if (nuevos) { smpGuarda(); paintSnd(); }
    const f = {}; for (const k of Object.keys(c.f)) { const q = c.f[k]; if (/^[a-z0-9]{1,8}$/i.test(k) && Array.isArray(q) && TY.includes(q[0]) && (q[0] !== 'tuvoz' || SMPL.some((x) => x.id === q[10]))) f[k] = q; }
    const d = { n: String(c.n || 'IMPORTADA').toUpperCase().slice(0, 20), su: SUELOS[c.su] ? c.su : 'minimal', key: TONOS.some((t) => t[1] === c.key) ? c.key : 0, maj: !!c.maj, f, esc: c.esc.slice(0, 8), nom: c.nom, len: c.len };
    const partes = ['agregada al set']; if (nuevos) partes.push(nuevos + ' sonido' + (nuevos > 1 ? 's' : '') + ' nuevo' + (nuevos > 1 ? 's' : '') + ' en MIS SONIDOS'); if (ya) partes.push(ya + ' ya estaba' + (ya > 1 ? 'n' : '')); if (sin) partes.push(sin + ' sin lugar: borra sonidos');
    return cancionCrea(d, undefined, partes.join(' · ')); }
  function pqArchivo(file) { if (!file) return; file.text().then((t) => { let o; try { o = JSON.parse(t); } catch (e) { return toast('IMPORTAR', 'no se pudo leer ese archivo', 1); } if (pqEs(o)) return pqImportar(o); if (o && Array.isArray(o.F)) return toast('IMPORTAR', 'ese es un lienzo completo: ábrelo desde MIS CANCIONES', 1); toast('IMPORTAR', 'ese archivo no es un paquete de canción', 1); }); }
  function pqElegir() { let i = $('pqfile'); if (!i) { i = document.createElement('input'); i.type = 'file'; i.id = 'pqfile'; i.accept = '.json,application/json'; i.hidden = true; document.body.append(i); i.addEventListener('change', () => { const f = i.files && i.files[0]; i.value = ''; pqArchivo(f); }); } i.click(); }
  const pqBoton = (g) => { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '↓ IMPORTAR CANCIÓN'; x.title = 'agrega una canción desde un paquete (.json) sin borrar nada'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); pqElegir(); }); g.prepend(x); };
  document.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
  document.addEventListener('drop', (e) => { const fl = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (!fl || !/\\.json$/i.test(fl.name)) return; e.preventDefault(); pqArchivo(fl); });""")

# 3) botón en NUEVA CANCIÓN (compu y celular)
rep("x.title = 'canción de club ya armada: 8 escenas'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); demoCrea(k); }); g.append(x); } g.classList.toggle('on', SETG); el.append(g);",
    "x.title = 'canción de club ya armada: 8 escenas'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); demoCrea(k); }); g.append(x); } pqBoton(g); g.classList.toggle('on', SETG); el.append(g);")
rep("x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; demoCrea(k); }); g.append(x); } g.classList.toggle('on', SETG); el.append(g);",
    "x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; demoCrea(k); }); g.append(x); } pqBoton(g); g.classList.toggle('on', SETG); el.append(g);")

# 4) SUBIR ARCHIVO en MIS CANCIONES: si es un paquete, agrega en vez de reemplazar
rep("try { lzApply(JSON.parse(await f.text())); $('misp').classList.remove('on'); }",
    "try { const o = JSON.parse(await f.text()); if (pqEs(o)) pqImportar(o); else lzApply(o); $('misp').classList.remove('on'); }")

# 5) gancho de prueba
rep("demos: () => Object.keys(DEMOS),", "demos: () => Object.keys(DEMOS), pq: (o) => { const b = pqImportar(o); return b ? b.id : null; },")
P.write_text(s)
print('ok')
