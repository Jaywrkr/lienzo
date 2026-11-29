"""v107: transición por CAPAS — en vez de fundir todo, la canción B entra por familias (percusión, melodía, y kick+bajo
juntos en la mitad, justo en un compás) y la A sale en el mismo orden al revés. Es lo que hace un DJ con tres EQ, hecho figura por figura."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


rep("function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; return k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); }",
    "function bzX(f) { if (f.esp) return 0; if (MODO !== 'tocar' || !BAR.length) return 1; const k = deckDe(barrioDe(f)); if (!k || MZ.esp[k]) return 0; const g = k === 'a' ? Math.min(1, 2 * (1 - MZ.xf)) : Math.min(1, 2 * MZ.xf); return CP.capa !== null && CP.on ? capaG(f, k) : g; }")
rep("  const CP = { on: false, de: 'a', a: 'b', t0: 0, bar0: 0, n: 16, corte: -1, fase: 0, cad: 0 };", """  const CP = { on: false, de: 'a', a: 'b', t0: 0, bar0: 0, n: 16, corte: -1, fase: 0, cad: 0, modo: 'capas', capa: null };
  try { const m = localStorage.getItem('lienzo-cp-modo'); if (m === 'fundido' || m === 'capas') CP.modo = m; } catch (e) {}
  const capaDe = (f) => { const fa = famF(f); if (fa === 'kick' || KICKS.has(f.ty)) return 'kick'; if (fa === 'baj' || f.ty === 'bajo' || f.ty === 'acido' || FBAJ.has(f.ty)) return 'baj'; if (fa === 'per' || FPER.has(f.ty) || CLAPS.has(f.ty)) return 'per'; return 'mel'; };
  const CAPIN = { per: 0, mel: .25, baj: .5, kick: .5 }, CAPOUT = { kick: .5, baj: .5, mel: .625, per: .75 }; // entra: percusión, melodía, y en la mitad kick + bajo juntos · sale al revés
  function capaG(f, k) { const u = CP.capa, w = 1 / CP.n, c = capaDe(f), r = (t) => Math.max(0, Math.min(1, (u - t) / w)); if (k === CP.a) return c === 'kick' || c === 'baj' ? (u >= CAPIN[c] ? 1 : 0) : r(CAPIN[c]); if (k === CP.de) return c === 'kick' || c === 'baj' ? (u >= CAPOUT[c] ? 0 : 1) : 1 - r(CAPOUT[c]); return 0; } // graves: cambio seco en el compás; lo demás, en un compás""")
# MEZCLAR recuerda el modo; el tick maneja las capas
rep("Object.assign(CP, { on: true, de: p.de, a: p.a, n: p.n, corte: p.corte, bar0: nb, t0: start + nb * 16 * STEP, fase: 0, xf0: MZ.xf });", "Object.assign(CP, { on: true, de: p.de, a: p.a, n: p.n, corte: CP.modo === 'capas' ? -1 : p.corte, bar0: nb, t0: start + nb * 16 * STEP, fase: 0, xf0: MZ.xf, capa: null, modoAct: CP.modo });")
rep("    toast('COPILOTO', 'de ' + bNombre(p.A) + ' a ' + bNombre(p.B) + ' en ' + p.n + ' compases' + (p.corte >= 0 ? ' · cortando ' + ['graves', 'medios', 'agudos'][p.corte] : ''), 1); paintMz(); }",
    "    toast('COPILOTO', 'de ' + bNombre(p.A) + ' a ' + bNombre(p.B) + ' en ' + p.n + ' compases' + (CP.modo === 'capas' ? ' · por capas: percusión, melodía y en la mitad kick + bajo' : p.corte >= 0 ? ' · cortando ' + ['graves', 'medios', 'agudos'][p.corte] : ''), 1); paintMz(); }")
rep("function cpParar(por) { if (!CP.on) return; CP.on = false;", "function cpParar(por) { if (!CP.on) return; CP.on = false; CP.capa = null;")
rep("    MZ.xf = CP.xf0 + (to - CP.xf0) * v; const xi = $('mzxf'); if (xi) xi.value = Math.round(MZ.xf * 100);",
    "    if (CP.modoAct === 'capas') { CP.capa = v; MZ.xf = v < .5 ? (to ? .49 : .51) : (to ? .51 : .49); } else MZ.xf = CP.xf0 + (to - CP.xf0) * v; // en capas los dos decks quedan abiertos y manda cada familia\n    if (u >= 1 && CP.modoAct === 'capas') { CP.capa = null; MZ.xf = to; } const xi = $('mzxf'); if (xi) xi.value = Math.round(MZ.xf * 100);")
# botón del modo junto a MEZCLAR
rep("<button id=\"mzcpb\">MEZCLAR ▸</button>", "<button id=\"mzcpm\">CAPAS</button><button id=\"mzcpb\">MEZCLAR ▸</button>")
rep("{ $('mzcpb').addEventListener('click', cpMezclar);", "{ $('mzcpm').addEventListener('click', () => { if (CP.on) return; CP.modo = CP.modo === 'capas' ? 'fundido' : 'capas'; try { localStorage.setItem('lienzo-cp-modo', CP.modo); } catch (e) {} paintMz(); toast('TRANSICIÓN', CP.modo === 'capas' ? 'CAPAS: entra por familias y kick + bajo cambian juntos en la mitad' : 'FUNDIDO: el crossfader pasa de a poco y corta la banda que más choca', 1); }); $('mzcpb').addEventListener('click', cpMezclar);")
rep("$('mzcad').textContent = CP.cad ? 'CADENA ' + CP.cad : 'CADENA';", "$('mzcpm').textContent = CP.modo === 'capas' ? '≡ CAPAS' : '◐ FUNDIDO'; $('mzcad').textContent = CP.cad ? 'CADENA ' + CP.cad : 'CADENA';")
rep("const corte = CP.on ? CP.corte : p ? p.corte : -1;", "const corte = CP.modo === 'capas' && !CP.on ? -1 : CP.on ? CP.corte : p ? p.corte : -1;")
rep("['#mzcad', 'CADENA',", "['#mzcpm', 'CAPAS · FUNDIDO', 'CAPAS: la que entra llega por familias (percusión, melodía) y en la mitad cambian kick y bajo juntos, en el compás exacto · FUNDIDO: el crossfader pasa de a poco y corta la banda que más choca'], ['#mzcad', 'CADENA',")
rep("    cp: (o) => { if (o) { if (o.mezclar) cpMezclar();", "    cp: (o) => { if (o) { if (o.modo) CP.modo = o.modo; if (o.mezclar) cpMezclar();")
rep("return { on: CP.on, n: CP.n, corte: CP.corte,", "const gs = F.filter((f) => f.au && f.au.xg).map((f) => [deckDe(barrioDe(f)), capaDe(f), +f.au.xgv.toFixed(2)]); return { gs, capa: CP.capa, modo: CP.modo, on: CP.on, n: CP.n, corte: CP.corte,")
rep("const NOV = [['v106',", "const NOV = [['v107', 'TRANSICIÓN POR CAPAS: junto a MEZCLAR ▸ elige ≡ CAPAS o ◐ FUNDIDO. En CAPAS la canción que entra llega por familias, como lo haría un DJ con los tres EQ pero figura por figura: primero la percusión, después la melodía, y en la mitad exacta (en el compás) cambian juntos el kick y el bajo; la que sale se va en el orden contrario. Así nunca suenan dos kicks ni dos bajos a la vez. FUNDIDO es el de antes. CADENA usa el modo elegido.'], ['v106',")
P.write_text(s)
print('ok')
