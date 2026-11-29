"""v106: EXPORTAR A ABLETON — graba 8 compases de la canción y arma un ZIP con mezcla, stems y un MIDI
(una pista por figura; batería en notas GM para Drum Rack; tonos con la progresión real), con el tempo y el tono."""
import pathlib
P = pathlib.Path(__file__).resolve().parent.parent / 'src/main.js'
s = P.read_text()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:90])
    s = s.replace(a, b)


rep("LP.stems = { SB, sr, nb, ok: true };", "LP.stems = { SB, sr, nb, ok: true, g0: Math.round((t0 - start) / STEP) }; if (LP.abl) { LP.abl = false; setTimeout(stemsZip, 60); }")
rep("const ms = document.createElement('div'); ms.id = 'mst'; t1.id = 'recgo'; p.append(t1, ra, lb, g, sv, ms);",
    "const ab = document.createElement('button'); ab.className = 'rl rabl'; ab.id = 'recabl'; ab.textContent = '▣ ABLETON · 8 COMPASES · MIDI + STEMS'; ab.addEventListener('click', () => { if (!ctx || !playing) return toast('ABLETON', 'dale PLAY primero', 1); LP.abl = true; loopWav(8); p.classList.remove('on'); });\n    const ms = document.createElement('div'); ms.id = 'mst'; t1.id = 'recgo'; p.append(t1, ra, lb, g, ab, sv, ms);")
# el ZIP lleva el nombre de la canción, el MIDI y cómo abrirlo en Ableton
rep("try { const bpm = Math.round(BR.bpm), base = 'lienzo-' + bpm + 'bpm-' + S.nb + 'c', files = [], usados = [], nota = notaDe(0).replace(/\\s/g, '');",
    "try { const bpm = Math.round(BR.bpm), cb = BAR.length ? barrioCam() : null, nom = cb ? bNombre(cb).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '', base = 'lienzo-' + (nom ? nom + '-' : '') + bpm + 'bpm-' + S.nb + 'c', files = [], usados = [], nota = notaDe(0).replace(/\\s/g, '');")
rep("      files.push({ name: base + '/LEEME.txt', data: new TextEncoder().encode('Lienzo sonoro · ' + bpm + ' BPM · ' + S.nb + ' compases · tono ' + nota",
    "      if (S.g0 !== undefined) { try { files.push({ name: base + '/' + base + '.mid', data: midiArchivo(S.g0, S.nb, cb ? bNombre(cb) : 'LIENZO') }); } catch (e) {} }\n      files.push({ name: base + '/LEEME.txt', data: new TextEncoder().encode('Lienzo sonoro · ' + bpm + ' BPM · ' + S.nb + ' compases · tono ' + nota")
rep("'.\\nEl eco y las cuerdas que nacen entre figuras van en EFECTOS.\\n') });",
    "'.\\nEl eco y las cuerdas que nacen entre figuras van en EFECTOS.\\n' + (S.g0 !== undefined ? '\\nABLETON\\n1. Pon el set a ' + BR.bpm.toFixed(2) + ' BPM.\\n2. Arrastra todos los WAV juntos al compás 1, cada uno a su pista de audio. Warp apagado: ya están exactos al tempo.\\n3. Arrastra el .mid: una pista MIDI por figura, con su nombre.\\n   Batería en notas GM para un Drum Rack: 36 kick · 37 rim · 38 caja · 39 clap · 42 hat · 46 hat abierto · 49 crash · 51 ride · 56 cencerro · 60-63 bongó y conga · 70 shaker.\\n   Las figuras con tono siguen la progresión de la canción; el bajo y el ácido van como guía (la nota raíz de cada compás).\\n4. Tono: ' + nota + '.\\n' : '')) });")
