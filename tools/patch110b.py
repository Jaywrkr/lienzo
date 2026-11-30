import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
R("    const cur = MODO === 'tocar' ? null : barrioCam(); let sig = (cur ? cur.id : '') + MODO + MZ.a + MZ.b + BAR.map((b) => b.id).join('');",
"""    if (app.classList.contains('cel')) return paintSetCel(el, forzar);
    el.classList.remove('celp'); const cur = MODO === 'tocar' ? null : barrioCam(); let sig = (cur ? cur.id : '') + MODO + VISTA + MZ.a + MZ.b + BAR.map((b) => b.id).join('');""")
R("  function setNombre(id) {",
r"""  /* celular: una sola línea para cambiar de canción ◀ ▶ y + para crear otra; el set completo se ve en la compu */
  function paintSetCel(el, forzar) { el.classList.add('celp'); const cur = barrioCam(), i = cur ? BAR.indexOf(cur) : -1, sig = 'cel' + (cur ? cur.id + cur.n + cur.key + cur.maj + cur.su : '') + BAR.length + SETG;
    if (!forzar && el.dataset.sig === sig) return; el.dataset.sig = sig; el.textContent = '';
    const fila = document.createElement('div'); fila.className = 'cpil'; const mv = (d) => { if (!BAR.length) return; const j = i < 0 ? 0 : (i + d + BAR.length) % BAR.length; camVuela(BAR[j]); setTimeout(() => paintSet(true), 450); };
    const pv = document.createElement('button'); pv.className = 'cpv'; pv.textContent = '◀'; pv.setAttribute('aria-label', 'Canción anterior'); pv.disabled = BAR.length < 2 && !!cur; pv.addEventListener('click', () => mv(-1));
    const mid = document.createElement('button'); mid.className = 'cpm'; if (cur) { const cm = camelot(cur), d = setDatos(cur); mid.innerHTML = '<i style="background:' + cm.col + '">' + cm.code + '</i><b></b><span>' + d.bpm + '</span>'; mid.querySelector('b').textContent = bNombre(cur); mid.setAttribute('aria-label', 'Canción ' + bNombre(cur) + ': toca para ver sus datos'); mid.addEventListener('click', () => { BSEL = cur.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); }); }
    else { mid.innerHTML = '<b>' + (BAR.length ? 'FUERA DE LAS CANCIONES' : 'SIN CANCIONES') + '</b><span>' + (BAR.length ? BAR.length + ' ▸' : '') + '</span>'; mid.addEventListener('click', () => mv(0)); }
    const nx = document.createElement('button'); nx.className = 'cpv'; nx.textContent = '▶'; nx.setAttribute('aria-label', 'Canción siguiente'); nx.disabled = BAR.length < 2 && !!cur; nx.addEventListener('click', () => mv(1));
    const nu = document.createElement('button'); nu.className = 'cpn'; nu.textContent = '+'; nu.setAttribute('aria-label', 'Nueva canción'); nu.setAttribute('aria-expanded', SETG);
    fila.append(pv, mid, nx, nu); el.append(fila);
    const g = document.createElement('div'); g.className = 'scg'; for (const k of ['vacia', ...ASUELOS]) { const x = document.createElement('button'); x.textContent = k === 'vacia' ? 'VACÍA' : SUELOS[k].n; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; setNueva(k); }); g.append(x); } for (const k of Object.keys(DEMOS)) { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '♫ ' + DEMOS[k].n + ' · ' + DEMOS[k].g; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; demoCrea(k); }); g.append(x); } g.classList.toggle('on', SETG); el.append(g);
    nu.addEventListener('click', () => { SETG = !SETG; paintSet(true); }); }
  function setNombre(id) {""")
P.write_text(s); print('ok')
