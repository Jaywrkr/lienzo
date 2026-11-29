import re, pathlib
P = pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s = P.read_text()
DEMO = r'''
  /* ---------- DOS CANCIONES DE CLUB: armadas a mano, nota por nota. Cada una trae 8 escenas (intro → salida) y la cadena las pasa cada 16 compases ---------- */
  // figura: [tipo, variante, tamaño, giro, volumen, x, y (fracción del radio), pasos ('|' separa vueltas), frase, efecto]
  const DEMOS = {
    berlin: { n: 'BERLÍN 132', su: 'techno', key: -4, maj: false, f: {
      k: ['ktechno', 13, 5, 0, 1, 0, .55, '0 4 8 12'],
      ru: ['krumble', 14, 5, 0, .55, -.3, .7, '2 6 10 14'],
      sb: ['sub', 16, 5, 0, .5, .3, .72, '3 7 11 15|3 7 11 14 15'],
      oh: ['tr909', 2, 5, 0, .5, .45, -.2, '2 6 10 14'],
      ch: ['tr909', 1, 5, 0, .28, .6, .05, '0 1 3 4 5 7 8 9 11 12 13 15'],
      rd: ['ride', 7, 5, 0, .26, .7, -.45, '0 2 4 6 8 10 12 14'],
      cl: ['palmada', 6, 5, 0, .62, -.1, .15, '4 12'],
      rm: ['rimshot', 9, 5, 0, .4, -.55, -.1, '3 10 13|3 7 10 13|3 10 13|3 10 11 14', 4],
      tm: ['tom', 5, 5, 0, .35, -.6, .3, '6 14|6 9 14', 2],
      ac: ['acido', 3, 5, 0, .7, .1, -.15],
      st: ['stab', 3, 5, 0, .42, -.35, -.5, '3 11|3 11 14', 2, 'eco'],
      dr: ['drone', 3, 5, 0, .35, .05, .85],
      rs: ['ruido', 7, 5, 0, .5, -.2, -.75, '0', 4],
      im: ['impacto', 0, 5, 0, .6, .35, .35, '0||||||||', 8],
      vz: ['voz', 15, 5, 0, .3, .5, -.7, '7|||15', 4, 'eco'] },
      esc: ['k ch rm dr', 'k ru ch oh rm cl dr', 'k ru oh ch cl rm st rs', 'k ru sb oh ch cl rm ac st im', 'k ru sb oh ch rd cl rm tm ac st', 'dr st ac vz rs', 'k ru sb oh ch rd cl rm tm ac st im vz', 'k ru ch rm dr'] },
    melodico: { n: 'MELÓDICO 122', su: 'melodico', key: 3, maj: false, f: {
      k: ['khouse', 9, 5, 0, 1, 0, .55, '0 4 8 12'],
      bs: ['moog', 4, 5, 0, .62, -.25, .72, '1 2 3 5 6 7 9 10 11 13 14 15'],
      oh: ['tr909', 2, 5, 0, .45, .45, -.15, '2 6 10 14'],
      sh: ['shaker', 10, 5, 0, .26, .62, .1, '0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'],
      cl: ['palmada', 5, 5, 0, .58, -.05, .2, '4 12'],
      sn: ['chasquido', 11, 5, 0, .3, -.6, .1, '7 15|7 13 15', 2],
      cg: ['conga', 6, 5, 0, .36, -.55, -.25, '3 6 11 14|3 6 10 14', 2],
      ar: ['arpegiador', 4, 5, 0, .4, .3, -.4, '0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15'],
      pd: ['pad', 6, 5, 0, .42, -.3, -.55, '0'],
      ld: ['prophet', 5, 5, 0, .45, .05, -.7, '0 3 6 10 13|0 3 6 10|0 3 6 10 13|0 3 8 11 14', 4, 'eco'],
      bl: ['dx7', 5, 5, 0, .3, .62, -.5, '7 15', 1, 'sala'],
      cu: ['cuerdas', 7, 5, 0, .4, -.1, -.35, '0'],
      vc: ['vocoder', 6, 5, 0, .3, .25, -.8, '0|8', 2],
      rs: ['riser', 17, 5, 0, .45, -.45, .4, '0', 4],
      im: ['impacto', 16, 5, 0, .55, .4, .35, '0||||||||', 8],
      rd: ['ride', 12, 5, 0, .22, .72, .3, '2 6 10 14'] },
      esc: ['k sh sn cg', 'k bs oh sh cl sn cg', 'k bs oh sh cl ar pd rs', 'k bs oh sh cl sn ar pd ld im', 'k bs oh sh cl sn cg ar pd ld bl rd', 'pd cu vc ar bl rs', 'k bs oh sh cl sn cg ar pd ld bl rd im', 'k sh sn cg pd'] },
  };
  const demoEd = (t) => { const rows = {}; String(t).split('|').forEach((r, v) => { const o = {}; for (const q of r.trim().split(/\s+/)) if (q !== '' && +q >= 0 && +q < 16) o[+q] = 1; rows[v] = o; }); return { rows, all: true }; };
  function demoFig(b, q) { const [ty, v, s, r, vol, fx0, fy0, pasos, fr, fx] = q, rr = b.r * .7, o = { ty, v, s, r, vol, fx: fx || '', mu: false, col: null, fr: fr || 1, rx: +(fx0 * rr).toFixed(1), ry: +(fy0 * rr).toFixed(1) }; o.x = c01((b.x + o.rx - A.x) / A.w); o.y = c01((b.y + o.ry - A.y) / A.h); if (pasos !== undefined && samp({ ty })) { const e = demoEd(pasos); const n = Object.keys(e.rows).length; o.fr = [1, 2, 4, 8].includes(n) ? n : o.fr; o.ed = e; } return o; }
  function demoCrea(k, en) { const d = DEMOS[k]; if (!d) return null; if (BAR.length >= MAXB) { toast('SET', 'máximo ' + MAXB + ' canciones', 1); return null; }
    const b = setNueva(d.su, { n: d.n, key: d.key, maj: d.maj, figs: [], en }); if (!b) return null;
    setTimeout(() => { const z = b.id, a = escArr(z); d.esc.forEach((lst, i) => { a[i] = { mo: MOT, su: d.su, z, F: lst.split(' ').filter((x) => d.f[x]).slice(0, MAXF).map((x) => demoFig(b, d.f[x])), D: [] }; }); escGuarda(); BCAM = b; escApply(0, z); CAD = 16; cadBar = -1; try { localStorage.setItem('lienzo-cadena', '16'); } catch (e) {} paintEsc(); paintSet(true); toast(d.n, 'toca ▶ · 8 escenas, cambia sola cada 16 compases', 1); }, 470);
    return b; }
'''
anchor = "  let SETG = false, SETO = false;"
assert s.count(anchor) == 1; s = s.replace(anchor, DEMO + anchor, 1)
old = "for (const k of ['vacia', ...ASUELOS]) { const x = document.createElement('button'); x.textContent = k === 'vacia' ? 'VACÍA' : SUELOS[k].n; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); setNueva(k); }); g.append(x); }"
assert s.count(old) == 1
new = old + " for (const k of Object.keys(DEMOS)) { const x = document.createElement('button'); x.className = 'demo'; x.textContent = '♫ ' + DEMOS[k].n; x.title = 'canción de club ya armada: 8 escenas'; x.addEventListener('click', (e) => { e.stopPropagation(); SETG = false; g.classList.remove('on'); demoCrea(k); }); g.append(x); }"
s = s.replace(old, new, 1)
a2 = "    addFig: (ty) => { add(ty); return F.length; },"
assert s.count(a2) == 1
s = s.replace(a2, a2 + " demo: (k) => { const b = demoCrea(k); return b ? b.id : null; }, demos: () => Object.keys(DEMOS), escDe: (z) => (ESCZ[z] || []).map((q) => (q ? q.F.length : 0)), cad: (n) => { if (n !== undefined) { CAD = n; cadBar = -1; } return CAD; },", 1)
P.write_text(s); print('ok')
