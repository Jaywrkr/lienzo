"""v97: set de canciones por barrios — CREAR (cada barrio es una canción con su volumen, eco, suelo y tono)
y TOCAR (deck A y B, crossfader, cortes, filtro, tempo con rampa, AYUDA). Las frases entran en el compás 1."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


# ---------- límites: 16 figuras por barrio, hasta 24 barrios ----------
rep("const KEY = 'lienzo-v2', MAXF = 16, MAXA = 3;", "const KEY = 'lienzo-v2', MAXF = 16, MAXA = 3, MAXT = 240, MAXB = 24; // MAXF y MAXA cuentan por barrio (una canción); MAXT es todo el mapa")
rep("slice(0, MAXF)", "slice(0, MAXT)", 3)
rep("BAR = (JSON.parse(localStorage.getItem('lienzo-barrios') || '[]') || []).filter(barOk).slice(0, 8);", "BAR = (JSON.parse(localStorage.getItem('lienzo-barrios') || '[]') || []).filter(barOk).slice(0, MAXB);")
rep("BAR = Array.isArray(s.bar) ? s.bar.filter(barOk).slice(0, 8) : [];", "BAR = Array.isArray(s.bar) ? s.bar.filter(barOk).slice(0, MAXB) : []; BCAM = undefined; MZ.dom = null;")
rep("if (BAR.length >= 8) return toast('BARRIOS', 'máximo 8 en un mapa', 1);", "if (BAR.length >= MAXB) return toast('BARRIOS', 'máximo ' + MAXB + ' en un mapa', 1);")
rep("function barOk(b) { return b && typeof b.id === 'string' &&", "function barOk(b) { if (b && b.n !== undefined && typeof b.n !== 'string') return false; if (b && typeof b.n === 'string') b.n = b.n.slice(0, 20); return b && typeof b.id === 'string' &&")
# el barrio nuevo guarda el suelo y el tono de ahora: cada barrio es una canción
rep("BAR.push(b); barGuarda(); BSEL = b.id;", "Object.assign(b, { n: 'CANCIÓN ' + (BAR.length + 1), su: BR.pend || BR.su, key: BR.keyPend !== null ? BR.keyPend : BR.key, maj: BR.majPend !== null ? BR.majPend : BR.maj, vol: 1, eco: 0 }); BAR.push(b); barGuarda(); BSEL = b.id; BCAM = b;")

# ---------- figuras nuevas: nacen donde estás mirando (dentro de tu barrio) y cuentan por barrio ----------
rep("""    if (F.length >= MAXF) return toast('LLENO', 'máximo ' + MAXF + ' figuras', 1);
    const same = F.filter((f) => f.ty === ty); if (ty === 'acido' && same.length >= MAXA) return toast('ÁCIDO', 'máximo ' + MAXA, 1);""",
"""    if (F.length >= MAXT) return toast('LLENO', 'máximo ' + MAXT + ' figuras en el mapa', 1);
    let zb = barrioCam(); if (MODO === 'tocar' && BAR.length && !deckDe(zb)) zb = mzBar(MZ.xf < .5 ? 'a' : 'b'); const zf = enZona(zonaId(zb));
    if (zf.length >= MAXF) return toast('LLENO', 'máximo ' + MAXF + ' figuras ' + (zb ? 'por barrio' : 'fuera de los barrios'), 1);
    const same = F.filter((f) => f.ty === ty); if (ty === 'acido' && zf.filter((f) => f.ty === 'acido').length >= MAXA) return toast('ÁCIDO', 'máximo ' + MAXA + (zb ? ' por barrio' : ''), 1);""")
rep("""    for (let i = 0; i < 24; i++) { const x = .22 + Math.random() * .56, y = .25 + Math.random() * .5; let md = 9; for (const f of F) md = Math.min(md, Math.hypot((f.x - x) * A.w, (f.y - y) * A.h)); if (md > best) { best = md; bx = x; by = y; } }
    const f = mk(ty, bx, by, v, s, n * 3, n ? .8 : 1); F.push(f); if (ctx) { build(f); startDrone(f); }""",
"""    { const hw = RW / (2 * S) || A.w / 2, hh = RH / (2 * S) || A.h / 2, cx = CAM.x == null ? A.x + A.w / 2 : CAM.x, cy = CAM.y == null ? A.y + A.h / 2 : CAM.y;
      for (let i = 0; i < 40; i++) { let wx, wy; if (zb) { const an = Math.random() * 2 * Math.PI, rr = zb.r * .72 * Math.sqrt(Math.random()); wx = zb.x + Math.cos(an) * rr; wy = zb.y + Math.sin(an) * rr; } else { wx = cx + (Math.random() - .5) * 1.4 * Math.min(hw, A.w / 2); wy = cy + (Math.random() - .5) * 1.2 * Math.min(hh, A.h / 2); if (barrioEn(wx, wy)) continue; }
        const x = Math.min(.97, Math.max(.03, (wx - A.x) / A.w)), y = Math.min(.97, Math.max(.03, (wy - A.y) / A.h)); let md = 9e9; for (const f of zf) md = Math.min(md, Math.hypot((f.x - x) * A.w, (f.y - y) * A.h)); if (md > best) { best = md; bx = x; by = y; } } }
    const f = mk(ty, bx, by, v, s, n * 3, n ? .8 : 1); if (MODO === 'tocar' && playing) f.esp = true; F.push(f); if (ctx && activo(f)) { build(f); startDrone(f); }""")
rep("""      if (F.length >= MAXF) { toast('LLENO', 'máximo ' + MAXF + ' figuras', 1); break; }
      if (o.ty === 'acido' && F.filter((f) => f.ty === 'acido').length >= MAXA) { toast('ÁCIDO', 'máximo ' + MAXA, 1); continue; }""",
"""      const oz = enZona(zonaId(barrioDe(o))); if (F.length >= MAXT || oz.length >= MAXF) { toast('LLENO', 'máximo ' + MAXF + ' figuras por barrio', 1); break; }
      if (o.ty === 'acido' && oz.filter((f) => f.ty === 'acido').length >= MAXA) { toast('ÁCIDO', 'máximo ' + MAXA + ' por barrio', 1); continue; }""")
rep("F.length < MAXF - 2) return aAdd(aPick(fam));", "enZona(zonaId(barrioCam())).length < MAXF - 2) return aAdd(aPick(fam));")

# ---------- audio: solo se arma lo que suena; cada figura pasa por el canal de su barrio ----------
rep("    for (const f of F) build(f);", "    for (const f of F) if (activo(f)) build(f);")
rep("a.dOut.connect(a.flt);", "bzMk(a); a.dOut.connect(a.bz[0]); a.bz[3].connect(a.flt);")
rep("a.dOut.connect(a.out);", "bzMk(a); a.dOut.connect(a.bz[0]); a.bz[3].connect(a.out);")
rep("for (const n of [a.dIn, a.dOut, a.g, a.cr, a.wv, a.fxIn, a.fxOut, a.flt, a.hp, a.pg, a.pn, a.out, a.mod, a.node, a.an, a.sp]) if (n)", "for (const n of [a.dIn, a.dOut, a.g, a.cr, a.wv, a.fxIn, a.fxOut, a.flt, a.hp, a.pg, a.pn, a.out, a.mod, a.node, a.an, a.sp, ...(a.bz || [])]) if (n)")
rep("(ot ? .03 + .97 * Math.pow(1 - ot, 1.6) : 1); if (Math.abs(vg - (a.lastVol", "(ot ? .03 + .97 * Math.pow(1 - ot, 1.6) : 1) * bzG(f); bzSet(f, t); if (Math.abs(vg - (a.lastVol")
rep("if (Math.abs(v - a.spv) > 1e-3) { a.sp.gain.setTargetAtTime(v, t, .05); a.spv = v; }", "{ const v2 = Math.min(1.3, v + bzEco(f)); if (Math.abs(v2 - a.spv) > 1e-3) { a.sp.gain.setTargetAtTime(v2, t, .05); a.spv = v2; } }")

# ---------- tempo: en TOCAR va al tempo de la mezcla, con rampa suave (≈ 0,5 BPM por compás) ----------
rep("    const tg = SU().bpm || 124; if (Math.abs(tg - BR.bpm) < .01) return;", "    const tg = MODO === 'tocar' && MZ.bpm ? MZ.bpm : SU().bpm || 124; if (Math.abs(tg - BR.bpm) < .01) return;")
rep("paso = Math.sign(d) * Math.min(Math.abs(d), Math.max(3, Math.abs(d) / 3));", "paso = Math.sign(d) * Math.min(Math.abs(d), MODO === 'tocar' ? Math.max(.5, Math.abs(d) / 8) : Math.max(3, Math.abs(d) / 3));")
rep("const b = $('sub'); if (!b) return; b.textContent = (BR.pend ? SU().n + ' → ' + SUELOS[BR.pend].n : SU().n) + ' · ' + Math.round(BR.bpm);", "const b = $('sub'); if (!b) return; b.textContent = (BR.pend ? SU().n + ' → ' + SUELOS[BR.pend].n : SU().n) + ' · ' + (Math.abs(BR.bpm - Math.round(BR.bpm)) > .05 ? BR.bpm.toFixed(1) : Math.round(BR.bpm));")
# lo que espera entra en el compás 1 de la frase de 8
rep("  function barStart(bar, when) {\n", "  function barStart(bar, when) {\n    mzCompas(bar, when);\n")

# ---------- dibujo: barrios con nombre y deck; lo que no suena se ve apagado ----------
rep("const tw = g2.measureText('◌ ' + BARN[b.c]).width + 10 / S; g2.fillRect(b.x - tw / 2, ly - 8 / S, tw, 16 / S); g2.fillStyle = c; g2.fillText('◌ ' + BARN[b.c], b.x, ly);",
    "const lb = bEtiqueta(b), tw = g2.measureText(lb).width + 10 / S; g2.fillRect(b.x - tw / 2, ly - 8 / S, tw, 16 / S); g2.fillStyle = c; if (MODO === 'tocar' && !deckDe(b)) g2.globalAlpha = .45; g2.fillText(lb, b.x, ly);")
rep("if (f.fx) { g2.fillStyle = HOT; g2.fillRect(x - 7, (up ? y - rad(f) - 24 : y + rad(f) + 26) + 7, 14, 1.5); } // rayita: esta figura tiene código\n",
    "if (f.fx) { g2.fillStyle = HOT; g2.fillRect(x - 7, (up ? y - rad(f) - 24 : y + rad(f) + 26) + 7, 14, 1.5); } // rayita: esta figura tiene código\n      if (f._off || f.esp) { g2.save(); g2.globalAlpha = f.esp ? .45 : .66; g2.fillStyle = BG; g2.beginPath(); g2.arc(x, y, rad(f) + 18, 0, 2 * Math.PI); g2.fill(); g2.restore(); } // no suena: apagada · espera la frase: a medias\n")

# ---------- panel del barrio: nombre, volumen y eco ----------
rep("""p.innerHTML = '<div class="bt"></div><div class="bl">EFECTO</div>""", """p.innerHTML = '<div class="bt"></div><input id="barnm" type="text" maxlength="20" placeholder="nombre de la canción" autocomplete="off" spellcheck="false"><div class="bl">VOLUMEN <span id="barvt"></span></div><input id="barvol" type="range" min="0" max="150" value="100" aria-label="Volumen del barrio"><div class="bl">ECO <span id="baret"></span></div><input id="bareco" type="range" min="0" max="100" value="0" aria-label="Eco del barrio"><div class="bl">EFECTO</div>""")
rep("""    document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== cv) { if (p.classList.contains('on')) { p.classList.remove('on'); BSEL = null; } } });""",
"""    { const nm = $('barnm'), vo = $('barvol'), ec = $('bareco'); let tg = 0; const guarda = () => { clearTimeout(tg); tg = setTimeout(() => { barGuarda(); save(); }, 400); };
      nm.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') nm.blur(); }); nm.addEventListener('input', () => { const b = cur(); if (!b) return; b.n = nm.value.toUpperCase().slice(0, 20); guarda(); paintBar(true); paintMz(); });
      vo.addEventListener('input', () => { const b = cur(); if (!b) return; b.vol = +vo.value / 100; liveParams(); guarda(); paintBar(true); paintMz(); });
      ec.addEventListener('input', () => { const b = cur(); if (!b) return; b.eco = +ec.value / 100; liveParams(); guarda(); paintBar(true); paintMz(); }); }
    document.addEventListener('pointerdown', (e) => { if (!p.contains(e.target) && e.target !== cv) { if (p.classList.contains('on')) { p.classList.remove('on'); BSEL = null; } } });""")
rep("""  function paintBar() { const p = $('barp'); if (!p) return; const b = BAR.find((q) => q.id === BSEL); if (!b) { p.classList.remove('on'); return; } p.querySelector('.bt').textContent = '◌ BARRIO ' + BARN[b.c] + ' · ' + F.filter((f) => barrioDe(f) === b && !f.col).length + ' adentro';""",
"""  function paintBar(sinNombre) { const p = $('barp'); if (!p) return; const b = BAR.find((q) => q.id === BSEL); if (!b) { p.classList.remove('on'); return; } p.querySelector('.bt').textContent = '◌ ' + bNombre(b) + ' · ' + F.filter((f) => barrioDe(f) === b).length + ' figuras · ' + (SUELOS[b.su] ? SUELOS[b.su].n : SU().n) + ' · efecto ' + BARN[b.c];
    { const nm = $('barnm'), vo = $('barvol'), ec = $('bareco'); if (nm && !sinNombre && document.activeElement !== nm) nm.value = b.n || ''; if (vo) { vo.value = Math.round(bVol(b) * 100); $('barvt').textContent = Math.round(bVol(b) * 100) + '%'; } if (ec) { ec.value = Math.round(bEco(b) * 100); $('baret').textContent = Math.round(bEco(b) * 100) + '%'; } }""")
# tocar el nombre de un barrio en TOCAR lo carga en el deck que está abajo
rep("if (!d.moved) { BSEL = d.b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); }", "if (!d.moved) { if (MODO === 'tocar') { if (!deckDe(d.b)) mzCarga(MZ.xf < .5 ? 'b' : 'a', d.b.id); else toast('MEZCLA', bNombre(d.b) + ' ya está en el deck ' + deckDe(d.b).toUpperCase(), 1); } else { BSEL = d.b.id; hojaCierra($('barp')); $('barp').classList.add('on'); paintBar(); } }")
# menú
rep("['barn', 'NUEVO BARRIO', 'una zona con su efecto, donde estás mirando']", "['usob', 'TOCAR · MEZCLA', 'deck A y B con tus barrios, como DJ'], ['barn', 'NUEVO BARRIO', 'una canción del set: su zona, volumen, eco, suelo y tono']")
# teclado
rep("""    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;""", """    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;
    if ((k === 'g' || k === 'G') && !e.metaKey && !e.ctrlKey) { mzModo(MODO === 'tocar' ? 'crear' : 'tocar'); return; }
    if (MODO === 'tocar' && !e.metaKey && !e.ctrlKey && mzTecla(k, e)) return;""")

# ---------- el módulo de mezcla (va antes de NOVEDADES) ----------
MOD = r"""
  /* ---------- SET: cada barrio es una canción. CREAR suena el barrio donde estás; TOCAR suenan el deck A y el B ---------- */
  let MODO = 'crear', BCAM; try { if (localStorage.getItem('lienzo-uso') === 'tocar') MODO = 'tocar'; } catch (e) {}
  const MZ = { a: null, b: null, xf: 0, ayuda: true, bpm: null, dom: null, bar: 0, esp: { a: false, b: false }, d: { a: { eq: [1, 1, 1], fl: 0 }, b: { eq: [1, 1, 1], fl: 0 } }, ag: { a: 1, b: 1 } };
  try { const q = JSON.parse(localStorage.getItem('lienzo-mezcla') || 'null'); if (q) { if (typeof q.a === 'string') MZ.a = q.a; if (typeof q.b === 'string') MZ.b = q.b; if (q.xf >= 0 && q.xf <= 1) MZ.xf = +q.xf; MZ.ayuda = q.ayuda !== false; } } catch (e) {}
  const mzGuarda = () => { try { localStorage.setItem('lienzo-mezcla', JSON.stringify({ a: MZ.a, b: MZ.b, xf: MZ.xf, ayuda: MZ.ayuda })); } catch (e) {} };
  function barrioEn(x, y) { let best = null, bd = 1e9; for (const b of BAR) { const d = Math.hypot(x - b.x, y - b.y); if (d < b.r && d < bd) { bd = d; best = b; } } return best; }
  const barrioCam = () => (CAM.x == null ? null : barrioEn(CAM.x, CAM.y));
  const zonaId = (b) => (b ? b.id : '');
  const enZona = (z) => F.filter((q) => !q.in && zonaId(barrioDe(q)) === z);
  const bNombre = (b) => (b && b.n) || (b ? BARN[b.c] : '—');
  const bVol = (b) => (b && isFinite(b.vol) ? Math.max(0, Math.min(1.5, +b.vol)) : 1), bEco = (b) => (b && isFinite(b.eco) ? Math.max(0, Math.min(1, +b.eco)) : 0);
  const mzBar = (k) => BAR.find((q) => q.id === MZ[k]) || null;
  const deckDe = (b) => (!b ? null : b.id === MZ.a ? 'a' : b.id === MZ.b ? 'b' : null);
  const bEtiqueta = (b) => { const k = MODO === 'tocar' && deckDe(b); return (k ? k.toUpperCase() + ' · ' : '◌ ') + bNombre(b); };
  function activo(f) { if (f.in || !BAR.length) return true; const b = barrioDe(f); if (MODO === 'tocar') return !!deckDe(b); return zonaId(b) === zonaId(barrioCam()); }
  function activos() { let cambio = false; for (const f of F) { if (f.in) continue; const on = activo(f); f._off = !on; if (!ctx) continue; if (on && !f.au) { build(f); startDrone(f); if (playing && f.ty !== 'acido') { try { abuf(f); } catch (e) {} } cambio = true; } else if (!on && f.au) { unbuild(f); cambio = true; } } if (cambio) { computeK(); liveParams(); } }
  // canal del barrio: graves / medios / agudos, filtro (izquierda = oscuro, derecha = fino), volumen y eco
  function bzMk(a) { const e = [0, 1, 2, 3].map(() => ctx.createBiquadFilter()); e[0].type = 'lowshelf'; e[0].frequency.value = 220; e[1].type = 'peaking'; e[1].frequency.value = 1100; e[1].Q.value = .8; e[2].type = 'highshelf'; e[2].frequency.value = 3800; e[3].type = 'lowpass'; e[3].frequency.value = 20000; e[3].Q.value = .75; e[0].connect(e[1]); e[1].connect(e[2]); e[2].connect(e[3]); a.bz = e; a.bzv = [0, 0, 0, 20000, 'lowpass']; }
  const mzGraves = (k) => { const b = mzBar(k); return !!b && F.some((f) => !f.in && !f.mu && barrioDe(f) === b && (KICKS.has(f.ty) || FBAJ.has(f.ty) || f.ty === 'bajo' || f.ty === 'tr808' || f.ty === 'sub')); };
  const mzChoque = () => MZ.xf > .06 && MZ.xf < .94 && mzGraves('a') && mzGraves('b');
  const mzDebil = () => (MZ.xf < .5 ? 'b' : 'a');
  function bzG(f) { if (f.esp) return 0; const b = barrioDe(f); let g = bVol(b); if (MODO === 'tocar' && BAR.length) { const k = deckDe(b); if (!k || MZ.esp[k]) return 0; g *= k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); if (MZ.ayuda) g *= MZ.ag[k] || 1; } return g; }
  const bzEco = (f) => bEco(barrioDe(f)) * .9;
  function bzSet(f, t) { const a = f.au; if (!a || !a.bz) return; let eq = [0, 0, 0], fl = 0;
    if (MODO === 'tocar') { const k = deckDe(barrioDe(f)); if (k) { const d = MZ.d[k]; eq = d.eq.map((on) => (on ? 0 : -40)); fl = d.fl; if (MZ.ayuda && k === mzDebil() && mzChoque()) eq[0] = -40; } }
    for (let i = 0; i < 3; i++) if (a.bzv[i] !== eq[i]) { a.bz[i].gain.setTargetAtTime(eq[i], t, .012); a.bzv[i] = eq[i]; }
    const ty = fl > .02 ? 'highpass' : 'lowpass', fq = fl < -.02 ? 20000 * Math.pow(160 / 20000, -fl) : fl > .02 ? 20 * Math.pow(5000 / 20, fl) : 20000;
    if (a.bzv[4] !== ty) { a.bz[3].type = ty; a.bzv[4] = ty; } if (Math.abs(a.bzv[3] - fq) > fq * .01) { a.bz[3].frequency.setTargetAtTime(fq, t, .02); a.bz[3].Q.setTargetAtTime(Math.abs(fl) > .02 ? 1.5 : .75, t, .05); a.bzv[3] = fq; } }
  function mzAuto() { const e = (k) => { const b = mzBar(k); let s = 0; if (b) for (const f of F) if (!f.in && !f.mu && barrioDe(f) === b) s += MIX[f.ty] * Math.pow(f.vol, 1.5) * bVol(b); return s; }, ea = e('a'), eb = e('b');
    if (ea > 0 && eb > 0) { const m = Math.sqrt(ea * eb); MZ.ag.a = Math.max(.6, Math.min(1.5, Math.sqrt(m / ea))); MZ.ag.b = Math.max(.6, Math.min(1.5, Math.sqrt(m / eb))); } else MZ.ag = { a: 1, b: 1 }; }
  function mzCompas(bar, when) { MZ.bar = bar; if (bar % 8) return; let ch = false; for (const k of ['a', 'b']) if (MZ.esp[k]) { MZ.esp[k] = false; ch = true; } for (const f of F) if (f.esp) { f.esp = false; ch = true; } if (ch) setTimeout(() => { liveParams(); paintMz(); }, Math.max(0, (when - ctx.currentTime) * 1000)); }
  function mzCarga(k, id) { const o = k === 'a' ? 'b' : 'a'; if (MZ[o] === id) MZ[o] = MZ[k]; MZ[k] = id; MZ.esp[k] = !!playing; MZ.esp[o] = MZ.esp[o] && !!MZ[o]; MZ.d[k] = { eq: [1, 1, 1], fl: 0 }; MZ.dom = null; mzGuarda(); activos(); liveParams(); paintMz(); const b = mzBar(k); if (b) toast('DECK ' + k.toUpperCase(), bNombre(b) + (playing ? ' · entra al inicio de la frase' : ''), 1); }
  function mzModo(m) { if (m === 'tocar' && !BAR.length) return toast('TOCAR', 'primero arma tus canciones: ⋯ → NUEVO BARRIO', 1); MODO = m; try { localStorage.setItem('lienzo-uso', m); } catch (e) {}
    if (m === 'tocar') { if (!mzBar('a')) MZ.a = (barrioCam() || BAR[0]).id; if (!mzBar('b') || MZ.b === MZ.a) { const o = BAR.find((q) => q.id !== MZ.a); MZ.b = o ? o.id : null; } MZ.dom = null; MZ.esp = { a: false, b: false }; mzGuarda(); hojaCierra($('mz')); }
    else { for (const f of F) f.esp = false; MZ.esp = { a: false, b: false }; BCAM = undefined; }
    $('mz').classList.toggle('on', m === 'tocar'); document.querySelector('.app').classList.toggle('tocar', m === 'tocar'); activos(); liveParams(); paintMz(); paintSuelo(); toast(m === 'tocar' ? 'TOCAR' : 'CREAR', m === 'tocar' ? 'suenan el deck A y el B · el crossfader pasa de uno al otro' : 'suena el barrio donde estás · cada barrio es una canción', 1); }
  function mzTempo(d) { const base = MZ.bpm || SU().bpm || 124; MZ.bpm = Math.max(60, Math.min(190, Math.round(base) + d)); if (!playing) { BR.bpm = MZ.bpm; BR.tk = Math.round(BR.bpm); setStep(60 / BR.bpm / 4); } paintMz(); paintSuelo(); }
  function mzTecla(k, e) { const cut = { 1: ['a', 0], 2: ['a', 1], 3: ['a', 2], 7: ['b', 0], 8: ['b', 1], 9: ['b', 2] }[k]; if (cut) { if (!e.repeat) { const d = MZ.d[cut[0]]; d.eq[cut[1]] = d.eq[cut[1]] ? 0 : 1; liveParams(); paintMz(); } return true; }
    if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); MZ.xf = Math.max(0, Math.min(1, Math.round((MZ.xf + (k === 'ArrowRight' ? .1 : -.1)) * 10) / 10)); mzGuarda(); liveParams(); paintMz(); return true; } return false; }
  function mzTick() { activos(); if (MODO === 'crear') { const cb = barrioCam(); if (cb !== BCAM) { BCAM = cb; if (cb) { if (SUELOS[cb.su]) setSuelo(cb.su); if (typeof cb.key === 'number') tonoKey(cb.key); if (typeof cb.maj === 'boolean') tonoModo(cb.maj); liveParams(); } return; }
      if (cb) { const su = BR.pend || BR.su, key = BR.keyPend !== null ? BR.keyPend : BR.key, maj = BR.majPend !== null ? BR.majPend : BR.maj; if (cb.su !== su || cb.key !== key || cb.maj !== maj) { cb.su = su; cb.key = key; cb.maj = maj; barGuarda(); save(); } } return; }
    if (!BAR.length) return mzModo('crear'); mzAuto(); const dom = MZ.xf < .5 ? MZ.a : MZ.b, b = BAR.find((q) => q.id === dom);
    if (b && dom !== MZ.dom) { const primera = MZ.dom === null; MZ.dom = dom; if (MZ.ayuda) { if (SUELOS[b.su]) { setSuelo(b.su); MZ.bpm = SUELOS[b.su].bpm; } if (typeof b.key === 'number') tonoKey(b.key); if (typeof b.maj === 'boolean') tonoModo(b.maj); if (!primera) toast('MANDA ' + bNombre(b), 'tempo y tono van hacia ella, de a poco', 1); } }
    liveParams(); paintMz(); }
  function paintMz() { const p = $('mz'); if (!p || !p.classList.contains('on')) return; const falta = playing ? 8 - (MZ.bar % 8) : 0;
    for (const k of ['a', 'b']) { const b = mzBar(k), d = MZ.d[k], el = p.querySelector('.mzd[data-k=' + k + ']'); el.querySelector('.mzn').textContent = k.toUpperCase() + ' · ' + bNombre(b) + ' ▾'; el.style.setProperty('--c', b ? COLS[b.c] : 'var(--mute)');
      el.querySelectorAll('[data-q]').forEach((x) => { const i = +x.dataset.q, auto = i === 0 && MZ.ayuda && d.eq[0] && k === mzDebil() && mzChoque(); x.classList.toggle('off', !d.eq[i] || auto); x.classList.toggle('auto', !!auto); });
      const fl = el.querySelector('[data-fl]'); if (document.activeElement !== fl) fl.value = Math.round(d.fl * 100); const vo = el.querySelector('[data-vol]'); if (document.activeElement !== vo) vo.value = Math.round(bVol(b) * 100); const ec = el.querySelector('[data-eco]'); if (document.activeElement !== ec) ec.value = Math.round(bEco(b) * 100);
      const g = b ? (k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf)) : 0; el.querySelector('.mzv i').style.width = Math.round(g * 100) + '%';
      el.querySelector('.mzw').textContent = MZ.esp[k] ? 'ENTRA EN ' + falta + (falta === 1 ? ' COMPÁS' : ' COMPASES') : !b ? 'vacío · toca el nombre de un barrio' : (MZ.xf < .5) === (k === 'a') ? 'MANDA' : ''; el.classList.toggle('esp', !!MZ.esp[k]); }
    const xf = $('mzxf'); if (document.activeElement !== xf) xf.value = Math.round(MZ.xf * 100);
    const tg = MZ.bpm || SU().bpm || 124; $('mzbpm').textContent = (Math.abs(BR.bpm - Math.round(BR.bpm)) > .05 ? BR.bpm.toFixed(1) : Math.round(BR.bpm)) + (Math.abs(tg - BR.bpm) > .05 ? ' → ' + Math.round(tg) : '') + ' BPM';
    $('mzay').classList.toggle('on', MZ.ayuda); $('mzf').textContent = playing ? 'FRASE ' + ((MZ.bar % 8) + 1) + '/8' : 'dale PLAY'; }
  { const p = document.createElement('div'); p.id = 'mz'; p.setAttribute('role', 'region'); p.setAttribute('aria-label', 'Mezcla');
    const deck = (k) => '<div class="mzd" data-k="' + k + '"><button class="mzn" data-k="' + k + '"></button><div class="mzv"><i></i></div><div class="mzc"><button data-q="0">GRAVES</button><button data-q="1">MEDIOS</button><button data-q="2">AGUDOS</button></div><label>FILTRO<input type="range" min="-100" max="100" value="0" data-fl aria-label="Filtro ' + k + '"></label><label>VOL<input type="range" min="0" max="150" value="100" data-vol aria-label="Volumen ' + k + '"></label><label>ECO<input type="range" min="0" max="100" value="0" data-eco aria-label="Eco ' + k + '"></label><div class="mzw"></div></div>';
    p.innerHTML = '<div class="mzh"><button id="mzx">← CREAR</button><span id="mzf"></span><button id="mzay" aria-label="Ayuda: graves que no chocan, volumen parejo, tempo y tono">AYUDA</button></div><div class="mzg">' + deck('a') + deck('b') + '</div><div class="mzm"><span>A</span><input id="mzxf" type="range" min="0" max="100" value="0" aria-label="Crossfader"><span>B</span></div><div class="mzt"><button id="mzm1" aria-label="Tempo menos">−</button><span id="mzbpm"></span><button id="mzp1" aria-label="Tempo más">+</button></div><div class="mzl"></div>';
    $('stage').append(p);
    $('mzx').addEventListener('click', () => mzModo('crear')); $('mzay').addEventListener('click', () => { MZ.ayuda = !MZ.ayuda; mzGuarda(); MZ.dom = null; liveParams(); paintMz(); toast('AYUDA', MZ.ayuda ? 'graves que no chocan, volumen parejo, tempo y tono de la que manda' : 'apagada: todo a mano', 1); });
    $('mzxf').addEventListener('input', (e) => { MZ.xf = +e.target.value / 100; mzGuarda(); liveParams(); paintMz(); }); $('mzm1').addEventListener('click', () => mzTempo(-1)); $('mzp1').addEventListener('click', () => mzTempo(1));
    const lista = p.querySelector('.mzl');
    p.addEventListener('click', (e) => { const x = e.target.closest('button'); if (!x) return; const dk = x.closest('.mzd'); if (x.dataset.q && dk) { const d = MZ.d[dk.dataset.k]; d.eq[+x.dataset.q] = d.eq[+x.dataset.q] ? 0 : 1; liveParams(); paintMz(); }
      else if (x.classList.contains('mzn')) { const k = x.dataset.k; if (lista.dataset.k === k && lista.classList.contains('on')) { lista.classList.remove('on'); return; } lista.dataset.k = k; lista.textContent = ''; for (const b of BAR) { const y = document.createElement('button'); y.textContent = (deckDe(b) ? deckDe(b).toUpperCase() + ' · ' : '') + bNombre(b); y.style.setProperty('--c', COLS[b.c]); y.addEventListener('click', () => { lista.classList.remove('on'); mzCarga(k, b.id); }); lista.append(y); } lista.classList.add('on'); } });
    p.addEventListener('input', (e) => { const i = e.target, dk = i.closest('.mzd'); if (!dk) return; const k = dk.dataset.k, b = mzBar(k); if (i.dataset.fl !== undefined) { const v = +i.value / 100; MZ.d[k].fl = Math.abs(v) < .04 ? 0 : v; } else if (i.dataset.vol !== undefined && b) { b.vol = +i.value / 100; barGuarda(); } else if (i.dataset.eco !== undefined && b) { b.eco = +i.value / 100; barGuarda(); } liveParams(); paintMz(); });
    p.addEventListener('dblclick', (e) => { const i = e.target; if (i.dataset && i.dataset.fl !== undefined) { const k = i.closest('.mzd').dataset.k; MZ.d[k].fl = 0; liveParams(); paintMz(); } }); // doble toque: filtro al centro
    const ub = document.createElement('button'); ub.id = 'usob'; ub.style.display = 'none'; ub.addEventListener('click', () => mzModo(MODO === 'tocar' ? 'crear' : 'tocar')); document.body.append(ub);
    const seg = document.createElement('div'); seg.id = 'uso'; seg.innerHTML = '<button data-u="crear">CREAR</button><button data-u="tocar">TOCAR</button>'; $('menu').before(seg); seg.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x) mzModo(x.dataset.u); });
    const pintaSeg = () => seg.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.u === MODO)); pintaSeg(); const mzModo0 = mzModo; mzModo = (m) => { mzModo0(m); pintaSeg(); };
    setInterval(mzTick, 250); setTimeout(() => { if (MODO === 'tocar') { if (BAR.length) mzModo('tocar'); else MODO = 'crear'; } pintaSeg(); }, 0); }
"""
rep("  { const mx = document.createElement('button'); mx.id = 'mapx';", MOD + "  { const mx = document.createElement('button'); mx.id = 'mapx';")
rep("const NOV = [['v96',", "const NOV = [['v97', 'SET DE CANCIONES: cada barrio es una canción, con su nombre, volumen, eco, suelo y tono. En CREAR suena el barrio donde estás (lo demás se ve apagado) y lo nuevo nace ahí. TOCAR (arriba, o ⋯ → TOCAR · MEZCLA, o la tecla G): deck A y B, crossfader, cortes de graves/medios/agudos, filtro, volumen y eco por deck, tempo − / + con rampa suave. Lo que cargas entra al inicio de la frase de 8 compases. AYUDA: los graves de las dos no chocan, volumen parejo, y tempo y tono van hacia la que manda. Teclas: 1 2 3 cortes de A, 7 8 9 de B, ← → crossfader. Ahora caben 24 barrios y 16 figuras por barrio.'], ['v96',")
P.write_text(s)
print('ok', len(s))
