"""v129: los compases de canciones siguen el tempo y el tono de tu canción.
Batería: cada golpe se corre entero a su lugar nuevo. Bajo, música y voz: se estiran sin cambiar el tono (WSOLA).
Cada figura puede moverse de tono (AJUSTAR TONO) para quedar en el tono de la canción."""
import sys
def rep(p, a, b, n=1):
    s = open(p).read(); c = s.count(a)
    if c != n: sys.exit(f'{p}: esperaba {n} y hay {c}: {a[:90]}')
    open(p, 'w').write(s.replace(a, b))
M = 'src/main.js'; E = 'src/engine.js'; H = 'src/page.html'

# 1. motor: estirar sin cambiar el tono y mover de tono
rep(E, "function vzRatio(p) {", r"""const EST = new WeakMap(); // compás de canción estirado: se calcula una vez por largo
function estira(L, R, fac, golpes) {
  let m = EST.get(L); if (!m) { m = new Map(); EST.set(L, m); } const kk = (golpes ? 'g' : 't') + fac.toFixed(4); if (m.has(kk)) return m.get(kk);
  const n = L.length, out = Math.max(1, Math.round(n * fac)), A = new Float32Array(out), B = R ? new Float32Array(out) : null;
  if (golpes) { // batería: cada golpe entero, corrido a su lugar nuevo (no se estira nada, el pegue queda intacto)
    const H = 256, nf = Math.floor(n / H), en = new Float32Array(nf); let mx = 0;
    for (let i = 0; i < nf; i++) { let e = 0; for (let k = 0; k < H; k++) { const x = L[i * H + k] + (R ? R[i * H + k] : 0); e += x * x; } en[i] = Math.sqrt(e / H); if (en[i] > mx) mx = en[i]; }
    const on = [0]; for (let i = 2; i < nf; i++) { const p0 = (i - 1) * H; if (en[i] > .1 * mx && en[i] > 1.6 * Math.max(en[i - 1], en[i - 2], 1e-6) && p0 - on[on.length - 1] > SR * .045) on.push(p0); }
    on.push(n);
    for (let j = 0; j + 1 < on.length; j++) { const s0 = on[j], s1 = on[j + 1], d0 = Math.round(s0 * fac), d1 = j + 2 < on.length ? Math.round(s1 * fac) : out, ln = Math.min(s1 - s0, d1 - d0, out - d0), fo = Math.min(96, ln);
      for (let k = 0; k < ln; k++) { const g = k >= ln - fo ? (ln - k) / fo : 1; A[d0 + k] = L[s0 + k] * g; if (B) B[d0 + k] = R[s0 + k] * g; } }
  } else { // bajo, música, voz: WSOLA (ventanas que se buscan el empalme más parecido; el tono no cambia)
    const N = 2048, Hs = 1024, tol = 768, w = new Float32Array(N); for (let k = 0; k < N; k++) w[k] = .5 - .5 * Math.cos(2 * Math.PI * k / N);
    const mo = (i) => (i < n ? L[i] + (R ? R[i] : 0) : 0); let prev = 0;
    for (let o = 0, fr = 0; o < out; o += Hs, fr++) { const nom = Math.min(n - 1, Math.round(o / fac)); let best = nom;
      if (fr > 0) { const tg = prev + Hs; let bv = -Infinity; for (let d = -tol; d <= tol; d += 8) { const p = nom + d; if (p < 0 || p >= n) continue; let c = 0; for (let k = 0; k < N; k += 8) c += mo(p + k) * mo(tg + k); if (c > bv) { bv = c; best = p; } } }
      for (let k = 0; k < N && o + k < out; k++) { const p = best + k; if (p >= n) break; const g = fr === 0 && k < Hs ? 1 : w[k]; A[o + k] += L[p] * g; if (B) B[o + k] += R[p] * g; }
      prev = best; }
  }
  const r = [A, B]; m.set(kk, r); return r;
}
function vzRatio(p) {""")
rep(E, "if (MICRAW && (modo === 'nota' || modo === 'corte' || modo === 'reves')) { const r2 = MICF0 ? rt : 1, n = Math.max(200, Math.min(Math.floor(src.length / r2), Math.floor(SR * (modo === 'corte' ? .16 : 3)))), L = new Float32Array(n), fo = modo === 'corte' ? 900 : 600;",
"""if (MICRAW && p.cmp && modo === 'nota') { // compás de una canción: dura lo que dura en el tempo de ahora; se mueve de tono si se pide
    const tr = Math.pow(2, (p.st || 0) / 12), fac = (p.est || 1) * tr; let A = src, B = MICR; if (Math.abs(fac - 1) > .002) { const q = estira(src, MICR, fac, !!p.gol); A = q[0]; B = q[1]; }
    const n = Math.max(200, Math.min(Math.floor(A.length / tr), Math.floor(SR * 24))), L = new Float32Array(n), R = B ? new Float32Array(n) : null;
    for (let i = 0; i < n; i++) { const e = Math.min(1, i / 24, (n - i) / 300); L[i] = (tr === 1 ? A[i] || 0 : vzRead(A, i * tr)) * e; if (R) R[i] = (tr === 1 ? B[i] || 0 : vzRead(B, i * tr)) * e; }
    return post(L, R || L.slice(), p); }
  if (MICRAW && (modo === 'nota' || modo === 'corte' || modo === 'reves')) { const r2 = MICF0 ? rt : 1, n = Math.max(200, Math.min(Math.floor(src.length / r2), Math.floor(SR * (modo === 'corte' ? .16 : 3)))), L = new Float32Array(n), fo = modo === 'corte' ? 900 : 600;""")

