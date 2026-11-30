import pathlib
P=pathlib.Path('/home/claude/repo-lienzo/src/main.js'); s=P.read_text()
def R(a,b,n=1):
  global s
  assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# ---- 1) nunca silencio: si un deck espera su frase, el otro sigue sonando entero
R("function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; const g = k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf);",
  "function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; const o = k === 'a' ? 'b' : 'a'; if (MZ.esp[o] || !mzBar(o)) return 1; // el otro deck todavía no entra: este suena entero, nunca quedan los dos callados\n    const g = k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf);")
R("function deckCalla(f) { if (MODO !== 'tocar' || f.ty === 'acido') return false; const k = deckDe(barrioDe(f)); if (!k) return false;",
  "function deckCalla(f) { if (MODO !== 'tocar' || f.ty === 'acido') return false; const k = deckDe(barrioDe(f)); if (!k) return false; { const o = k === 'a' ? 'b' : 'a'; if (MZ.esp[o] || !mzBar(o)) return false; }")
# si pasas el crossfader hacia el deck que espera, entra en el próximo compás (no espera las 8)
R("function mzCompas(bar, when) { MZ.bar = bar; try { cpCompas(bar); } catch (e) {} if (bar % 8) return;",
  "function mzCompas(bar, when) { MZ.bar = bar; try { cpCompas(bar); } catch (e) {} if (bar % 8) { let pr = false; for (const k of ['a', 'b']) if (MZ.esp[k] && (k === 'a' ? MZ.xf < .5 : MZ.xf > .5)) { MZ.esp[k] = false; pr = true; } if (pr) setTimeout(() => { liveParams(); paintMz(); }, Math.max(0, (when - ctx.currentTime) * 1000)); return; } // lo pediste con el crossfader: entra ya, en el 1 del compás")
# ---- 2) LOOP por sección: tocas una sección del deck y se queda repitiendo; otra vez y sigue el arreglo
R("else if (x.dataset.e !== undefined && dk) { const z = MZ[dk.dataset.k]; if (z) { if (escArr(z)[+x.dataset.e]) escTap(+x.dataset.e, z);",
  "else if (x.dataset.e !== undefined && dk) { const z = MZ[dk.dataset.k]; if (z) { const i = +x.dataset.e; if (escArr(z)[i]) { if (LOOPZ[z] === i) { delete LOOPZ[z]; toast('LOOP', 'suelto · ' + bNombre(mzBar(dk.dataset.k)) + ' sigue su arreglo', 1); } else { LOOPZ[z] = i; if (ESCN[z] !== i && ESCP[z] !== i) escTap(i, z); toast('⟳ LOOP ' + (i + 1), (escArr(z)[i].n || 'sección') + ' se repite · tócala otra vez para soltarla', 1); } paintMz(); }")
R("  let ARRP = 0;","  const LOOPZ = {}; // por canción: la sección que se queda en loop\n  let ARRP = 0;")
R("if (CAD && ESCP[z] === undefined) {","if (CAD && ESCP[z] === undefined && LOOPZ[z] === undefined) {")
R("x.style.setProperty('--p', vivo && ESCN[z] === i ? ARRP.toFixed(3) : 0);",
  "x.style.setProperty('--p', vivo && ESCN[z] === i && LOOPZ[z] === undefined ? ARRP.toFixed(3) : 0); x.classList.toggle('loop', z && LOOPZ[z] === i); x.dataset.l = z && LOOPZ[z] === i ? '⟳' : '';")
R("el.querySelector('.mzw').textContent = MZ.esp[k] ?","el.querySelector('.mzw').textContent = MZ[k] && LOOPZ[MZ[k]] !== undefined && !MZ.esp[k] ? '⟳ LOOP ' + (LOOPZ[MZ[k]] + 1) + ' · ' + ((escArr(MZ[k])[LOOPZ[MZ[k]]] || {}).n || '') : MZ.esp[k] ?")
# ---- 3) salvavidas: si el audio se suspende o aparece un valor roto (NaN), se arregla solo
R("  function stopPlay() { despierto(false);",
r"""  const GUARD = { nan: 0, mudo: 0, rehaciendo: false };
  async function audioRehace(por) { if (GUARD.rehaciendo) return; GUARD.rehaciendo = true; toast('AUDIO', 'se trabó (' + por + ') · lo rearmo, un segundo', 1); try { const era = playing; if (era) stopPlay(); for (const f of F) { try { if (f.au) unbuild(f); } catch (e) { f.au = null; } } try { await ctx.close(); } catch (e) {} ctx = null; if (era) await startPlay(); activos(); liveParams(); } catch (e) {} GUARD.rehaciendo = false; GUARD.nan = 0; GUARD.mudo = 0; }
  setInterval(() => { if (!ctx || !playing || GUARD.rehaciendo) return; if (ctx.state === 'suspended' || ctx.state === 'interrupted') { ctx.resume().catch(() => {}); return; }
    if (!an) return; const d = new Float32Array(an.fftSize); an.getFloatTimeDomainData(d); let e = 0, bad = false; for (const x of d) { if (!Number.isFinite(x)) { bad = true; break; } e += x * x; }
    if (bad) { if (++GUARD.nan >= 2) audioRehace('valor roto'); return; } GUARD.nan = 0;
    const db = 10 * Math.log10(e / d.length + 1e-12), deberia = F.some((f) => f.au && !f._off && !f.mu && !f.esp && bzX(f) > .2 && bVol(barrioDe(f)) > .05);
    if (deberia && db < -75) { if (++GUARD.mudo >= 6) audioRehace('silencio'); } else GUARD.mudo = 0; }, 1000); // cada segundo: ¿suena lo que debería sonar?
  function stopPlay() { despierto(false);""")
R("demos: () => Object.keys(DEMOS),","demos: () => Object.keys(DEMOS), loop: () => Object.assign({}, LOOPZ), guard: () => Object.assign({}, GUARD), romper: () => { const f = F.find((q) => q.au && q.au.flt); if (f) f.au.flt.frequency.value = NaN; return !!f; },")
P.write_text(s); print('ok')
