"""v101: RADIOGRAFÍA de la canción donde estás — choques de frecuencia (bandas críticas), tensión (rugosidad Plomp-Levelt),
ritmo (entropía de intervalos + síncopa) y cambio entre compases, balance graves/medios/agudos; con arreglos de un toque."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


RXC = r"""
  /* ---------- RADIOGRAFÍA: mide la canción donde estás y dice qué arreglar ---------- */
  const RXB = [20, 100, 200, 300, 400, 510, 630, 770, 920, 1080, 1270, 1480, 1720, 2000, 2320, 2700, 3150, 3700, 4400, 5300, 6400, 7700, 9500, 12000, 15500]; // 24 bandas críticas (Bark)
  const RXW = [0, -4, -3, -4, -2, -4, -3, -4, -1, -4, -3, -4, -2, -4, -3, -4]; // peso métrico de cada paso (Longuet-Higgins y Lee)
  const RX = { on: false, sp: null, res: null, cl: [] };
  const rxHz = (k) => { const c = Math.sqrt(RXB[k] * RXB[k + 1]); return c >= 1000 ? (c / 1000).toFixed(1) + ' kHz' : Math.round(c / 10) * 10 + ' Hz'; };
  const rxNom = (f) => LBL[f.ty] + ' ' + idOf(f);
  const rxCorto = (f) => KICKS.has(f.ty) || FPER.has(f.ty) || CLAPS.has(f.ty);
  const rxPL = (f1, f2) => { const fm = Math.min(f1, f2), s0 = .24 / (.0207 * fm + 18.96), d = Math.abs(f2 - f1); return Math.exp(-3.5 * s0 * d) - Math.exp(-5.75 * s0 * d); }; // disonancia sensorial (Sethares)
  function rxPasos(f) { const out = new Uint8Array(128); if (!samp(f) || f.ty === 'drone') { out.fill(1); return out; } const r0 = f.rsp; for (let g = 0; g < 128; g++) { let v = 0; try { v = plays(f, g); } catch (e) {} if (v) out[g] = Math.min(255, Math.round(v * 100)); } f.rsp = r0; return out; }
  function rxCubre(f, P) { const c = new Uint8Array(32), largo = rxCorto(f) ? 1 : 6; for (let g = 0; g < 32; g++) if (P[g]) for (let q = 0; q < largo; q++) c[(g + q) % 32] = 1; return c; }
  function rxMedir() {
    const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && enZ(f, z)), sr = ctx ? ctx.sampleRate : 48000, res = { z, n: figs.length, sonando: !!(ctx && playing), choques: [], tension: 0, tpar: [], ritmo: null, bal: null, issues: [] };
    // 1) espectro de cada figura por bandas críticas (solo sonando)
    if (res.sonando) for (const f of figs) { const an = f.au && f.au.an; if (!an) continue; const n = an.frequencyBinCount; if (!RX.sp || RX.sp.length !== n) RX.sp = new Float32Array(n); an.getFloatFrequencyData(RX.sp); const hz = sr / an.fftSize, b = new Float64Array(24); let pk = [];
      for (let i = 1; i < n - 1; i++) { const fr = i * hz, db = RX.sp[i]; if (fr < 20 || fr >= 15500 || !isFinite(db)) continue; const p = Math.pow(10, db / 10); let k = 0; while (k < 23 && fr >= RXB[k + 1]) k++; b[k] += p; if (db > -75 && db > RX.sp[i - 1] && db >= RX.sp[i + 1]) pk.push([fr, Math.sqrt(p)]); }
      pk.sort((x, y) => y[1] - x[1]); const r = f._rx || (f._rx = { b: new Float64Array(24), pk: [], n: 0 }); for (let k = 0; k < 24; k++) r.b[k] = r.n ? r.b[k] * .8 + b[k] * .2 : b[k]; r.pk = pk.slice(0, 8); r.n++; }
    const pot = (f) => (f._rx ? f._rx.b.reduce((s, x) => s + x, 0) : 0), total = figs.reduce((s, f) => s + pot(f), 0) || 1;
    const PS = new Map(figs.map((f) => [f, rxPasos(f)])), CV = new Map(figs.map((f) => [f, rxCubre(f, PS.get(f))]));
    const juntos = (a, b) => { const ca = CV.get(a), cb = CV.get(b); let i = 0, na = 0, nb2 = 0; for (let g = 0; g < 32; g++) { na += ca[g]; nb2 += cb[g]; i += ca[g] & cb[g]; } return Math.min(na, nb2) ? i / Math.min(na, nb2) : 0; }; // cuánto suenan al mismo tiempo
    // 2) choques: energía compartida en la misma banda, al mismo tiempo
    if (res.sonando) for (let i = 0; i < figs.length; i++) for (let j = i + 1; j < figs.length; j++) { const a = figs[i], b = figs[j]; if (!a._rx || !b._rx) continue; const pa = pot(a), pb = pot(b); if (pa / total < .04 || pb / total < .04) continue;
      let ov = 0, kb = 0, mb = 0; for (let k = 0; k < 24; k++) { const m = Math.min(a._rx.b[k], b._rx.b[k]); ov += m; if (m > mb) { mb = m; kb = k; } } let c = ov / Math.min(pa, pb) * juntos(a, b); const fa = famF(a), fb = famF(b); if ((fa === 'kick' && fb === 'baj') || (fa === 'baj' && fb === 'kick')) c *= .6; // el kick ya le baja el volumen al bajo
      if (c > .4) res.choques.push({ a, b, c, k: kb, debil: pa < pb ? a : b }); }
    res.choques.sort((x, y) => y.c - x.c);
    // 3) tensión: rugosidad entre los armónicos de figuras con tono
    if (res.sonando) { let num = 0, den = 0; const tn = figs.filter((f) => conTono(f) && f._rx && f._rx.pk.length);
      for (let i = 0; i < tn.length; i++) for (let j = i + 1; j < tn.length; j++) { const a = tn[i], b = tn[j]; let r = 0, w = 0; for (const [f1, a1] of a._rx.pk) for (const [f2, a2] of b._rx.pk) { r += a1 * a2 * rxPL(f1, f2); w += a1 * a2; } if (!w) continue; const rn = Math.min(1, r / w / .18) * juntos(a, b), peso = Math.sqrt(pot(a) * pot(b)); num += rn * peso; den += peso; if (rn > .3) res.tpar.push({ a, b, r: rn, cul: pot(a) < pot(b) ? a : b }); }
      res.tension = den ? num / den : 0; res.tpar.sort((x, y) => y.r - x.r); }
    // 4) ritmo: entropía de los intervalos, síncopa y cuánto cambia de compás a compás (8 compases)
    { const O = new Float64Array(128); for (const f of figs) if (samp(f) && f.ty !== 'drone') { const p = PS.get(f); for (let g = 0; g < 128; g++) if (p[g]) O[g] += p[g] / 100; }
      const on = []; for (let g = 0; g < 128; g++) if (O[g] > .05) on.push(g);
      if (on.length >= 2) { const h = {}; for (let i = 0; i < on.length; i++) { const d = ((on[(i + 1) % on.length] - on[i]) + 128) % 128 || 128; h[d] = (h[d] || 0) + 1; } let H = 0; for (const k in h) { const p = h[k] / on.length; H -= p * Math.log2(p); }
        let sy = 0; for (let i = 0; i < on.length; i++) { const a = on[i], b = on[(i + 1) % on.length] + (i === on.length - 1 ? 128 : 0); let mx = -9; for (let u = a + 1; u < b; u++) mx = Math.max(mx, RXW[u % 16]); if (mx > RXW[a % 16]) sy += mx - RXW[a % 16]; }
        const bars = []; for (let m = 0; m < 8; m++) { let k = ''; for (let q = 0; q < 16; q++) k += O[m * 16 + q] > .05 ? 1 : 0; bars.push(k); } let ham = 0; for (let m = 1; m < 8; m++) for (let q = 0; q < 16; q++) if (bars[m][q] !== bars[m - 1][q]) ham++;
        const Hn = Math.min(1, H / 4), sn = Math.min(1, sy / (8 * 10)), cambio = ham / (7 * 16);
        res.ritmo = { compl: .55 * Hn + .45 * sn, H: Hn, sinc: sn, cambio, dens: on.length / 128, distintos: new Set(bars).size }; } }
    // 5) balance: reparto de energía entre graves (<250 Hz), medios y agudos (>4 kHz), contra una curva de club
    if (res.sonando && total > 1e-12) { const t3 = [0, 0, 0]; for (const f of figs) if (f._rx) for (let k = 0; k < 24; k++) { const c = Math.sqrt(RXB[k] * RXB[k + 1]); t3[c < 250 ? 0 : c < 4000 ? 1 : 2] += f._rx.b[k]; } const T = t3[0] + t3[1] + t3[2] || 1, meta = [.55, .35, .10];
      res.bal = t3.map((x, i) => ({ fr: x / T, db: 10 * Math.log10(Math.max(1e-6, x / T) / meta[i]) })); }
    // lo que conviene arreglar, de lo más grave a lo más leve
    const I = res.issues;
    for (const c of res.choques.slice(0, 3)) I.push({ t: rxNom(c.a) + ' y ' + rxNom(c.b) + ' chocan en ' + rxHz(c.k), s: RXB[c.k + 1] <= 300 ? 'en los graves manda uno solo' : 'se tapan entre sí', f: [c.a, c.b], acc: [['BAJAR ' + rxNom(c.debil), 'bajar', c.debil], ['OTRO SONIDO', 'sonido', c.debil]], g: c.c });
    for (const t of res.tpar.slice(0, 2)) I.push({ t: rxNom(t.a) + ' y ' + rxNom(t.b) + ' raspan', s: 'tensión ' + Math.round(t.r * 100) + '%: bien para un momento, cansa si dura', f: [t.a, t.b], acc: [['OTRO SONIDO ' + rxNom(t.cul), 'sonido', t.cul]], g: t.r * .9 });
    if (res.ritmo) { const r = res.ritmo, per = figs.filter((f) => samp(f) && famF(f) === 'per' && f.ty !== 'drone');
      if (r.compl < .25 && figs.length) I.push({ t: 'Ritmo muy predecible', s: 'falta sorpresa: un golpe fuera de tiempo o una frase más larga', f: per.slice(0, 1), acc: per.length ? [['FRASE ×4 EN ' + rxNom(per[0]), 'frase', per[0]]] : [], g: .5 });
      else if (r.compl > .72) { const den = figs.filter((f) => samp(f) && !KICKS.has(f.ty)).sort((a, b) => PS.get(b).reduce((s, x) => s + !!x, 0) - PS.get(a).reduce((s, x) => s + !!x, 0))[0]; I.push({ t: 'Ritmo caótico', s: 'muchos golpes que no se ordenan: duerme el más denso', f: den ? [den] : [], acc: den ? [['DORMIR ' + rxNom(den), 'dormir', den]] : [], g: .55 }); }
      if (r.cambio < .02 && figs.length > 2) I.push({ t: 'Los 8 compases son iguales', s: 'cambia algo cada 4 u 8 compases (frase ×4 o ×8)', f: per.slice(0, 1), acc: per.length ? [['FRASE ×8 EN ' + rxNom(per[0]), 'frase8', per[0]]] : [], g: .35 }); }
    if (res.bal) { const nm = ['graves', 'medios', 'agudos']; res.bal.forEach((b, i) => { if (b.db < -6) I.push({ t: 'Faltan ' + nm[i], s: i === 2 ? 'suma un hat, shaker o un sonido brillante' : i === 0 ? 'suma un kick o un bajo' : 'suma un acorde, pad o melodía', f: [], acc: [], g: .3 }); else if (b.db > 5 && i > 0) I.push({ t: 'Sobran ' + nm[i], s: 'baja algo de esa zona', f: [], acc: [], g: .25 }); }); }
    I.sort((a, b) => b.g - a.g); RX.res = res; return res; }
  function rxAccion(q, f) { if (!f || !F.includes(f)) return; histPush();
    if (q === 'bajar') { f.vol = Math.max(.2, +(f.vol * .75).toFixed(3)); toast('BAJÉ', rxNom(f) + ' · −25%', 1); }
    else if (q === 'sonido') { sel.clear(); sel.add(f.id); nextSound(); }
    else if (q === 'frase' || q === 'frase8') { f.fr = q === 'frase8' ? 8 : 4; toast('FRASE', rxNom(f) + ' ×' + f.fr + ' · ahora cambia a lo largo de la frase', 1); }
    else if (q === 'dormir') { sel.clear(); sel.add(f.id); sleepSel(); }
    for (const o of F) if (o._rx) o._rx.n = 0; save(); liveParams(); paintUI(); rxPinta(); }
  function rxBarra(v, z0, z1) { return '<i class="rxb"><u style="left:' + (z0 * 100) + '%;width:' + ((z1 - z0) * 100) + '%"></u><em style="left:' + Math.max(0, Math.min(100, v * 100)) + '%"></em></i>'; }
  function rxPinta() { const p = $('rx'); if (!p || !RX.on) return; const r = RX.res || rxMedir(), b = BAR.find((q) => q.id === r.z);
    $('rxz').textContent = (b ? bNombre(b) : 'fuera de los barrios') + ' · ' + r.n + ' figuras';
    const fila = (n, html, t, mal) => '<div class="rxr' + (mal ? ' mal' : '') + '"><span>' + n + '</span>' + html + '<small>' + t + '</small></div>';
    let h = ''; if (!r.sonando) h += '<div class="rxs">dale PLAY para medir frecuencias y tensión</div>';
    else { h += fila('CHOQUES', rxBarra(Math.min(1, r.choques.length / 4), 0, .25), r.choques.length ? r.choques.length + (r.choques.length === 1 ? ' choque' : ' choques') : 'limpio', r.choques.length > 0);
      h += fila('TENSIÓN', rxBarra(r.tension, .05, .35), r.tension < .05 ? 'muy dulce' : r.tension < .35 ? 'con color' : r.tension < .55 ? 'tensa' : 'áspera', r.tension >= .55); }
    if (r.ritmo) { const x = r.ritmo; h += fila('RITMO', rxBarra(x.compl, .25, .72), x.compl < .25 ? 'predecible' : x.compl > .72 ? 'caótico' : 'en la zona', x.compl < .25 || x.compl > .72); h += fila('CAMBIO', rxBarra(Math.min(1, x.cambio * 4), .08, .8), Math.round(x.cambio * 100) + '% por compás · ' + x.distintos + '/8 distintos', x.cambio < .02); }
    if (r.bal) h += '<div class="rxr' + (r.bal.some((q) => q.db < -6 || q.db > 5) ? ' mal' : '') + '"><span>BALANCE</span><i class="rx3">' + r.bal.map((q, i) => '<b style="height:' + Math.round(Math.max(4, Math.min(100, 50 + q.db * 5))) + '%"' + (q.db < -6 || q.db > 5 ? ' class="x"' : '') + '><s>' + ['G', 'M', 'A'][i] + '</s></b>').join('') + '</i><small>G M A contra la meta</small></div>';
    $('rxg').innerHTML = h; const L = $('rxl'); L.textContent = '';
    if (!r.issues.length && r.sonando) { const d = document.createElement('div'); d.className = 'rxs'; d.textContent = 'nada que arreglar: suena limpio'; L.append(d); }
    for (const it of r.issues.slice(0, 5)) { const d = document.createElement('div'); d.className = 'rxi'; const t = document.createElement('b'); t.textContent = it.t; const s2 = document.createElement('span'); s2.textContent = it.s; d.append(t, s2);
      if (it.f.length) d.addEventListener('click', (e) => { if (e.target.closest('button')) return; sel.clear(); for (const f of it.f) sel.add(f.id); paintUI(); });
      if (it.acc.length) { const row = document.createElement('div'); for (const [txt, q, f] of it.acc) { const x = document.createElement('button'); x.textContent = txt; x.addEventListener('click', () => rxAccion(q, f)); row.append(x); } d.append(row); } L.append(d); } }
  function rxDibuja() { if (!RX.on || !RX.res) return; g2.save(); g2.lineWidth = 1.2 / S; g2.font = FONT.replace(/[\d.]+px/, (9 / S) + 'px'); g2.textAlign = 'center'; g2.textBaseline = 'middle';
    const linea = (a, b, txt, guion) => { if (!F.includes(a) || !F.includes(b)) return; const [x1, y1] = px(a), [x2, y2] = px(b); g2.strokeStyle = HOT; g2.globalAlpha = .85; g2.setLineDash(guion); g2.beginPath(); g2.moveTo(x1, y1); g2.lineTo(x2, y2); g2.stroke(); g2.setLineDash([]); const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, w = g2.measureText(txt).width + 8 / S; g2.globalAlpha = 1; g2.fillStyle = BG; g2.fillRect(mx - w / 2, my - 7 / S, w, 14 / S); g2.fillStyle = HOT; g2.fillText(txt, mx, my); };
    for (const c of RX.res.choques.slice(0, 3)) linea(c.a, c.b, rxHz(c.k), [6 / S, 4 / S]); for (const t of RX.res.tpar.slice(0, 2)) linea(t.a, t.b, 'RASPA', [2 / S, 4 / S]); g2.restore(); }
  function rxPon(on) { RX.on = on === undefined ? !RX.on : on; const p = $('rx'); p.classList.toggle('on', RX.on); const ins = $('insp'), est = document.querySelector('.app').classList.contains('est') && ins; if (RX.on) { if (est) ins.prepend(p); else { hojaCierra(p); $('stage').append(p); } for (const o of F) if (o._rx) o._rx.n = 0; rxMedir(); rxPinta(); } }
  { const p = document.createElement('div'); p.id = 'rx'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Radiografía de la canción'); p.innerHTML = '<div class="rxh"><b>RADIOGRAFÍA</b><span id="rxz"></span><button id="rxx" aria-label="Cerrar radiografía">×</button></div><div id="rxg"></div><div id="rxl"></div>'; $('stage').append(p);
    $('rxx').addEventListener('click', () => rxPon(false)); const bt = document.createElement('button'); bt.id = 'rxb'; bt.style.display = 'none'; bt.addEventListener('click', () => rxPon()); document.body.append(bt);
    setInterval(() => { if (RX.on && MODO !== 'tocar') { rxMedir(); rxPinta(); } }, 500); }