# 2. datos de cada sonido de canción: tempo, compases, tono
rep(M, "const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);",
"""const smpE = (id) => (id ? SMPL.find((q) => q.id === id) : null);
  const GOLR = ['kick', 'clap', 'hats', 'perc', 'bateria'];
  function nbDe(e) { if (!e || e.k !== 'compas' || !e.o) return 1; if (e._nb) return e._nb; // compases que dura (1, 2, 4 u 8) y su tempo de origen
    const by = Math.floor(e.b.length * 3 / 4), dur = by / 2 / (e.s === 2 ? 2 : 1) / (e.r || 44100); let nb = [1, 2, 4, 8].includes(e.nb) ? e.nb : 0, bpm = e.bpm >= 60 && e.bpm <= 200 ? e.bpm : 0;
    if (!nb && bpm) nb = [1, 2, 4, 8].reduce((a, c) => (Math.abs(c * 240 / bpm - dur) < Math.abs(a * 240 / bpm - dur) ? c : a), 1);
    if (!nb) nb = [1, 2, 4, 8].reduce((a, c) => (Math.abs(c * 240 / dur - 128) < Math.abs(a * 240 / dur - 128) ? c : a), 1);
    e._bpm = e.be && bpm ? bpm : nb * 240 / Math.max(.2, dur - .02); e._nb = nb; return nb; } // el Traductor deja 20 ms de margen en cada compás
  const pcMenor = (k, maj) => ((((maj ? k - 3 : k) % 12) + 12) % 12);
  function tonoDif(e) { if (!e || !Number.isFinite(e.key) || GOLR.includes(e.rol)) return 0; const d = ((pcMenor(BR.key, BR.maj) - pcMenor(e.key, e.maj)) % 12 + 12) % 12; return d > 5 ? d - 12 : d; } // semitonos para que suene en el tono de tu canción
  function cmpDe(f) { const e = f && f.ty === 'tuvoz' ? smpE(f.smp) : null; if (!e || !e.c || e.k !== 'compas' || !e.o) return null; nbDe(e);
    return { cmp: 1, est: Math.max(.5, Math.min(2, e._bpm / (BR.bpm || 124))), gol: GOLR.includes(e.rol) ? 1 : 0, st: f.st || 0 }; }""")
rep(M, "else { const p0 = BANK[f.ty][f.v][1]; r = BR.maj && p0.ints ?",
       "else if (cmpDe(f)) r = renderWith('tuvoz', Object.assign({}, BANK.tuvoz[f.v][1], cmpDe(f)));\n    else { const p0 = BANK[f.ty][f.v][1]; r = BR.maj && p0.ints ?")
rep(M, "smpK = (f) => (f && f.ty === 'tuvoz' && f.smp ? '#' + f.smp : '');", "smpK = (f) => (f && f.ty === 'tuvoz' && f.smp ? '#' + f.smp + (f.st ? '^' + f.st : '') : '');")
# al importar guarda tempo y tono de la canción con cada sonido
rep(M, "o: String(q.o || c.n || 'CANCIÓN').toUpperCase().slice(0, 30), k: q.k === 'compas' ? 'compas' : 'golpe', rol: String(q.rol || '').toLowerCase().slice(0, 10) }",
       "o: String(q.o || c.n || 'CANCIÓN').toUpperCase().slice(0, 30), k: q.k === 'compas' ? 'compas' : 'golpe', rol: String(q.rol || '').toLowerCase().slice(0, 10), bpm: (+q.bpm >= 60 && +q.bpm <= 200) ? +q.bpm : (+c.bpm >= 60 && +c.bpm <= 200 ? +c.bpm : 0), be: +q.bpm >= 60 && +q.bpm <= 200 ? 1 : 0, key: Number.isFinite(+q.key) && q.key !== null && q.key !== undefined ? +q.key : (Number.isFinite(+c.key) ? +c.key : null), maj: q.maj != null ? !!q.maj : !!c.maj, nb: [1, 2, 4, 8].includes(+q.nb) ? +q.nb : 0 }")
