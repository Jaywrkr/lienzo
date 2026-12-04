"""v125: canciones traducidas exactas: vueltas contadas desde el inicio de la escena, transiciones solo en el último compás,
y los recortes del track sin humanizar (sin swing, sin variar golpe ni volumen: ya vienen tocados)."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'
# 1. ed guarda 'al' (las vueltas se cuentan desde que empieza la escena) y 'fin' (1: solo en el último compás · 2: en todos menos el último)
rep(M, "return Object.keys(rows).length || e.all ? { rows, all: !!e.all } : null; }",
       "return Object.keys(rows).length || e.all ? Object.assign({ rows, all: !!e.all }, e.al ? { al: 1 } : {}, e.fin === 1 || e.fin === 2 ? { fin: e.fin } : {}) : null; }")
rep(M, "  const demoEd = (t) => { const rows = {}; String(t).split('|').forEach((r, v) => {",
       "  const demoEd = (t0) => { let t = String(t0), al = 0, fin = 0; const mm = /^(E|EF|EN):/.exec(t); if (mm) { al = 1; fin = mm[1] === 'EF' ? 1 : mm[1] === 'EN' ? 2 : 0; t = t.slice(mm[0].length); } const rows = {}; t.split('|').forEach((r, v) => {")
rep(M, "o[k] = d || 1; } rows[v] = o; }); return { rows, all: true }; };",
       "o[k] = d || 1; } rows[v] = o; }); return Object.assign({ rows, all: true }, al ? { al: 1 } : {}, fin ? { fin } : {}); };")
# 2. compás dentro de la escena (de la canción que suena en cadena); -1 si no se sabe
rep(M, "  const fila = (f, g) => vuelta(f, g) % (f.fr || 1);",
       "  const escBar = (f, g) => { if (!CAD || cadBar < 0) return null; const z = focoZ(), b = barrioDe(f); if (!b || b.id !== z || LOOPZ[z] !== undefined) return null; const cs = escArr(z)[ESCN[z]], Lc = (cs && cs.len) || CAD, i = Math.floor(g / 16) - cadBar; return i >= 0 && i < Lc ? [i, Lc] : null; };\n"
       "  const fila = (f, g) => { if (f.ed && f.ed.al) { const e = escBar(f, g); if (e) return e[0] % (f.fr || 1); } return vuelta(f, g) % (f.fr || 1); };")
rep(M, "  function plays(f, g) {\n    if (!f.ed && descansa(f, g)) return 0;",
       "  function plays(f, g) {\n    if (!f.ed && descansa(f, g)) return 0;\n    if (f.ed && f.ed.fin) { const e = escBar(f, g), ult = e ? e[0] === e[1] - 1 : false; if (f.ed.fin === 1 ? !ult : ult) return 0; }")
# 3. recortes del track: tal cual (sin fantasmas, humanizar, correr ni swing)
rep(M, "let vel = plays(f, g); const gh = !vel && fantasma(f, g); if (gh) vel = .2 + .08 * h01(sk(f), g + 7); if (!vel) continue; vel *= humano(f, g);",
       "const cru = crudoF(f); let vel = plays(f, g); const gh = !cru && !vel && fantasma(f, g); if (gh) vel = .2 + .08 * h01(sk(f), g + 7); if (!vel) continue; if (!cru) vel *= humano(f, g);")
rep(M, "let when = nTime + mueve(f, g); const pd = pasoDe(f, g); if (pd && pd.t) when = Math.max(ctx.currentTime, when + pd.t * STEP); if (sw && s % 2 === 1) when += STEP * .5 * sw; if (SU().sw && g % 2 === 1) when += STEP * .5 * SU().sw; if (f.dz && f.dz.or && f.dz.or.sw && f.ty !== 'kick' && g % 2 === 1) when += STEP * .5 * f.dz.or.sw;",
       "let when = nTime + (cru ? 0 : mueve(f, g)); const pd = pasoDe(f, g); if (pd && pd.t) when = Math.max(ctx.currentTime, when + pd.t * STEP); if (!cru) { if (sw && s % 2 === 1) when += STEP * .5 * sw; if (SU().sw && g % 2 === 1) when += STEP * .5 * SU().sw; if (f.dz && f.dz.or && f.dz.or.sw && f.ty !== 'kick' && g % 2 === 1) when += STEP * .5 * f.dz.or.sw; }")
# 4. grabación para comparar con el original (pruebas): PCM del máster
rep(M, "  window.__lienzo = {\n", "  window.__lienzo = {\n    grabaPCM: (on) => { if (!ctx) return null; if (on) { const sp = ctx.createScriptProcessor(4096, 2, 2), L = [], R = []; sp.onaudioprocess = (e) => { L.push(new Float32Array(e.inputBuffer.getChannelData(0))); R.push(new Float32Array(e.inputBuffer.getChannelData(1))); }; recOut.connect(sp); sp.connect(ctx.destination); window.__pcm = { sp, L, R, sr: ctx.sampleRate }; return true; } const p = window.__pcm; if (!p) return null; p.sp.disconnect(); try { recOut.disconnect(p.sp); } catch (e) {} const n = p.L.reduce((s, a) => s + a.length, 0), out = new Float32Array(n * 2); let o = 0; for (let i = 0; i < p.L.length; i++) { for (let j = 0; j < p.L[i].length; j++) { out[o++] = p.L[i][j]; out[o++] = p.R[i][j]; } } window.__pcm = null; window.__pcmOut = out; return { n, sr: p.sr }; },\n    pcmTrozo: (a, b) => Array.from(window.__pcmOut.subarray(a, b)),\n")
# 5. los recortes del track no interactúan con sus vecinos (sin fusión, cables, tejido ni reglas): ya vienen mezclados
rep(M, "const a = F[i], b = F[j]; if (a.in || b.in || a.mu || b.mu) continue; const [x1, y1] = px(a), [x2, y2] = px(b)",
       "const a = F[i], b = F[j]; if (a.in || b.in || a.mu || b.mu || crudoF(a) || crudoF(b)) continue; const [x1, y1] = px(a), [x2, y2] = px(b)")
# y no bajan el volumen general por ser muchos (cada uno ya trae su nivel)
rep(M, "const mg = 1.5 / Math.sqrt(Math.max(1, F.length / 6));", "const mg = 1.5 / Math.sqrt(Math.max(1, F.filter((f) => !crudoF(f)).length / 6));")
# 6. máster en modo track: sin el multibanda (graves en mono saturados, agudos realzados) ni el pegamento; solo el limitador final
rep(M, "window.__mb = { lo: v => { sLo.gi.gain.value = v / KS; }, hi: v => { gHi.gain.value = v; }, fin: v => { fin.gi.gain.value = v / KS; } };",
       "const gFull = ctx.createGain(); gFull.gain.value = 0; drv.connect(gFull); gFull.connect(fin.gi); window.__mb = { lo: v => { sLo.gi.gain.value = v / KS; }, hi: v => { gHi.gain.value = v; }, fin: v => { fin.gi.gain.value = v / KS; }, track: (on) => { gFull.gain.value = on ? 1 : 0; gHi.gain.value = on ? 0 : 1.6; sLo.gi.gain.value = (on ? 0 : .8) / KS; fin.gi.gain.value = (on ? 2.2 : .6) / KS; /* un track viene masterizado: se empuja al limitador como el original */ if (window.__glue) { window.__glue.ratio.value = on ? 1 : 2.2; } } };")
rep(M, "window.__mb.hi(trk ? .4 : 1.6); window.__mb.fin(trk ? 1.25 : .6);", "window.__mb.track(trk);")
# 7. el recorte del track conserva sus graves (sin el pasa-altos de 150 Hz) y no suma la reverb de los bordes
rep(M, '      const cru = crudoF(f);\n      if (a.pn) {', '      const cru = crudoF(f);\n      if (a.hp) { const hf = cru ? 10 : FPER.has(f.ty) ? 110 : 150; if (a.hpF !== hf) { a.hp.frequency.value = hf; a.hpF = hf; } } // un recorte del track trae sus graves: sin el corte de 150 Hz\n      if (a.pn) {')
rep(M, 'const s = Math.pow(edge(f), 1.5), v = CLAPS.has(f.ty) ? 0 :', 'const s = cru ? 0 : Math.pow(edge(f), 1.5), v = CLAPS.has(f.ty) || cru ? 0 :')
rep(M, "const MAXS = 200;", "const MAXS = 800;")
rep('build.py', "VERSION = 'v124'", "VERSION = 'v125'")
print('ok')