"""
rep("\n  /* ---------- PRE-ESCUCHA:", RXC + "\n  /* ---------- PRE-ESCUCHA:")
rep("    // tejido: la zona donde dos figuras se enciman se ve rayada\n", "    rxDibuja();\n    // tejido: la zona donde dos figuras se enciman se ve rayada\n")
rep("['usob', 'TOCAR · MEZCLA', 'deck A y B con tus barrios, como DJ'],", "['rxb', 'RADIOGRAFÍA', 'mide choques, tensión, ritmo y balance de la canción'], ['usob', 'TOCAR · MEZCLA', 'deck A y B con tus barrios, como DJ'],")
rep("    if (MODO === 'tocar' && !e.metaKey && !e.ctrlKey && mzTecla(k, e)) return;", "    if (MODO === 'tocar' && !e.metaKey && !e.ctrlKey && mzTecla(k, e)) return;\n    if ((k === 'x' || k === 'X') && !e.metaKey && !e.ctrlKey) { rxPon(); return; }")
rep("    cue: (o) => {", "    rx: (on) => { if (on !== undefined) rxPon(on); const r = rxMedir(); return { n: r.n, sonando: r.sonando, choques: r.choques.map((c) => [c.a.ty, c.b.ty, rxHz(c.k), +c.c.toFixed(2)]), tension: +r.tension.toFixed(3), tpar: r.tpar.map((t) => [t.a.ty, t.b.ty, +t.r.toFixed(2)]), ritmo: r.ritmo && Object.fromEntries(Object.entries(r.ritmo).map(([k, v]) => [k, +(+v).toFixed(3)])), bal: r.bal && r.bal.map((b) => +b.db.toFixed(1)), issues: r.issues.map((i) => i.t) }; }, rxAcc: (i, j) => { const it = RX.res.issues[i]; if (it && it.acc[j]) rxAccion(it.acc[j][1], it.acc[j][2]); },\n    cue: (o) => {")
rep("const NOV = [['v100',", "const NOV = [['v101', 'RADIOGRAFÍA (⋯ → RADIOGRAFÍA, o la tecla X): mide la canción donde estás mientras suena. CHOQUES: dos figuras llenando la misma banda de frecuencia al mismo tiempo (se marcan en el lienzo con su frecuencia). TENSIÓN: cuánto raspan los armónicos entre sí (curva de Plomp-Levelt). RITMO: entropía de los intervalos y síncopa, con una zona ideal entre predecible y caótico. CAMBIO: cuánto varían los 8 compases. BALANCE: graves, medios y agudos contra una curva de club. Cada problema trae su arreglo de un toque: BAJAR, OTRO SONIDO, FRASE ×4, DORMIR.'], ['v100',")
P.write_text(s)
print('ok')