# un compás de N compases suena una vez cada N
rep(M, "f.ed = { rows: { 0: { 0: 1 } }, all: true }; f.fr = 1; }", "f.ed = { rows: { 0: { 0: 1 } }, all: true }; f.fr = nbDe(se); f.v = Math.max(0, BANK.tuvoz.findIndex((q) => q[1].modo === 'nota')); const td = tonoDif(se); if (td) setTimeout(() => toast(se.n, 'está en otro tono que tu canción: toca AJUSTAR TONO (' + (td > 0 ? '+' : '') + td + ')', 1), 900); }", 2)
# 3. la figura guarda su ajuste de tono
rep(M, "sd: f.sd, smp: f.smp }", "sd: f.sd, smp: f.smp, st: f.st || undefined }", 3)
rep(M, "smp: smpOk(f.smp) }", "smp: smpOk(f.smp), st: stOk(f.st) }")
rep(M, "smp: smpOk(q.smp), v: q.v", "smp: smpOk(q.smp), st: stOk(q.st), v: q.v")
rep(M, "f.smp = smpOk(q.smp);", "f.smp = smpOk(q.smp); f.st = stOk(q.st);")
rep(M, "smp: smpOk(e.smp) }", "smp: smpOk(e.smp), st: stOk(e.st) }")
rep(M, "smp: smpOk(q.smp) });", "smp: smpOk(q.smp), st: stOk(q.st) });")
rep(M, "smpK = (f) =>", "stOk = (v) => (Number.isFinite(+v) ? Math.max(-6, Math.min(6, Math.round(+v))) : 0), smpK = (f) =>")
# 4. botón AJUSTAR TONO junto a FRASE
rep(H, '<button id="fra">FRASE ×1</button>', '<button id="fra">FRASE ×1</button><button id="tonb" style="display:none">AJUSTAR TONO</button>')
rep(M, "$('fra').setAttribute('aria-label', 'Largo de la frase: ×1 igual, ×2, ×4 u ×8 con vueltas distintas según la figura'); }",
"""$('fra').setAttribute('aria-label', 'Largo de la frase: ×1 igual, ×2, ×4 u ×8 con vueltas distintas según la figura'); }
    { const tf = ss.find((f) => cmpDe(f) && tonoDif(smpE(f.smp))), tb = $('tonb'); if (tb) { tb.style.display = dsel || !tf ? 'none' : ''; if (tf) { const td = tonoDif(smpE(tf.smp)), ok = tf.st === td; tb.textContent = ok ? 'TONO AJUSTADO ✓' : 'AJUSTAR TONO ' + (td > 0 ? '+' : '') + td; tb.setAttribute('aria-pressed', ok ? 'true' : 'false'); tb.setAttribute('aria-label', ok ? 'Volver al tono original del sonido' : 'Mover el sonido ' + td + ' semitonos para que suene en el tono de tu canción'); } } }""")
rep(M, "  $('fra').addEventListener('click', () => {",
"""  $('tonb').addEventListener('click', () => { const fs = F.filter((f) => sel.has(f.id) && cmpDe(f) && tonoDif(smpE(f.smp))); if (!fs.length) return; const ok = fs[0].st === tonoDif(smpE(fs[0].smp)); for (const f of fs) f.st = ok ? 0 : tonoDif(smpE(f.smp)); save(); paintUI(); toast('TONO', ok ? 'vuelve a su tono original' : 'ahora suena en el tono de tu canción', 1); });
  $('fra').addEventListener('click', () => {""")
rep(H, "#masg [hidden]{display:none!important}", "#masg [hidden]{display:none!important}\n#tonb[aria-pressed=true]{color:var(--hot)}")
# un sonido de canción no es «tu voz»: sin aviso de grabar ni botón ● VOZ
rep(M, "if (ty === 'tuvoz' && !vozHay()) toast('TU VOZ', 'toca ● VOZ y habla, canta o haz un sonido · 2 s', 1);", "if (ty === 'tuvoz' && !vozHay() && !window.__addSmpOn) toast('TU VOZ', 'toca ● VOZ y habla, canta o haz un sonido · 2 s', 1);")
rep(M, "$('grv').style.display = dsel || !on.some((f) => f.ty === 'tuvoz') ? 'none' : '';", "$('grv').style.display = dsel || !on.some((f) => f.ty === 'tuvoz' && !(smpE(f.smp) || {}).o) ? 'none' : '';")
rep(M, "add('tuvoz'); const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id;", "window.__addSmpOn = 1; try { add('tuvoz'); } finally { window.__addSmpOn = 0; } const f = F[F.length - 1]; if (f && f.ty === 'tuvoz') { f.smp = id;", 2)