MID = r"""
  /* ---------- MIDI para Ableton: una pista por figura de la canción ---------- */
  function midiNota(f) { const t = f.ty; if (KICKS.has(t) || famF(f) === 'kick') return 36; if (CLAPS.has(t)) return 39; if (t === 'rimshot' || t === 'chasquido' || t === 'madera') return 37; if (/snare|caja|gated80|dembow|tr909/.test(t)) return 38; if (t === 'hat' || t === 'guira') return 42;
    if (t === 'ride') return 51; if (t === 'crash' || t === 'impacto') return 49; if (/shaker|maraca|guasa|guacharaca/.test(t)) return 70; if (t === 'pandereta' || t === 'tamburello') return 54; if (t === 'cencerro' || t === 'agogo' || t === 'campana') return 56; if (t === 'bongo') return 60; if (/conga|cununo|djembe|tabla|darbuka/.test(t)) return 63; if (/tom|surdo|taiko|timbal/.test(t)) return 45; if (t === 'claves') return 75; return 37; }
  function midiArchivo(g0, nb, nombre) { const z = focoZ(), figs = F.filter((f) => !f.in && !f.mu && !f._off && (!BAR.length || enZ(f, z))), STEPT = 24, N = nb * 16;
    const vlq = (n) => { const b = [n & 127]; n >>= 7; while (n) { b.unshift((n & 127) | 128); n >>= 7; } return b; }, u32 = (n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
    const txt = (tp, t) => { const b = [...new TextEncoder().encode(t)]; return [255, tp, ...vlq(b.length), ...b]; };
    const pista = (ev) => { ev.sort((a, b) => a[0] - b[0] || a[2] - b[2]); const o = []; let t = 0; for (const [tk, by] of ev) { o.push(...vlq(tk - t), ...by); t = tk; } o.push(0, 255, 47, 0); return [77, 84, 114, 107, ...u32(o.length), ...o]; };
    const us = Math.round(60000000 / BR.bpm), root = 48 + ((pcDe(BR.key) + 9) % 12), T = [pista([[0, txt(3, nombre + ' · ' + Math.round(BR.bpm) + ' BPM'), 0], [0, [255, 81, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255], 0], [0, [255, 88, 4, 4, 2, 24, 8], 0]])];
    let ch = 0; for (const f of figs) { const bat = rxCorto(f), c = bat ? 9 : (ch++ % 9), ev = [[0, txt(3, LBL[f.ty] + ' ' + idOf(f)), 0]], nota = (n, a, b, v) => { n = Math.max(0, Math.min(127, n)); ev.push([a * STEPT, [144 | c, n, Math.max(1, Math.min(127, Math.round(v * 112)))], 1]); ev.push([b * STEPT - 1, [128 | c, n, 0], 0]); };
      if (samp(f) && f.ty !== 'drone') { const r0 = f.rsp, on = []; for (let q = 0; q < N; q++) { let v = 0; try { v = plays(f, g0 + q); } catch (e) {} if (v) on.push([q, v]); } f.rsp = r0;
        on.forEach(([q, v], i) => { const fin = bat ? q + 1 : Math.min(N, on[i + 1] ? on[i + 1][0] : q + 4, q + 4), bar = Math.floor((g0 + q) / 16), d = degAt(bar);
          if (bat) nota(midiNota(f), q, fin, v); else { const base = root + (famF(f) === 'baj' ? -12 : 12) + semi(d); nota(base, q, fin, v); if (/acorde|pad|organo|piano|cuerdas|prophet|dx7|rhodes|hammond|stab/.test(f.ty)) { nota(root + 12 + semi(d + 2), q, fin, v * .9); nota(root + 12 + semi(d + 4), q, fin, v * .9); } } }); }
      else { for (let m = 0; m < nb; m++) { const d = degAt(Math.floor(g0 / 16) + m); nota(root + (f.ty === 'bajo' ? -12 : f.ty === 'acido' ? 0 : 12) + semi(d), m * 16, m * 16 + 16, .8); } } // guía: la raíz del acorde en cada compás
      T.push(pista(ev)); }
    const head = [77, 84, 104, 100, 0, 0, 0, 6, 0, 1, (T.length >> 8) & 255, T.length & 255, 0, 96]; return new Uint8Array(head.concat(...T)); }
"""
rep("\n  /* ---------- COPILOTO:", MID + "\n  /* ---------- COPILOTO:")
rep("['#mzcpb', 'MEZCLAR',", "['#recabl', 'ABLETON', 'graba 8 compases y baja un ZIP: mezcla, stems y un MIDI con una pista por figura · trae instrucciones para abrirlo'], ['#mzcpb', 'MEZCLAR',")
rep("    cp: (o) => {", "    midiPrueba: (nb) => { const g0 = 0, m = midiArchivo(g0, nb || 2, 'PRUEBA'); return { bytes: m.length, cab: Array.from(m.slice(0, 14)), pistas: (m[10] << 8) | m[11] }; }, abl: () => { const b = $('recabl'); return { boton: !!b, texto: b && b.textContent }; },\n    cp: (o) => {")
rep("const NOV = [['v105',", "const NOV = [['v106', 'ABLETON: en GRABAR (●) toca ▣ ABLETON. Graba 8 compases de la canción desde el próximo compás y baja un ZIP con la mezcla, los stems (6 familias) y un MIDI con una pista por figura, todo con el nombre de la canción, el tempo y el tono. La batería va en notas GM para un Drum Rack; las figuras con tono siguen la progresión de la canción. Adentro va un LEEME con los pasos para abrirlo en Ableton. Solo en la compu.'], ['v105',")
P.write_text(s)
print('ok')
