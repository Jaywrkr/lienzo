import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- 3 espacios
R("""const seg = document.createElement('div'); seg.id = 'uso'; seg.innerHTML = '<button data-u="crear">CREAR</button><button data-u="tocar">TOCAR</button>'; $('menu').before(seg); seg.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) mzModo(x.dataset.u); });
    const pintaSeg = () => seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.u === MODO)); pintaSeg(); const mzModo0 = mzModo; mzModo = (m) => { mzModo0(m); pintaSeg(); };
    setInterval(mzTick, 250); setTimeout(() => { if (MODO === 'tocar') { if (BAR.length) mzModo('tocar'); else MODO = 'crear'; } pintaSeg(); }, 0); }""",
"""const seg = document.createElement('div'); seg.id = 'uso'; seg.setAttribute('role', 'tablist'); seg.innerHTML = '<button data-u="estudio" role="tab" title="crear canciones: figuras, sonidos, pasos, escenas">ESTUDIO</button><button data-u="set" role="tab" title="tus canciones como set: rueda Camelot, orden y energía">SET</button><button data-u="cabina" role="tab" title="tocar en vivo: decks, mezcla y copiloto">CABINA</button>'; $('menu').before(seg); seg.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) vista(x.dataset.u); });
    pintaSeg = () => { seg.querySelectorAll('button').forEach((x) => { x.classList.toggle('on', x.dataset.u === VISTA); x.setAttribute('aria-selected', x.dataset.u === VISTA); }); const app = document.querySelector('.app'); app.classList.toggle('vset', VISTA === 'set'); app.classList.toggle('vest', VISTA === 'estudio'); }; pintaSeg(); const mzModo0 = mzModo; mzModo = (m) => { mzModo0(m); if (MODO === 'tocar') VISTA = 'cabina'; else if (VISTA === 'cabina') VISTA = 'estudio'; vistaGuarda(); pintaSeg(); };
    setInterval(mzTick, 250); setTimeout(() => { if (MODO === 'tocar') { if (BAR.length) mzModo('tocar'); else MODO = 'crear'; } if (VISTA === 'cabina' && MODO !== 'tocar') VISTA = 'estudio'; vista(VISTA, true); }, 0); }""")
# vista() helpers placed before the mixer block helper section (before "  /* ---------- CDJ:")
R("  /* ---------- CDJ: cada deck tiene su lista",
"""  /* ---------- TRES ESPACIOS: ESTUDIO (crear, celular y compu) · SET (el lienzo visto como set) · CABINA (tocar, solo compu) ---------- */
  let VISTA = 'estudio', pintaSeg = () => {}; try { const v = localStorage.getItem('lienzo-vista'); if (['estudio', 'set', 'cabina'].includes(v)) VISTA = v; } catch (e) {}
  const vistaGuarda = () => { try { localStorage.setItem('lienzo-vista', VISTA); } catch (e) {} };
  function vista(v, quieto) { const app = document.querySelector('.app'); if (app.classList.contains('cel') && v !== 'estudio') { if (!quieto) toast(v === 'set' ? 'SET' : 'CABINA', 'en la compu · aquí se crea', 1); v = 'estudio'; }
    if (v === 'cabina' && !BAR.length) { toast('CABINA', 'primero arma canciones en ESTUDIO', 1); v = VISTA === 'cabina' ? 'estudio' : VISTA; }
    const antes = VISTA; VISTA = v; vistaGuarda(); if (v === 'cabina') { if (MODO !== 'tocar') mzModo('tocar'); } else if (MODO === 'tocar') mzModo('crear'); VISTA = v; vistaGuarda(); pintaSeg();
    if (v === 'set' && antes !== 'set') { try { setVistaEntra(); } catch (e) {} } if (v !== 'set' && antes === 'set') { try { setVistaSale(); } catch (e) {} }
    try { paintSet(true); paintEsc(); } catch (e) {} if (!quieto && antes !== v) toast(v.toUpperCase(), v === 'estudio' ? 'creas la canción donde estás' : v === 'set' ? 'rueda Camelot · orden · energía' : 'deck A, deck B y la mezcla', 1); }
  /* ---------- CDJ: cada deck tiene su lista""")
R("$('mzx').addEventListener('click', () => mzModo('crear'));","$('mzx').addEventListener('click', () => vista('estudio'));")
R("<button id=\"mzx\">← CREAR</button>","<button id=\"mzx\">← ESTUDIO</button>")
# celular: siempre ESTUDIO
R("const on = matchMedia('(max-width: 600px)').matches && !full; app.classList.toggle('cel', on);","const on = matchMedia('(max-width: 600px)').matches && !full; app.classList.toggle('cel', on); if (on && typeof VISTA !== 'undefined' && VISTA !== 'estudio') { try { vista('estudio', true); } catch (e) {} }")
P.write_text(s); print('ok')
