/* Motor de sonido propio — JS puro, sin librerías. Cada sonido se calcula muestra por muestra. */
const SR = 44100;
let STEP = 60 / 124 / 4; // semicorchea; cambia con el tempo del suelo
function setStep(s) { STEP = s; }

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

class SVF {
  constructor() { this.a = 0; this.b = 0; this.lp = 0; this.bp = 0; this.hp = 0; }
  run(x, fc, q) {
    const g = Math.tan(Math.PI * Math.max(20, Math.min(fc, SR * 0.45)) / SR), k = 1 / q;
    const a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2;
    const v3 = x - this.b, v1 = a1 * this.a + a2 * v3, v2 = this.b + a2 * this.a + a3 * v3;
    this.a = 2 * v1 - this.a; this.b = 2 * v2 - this.b;
    this.lp = v2; this.bp = v1; this.hp = x - k * v1 - v2; return this;
  }
}

function blep(t, dt) { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; }
class Osc {
  constructor(ph = 0) { this.p = ph; }
  adv(f) { this.p += f / SR; if (this.p >= 1) this.p -= 1; }
  saw(f) { const dt = f / SR; const v = 2 * this.p - 1 - blep(this.p, dt); this.adv(f); return v; }
  sq(f, pw = 0.5) { const dt = f / SR; let v = (this.p < pw ? 1 : -1) + blep(this.p, dt) - blep((this.p + 1 - pw) % 1, dt) - (2 * pw - 1); this.adv(f); return v; }
  sin(f) { const v = Math.sin(2 * Math.PI * this.p); this.adv(f); return v; }
}

/* ---------- KICK ---------- */
function kick(p) {
  const n = Math.floor(SR * p.dur), o = new Float32Array(n), r = rng(11), hp = new SVF(), lp = new SVF();
  let ph = 0; const dn = Math.tanh(p.drive);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fr = p.f0 + (p.f1 - p.f0) * Math.exp(-t / p.tp) + (p.f2 || 0) * Math.exp(-t / 0.004);
    ph += fr / SR;
    let s = Math.sin(2 * Math.PI * ph);
    if (p.h2) s += p.h2 * Math.sin(4 * Math.PI * ph) * Math.exp(-t / 0.03);
    const a = Math.min(1, t / 0.0008) * (t < p.hold ? 1 : Math.exp(-(t - p.hold) / p.tau));
    s *= a;
    if (p.click) s += hp.run((r() * 2 - 1) * Math.exp(-t / p.ct) * p.click, p.cf, 0.7).hp;
    s = Math.tanh(s * p.drive) / dn;
    if (p.lp) s = lp.run(s, p.lp, 0.7).lp;
    o[i] = s;
  }
  return o;
}

/* ---------- BAJO (frase de 1 compás) ---------- */
const PAT = {
  off: [[2, 2, 0, 1], [6, 2, 0, 1], [10, 2, 0, 1], [14, 2, 0, .9]],
  roll: [[1, 1, 0, .8], [2, 1, 0, 1], [3, 1, 0, .8], [5, 1, 0, .8], [6, 1, 0, 1], [7, 1, 0, .8], [9, 1, 0, .8], [10, 1, 0, 1], [11, 1, 3, .8], [13, 1, 0, .8], [14, 1, 0, 1], [15, 1, -2, .8]],
  sync: [[0, 1, 0, .9], [3, 2, 0, 1], [6, 1, 0, .9], [10, 1, 3, 1], [11, 2, 0, .9], [14, 1, -2, 1]],
  groove: [[0, 2, 0, 1], [3, 1, 0, .9], [6, 2, 0, 1], [8, 1, 12, .7], [11, 2, 0, 1], [14, 1, 3, .9]],
  long: [[2, 5, 0, 1], [8, 1, 0, .8], [10, 4, 0, 1], [14, 2, -2, .9]],
  jump: [[0, 1, 0, 1], [2, 1, 12, .8], [3, 1, 0, .9], [6, 1, 0, 1], [7, 1, 12, .7], [10, 1, 0, 1], [11, 1, 7, .8], [14, 1, 12, .8]],
};
function bass(p) {
  const n = Math.floor(SR * (STEP * 16 + 0.25)), o = new Float32Array(n);
  const o1 = new Osc(), o2 = new Osc(0.3), sub = new Osc(), mod = new Osc(), f = new SVF();
  const notes = PAT[p.pat]; let ni = -1, cur = null, tOn = 0, freq = p.root, target = p.root, car = 0;
  const gk = p.glide ? 1 - Math.exp(-1 / (SR * p.glide)) : 1;
  const gate = p.gate || 0.8, dec = p.dec || 0.2, sus = p.sus == null ? 0.5 : p.sus, rel = p.rel || 0.03, drive = p.drive || 1.5;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    while (ni + 1 < notes.length && t >= notes[ni + 1][0] * STEP) { ni++; cur = notes[ni]; tOn = t; target = p.root * Math.pow(2, cur[2] / 12); }
    if (!cur) { o[i] = 0; continue; }
    freq += (target - freq) * gk;
    const tn = t - tOn, len = cur[1] * STEP * gate;
    let a;
    if (tn < len) a = Math.min(1, tn / 0.003) * (sus + (1 - sus) * Math.exp(-tn / dec));
    else a = (sus + (1 - sus) * Math.exp(-len / dec)) * Math.exp(-(tn - len) / rel);
    a *= cur[3];
    let s = 0;
    if (p.type === 'fm') {
      const idx = p.idx * Math.exp(-tn / p.idec) + (p.idx0 || 0);
      s = Math.sin(2 * Math.PI * car + idx * mod.sin(freq * p.ratio)); car += freq / SR; if (car >= 1) car -= 1;
    } else {
      if (p.saw) s += p.saw * o1.saw(freq);
      if (p.sq) s += p.sq * o2.sq(freq, p.pw || 0.5);
      if (p.saw2) s += p.saw2 * o2.saw(freq * p.det);
    }
    if (p.sub) s += p.sub * sub.sin(freq);
    if (p.cut) s = f.run(s, Math.min(p.cut + p.env * Math.exp(-tn / p.fdec), 12000), p.q || 1).lp;
    o[i] = Math.tanh(s * a * drive);
  }
  let x1 = 0, y1 = 0; for (let i = 0; i < n; i++) { const x = o[i]; y1 = 0.9972 * (y1 + x - x1); x1 = x; o[i] = y1; } // quita el desbalance (DC)
  return o;
}

/* ---------- HAT ---------- */
const METAL = [1, 1.342, 1.2312, 1.6532, 1.9523, 2.1523];
function hat(p) {
  const n = Math.floor(SR * Math.min(1.4, Math.max(0.12, p.tau * 6 + (p.flam || 0)))), o = new Float32Array(n), r = rng(23);
  const os = METAL.map((_, i) => new Osc(i * 0.13)), bp = new SVF(), hp = new SVF(); let pc = 0, pm = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let s = 0;
    if (p.metal) { let m = 0; for (let k = 0; k < 6; k++) m += os[k].sq(p.base * METAL[k] * 5.2); s += p.metal * m / 3; }
    if (p.noise) s += p.noise * (r() * 2 - 1);
    if (p.fm) { pm += p.fc * p.fr / SR; pc += p.fc / SR; s += p.fm * Math.sin(2 * Math.PI * pc + p.idx * Math.sin(2 * Math.PI * pm)); }
    if (p.bp) s = bp.run(s, p.bp, p.bq || 1).bp * 1.5;
    s = hp.run(s, p.hp, 0.8).hp;
    const env = (tt) => tt < 0 ? 0 : Math.min(1, tt / (p.att || 0.0005)) * (p.tau2 ? 0.6 * Math.exp(-tt / p.tau2) + 0.4 * Math.exp(-tt / p.tau) : Math.exp(-tt / p.tau));
    let a = env(t); if (p.flam) a = 0.6 * a + env(t - p.flam);
    s *= a;
    if (p.drive) s = Math.tanh(s * p.drive);
    o[i] = s;
  }
  return o;
}

/* ---------- PERCUSIÓN ---------- */
function perc(p) {
  const n = Math.floor(SR * p.dur), o = new Float32Array(n), r = rng(37), f1 = new SVF(), f2 = new SVF();
  let ph = 0, ph2 = 0, pm = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, nz = r() * 2 - 1; let s = 0;
    switch (p.t) {
      case 'clap': {
        let a = 0; for (let k = 0; k < p.n; k++) { const tt = t - k * 0.011; if (tt >= 0) a = Math.max(a, Math.exp(-tt / 0.005)); }
        const tl = t - (p.n - 1) * 0.011; if (tl >= 0) a = Math.max(a, 0.7 * Math.exp(-tl / p.tau));
        s = f1.run(nz * a, p.fc, p.q).bp * 2; s = f2.run(s, 500, 0.7).hp; break;
      }
      case 'rim': {
        ph += p.f / SR; ph2 += p.f2 / SR;
        s = (Math.sin(2 * Math.PI * ph) + 0.6 * Math.sin(2 * Math.PI * ph2)) * Math.exp(-t / p.tau) + nz * 0.5 * Math.exp(-t / 0.002);
        s = f1.run(s, 300, 0.7).hp; s = Math.tanh(s * 2); break;
      }
      case 'wood': {
        ph += p.f / SR; ph2 += p.f * 2.71 / SR;
        s = Math.sin(2 * Math.PI * ph) * Math.exp(-t / p.tau) + 0.4 * Math.sin(2 * Math.PI * ph2) * Math.exp(-t / (p.tau * 0.4)) + nz * 0.2 * Math.exp(-t / 0.0015); break;
      }
      case 'tom': {
        ph += p.f * (1 + (p.drop - 1) * Math.exp(-t / 0.02)) / SR;
        s = Math.sin(2 * Math.PI * ph) * Math.min(1, t / 0.001) * Math.exp(-t / p.tau) + f1.run(nz, p.f * 4, 1).bp * 0.35 * Math.exp(-t / 0.006);
        s = Math.tanh(s * 1.6); break;
      }
      case 'snare': {
        ph += p.f * (1 + 0.5 * Math.exp(-t / 0.01)) / SR;
        s = Math.sin(2 * Math.PI * ph) * Math.exp(-t / (p.tau * 0.5)) * 0.8 + f1.run(nz, p.hp, 0.8).hp * p.nz * Math.exp(-t / p.tau);
        s = Math.tanh(s * 1.5); break;
      }
      case 'shaker': {
        const a = t < p.att ? Math.pow(t / p.att, 2) : Math.exp(-(t - p.att) / p.tau);
        s = f1.run(nz, p.hp, 0.9).hp * a; break;
      }
      case 'blip': {
        pm += p.f * p.ratio / SR; ph += p.f / SR;
        s = Math.sin(2 * Math.PI * ph + p.idx * Math.exp(-t / (p.idec || p.tau)) * Math.sin(2 * Math.PI * pm)) * Math.min(1, t / 0.001) * Math.exp(-t / p.tau); break;
      }
      case 'bell': {
        ph += p.f / SR; ph2 += p.f2 / SR;
        const a = (ph % 1 < 0.5 ? 1 : -1) + (ph2 % 1 < 0.5 ? 1 : -1);
        s = f1.run(a, (p.f + p.f2) * 0.75, 2.5).bp * (0.7 * Math.exp(-t / p.tau) + 0.3 * Math.exp(-t / 0.012)); break;
      }
      case 'tick': {
        s = f1.run(i < 4 ? 1 : nz * 0.4 * Math.exp(-t / 0.001), p.bp, p.q).bp * 3; s = Math.tanh(s); break;
      }
    }
    o[i] = s;
  }
  return o;
}

/* ---------- ÁCIDO (línea de 1 o 2 compases, filtro de escalera de 4 polos) ---------- */
class Ladder {
  constructor() { this.s = [0, 0, 0, 0]; }
  run(x, fc, res) {
    const g = 1 - Math.exp(-Math.PI * Math.max(20, Math.min(fc, 16000)) / SR), s = this.s; // 2x sobremuestreo
    for (let k = 0; k < 2; k++) {
      const u = Math.tanh(x - 4 * res * s[3]);
      s[0] += g * (u - s[0]); s[1] += g * (s[0] - s[1]); s[2] += g * (s[1] - s[2]); s[3] += g * (s[2] - s[3]);
    }
    return s[3];
  }
}
// cada paso: 0 = silencio, o [semitonos, acento, ligado]
const APAT = {
  a: [[0, 1, 0], [0, 0, 0], [12, 0, 0], 0, [0, 0, 1], [3, 1, 0], 0, [0, 0, 0], [12, 1, 0], [0, 0, 0], 0, [7, 0, 1], [0, 0, 0], [10, 1, 0], [0, 0, 1], [12, 0, 0]],
  b: [[0, 0, 1], [12, 0, 1], [0, 1, 0], [0, 0, 0], 0, [7, 0, 1], [10, 1, 1], [12, 0, 0], [0, 0, 0], 0, [3, 0, 1], [0, 1, 0], [0, 0, 0], [-2, 0, 1], [0, 0, 0], [12, 1, 0]],
  c: [[0, 1, 0], [0, 0, 0], [0, 0, 0], [12, 1, 0], [0, 0, 0], [0, 0, 0], [3, 1, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [12, 1, 0], [0, 0, 0], [0, 0, 0], [7, 1, 0], [0, 0, 0], [10, 0, 0]],
  d: [0, 0, [0, 1, 0], 0, 0, 0, 0, [12, 0, 0], 0, 0, [0, 0, 1], [3, 1, 0], 0, 0, 0, [0, 0, 0]],
  e: [0, 0, [0, 1, 1], [0, 0, 0], 0, 0, [0, 0, 1], [12, 1, 0], 0, 0, [0, 0, 1], [0, 0, 0], 0, 0, [-2, 1, 1], [0, 0, 0]],
  f: [[0, 1, 0], 0, [15, 0, 0], [7, 0, 0], 0, [24, 1, 0], [12, 0, 0], 0, [3, 0, 0], [19, 1, 0], 0, [10, 0, 0], [0, 0, 0], 0, [27, 1, 0], [12, 0, 0]],
};
function acid(p) {
  const bars = p.bars || 1, steps = 16 * bars, n = Math.floor(SR * (STEP * steps + 0.3)), o = new Float32Array(n);
  const pat = APAT[p.pat], osc = new Osc(), mod = new Osc(), sub = new Osc(), lad = new Ladder(), r = rng(53);
  const gk = 1 - Math.exp(-1 / (SR * 0.035)), dec = p.dec || 0.15, drive = p.drive || 1.5, res = p.res == null ? 0.8 : p.res;
  let freq = p.root, target = p.root, tOn = -1, acc = 0, gateEnd = -1, prevSlide = false, last = -1, car = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, si = Math.floor(t / STEP);
    if (si !== last && si < steps) {
      last = si; const st = pat[si % 16];
      if (st) {
        target = p.root * Math.pow(2, st[0] / 12);
        if (!prevSlide) { tOn = t; acc = st[1]; freq = target; } else if (st[1]) acc = Math.max(acc, 0.6);
        gateEnd = t + STEP * (st[2] ? 1.02 : (p.gate || 0.55)); prevSlide = !!st[2];
      } else prevSlide = false;
    }
    if (tOn < 0) continue;
    freq += (target - freq) * gk;
    const tn = t - tOn, fe = Math.exp(-tn / (acc ? dec * 0.7 : dec));
    let a = Math.min(1, tn / 0.002) * (0.55 + 0.45 * Math.exp(-tn / 0.25)); if (t > gateEnd) a *= Math.exp(-(t - gateEnd) / 0.012);
    a *= acc ? 1.35 : 1;
    let s;
    if (p.type === 'sq') s = osc.sq(freq, 0.5);
    else if (p.type === 'fold') { const d = (p.fold || 3) * (0.4 + 0.6 * fe) * (acc ? 1.4 : 1); s = Math.sin(d * osc.sin(freq)); }
    else if (p.type === 'ping') s = (tn < 0.0015 ? 3 : 0) + (r() * 2 - 1) * 0.02;
    else if (p.type === 'fm') { s = Math.sin(2 * Math.PI * car + p.idx * fe * mod.sin(freq * p.ratio)); car += freq / SR; if (car >= 1) car -= 1; }
    else s = osc.saw(freq);
    if (p.sub) s += p.sub * sub.sin(freq * 0.5);
    const k = Math.min(1, t / (STEP * steps)), sw = p.sweep ? Math.pow(p.sweep, k) : 1;
    const base = p.type === 'ping' ? freq * (p.mult || 2) : p.cut * sw;
    if (p.cut || p.type === 'ping') s = lad.run(s * (p.pre || 1), base + (p.env || 0) * fe * (acc ? 1.7 : 1), res) * (1 + res * 2);
    o[i] = Math.tanh(s * a * drive);
  }
  let x1 = 0, y1 = 0; for (let i = 0; i < n; i++) { const x = o[i]; y1 = 0.995 * (y1 + x - x1); x1 = x; o[i] = y1; }
  return o;
}

/* ---------- EFECTOS ESTÉREO ---------- */
function delayPP(L, R, time, fb, mix) {
  const d = Math.floor(SR * time), bl = new Float32Array(d), br = new Float32Array(d); let w = 0, zl = 0, zr = 0;
  for (let i = 0; i < L.length; i++) {
    const ol = bl[w], or = br[w];
    zl += 0.35 * (ol - zl); zr += 0.35 * (or - zr);
    bl[w] = (L[i] + R[i]) * 0.5 + zr * fb; br[w] = zl * fb;
    L[i] += ol * mix; R[i] += or * mix; w = (w + 1) % d;
  }
}
function reverb(L, R, mix, decay, damp) {
  const CL = [1116, 1188, 1277, 1356, 1422, 1491], AP = [556, 441, 341];
  const mk = (off) => ({ c: CL.map(l => ({ b: new Float32Array(l + off), i: 0, z: 0 })), a: AP.map(l => ({ b: new Float32Array(l + off), i: 0 })) });
  const run = (st, x) => {
    let s = 0;
    for (const c of st.c) { const y = c.b[c.i]; c.z = y * (1 - damp) + c.z * damp; c.b[c.i] = x + c.z * decay; c.i = (c.i + 1) % c.b.length; s += y; }
    for (const a of st.a) { const y = a.b[a.i]; a.b[a.i] = s + y * 0.5; a.i = (a.i + 1) % a.b.length; s = y - s; }
    return s;
  };
  const sl = mk(0), sr = mk(23);
  for (let i = 0; i < L.length; i++) {
    const x = (L[i] + R[i]) * 0.02;
    const wl = run(sl, x), wr = run(sr, x);
    L[i] = L[i] * (1 - mix * 0.5) + wl * mix * 1.6; R[i] = R[i] * (1 - mix * 0.5) + wr * mix * 1.6;
  }
}

/* ---------- ACORDE ---------- */
function chord(p) {
  const n = Math.floor(SR * 3.0), L = new Float32Array(n), R = new Float32Array(n);
  const fs = p.ints.map(s => 440 * Math.pow(2, (p.root + s - 69) / 12));
  const V = fs.map((fq, k) => ({ fq, a: new Osc(k * 0.17), b: new Osc(k * 0.31 + 0.5), c: new Osc(k * 0.07), m: new Osc(), pan: (k % 2 ? 1 : -1) * 0.35 * (k ? 1 : 0), cp: 0 }));
  const fl = new SVF(), fr = new SVF();
  const att = p.att || 0.002, gate = p.gate || 0.25, dec = p.dec || 0.25, sus = p.sus == null ? 0.2 : p.sus, rel = p.rel || 0.12, det = p.det || 1.006;
  const lvl = (t) => t < att ? t / att : sus + (1 - sus) * Math.exp(-(t - att) / dec);
  const drv = p.drive || 1.2;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let l = 0, r = 0;
    const a = t < gate ? lvl(t) : lvl(gate) * Math.exp(-(t - gate) / rel);
    if (a < 1e-5 && t > gate) { L[i] = 0; R[i] = 0; continue; }
    for (const v of V) {
      let s;
      if (p.type === 'organ') { s = p.h[0] * v.a.sin(v.fq) + p.h[1] * v.b.sin(v.fq * 2) + p.h[2] * v.c.sin(v.fq * 3) + (p.h[3] || 0) * Math.exp(-t / 0.02) * v.m.sin(v.fq * 4); }
      else if (p.type === 'ep') { const ix = p.idx * Math.exp(-t / p.idec) * Math.min(1, 300 / v.fq + 0.4); s = Math.sin(2 * Math.PI * v.cp + ix * v.m.sin(v.fq * p.ratio)); v.cp += v.fq / SR; if (v.cp >= 1) v.cp -= 1; s += 0.25 * v.a.sin(v.fq * 1.003); }
      else { s = v.a.saw(v.fq) + v.b.saw(v.fq * det) + (p.pulse ? p.pulse * v.c.sq(v.fq * 0.5, 0.35) : 0); s *= 0.5; }
      l += s * (1 - v.pan) * 0.5; r += s * (1 + v.pan) * 0.5;
    }
    l /= Math.sqrt(V.length); r /= Math.sqrt(V.length);
    if (p.cut) { const fc = Math.min(p.cut + (p.env || 0) * Math.exp(-t / (p.fdec || 0.1)), 14000); l = fl.run(l, fc, p.q || 1).lp; r = fr.run(r, fc, p.q || 1).lp; }
    L[i] = Math.tanh(l * a * drv); R[i] = Math.tanh(r * a * drv);
  }
  if (p.dly) delayPP(L, R, STEP * (p.dt || 3), p.fb || 0.5, p.dly);
  if (p.rev) reverb(L, R, p.rev, p.rdec || 0.84, 0.35);
  return [L, R];
}

/* ---------- DRONE (tono continuo: todas sus frecuencias caben exactas en el loop, así se repite sin corte) ---------- */
function drone(p) {
  const T = STEP * 32, n = Math.round(SR * T), L = new Float32Array(n), R = new Float32Array(n), qz = (f) => Math.max(1, Math.round(f * T)) / T, TAU = 2 * Math.PI;
  const f0 = 440 * Math.pow(2, (p.root - 69) / 12), parts = [];
  for (const s of p.ints) { const f = qz(f0 * Math.pow(2, s / 12)); parts.push([f, 0], [f + (p.beat || 1) / T, 1]); }
  const fl = new SVF(), fr = new SVF(), nz = new SVF(), r = rng(71), dr = p.drive || 1.5, ratio = p.ratio || 2;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
    const t = i / SR, l1 = Math.sin(TAU * t / T), l2 = Math.sin(TAU * 2 * t / T + 1), l3 = Math.sin(TAU * 3 * t / T + 2);
    let a = 0, b = 0;
    for (let k = 0; k < parts.length; k++) {
      const ph = (parts[k][0] * t) % 1; let w;
      if (p.wave === 'saw') w = 2 * ph - 1; else if (p.wave === 'sq') w = ph < .5 + .3 * l2 ? 1 : -1;
      else if (p.wave === 'fm') w = Math.sin(TAU * ph + (p.idx || 2) * (.6 + .4 * l1) * Math.sin(TAU * ((parts[k][0] * ratio * t) % 1))); else w = Math.sin(TAU * ph);
      const amp = (1 + .35 * (k % 2 ? l2 : l3)) / parts.length; a += w * amp * (parts[k][1] ? .35 : 1); b += w * amp * (parts[k][1] ? 1 : .35);
    }
    if (p.air) { const z = nz.run(r() * 2 - 1, 2500 + 1500 * l3, 3).bp * p.air * (.6 + .4 * l1); a += z; b += z; }
    const fc = p.cut * Math.pow(2, (p.mov == null ? 1 : p.mov) * l1 + .3 * l3);
    a = fl.run(a, fc, p.q || 1).lp; b = fr.run(b, fc, p.q || 1).lp;
    if (pass) { L[i] = Math.tanh(a * dr); R[i] = Math.tanh(b * dr); }
  }
  return [L, R];
}

/* ---------- BLEEP (pitido corto de máquina; sin ondas cuadradas crudas para que no suene a 8 bits) ---------- */
function bleep(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), R = new Float32Array(n), TAU = 2 * Math.PI, hold = p.hold || 0; let ph = 0, pm = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = p.f * (1 + (p.drop || 0) * Math.exp(-t / (p.dt || .02))) * (1 + (p.vib || 0) * Math.sin(TAU * (p.vr || 30) * t));
    ph += f / SR; pm += f * (p.ratio || 2) / SR;
    const w = p.wave === 'tri' ? 4 * Math.abs((ph % 1) - .5) - 1 : p.wave === 'fm' ? Math.sin(TAU * ph + (p.idx || 2) * Math.exp(-t / (p.idec || .05)) * Math.sin(TAU * pm)) : Math.sin(TAU * ph);
    L[i] = R[i] = w * Math.min(1, t / (p.att || .002)) * (t < hold ? 1 : Math.exp(-(t - hold) / p.tau));
  }
  if (p.dly) delayPP(L, R, STEP * (p.ds || 2), p.fb || .4, p.dly);
  if (p.rev) reverb(L, R, p.rev, .82, .4);
  return [L, R];
}
/* ---------- RUIDO (barridos, soplos y estática) ---------- */
function noise(p) {
  const n = Math.floor(SR * p.len), L = new Float32Array(n), R = new Float32Array(n), r = rng(p.seed || 5), fl = new SVF(), fr = new SVF(), o = p.out || 'lp';
  for (let i = 0; i < n; i++) {
    const u = i / n; let x = r() * 2 - 1, y = r() * 2 - 1;
    if (p.crackle) { x = r() < p.crackle ? x * 4 : 0; y = r() < p.crackle ? y * 4 : 0; }
    const sw = p.dir > 0 ? u : p.dir < 0 ? 1 - u : Math.sin(Math.PI * u), fc = p.f0 * Math.pow(p.f1 / p.f0, sw);
    const env = p.shape === 'up' ? Math.pow(u, p.pw || 2) : p.shape === 'down' ? Math.pow(1 - u, p.pw || 2) : p.shape === 'swell' ? Math.pow(Math.sin(Math.PI * u), 2) : Math.exp(-(i / SR) / (p.tau || .08)) * Math.min(1, i / 60);
    L[i] = fl.run(x, fc, p.q || 1)[o] * env; R[i] = fr.run(y, fc, p.q || 1)[o] * env;
  }
  if (p.rev) reverb(L, R, p.rev, .86, .3);
  return [L, R];
}

/* ---------- VOZ (vocales sintéticas: una fuente con tono pasa por tres resonancias, como una garganta) ---------- */
const FORM = { a: [800, 1150, 2900], e: [400, 1600, 2700], i: [270, 2140, 2950], o: [450, 800, 2830], u: [325, 700, 2700] };
function voz(p) {
  const n = Math.floor(SR * (p.len || .4)), L = new Float32Array(n), R = new Float32Array(n), r = rng(31), f1 = new SVF(), f2 = new SVF(), f3 = new SVF(), hp = new SVF();
  const A = FORM[p.v[0]], B = FORM[p.v[1] || p.v[0]], br = p.breath || 0, hold = p.hold || 0, TAU = 2 * Math.PI; let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = i / n, f = p.f * (1 + (p.vib == null ? .012 : p.vib) * Math.sin(TAU * 5.5 * t)) * (1 + (p.bend || 0) * (1 - u)); ph += f / SR;
    const nz = r() * 2 - 1, src = (2 * (ph % 1) - 1) * (1 - br) + nz * br * 1.5, k = Math.min(1, u * 1.6);
    let y = f1.run(src, A[0] + (B[0] - A[0]) * k, 8).bp + .6 * f2.run(src, A[1] + (B[1] - A[1]) * k, 10).bp + .3 * f3.run(src, A[2] + (B[2] - A[2]) * k, 10).bp;
    let env = Math.min(1, t / (p.att || .008)) * (t < hold ? 1 : Math.exp(-(t - hold) / p.tau));
    if (p.chop) env *= (t / (STEP * .5)) % 1 < .5 ? 1 : .08;
    y *= env; if (p.cons && t < .04) y += hp.run(nz, 3500, 1).hp * p.cons * Math.exp(-t / .008);
    L[i] = R[i] = Math.tanh(y * 1.4);
  }
  if (p.rev) reverb(L, R, p.rev, .86, .35);
  return [L, R];
}
/* ---------- ZAP (disparos: el tono cae o sube muy rápido hasta una nota) ---------- */
function zap(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), R = new Float32Array(n), r = rng(47), hp = new SVF(), TAU = 2 * Math.PI, dr = p.drive || 1.4; let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = p.f0 * Math.pow(p.f1 / p.f0, Math.exp(-t / p.dt)) * (1 + (p.wob || 0) * Math.sin(TAU * (p.wr || 12) * t)); ph += f / SR;
    let w = p.wave === 'fm' ? Math.sin(TAU * ph + (p.idx || 3) * Math.exp(-t / (p.idec || .06)) * Math.sin(TAU * ph * (p.ratio || 2))) : p.wave === 'fold' ? Math.sin((p.fold || 4) * (.3 + .7 * Math.exp(-t / p.dt)) * Math.sin(TAU * ph)) : Math.sin(TAU * ph);
    w *= Math.min(1, t / .001) * Math.exp(-t / p.tau);
    if (p.click) w += hp.run(r() * 2 - 1, 5000, .8).hp * p.click * Math.exp(-t / .003);
    L[i] = R[i] = Math.tanh(w * dr);
  }
  if (p.dly) delayPP(L, R, STEP * (p.ds || 2), p.fb || .4, p.dly);
  if (p.rev) reverb(L, R, p.rev, .84, .35);
  return [L, R];
}

/* ---------- BANCO: ronda 1 ---------- */
const m7 = [0, 3, 7, 10], m9 = [0, 3, 7, 10, 14], M7 = [0, 4, 7, 11], sus4 = [0, 5, 7, 10], m11 = [0, 3, 10, 14, 17], q4 = [0, 5, 10, 15];
const BANK = {
  kick: [
    ['redondo profundo', { f0: 45, f1: 160, tp: .035, tau: .28, hold: .02, drive: 1.2, dur: .9 }],
    ['redondo con punta', { f0: 47, f1: 220, tp: .028, tau: .25, hold: .02, click: .25, ct: .003, cf: 2500, drive: 1.5, dur: .8 }],
    ['house clásico', { f0: 52, f1: 300, tp: .022, tau: .2, hold: .03, click: .35, ct: .004, cf: 3500, drive: 2, dur: .7 }],
    ['house apretado', { f0: 55, f1: 320, tp: .018, tau: .14, hold: .02, click: .4, ct: .003, cf: 4000, drive: 2.2, dur: .5 }],
    ['corto seco', { f0: 58, f1: 260, tp: .015, tau: .09, hold: .015, click: .3, ct: .002, cf: 5000, drive: 1.8, dur: .35 }],
    ['golpe sordo', { f0: 50, f1: 140, tp: .03, tau: .12, hold: .02, drive: 1.3, lp: 900, dur: .45 }],
    ['sub largo', { f0: 42, f1: 150, tp: .04, tau: .45, hold: .03, click: .1, ct: .003, cf: 2000, drive: 1.3, dur: 1.2 }],
    ['sub largo oscuro', { f0: 40, f1: 120, tp: .05, tau: .5, hold: .04, drive: 1.1, lp: 600, dur: 1.3 }],
    ['saturado', { f0: 50, f1: 280, tp: .025, tau: .25, hold: .04, click: .3, ct: .004, cf: 3000, drive: 5, dur: .8 }],
    ['saturado duro', { f0: 48, f1: 350, tp: .02, tau: .3, hold: .06, click: .4, ct: .003, cf: 4000, drive: 9, lp: 5000, dur: .9 }],
    ['rumble', { f0: 44, f1: 200, tp: .03, tau: .4, hold: .08, click: .2, ct: .004, cf: 2500, drive: 6, lp: 1800, dur: 1.1 }],
    ['pegada alta', { f0: 54, f1: 450, tp: .012, tau: .18, hold: .02, click: .5, ct: .002, cf: 6000, drive: 2.5, f2: 400, dur: .6 }],
    ['knock medio', { f0: 60, f1: 240, tp: .03, tau: .13, hold: .02, click: .2, ct: .003, cf: 2000, drive: 2, h2: .5, dur: .5 }],
    ['blando', { f0: 48, f1: 110, tp: .05, tau: .22, hold: .01, drive: 1, lp: 1200, dur: .7 }],
    ['minimal con click', { f0: 50, f1: 180, tp: .02, tau: .2, hold: .02, click: .7, ct: .0015, cf: 7000, drive: 1.4, dur: .7 }],
    ['minimal sin punta', { f0: 53, f1: 130, tp: .025, tau: .16, hold: .02, drive: 1.6, dur: .55 }],
    ['grave elástico', { f0: 43, f1: 260, tp: .06, tau: .32, hold: .03, click: .15, ct: .003, cf: 3000, drive: 1.8, dur: .9 }],
    ['tom grave', { f0: 62, f1: 190, tp: .05, tau: .2, hold: .02, click: .1, ct: .003, cf: 2500, drive: 1.5, dur: .6 }],
    ['largo con pegada', { f0: 49, f1: 330, tp: .02, tau: .36, hold: .05, click: .45, ct: .004, cf: 4500, drive: 2.8, dur: 1.0 }],
    ['club grande', { f0: 46, f1: 300, tp: .024, tau: .34, hold: .07, click: .35, ct: .003, cf: 3500, drive: 4, lp: 7000, h2: .3, dur: 1.0 }],
  ],
  bajo: [
    ['sub puro', { root: 49, pat: 'off', sub: 1, dec: .3, sus: .7 }],
    ['sub corto rodante', { root: 49, pat: 'roll', sub: 1, gate: .6, dec: .08, sus: .2, drive: 1.8 }],
    ['sub con cuerpo', { root: 46.25, pat: 'off', sub: 1, saw: .3, cut: 300, env: 400, fdec: .1 }],
    ['FM redondo', { type: 'fm', root: 49, pat: 'sync', ratio: 1, idx: 2.5, idec: .12, sub: .5 }],
    ['FM pluck', { type: 'fm', root: 55, pat: 'roll', ratio: 2, idx: 4, idec: .06, dec: .15, sus: .1, sub: .4 }],
    ['FM hueco', { type: 'fm', root: 49, pat: 'groove', ratio: 3, idx: 2, idec: .1, sub: .5 }],
    ['FM gomoso', { type: 'fm', root: 43.65, pat: 'sync', ratio: 1, idx: 5, idec: .2, idx0: .5, glide: .02, sub: .4 }],
    ['FM metálico', { type: 'fm', root: 55, pat: 'off', ratio: 3.5, idx: 3, idec: .05, sub: .6 }],
    ['saw oscuro', { root: 49, pat: 'off', saw: 1, cut: 180, env: 500, fdec: .12, q: 1.5, sub: .6 }],
    ['saw pluck', { root: 55, pat: 'roll', saw: 1, cut: 150, env: 1800, fdec: .06, q: 2, dec: .12, sus: .15, sub: .3 }],
    ['saw abierto', { root: 46.25, pat: 'groove', saw: 1, cut: 500, env: 2500, fdec: .15, q: 1.2, drive: 2.5, sub: .3 }],
    ['cuadrado hueco', { root: 49, pat: 'sync', sq: 1, cut: 250, env: 600, fdec: .1, q: 1.5, sub: .5 }],
    ['pulso fino', { root: 55, pat: 'roll', sq: 1, pw: .2, cut: 400, env: 1200, fdec: .08, q: 2, sub: .4 }],
    ['reese', { root: 43.65, pat: 'long', saw: 1, saw2: 1, det: 1.012, cut: 350, env: 300, fdec: .3, sub: .5, drive: 2, sus: .8 }],
    ['reese sucio', { root: 49, pat: 'long', saw: 1, saw2: 1, det: 1.02, cut: 600, env: 400, fdec: .3, drive: 5, sus: .8 }],
    ['ácido suave', { root: 55, pat: 'sync', saw: 1, cut: 200, env: 1500, fdec: .1, q: 6, glide: .03, drive: 2 }],
    ['ácido fuerte', { root: 49, pat: 'groove', sq: 1, cut: 250, env: 3000, fdec: .08, q: 10, glide: .02, drive: 3.5 }],
    ['rodante grave', { root: 43.65, pat: 'roll', sub: 1, sq: .25, cut: 200, env: 300, fdec: .05, gate: .5, dec: .07, sus: .3 }],
    ['saltarín', { type: 'fm', root: 49, pat: 'jump', ratio: 1, idx: 3, idec: .08, dec: .12, sus: .3, sub: .3 }],
    ['largo deslizante', { root: 46.25, pat: 'long', sub: 1, saw: .4, cut: 220, env: 200, fdec: .2, glide: .06, sus: .8 }],
  ],
  hat: [
    ['cerrado fino', { noise: 1, hp: 8000, tau: .02 }],
    ['cerrado seco', { noise: 1, hp: 6000, tau: .012 }],
    ['cerrado metálico', { metal: 1, base: 540, bp: 9000, hp: 7000, tau: .025 }],
    ['cerrado grueso', { metal: 1, base: 400, bp: 7000, hp: 6000, tau: .035 }],
    ['cerrado oscuro', { noise: 1, bp: 4500, bq: 1.5, hp: 3000, tau: .03 }],
    ['cerrado brillante', { noise: .6, metal: .6, base: 700, hp: 10000, tau: .018 }],
    ['tick', { noise: 1, hp: 9000, tau: .005 }],
    ['tick metálico', { metal: 1, base: 900, hp: 9000, tau: .008 }],
    ['medio abierto', { noise: 1, hp: 7000, tau: .08 }],
    ['abierto corto', { metal: 1, base: 540, bp: 8500, hp: 7000, tau: .14 }],
    ['abierto largo', { metal: .8, noise: .4, base: 480, hp: 6500, tau: .3 }],
    ['abierto aire', { noise: 1, hp: 9000, tau: .25 }],
    ['abierto sucio', { metal: 1, base: 420, hp: 5000, tau: .2, drive: 4 }],
    ['arenoso', { noise: 1, bp: 6000, bq: 3, hp: 4000, tau: .04 }],
    ['silbante', { noise: 1, bp: 11000, bq: 4, hp: 8000, tau: .05 }],
    ['FM vidrio', { fm: 1, fc: 6200, fr: 1.41, idx: 3, hp: 6000, tau: .03 }],
    ['FM campana', { fm: 1, fc: 4800, fr: 2.76, idx: 2, hp: 5000, tau: .06 }],
    ['doble', { noise: 1, hp: 7500, tau: .015, flam: .03 }],
    ['shaker corto', { noise: 1, hp: 6000, att: .012, tau: .03 }],
    ['platillo suave', { metal: 1, base: 350, bp: 6000, bq: .7, hp: 4500, tau: .4, tau2: .05 }],
  ],
  perc: [
    ['clap clásico', { t: 'clap', fc: 1200, q: 1.5, tau: .12, n: 4, dur: .7 }],
    ['clap corto', { t: 'clap', fc: 1500, q: 2, tau: .06, n: 3, dur: .45 }],
    ['clap ancho', { t: 'clap', fc: 900, q: 1, tau: .2, n: 5, dur: 1 }],
    ['snap', { t: 'clap', fc: 2400, q: 3, tau: .04, n: 2, dur: .3 }],
    ['rim seco', { t: 'rim', f: 1700, f2: 480, tau: .018, dur: .15 }],
    ['rim madera', { t: 'rim', f: 900, f2: 340, tau: .03, dur: .2 }],
    ['bloque', { t: 'wood', f: 820, tau: .04, dur: .25 }],
    ['bloque agudo', { t: 'wood', f: 1500, tau: .03, dur: .2 }],
    ['conga grave', { t: 'tom', f: 180, drop: 1.3, tau: .14, dur: .7 }],
    ['conga media', { t: 'tom', f: 260, drop: 1.25, tau: .11, dur: .6 }],
    ['conga aguda', { t: 'tom', f: 380, drop: 1.2, tau: .08, dur: .45 }],
    ['tom sub', { t: 'tom', f: 95, drop: 1.6, tau: .25, dur: 1.1 }],
    ['caja minimal', { t: 'snare', f: 200, tau: .09, nz: .7, hp: 1500, dur: .5 }],
    ['caja con aire', { t: 'snare', f: 180, tau: .16, nz: 1, hp: 3000, dur: .8 }],
    ['shaker', { t: 'shaker', hp: 6000, att: .02, tau: .05, dur: .35 }],
    ['blip', { t: 'blip', f: 660, ratio: 2, idx: 3, tau: .04, dur: .25 }],
    ['gota', { t: 'blip', f: 420, ratio: 1, idx: 6, idec: .015, tau: .07, dur: .4 }],
    ['cristal', { t: 'blip', f: 1320, ratio: 3.01, idx: 2, tau: .09, dur: .5 }],
    ['cencerro', { t: 'bell', f: 560, f2: 845, tau: .1, dur: .55 }],
    ['tick resonante', { t: 'tick', bp: 3200, q: 45, dur: .15 }],
  ],
  acorde: [
    ['dub clásico', { root: 53, ints: m7, cut: 400, env: 2500, fdec: .12, q: 2, dly: .45, fb: .5, rev: .25 }],
    ['dub oscuro', { root: 50, ints: m9, cut: 250, env: 1200, fdec: .2, q: 2.5, dec: .35, dly: .5, fb: .6, rev: .35 }],
    ['dub brillante', { root: 57, ints: m7, cut: 800, env: 4000, fdec: .08, q: 1.5, dec: .18, dly: .4, fb: .45, rev: .2 }],
    ['dub resonante', { root: 48, ints: m7, cut: 300, env: 2000, fdec: .15, q: 6, dec: .3, dly: .5, fb: .55, rev: .3 }],
    ['dub corto seco', { root: 53, ints: m9, cut: 500, env: 3000, fdec: .06, gate: .1, dec: .1, rel: .05, dly: .15, fb: .3, rev: .1 }],
    ['dub lejano', { root: 50, ints: sus4, cut: 350, env: 1500, fdec: .2, dec: .3, dly: .6, fb: .65, rev: .6, rdec: .9 }],
    ['pluck', { root: 57, ints: m7, cut: 300, env: 5000, fdec: .04, q: 1.5, gate: .08, dec: .12, sus: 0, rel: .06, dly: .3, fb: .4, rev: .2 }],
    ['pluck agudo', { root: 60, ints: M7, cut: 600, env: 6000, fdec: .03, q: 2, gate: .06, dec: .08, sus: 0, rel: .05, dly: .35, fb: .5, rev: .3 }],
    ['órgano house', { type: 'organ', root: 53, ints: m7, h: [1, .6, .3, .5], gate: .3, dec: .3, sus: .5, rel: .05, rev: .15 }],
    ['órgano percusivo', { type: 'organ', root: 48, ints: m7, h: [1, .2, .7, .8], gate: .15, dec: .15, sus: .2, rel: .05, dly: .25, fb: .4, rev: .2 }],
    ['órgano suave', { type: 'organ', root: 50, ints: m9, h: [1, .4, 0, 0], att: .01, gate: .7, dec: .4, sus: .6, rel: .15, rev: .35 }],
    ['piano eléctrico', { type: 'ep', root: 53, ints: m9, ratio: 1, idx: 1.8, idec: .3, gate: .8, dec: .9, sus: 0, rel: .2, rev: .25 }],
    ['piano campana', { type: 'ep', root: 57, ints: m7, ratio: 4, idx: 1.2, idec: .15, gate: 1, dec: 1.1, sus: 0, rel: .2, rev: .3 }],
    ['piano oscuro', { type: 'ep', root: 50, ints: m9, ratio: 1, idx: .8, idec: .4, gate: .7, dec: .7, sus: 0, rel: .2, cut: 1800, dly: .25, fb: .4, rev: .3 }],
    ['piano con eco', { type: 'ep', root: 48, ints: m11, ratio: 2, idx: 1.5, idec: .2, gate: .3, dec: .5, sus: 0, rel: .1, dly: .45, fb: .5, rev: .25 }],
    ['pad suave', { root: 53, ints: m9, att: .35, gate: 1.2, dec: .5, sus: .8, rel: .5, cut: 600, rev: .5, rdec: .9 }],
    ['pad oscuro', { root: 50, ints: m7, att: .5, gate: 1.3, dec: .5, sus: .8, rel: .6, cut: 350, q: 1.5, pulse: .5, rev: .6, rdec: .9 }],
    ['pad abierto', { root: 57, ints: sus4, att: .25, gate: 1.1, dec: .5, sus: .8, rel: .5, cut: 1500, det: 1.01, rev: .45, rdec: .88 }],
    ['cuartas', { root: 48, ints: q4, cut: 450, env: 2200, fdec: .1, q: 2, dec: .22, dly: .45, fb: .5, rev: .3 }],
    ['acorde mayor', { root: 53, ints: M7, cut: 500, env: 2500, fdec: .1, q: 1.5, dec: .2, dly: .4, fb: .45, rev: .25 }],
  ],
  stab: [
    ['menor seco', { root: 57, ints: [0, 3, 7], cut: 500, env: 3500, fdec: .05, q: 2, gate: .07, dec: .09, sus: 0, rel: .04 }],
    ['menor oscuro', { root: 57, ints: [0, 3, 7], cut: 250, env: 1500, fdec: .08, q: 3, gate: .08, dec: .11, sus: 0, rel: .05 }],
    ['séptima', { root: 57, ints: [0, 3, 7, 10], cut: 600, env: 4000, fdec: .05, q: 2, gate: .07, dec: .09, sus: 0, rel: .04 }],
    ['séptima con eco', { root: 57, ints: [0, 3, 7, 10], cut: 500, env: 3000, fdec: .06, q: 2, gate: .07, dec: .1, sus: 0, rel: .04, dly: .35, fb: .45 }],
    ['cuartas', { root: 57, ints: [0, 5, 10], cut: 500, env: 3200, fdec: .05, q: 2.5, gate: .07, dec: .09, sus: 0, rel: .04 }],
    ['quinta hueca', { root: 57, ints: [0, 7], cut: 450, env: 2800, fdec: .06, q: 2, pulse: .6, gate: .08, dec: .1, sus: 0, rel: .04 }],
    ['una nota', { root: 69, ints: [0], cut: 400, env: 3000, fdec: .05, q: 4, gate: .06, dec: .08, sus: 0, rel: .04 }],
    ['octavas', { root: 57, ints: [0, 12], cut: 500, env: 3500, fdec: .05, q: 2, gate: .07, dec: .09, sus: 0, rel: .04 }],
    ['novena', { root: 57, ints: [0, 3, 10, 14], cut: 550, env: 3500, fdec: .06, q: 2, gate: .08, dec: .1, sus: 0, rel: .05 }],
    ['resonante', { root: 57, ints: [0, 3, 7, 10], cut: 350, env: 2500, fdec: .07, q: 7, gate: .08, dec: .1, sus: 0, rel: .05 }],
    ['sucio', { root: 57, ints: [0, 3, 7], cut: 600, env: 3500, fdec: .06, q: 2, drive: 4, gate: .07, dec: .09, sus: 0, rel: .04 }],
    ['órgano corto', { type: 'organ', root: 57, ints: [0, 3, 7, 10], h: [1, .6, .3, .5], gate: .08, dec: .1, sus: 0, rel: .04 }],
    ['órgano hueco', { type: 'organ', root: 57, ints: [0, 7, 10], h: [1, 0, .8, .3], gate: .08, dec: .12, sus: 0, rel: .04 }],
    ['campana FM', { type: 'ep', root: 57, ints: [0, 3, 7], ratio: 4, idx: 2.5, idec: .08, gate: .1, dec: .2, sus: 0, rel: .06 }],
    ['FM metálico', { type: 'ep', root: 57, ints: [0, 7], ratio: 3.5, idx: 3, idec: .06, gate: .08, dec: .14, sus: 0, rel: .05 }],
    ['FM blando', { type: 'ep', root: 57, ints: [0, 3, 7, 10], ratio: 1, idx: 1.2, idec: .1, gate: .1, dec: .18, sus: 0, rel: .06 }],
    ['agudo', { root: 69, ints: [0, 3, 7], cut: 700, env: 4500, fdec: .04, q: 2, gate: .06, dec: .08, sus: 0, rel: .04 }],
    ['grave', { root: 45, ints: [0, 7, 10], cut: 300, env: 1800, fdec: .08, q: 2.5, gate: .09, dec: .12, sus: 0, rel: .05 }],
    ['sala', { root: 57, ints: [0, 3, 7, 10], cut: 500, env: 3000, fdec: .06, q: 2, gate: .07, dec: .1, sus: 0, rel: .04, rev: .5 }],
    ['suspendido', { root: 57, ints: [0, 5, 7], cut: 500, env: 3200, fdec: .05, q: 2, gate: .07, dec: .1, sus: 0, rel: .04, dly: .3, fb: .4 }],
  ],
  drone: [
    ['sub puro', { root: 33, ints: [0], wave: 'sin', cut: 400, mov: .5 }],
    ['quinta', { root: 45, ints: [0, 7], wave: 'sin', cut: 800 }],
    ['octavas', { root: 33, ints: [0, 12, 24], wave: 'sin', cut: 900 }],
    ['sierra oscura', { root: 33, ints: [0], wave: 'saw', cut: 220 }],
    ['sierra que respira', { root: 45, ints: [0, 7], wave: 'saw', cut: 400, mov: 1.6, q: 2 }],
    ['sierra abierta', { root: 45, ints: [0, 12], wave: 'saw', cut: 1200 }],
    ['cuadrada hueca', { root: 33, ints: [0], wave: 'sq', cut: 500 }],
    ['cuadrada quinta', { root: 45, ints: [0, 7], wave: 'sq', cut: 700, mov: 1.2 }],
    ['FM vidrio', { root: 57, ints: [0], wave: 'fm', ratio: 3, idx: 2, cut: 3000 }],
    ['FM grave', { root: 33, ints: [0], wave: 'fm', ratio: 2, idx: 3, cut: 900 }],
    ['FM quinta', { root: 45, ints: [0, 7], wave: 'fm', ratio: 2, idx: 1.5, cut: 2000 }],
    ['menor', { root: 45, ints: [0, 3, 7], wave: 'sin', cut: 1200 }],
    ['menor sierra', { root: 45, ints: [0, 3, 7], wave: 'saw', cut: 500, mov: 1.3 }],
    ['séptima', { root: 45, ints: [0, 7, 10], wave: 'saw', cut: 600 }],
    ['con aire', { root: 45, ints: [0, 7], wave: 'sin', cut: 1500, air: .5 }],
    ['solo aire', { root: 57, ints: [0], wave: 'sin', cut: 2500, air: 1.2 }],
    ['resonante', { root: 33, ints: [0, 12], wave: 'saw', cut: 300, mov: 2, q: 6 }],
    ['sucio', { root: 33, ints: [0, 7], wave: 'saw', cut: 500, drive: 5 }],
    ['batido lento', { root: 45, ints: [0], wave: 'sin', cut: 900, beat: 2 }],
    ['agudo', { root: 69, ints: [0, 7], wave: 'sin', cut: 4000, air: .2 }],
  ],
  bleep: [
    ['pitido limpio', { f: 880, tau: .05, len: .3 }],
    ['pitido corto', { f: 880, tau: .02, len: .15 }],
    ['pitido largo', { f: 880, tau: .15, len: .6 }],
    ['sonar', { f: 880, tau: .12, len: 1.4, dly: .5, fb: .55, ds: 3, rev: .3 }],
    ['gota', { f: 880, tau: .06, drop: 1.2, dt: .015, len: .35 }],
    ['gota al revés', { f: 880, tau: .07, drop: -.45, dt: .03, len: .35 }],
    ['vidrio', { wave: 'fm', f: 880, ratio: 3.01, idx: 2, idec: .06, tau: .1, len: .5 }],
    ['campanita', { wave: 'fm', f: 880, ratio: 4, idx: 1.5, idec: .2, tau: .25, len: .9, rev: .25 }],
    ['metálico', { wave: 'fm', f: 880, ratio: 1.41, idx: 3, idec: .04, tau: .06, len: .3 }],
    ['madera', { wave: 'fm', f: 440, ratio: 2.7, idx: 2.5, idec: .015, tau: .05, len: .25 }],
    ['suave', { wave: 'tri', f: 880, tau: .07, att: .006, len: .35 }],
    ['suave con eco', { wave: 'tri', f: 880, tau: .06, len: 1.2, dly: .45, fb: .5, ds: 2 }],
    ['tembloroso', { f: 880, tau: .14, vib: .03, vr: 28, len: .6 }],
    ['señal', { f: 880, tau: .03, hold: .06, len: .25 }],
    ['señal doble', { f: 880, tau: .02, hold: .03, len: .5, dly: .8, fb: .1, ds: 1 }],
    ['agudo', { f: 1760, tau: .04, len: .25 }],
    ['agudo de vidrio', { wave: 'fm', f: 1760, ratio: 2, idx: 1.5, idec: .05, tau: .08, len: .4, rev: .2 }],
    ['grave redondo', { f: 440, tau: .09, len: .4 }],
    ['lejano', { f: 880, tau: .08, len: 1.6, rev: .7 }],
    ['láser corto', { wave: 'fm', f: 880, ratio: 2, idx: 4, idec: .03, drop: 2, dt: .02, tau: .07, len: .35 }],
  ],
  ruido: [
    ['soplo corto', { len: .3, f0: 4000, f1: 4000, tau: .05, out: 'bp', q: 1.5 }],
    ['soplo grave', { len: .4, f0: 700, f1: 700, tau: .08, out: 'lp' }],
    ['chispa', { len: .15, f0: 9000, f1: 9000, tau: .015, out: 'hp' }],
    ['aire', { len: .8, f0: 6000, f1: 6000, tau: .25, out: 'hp' }],
    ['sube corto', { len: .5, f0: 300, f1: 9000, dir: 1, shape: 'up', out: 'bp', q: 2 }],
    ['sube medio', { len: 1, f0: 250, f1: 10000, dir: 1, shape: 'up', out: 'bp', q: 2.5 }],
    ['sube largo', { len: 1.93, f0: 200, f1: 11000, dir: 1, shape: 'up', pw: 2.5, out: 'bp', q: 3 }],
    ['sube muy largo', { len: 3.87, f0: 150, f1: 12000, dir: 1, shape: 'up', pw: 3, out: 'bp', q: 3 }],
    ['sube resonante', { len: 1.93, f0: 200, f1: 8000, dir: 1, shape: 'up', out: 'bp', q: 9 }],
    ['baja corto', { len: .6, f0: 300, f1: 9000, dir: -1, shape: 'down', out: 'bp', q: 2 }],
    ['baja largo', { len: 1.93, f0: 200, f1: 11000, dir: -1, shape: 'down', pw: 1.5, out: 'bp', q: 3 }],
    ['baja con sala', { len: 2.4, f0: 300, f1: 9000, dir: -1, shape: 'down', out: 'lp', q: 1.5, rev: .5 }],
    ['ola', { len: 1.93, f0: 300, f1: 6000, dir: 0, shape: 'swell', out: 'bp', q: 2 }],
    ['ola grave', { len: 3.87, f0: 120, f1: 1500, dir: 0, shape: 'swell', out: 'lp', q: 2 }],
    ['ola aguda', { len: 1.93, f0: 3000, f1: 12000, dir: 0, shape: 'swell', out: 'hp' }],
    ['estática', { len: 1, f0: 5000, f1: 5000, crackle: .01, shape: 'swell', out: 'hp' }],
    ['estática densa', { len: 1, f0: 3000, f1: 8000, dir: 1, crackle: .06, shape: 'swell', out: 'bp' }],
    ['chasquidos', { len: .5, f0: 2500, f1: 2500, crackle: .004, tau: .3, out: 'bp', q: 4 }],
    ['silbido que sube', { len: 1.93, f0: 500, f1: 6000, dir: 1, shape: 'up', out: 'bp', q: 18 }],
    ['silbido que baja', { len: 1.93, f0: 500, f1: 6000, dir: -1, shape: 'down', out: 'bp', q: 18 }],
  ],
  voz: [
    ['a corta', { f: 220, v: 'a', len: .35, tau: .08 }], ['o corta', { f: 220, v: 'o', len: .35, tau: .08 }], ['e corta', { f: 220, v: 'e', len: .35, tau: .08 }],
    ['i corta', { f: 220, v: 'i', len: .35, tau: .07 }], ['u corta', { f: 220, v: 'u', len: .35, tau: .08 }],
    ['a-o', { f: 220, v: 'ao', len: .6, hold: .15, tau: .15 }], ['o-a', { f: 220, v: 'oa', len: .6, hold: .15, tau: .15 }], ['i-u', { f: 220, v: 'iu', len: .6, hold: .15, tau: .15 }],
    ['e-a', { f: 220, v: 'ea', len: .6, hold: .15, tau: .15 }], ['u-i que sube', { f: 220, v: 'ui', len: .6, hold: .15, tau: .15, bend: -.25 }],
    ['grave a', { f: 110, v: 'a', len: .5, hold: .05, tau: .15 }], ['grave o-u', { f: 110, v: 'ou', len: .8, hold: .2, tau: .2 }], ['aguda i', { f: 440, v: 'i', len: .3, tau: .06 }],
    ['susurro a', { f: 220, v: 'a', breath: 1, len: .5, hold: .05, tau: .15 }], ['susurro que cambia', { f: 220, v: 'ie', breath: 1, len: .8, hold: .2, tau: .2 }],
    ['ta', { f: 220, v: 'a', cons: .8, len: .3, tau: .07 }], ['ko', { f: 220, v: 'o', cons: .6, len: .3, tau: .08 }],
    ['cortada', { f: 220, v: 'ao', chop: 1, len: .7, hold: .4, tau: .1 }], ['coro lejano', { f: 220, v: 'ao', len: 1.6, hold: .3, tau: .4, att: .05, rev: .6 }],
    ['larga que baja', { f: 220, v: 'ae', len: 1, hold: .3, tau: .3, bend: .3 }],
  ],
  zap: [
    ['láser que baja', { f0: 110, f1: 3000, dt: .04, tau: .12 }], ['láser corto', { f0: 220, f1: 4000, dt: .02, tau: .06, len: .3 }], ['láser largo', { f0: 55, f1: 2500, dt: .12, tau: .3, len: .9 }],
    ['sube', { f0: 1760, f1: 110, dt: .05, tau: .1 }], ['sube corto', { f0: 880, f1: 220, dt: .02, tau: .05, len: .3 }], ['gota grave', { f0: 55, f1: 400, dt: .03, tau: .2 }],
    ['pío', { f0: 440, f1: 1800, dt: .015, tau: .04, len: .25 }], ['sinte que baja', { wave: 'fm', idx: 4, ratio: 2, idec: .08, f0: 110, f1: 2000, dt: .05, tau: .15 }],
    ['metálico', { wave: 'fm', idx: 5, ratio: 3.3, idec: .05, f0: 220, f1: 1500, dt: .03, tau: .1 }], ['sinte que sube', { wave: 'fm', idx: 3, ratio: 2, f0: 880, f1: 110, dt: .06, tau: .12 }],
    ['pliegue', { wave: 'fold', fold: 5, f0: 110, f1: 1200, dt: .06, tau: .18 }], ['pliegue sucio', { wave: 'fold', fold: 9, drive: 3, f0: 55, f1: 900, dt: .08, tau: .2 }],
    ['con click', { click: .8, f0: 110, f1: 2500, dt: .03, tau: .1 }], ['con eco', { f0: 220, f1: 3000, dt: .03, tau: .08, dly: .45, len: 1.2 }],
    ['con sala', { f0: 110, f1: 2000, dt: .05, tau: .12, rev: .5, len: 1.4 }], ['doble', { f0: 220, f1: 2500, dt: .025, tau: .06, dly: .8, fb: .1, ds: 1, len: .6 }],
    ['rebote', { f0: 220, f1: 600, dt: .01, tau: .05, dly: .6, fb: .6, ds: 1, len: 1 }], ['sirena corta', { f0: 440, f1: 440, dt: .05, wob: .3, wr: 12, tau: .2 }],
    ['grave seco', { f0: 55, f1: 250, dt: .02, tau: .09, drive: 3, len: .4 }], ['agudo fino', { f0: 1760, f1: 7000, dt: .02, tau: .04, len: .25 }],
  ],
  acido: [
    ['303 clásico', { root: 55, pat: 'a', cut: 300, env: 2600, dec: .16, res: .8, drive: 1.8 }],
    ['303 cuadrado', { type: 'sq', root: 55, pat: 'a', cut: 280, env: 2200, dec: .18, res: .82, drive: 1.8 }],
    ['chillón', { root: 55, pat: 'b', cut: 400, env: 4500, dec: .12, res: 1.0, drive: 2 }],
    ['oscuro', { root: 49, pat: 'e', cut: 140, env: 900, dec: .2, res: .88, drive: 2, sub: .4 }],
    ['con ligados', { type: 'sq', root: 55, pat: 'b', cut: 250, env: 1800, dec: .3, res: .9, drive: 1.6 }],
    ['distorsionado', { root: 55, pat: 'a', cut: 350, env: 3000, dec: .15, res: .9, drive: 6 }],
    ['roto', { type: 'sq', root: 49, pat: 'c', cut: 300, env: 3500, dec: .1, res: 1.0, drive: 14, pre: 2 }],
    ['se abre', { root: 55, pat: 'c', bars: 2, cut: 120, sweep: 14, env: 1200, dec: .12, res: .92, drive: 2.5 }],
    ['se cierra', { root: 55, pat: 'a', bars: 2, cut: 2400, sweep: .06, env: 1500, dec: .14, res: .9, drive: 2.5 }],
    ['burbujas', { root: 110, pat: 'c', cut: 500, env: 3500, dec: .045, res: 1.02, drive: 1.5, gate: .35 }],
    ['goma', { type: 'sq', root: 49, pat: 'b', cut: 180, env: 1400, dec: .4, res: .85, drive: 2.2, sub: .3 }],
    ['grave', { root: 43.65, pat: 'e', cut: 160, env: 1100, dec: .14, res: .86, drive: 3, sub: .6 }],
    ['agudo', { root: 220, pat: 'd', bars: 2, cut: 700, env: 5000, dec: .1, res: 1.0, drive: 1.5 }],
    ['pliegue de onda', { type: 'fold', root: 55, pat: 'a', fold: 4, cut: 900, env: 4000, dec: .2, res: .5, drive: 1.6 }],
    ['pliegue sucio', { type: 'fold', root: 49, pat: 'c', fold: 9, cut: 1500, env: 5000, dec: .12, res: .7, drive: 4 }],
    ['filtro que canta', { type: 'ping', root: 110, pat: 'f', mult: 2, res: 1.06, drive: 1.4 }],
    ['zaps', { type: 'ping', root: 82.4, pat: 'd', bars: 2, mult: 2, env: 5000, dec: .05, res: 1.08, drive: 1.6 }],
    ['bleeps modulares', { type: 'fm', root: 220, pat: 'f', ratio: 2.5, idx: 4, dec: .06, drive: 1.4, gate: .4 }],
    ['minimal', { root: 55, pat: 'd', bars: 2, cut: 220, env: 2800, dec: .22, res: .95, drive: 2 }],
    ['rodante', { type: 'sq', root: 55, pat: 'c', bars: 2, cut: 200, sweep: 5, env: 2000, dec: .08, res: .93, drive: 3.5 }],
  ],
};
// Todo en la misma tonalidad (La menor) para que suenen bien juntos en el loop
for (const [, p] of BANK.bajo) p.root = 55;
for (const [, p] of BANK.acido) p.root = 55 * Math.pow(2, Math.round(Math.log2(p.root / 55)));
for (const [, p] of BANK.acorde) p.root = p.ints === M7 ? 60 : (p.root < 52 ? 45 : 57);
/* ---------- ÓRGANO (bajo de órgano del house de los 90) ---------- */
function organo(p) {
  const n = Math.floor(SR * (p.len || .45)), o = new Float32Array(n), f0 = p.root || 110, h = p.h || [1, .6, .3, .12], att = .002, gate = p.gate || .14, dec = p.dec || .09, sus = p.sus == null ? .55 : p.sus, rel = p.rel || .05, drv = p.drive || 1.4, pk = p.perc == null ? .5 : p.perc, pr = p.pr || 3, trem = p.trem || 0, ck = p.click == null ? .15 : p.click, TAU = 2 * Math.PI, r = rng(p.seed || 7);
  for (let i = 0; i < n; i++) {
    const t = i / SR; let env = t < att ? t / att : sus + (1 - sus) * Math.exp(-(t - att) / dec); if (t > gate) env *= Math.exp(-(t - gate) / rel);
    let s = 0; for (let k = 0; k < h.length; k++) s += h[k] * Math.sin(TAU * f0 * (k + 1) * t);
    s += pk * Math.exp(-t / .03) * Math.sin(TAU * f0 * pr * t) + ck * Math.exp(-t / .004) * (r() * 2 - 1);
    if (trem) s *= 1 - trem * .5 * (1 + Math.sin(TAU * 6.5 * t));
    o[i] = Math.tanh(s * env * drv * .6);
  }
  return o;
}
/* ---------- REESE (bajo de sierras desafinadas que gruñe: drum and bass, techno oscuro) ---------- */
function reese(p) {
  const n = Math.floor(SR * (p.len || 1.1)), o = new Float32Array(n), f0 = p.root || 55, det = p.det || 18, V = p.v || 3, cut = p.cut || 500, res = p.res == null ? .3 : p.res, mv = p.mv || 0, mr = p.mr || .7, sub = p.sub == null ? .5 : p.sub, drv = p.drive || 2, gate = p.gate || .8, rel = p.rel || .12, att = p.att || .008, TAU = 2 * Math.PI;
  const ph = [], fr = []; for (let k = 0; k < V; k++) { ph.push((k * .37) % 1); fr.push(f0 * Math.pow(2, ((k - (V - 1) / 2) * det) / 1200)); }
  let low = 0, band = 0; const q = 1 - res * .9;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let s = 0;
    for (let k = 0; k < V; k++) { const dt = fr[k] / SR; ph[k] += dt; if (ph[k] >= 1) ph[k] -= 1; s += 2 * ph[k] - 1 - blep(ph[k], dt); }
    s = s / V + sub * Math.sin(TAU * f0 * t);
    const fc = Math.min(9000, cut * Math.pow(2, mv * Math.sin(TAU * mr * t))), f = 2 * Math.sin(Math.PI * fc / SR);
    for (let u = 0; u < 2; u++) { low += f * .5 * band; const high = s - low - q * band; band += f * .5 * high; }
    let env = Math.min(1, t / att); if (t > gate) env *= Math.exp(-(t - gate) / rel);
    o[i] = Math.tanh(low * drv) * env;
  }
  return o;
}
BANK.organo = [
  ['clásico seco', {}],
  ['redondo', { h: [1, .35, .12], perc: .3, click: .08 }],
  ['con golpe', { perc: .9, pr: 3, click: .25 }],
  ['hueco', { h: [1, 0, .5, 0, .2], perc: .4 }],
  ['largo', { gate: .26, sus: .7, len: .6 }],
  ['corto y duro', { gate: .08, dec: .05, sus: .3, drive: 2.2 }],
  ['grave', { root: 55, h: [1, .7, .4, .2], gate: .18 }],
  ['grave con golpe', { root: 55, perc: .8, pr: 4, gate: .16 }],
  ['brillante', { h: [1, .7, .55, .4, .25], perc: .5 }],
  ['sucio', { drive: 3.2, h: [1, .6, .4] }],
  ['percusión alta', { perc: .9, pr: 6, click: .1 }],
  ['tembloroso', { trem: .6, gate: .24, sus: .7, len: .6 }],
  ['madera', { h: [1, .2, .1], perc: 1, pr: 5, dec: .05, sus: .25 }],
  ['garage', { h: [1, .8, 0, .3], perc: .6, gate: .11, drive: 1.8 }],
  ['iglesia corta', { h: [1, .5, .5, .3, .2, .1], perc: 0, click: 0, gate: .2, sus: .8 }],
  ['picado', { gate: .05, dec: .04, sus: .2, rel: .03, perc: .7 }],
  ['grave sucio', { root: 55, drive: 3, h: [1, .6, .3], perc: .5 }],
  ['dos octavas', { h: [1, 0, 0, .8], perc: .3 }],
  ['blando', { h: [1, .3], perc: .15, click: .03, dec: .14, sus: .6, drive: 1 }],
  ['clic fuerte', { click: .5, perc: .4, gate: .1 }],
].map(([n, q]) => [n, Object.assign({ root: 110 }, q)]);
BANK.reese = [
  ['clásico', {}],
  ['ancho', { det: 34, v: 4 }],
  ['apretado', { det: 9 }],
  ['oscuro', { cut: 260, sub: .7 }],
  ['abierto', { cut: 1400, res: .2 }],
  ['que se mueve', { mv: .9, mr: .5 }],
  ['que gruñe', { mv: 1.2, mr: 2, res: .55 }],
  ['resonante', { res: .75, cut: 420 }],
  ['sucio', { drive: 4.5, cut: 700 }],
  ['cinco sierras', { v: 5, det: 26 }],
  ['dos sierras', { v: 2, det: 14 }],
  ['sub puro', { cut: 180, sub: 1, det: 12 }],
  ['corto', { gate: .25, len: .5, rel: .06 }],
  ['largo y lento', { len: 1.6, gate: 1.3, mv: .6, mr: .25 }],
  ['metálico', { det: 44, v: 5, cut: 1800, res: .5 }],
  ['respira', { mv: 1, mr: 1, cut: 350 }],
  ['agresivo', { drive: 5, res: .6, mv: .8, mr: 4 }],
  ['octava arriba', { root: 110, det: 20, cut: 900 }],
  ['octava arriba que gruñe', { root: 110, mv: 1.1, mr: 3, res: .6 }],
  ['blando', { drive: 1.2, cut: 380, res: .1, att: .03 }],
].map(([n, q]) => [n, Object.assign({ root: 55 }, q)]);
/* ---------- WOBBLE (bajo de dubstep: el filtro se abre y cierra al ritmo) ---------- */
function wobble(p) {
  const n = Math.floor(SR * (p.len || STEP * 4)), o = new Float32Array(n), f0 = p.root || 55, per = p.per || STEP * 2, lo = p.lo || 120, hi = p.hi || 2400, res = p.res == null ? .55 : p.res, sq = p.sq || 0, sub = p.sub == null ? .6 : p.sub, drv = p.drive || 2.5, det = p.det || 10, vow = p.vow || 0, sh = p.shape || 1, rel = p.rel || .03, TAU = 2 * Math.PI;
  const fr = [f0 * Math.pow(2, -det / 2400), f0 * Math.pow(2, det / 2400)], ph = [0, .41]; let low = 0, band = 0; const q = 1 - res * .92;
  for (let i = 0; i < n; i++) {
    const t = i / SR; let s = 0;
    for (let k = 0; k < 2; k++) { const dt = fr[k] / SR; ph[k] += dt; if (ph[k] >= 1) ph[k] -= 1; const saw = 2 * ph[k] - 1 - blep(ph[k], dt); s += (1 - sq) * saw + sq * (ph[k] < .5 ? 1 : -1); }
    s *= .5;
    const w = Math.pow(.5 - .5 * Math.cos(TAU * t / per), sh), fc = lo * Math.pow(hi / lo, w), f = 2 * Math.sin(Math.PI * Math.min(9000, fc) / SR);
    for (let u = 0; u < 2; u++) { low += f * .5 * band; const high = s - low - q * band; band += f * .5 * high; }
    const y = (1 - vow) * low + vow * band * 1.6 + sub * Math.sin(TAU * f0 * t);
    o[i] = Math.tanh(y * drv) * Math.min(1, t / .004) * Math.min(1, (n - i) / (SR * rel));
  }
  return o;
}
/* ---------- SUPERSIERRA (siete sierras desafinadas: trance, rave) ---------- */
function supersierra(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), R = new Float32Array(n), f0 = p.root || 220, V = 7, det = p.det || 28, cut = p.cut || 1800, env = p.env == null ? 5000 : p.env, fdec = p.fdec || .12, att = p.att || .004, gate = p.gate || .16, rel = p.rel || .12, oct = p.oct || 0, drop = p.drop || 0, drv = p.drive || 1.3, wide = p.wide == null ? .8 : p.wide, TAU = 2 * Math.PI;
  const ph = [], fr = [], pan = []; for (let k = 0; k < V; k++) { ph.push((k * .29 + .13) % 1); fr.push(Math.pow(2, ((k - 3) / 3 * det) / 1200)); pan.push(((k % 2 ? 1 : -1) * (k ? .5 + .5 * ((k + 1) >> 1) / 3 : 0)) * wide); }
  let ll = 0, lb = 0, rl = 0, rb = 0, op = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, fq = f0 * (1 + drop * Math.exp(-t / .09)); let l = 0, r = 0;
    for (let k = 0; k < V; k++) { const dt = fq * fr[k] / SR; ph[k] += dt; if (ph[k] >= 1) ph[k] -= 1; const s = 2 * ph[k] - 1 - blep(ph[k], dt); l += s * (1 - pan[k]) * .5; r += s * (1 + pan[k]) * .5; }
    if (oct) { const dt = fq * 2 / SR; op += dt; if (op >= 1) op -= 1; const s = (2 * op - 1 - blep(op, dt)) * oct; l += s; r += s; }
    l /= 3; r /= 3;
    const fc = Math.min(12000, cut + env * Math.exp(-t / fdec)), f = 2 * Math.sin(Math.PI * fc / SR);
    ll += f * lb; lb += f * (l - ll - .7 * lb); rl += f * rb; rb += f * (r - rl - .7 * rb);
    let a = Math.min(1, t / att); if (t > gate) a *= Math.exp(-(t - gate) / rel);
    L[i] = Math.tanh(ll * drv) * a; R[i] = Math.tanh(rl * drv) * a;
  }
  return [L, R];
}
BANK.wobble = [
  ['clásico', {}],
  ['que habla', { vow: .7, res: .7 }],
  ['grueso', { sq: .5, drive: 3.5 }],
  ['oscuro', { hi: 900, lo: 90 }],
  ['abierto', { hi: 4200, res: .4 }],
  ['picudo', { shape: 3, res: .7 }],
  ['redondo', { shape: .5, res: .3, drive: 1.8 }],
  ['cuadrado', { sq: 1, hi: 1800 }],
  ['sucio', { drive: 5, res: .65 }],
  ['sub hondo', { sub: 1, hi: 1200, drive: 2 }],
  ['sin sub', { sub: 0, hi: 3200, vow: .4 }],
  ['metálico', { det: 60, res: .8, hi: 3600 }],
  ['vocal oscuro', { vow: .8, hi: 1100, lo: 200, res: .75 }],
  ['vocal claro', { vow: .8, hi: 3000, lo: 400, res: .75 }],
  ['agresivo', { sq: .6, drive: 6, res: .7, shape: 2 }],
  ['blando', { drive: 1.4, res: .25, hi: 1400 }],
  ['octava arriba', { root: 110, hi: 3200 }],
  ['octava arriba que habla', { root: 110, vow: .75, res: .7 }],
  ['ancho', { det: 35, sq: .3 }],
  ['cerrado', { hi: 600, lo: 80, res: .6, sub: .9 }],
].map(([n, q]) => [n, Object.assign({ root: 55 }, q)]);
BANK.super = [
  ['trance clásico', {}],
  ['ancho', { det: 45, wide: 1 }],
  ['apretado', { det: 14 }],
  ['pluck', { gate: .04, rel: .09, fdec: .06, env: 7000, cut: 900 }],
  ['pluck oscuro', { gate: .04, rel: .1, fdec: .08, env: 3000, cut: 500 }],
  ['largo', { len: .9, gate: .5, rel: .25 }],
  ['brillante', { cut: 5000, env: 6000 }],
  ['oscuro', { cut: 700, env: 1500, fdec: .2 }],
  ['con octava', { oct: .5 }],
  ['rave', { det: 38, drive: 2.6, cut: 2600 }],
  ['aspiradora', { drop: .5, det: 50, drive: 2.4, len: .7, gate: .35 }],
  ['caída corta', { drop: .25, gate: .1 }],
  ['subida', { drop: -.2, gate: .2 }],
  ['picado', { gate: .03, rel: .05, len: .3 }],
  ['sucio', { drive: 3.5 }],
  ['suave', { att: .03, cut: 1200, env: 1500, drive: 1 }],
  ['grave', { root: 110, cut: 1400 }],
  ['grave ancho', { root: 110, det: 45, oct: .4 }],
  ['agudo', { root: 440, cut: 3000 }],
  ['centro', { wide: .1, det: 22 }],
].map(([n, q]) => [n, Object.assign({ root: 220 }, q)]);
/* ---------- 808 (sub largo que resbala: trap, electro) ---------- */
function tr808(p) {
  const n = Math.floor(SR * (p.len || 1)), o = new Float32Array(n), f0 = p.root || 55, gl = p.glide || 0, gt = p.gt || .06, dec = p.dec || .6, drv = p.drive || 1.6, ck = p.click == null ? .4 : p.click, h2 = p.h2 || 0, TAU = 2 * Math.PI; let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = f0 * Math.pow(2, gl * Math.exp(-t / gt) / 12); ph += f / SR;
    const s = Math.sin(TAU * ph) + h2 * Math.sin(2 * TAU * ph) + ck * Math.exp(-t / .006) * Math.sin(TAU * ph * 4);
    o[i] = Math.tanh(s * drv) / Math.tanh(drv) * Math.exp(-t / dec) * Math.min(1, t / .0015) * Math.min(1, (n - i) / (SR * .02));
  }
  return o;
}
/* ---------- SIRENA (sirena de sound system y láser: dub, jungle) ---------- */
function sirena(p) {
  const n = Math.floor(SR * (p.len || STEP * 8)), L = new Float32Array(n), R = new Float32Array(n), f0 = p.root || 440, sw = p.sw || 7, rate = p.rate || 2, mode = p.mode || 'sube', wave = p.wave || 'sq', las = p.laser || 0, TAU = 2 * Math.PI, T = n / SR; let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, u = t / T; let st;
    if (mode === 'sube') st = sw * u; else if (mode === 'baja') st = sw * (1 - u); else if (mode === 'ola') st = sw * (.5 - .5 * Math.cos(TAU * rate * u)); else st = sw * ((rate * u) % 1);
    if (las) st += las * 24 * Math.exp(-((t * rate * 4) % 1) / .08) - las * 12;
    const f = f0 * Math.pow(2, st / 12); ph += f / SR; const x = ph % 1;
    const s = wave === 'sq' ? (x < .5 ? .7 : -.7) : wave === 'tri' ? 4 * Math.abs(x - .5) - 1 : Math.sin(TAU * ph);
    const a = Math.min(1, t / .01) * Math.min(1, (n - i) / (SR * .08));
    L[i] = s * a; R[i] = s * a;
  }
  if (p.dly) delayPP(L, R, STEP * (p.ds || 3), p.fb || .55, p.dly);
  if (p.rev) reverb(L, R, p.rev, .85, .5);
  return [L, R];
}
/* ---------- HOOVER (aspiradora del rave de los 90) ---------- */
function hoover(p) {
  const n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), R = new Float32Array(n), f0 = p.root || 110, bend = p.bend == null ? -12 : p.bend, bt = p.bt || .12, pw = p.pw || .7, det = p.det || 22, cut = p.cut || 2400, drv = p.drive || 2, oct = p.oct == null ? .6 : p.oct, gate = p.gate || .5, rel = p.rel || .15, TAU = 2 * Math.PI;
  const D = [-1, -.4, .4, 1], ph = [0, .3, .55, .8], po = [0, 0]; let ll = 0, lb = 0, rl = 0, rb = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR, f = f0 * Math.pow(2, bend * (1 - Math.exp(-t / bt)) / 12 * (bend > 0 ? 1 : 1)), pwm = .5 + .45 * pw * Math.sin(TAU * 1.3 * t); let l = 0, r = 0;
    for (let k = 0; k < 4; k++) { ph[k] += f * Math.pow(2, D[k] * det / 1200) / SR; const x = ph[k] % 1, s = (x < pwm ? 1 : -1) * .7 + (2 * x - 1) * .3; if (k % 2) r += s; else l += s; }
    for (let k = 0; k < 2; k++) { po[k] += f * .5 * Math.pow(2, (k ? 1 : -1) * det / 2400) / SR; const x = po[k] % 1, s = (x < .5 ? 1 : -1) * oct; if (k) r += s; else l += s; }
    l *= .35; r *= .35;
    const fc = Math.min(12000, cut * (1 + 1.5 * Math.exp(-t / .1))), g = 2 * Math.sin(Math.PI * fc / SR);
    ll += g * lb; lb += g * (l - ll - .8 * lb); rl += g * rb; rb += g * (r - rl - .8 * rb);
    let a = Math.min(1, t / .006); if (t > gate) a *= Math.exp(-(t - gate) / rel);
    L[i] = Math.tanh(ll * drv) * a; R[i] = Math.tanh(rl * drv) * a;
  }
  return [L, R];
}
BANK.tr808 = [
  ['limpio', {}], ['largo', { dec: 1.2, len: 1.6 }], ['corto', { dec: .25, len: .5 }], ['resbala desde arriba', { glide: 7 }], ['resbala grande', { glide: 12, gt: .1 }],
  ['sube', { glide: -5, gt: .08 }], ['sucio', { drive: 4 }], ['muy sucio', { drive: 8, h2: .3 }], ['con clic', { click: 1 }], ['sin clic', { click: 0 }],
  ['con armónico', { h2: .4 }], ['grave', { root: 41.2 }], ['grave largo', { root: 41.2, dec: 1.4, len: 1.8 }], ['agudo', { root: 82.4, dec: .4 }], ['agudo sucio', { root: 82.4, drive: 5 }],
  ['resbala y suena sucio', { glide: 9, drive: 4.5 }], ['pluck', { dec: .12, len: .3, click: .8 }], ['redondo', { drive: 1.1, click: .1 }], ['trap', { glide: 5, dec: .9, drive: 3, len: 1.3 }], ['electro', { dec: .3, drive: 2.5, click: .7, len: .6 }],
].map(([n, q]) => [n, Object.assign({ root: 55 }, q)]);
BANK.sirena = [
  ['sube', {}], ['baja', { mode: 'baja' }], ['ola', { mode: 'ola', rate: 2 }], ['ola rápida', { mode: 'ola', rate: 8, sw: 5 }], ['sierra', { mode: 'diente', rate: 4 }],
  ['sierra rápida', { mode: 'diente', rate: 16, sw: 5 }], ['grave que sube', { root: 220, sw: 12 }], ['aguda que baja', { root: 880, mode: 'baja', sw: 12 }], ['con eco', { dly: .5 }], ['con eco largo', { dly: .6, ds: 6, fb: .7 }],
  ['triangular', { wave: 'tri' }], ['suave', { wave: 'sin', mode: 'ola', rate: 1 }], ['láser', { laser: 1, sw: 0, rate: 1 }], ['láser con eco', { laser: 1, sw: 0, rate: 1, dly: .5 }], ['láser rápido', { laser: 1, sw: 0, rate: 2 }],
  ['dub', { mode: 'ola', rate: 1, dly: .55, rev: .3 }], ['jungle', { mode: 'diente', rate: 8, dly: .4, ds: 2 }], ['alarma', { mode: 'diente', rate: 4, sw: 12, wave: 'sq' }], ['corta', { len: STEP * 2, sw: 5 }], ['espacial', { wave: 'sin', mode: 'ola', rate: .5, sw: 12, rev: .5 }],
].map(([n, q]) => [n, Object.assign({ root: 440 }, q)]);
BANK.hoover = [
  ['clásico', {}], ['cae fuerte', { bend: -24 }], ['sube', { bend: 7, bt: .2 }], ['sin caída', { bend: 0 }], ['ancho', { det: 40 }],
  ['apretado', { det: 10 }], ['oscuro', { cut: 900 }], ['brillante', { cut: 5000 }], ['sucio', { drive: 4 }], ['sin octava', { oct: 0 }],
  ['grave', { root: 55 }], ['grave que cae', { root: 55, bend: -12 }], ['corto', { gate: .15, rel: .08, len: .4 }], ['largo', { gate: 1, len: 1.4, rel: .3 }], ['tembloroso', { pw: 1 }],
  ['quieto', { pw: .1 }], ['hardcore', { bend: -12, drive: 5, det: 35 }], ['agudo', { root: 220, cut: 3500 }], ['caída lenta', { bend: -12, bt: .35 }], ['rave', { det: 30, drive: 3, oct: .8 }],
].map(([n, q]) => [n, Object.assign({ root: 110 }, q)]);
/* ---------- TANDA 1 · PISTA: percusiones electrónicas + piano M1 + pad Juno ---------- */
function bp1(fc, q) { let l = 0, b = 0; const f = 2 * Math.sin(Math.PI * Math.min(.45 * SR, fc) / SR), d = 1 / q; return (x) => { l += f * b; const h = x - l - d * b; b += f * h; return b; }; }
function hp1(fc) { let y = 0, px = 0; const a = 1 / (1 + 2 * Math.PI * fc / SR); return (x) => { y = a * (y + x - px); px = x; return y; }; }
function post(L, R, p) {
  const dr = p.drive || 1, cr = p.crush || 0;
  for (const c of L === R ? [L] : [L, R]) for (let i = 0; i < c.length; i++) { let v = c[i]; if (dr > 1) v = Math.tanh(v * dr) / Math.tanh(dr); if (cr) { const q = Math.pow(2, cr); v = Math.round(v * q) / q; } c[i] = v; }
  if (p.dly) delayPP(L, R, STEP * (p.ds || 3), p.fb || .45, p.dly);
  if (p.rev) reverb(L, R, p.rev, .8, .45);
  return [L, R];
}
function metal(L, n, fs, t0, dec, hpf, gain) { const ph = fs.map(() => 0), h = hp1(hpf), b = bp1(hpf * 1.4, 1.2); for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (let k = 0; k < fs.length; k++) { ph[k] += fs[k] * t0 / SR; s += (ph[k] % 1) < .5 ? 1 : -1; } L[i] += h(b(s / fs.length)) * Math.exp(-t / dec) * gain; } }
function palmada(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), r = rng(p.seed || 11), f = bp1(1150 * (p.tone || 1), 1.6), h = hp1(500), bu = p.bursts || 3, sp = p.spread || .011, dec = .07 * (p.dec || 1);
  for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (let k = 0; k < bu; k++) { const tk = t - k * sp; if (tk >= 0) e = Math.max(e, k < bu - 1 ? Math.exp(-tk / .0035) : Math.exp(-tk / dec)); } L[i] = h(f(r() * 2 - 1)) * e * 2.2; }
  return post(L, L, p);
}
function rimshot(p) {
  const n = Math.floor(SR * .25), L = new Float32Array(n), r = rng(5), f0 = 1700 * (p.tone || 1), b = bp1(f0 * 1.3, 3), dec = .022 * (p.dec || 1); let ph = 0, ph2 = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 / SR; ph2 += f0 * .37 / SR; L[i] = (Math.sin(2 * Math.PI * ph) * .6 + Math.sin(2 * Math.PI * ph2) * .5 + b(r() * 2 - 1) * .8) * Math.exp(-t / dec); }
  return post(L, L, p);
}
function cencerro(p) {
  const n = Math.floor(SR * .6), L = new Float32Array(n), t0 = p.tone || 1, dec = .12 * (p.dec || 1), b = bp1(2640 * t0, 1.3); let a = 0, c = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; a += 540 * t0 / SR; c += 800 * t0 / SR; const s = ((a % 1) < .5 ? 1 : -1) + ((c % 1) < .5 ? 1 : -1); L[i] = b(s * .5) * (t < .01 ? 1 : Math.exp(-(t - .01) / dec)) * 2; }
  return post(L, L, p);
}
function shaker(p) {
  const n = Math.floor(SR * .22 * (p.dec || 1)), L = new Float32Array(n), r = rng(17), h = hp1(4500 * (p.tone || 1)), att = .03 * (p.dec || 1);
  for (let i = 0; i < n; i++) { const t = i / SR, e = t < att ? t / att : Math.exp(-(t - att) / (.05 * (p.dec || 1))); L[i] = h(r() * 2 - 1) * e * 1.4; }
  return post(L, L, p);
}
function pandereta(p) {
  const n = Math.floor(SR * .5), L = new Float32Array(n), r = rng(23), h = hp1(6000), dec = .14 * (p.dec || 1);
  for (let i = 0; i < n; i++) { const t = i / SR; L[i] = h(r() * 2 - 1) * Math.exp(-t / dec) * (1 + .6 * Math.sin(2 * Math.PI * 38 * t)) * .7; }
  metal(L, n, [3800, 4970, 6160, 7330], p.tone || 1, dec * .8, 5000, .5);
  return post(L, L, p);
}
function tambor(f0, bend, dec, noiseAmt, p) {
  const n = Math.floor(SR * Math.min(1.2, dec * 6 + .05)), L = new Float32Array(n), r = rng(31), b = bp1(f0 * 3, 1.5); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 + bend * Math.exp(-t / .03)); ph += f / SR; L[i] = (Math.sin(2 * Math.PI * ph) + noiseAmt * b(r() * 2 - 1) * Math.exp(-t / .02)) * Math.exp(-t / dec) * Math.min(1, t / .0008); }
  return post(L, L, p);
}
const conga = (p) => tambor(220 * (p.tone || 1), .25, .18 * (p.dec || 1), .6, p);
const bongo = (p) => tambor(390 * (p.tone || 1), .2, .1 * (p.dec || 1), .7, p);
/* const tom : ver identidad */
function platillo(p, ride) {
  const n = Math.floor(SR * (ride ? 1.6 : 2.2) * (p.dec || 1)), L = new Float32Array(n), r = rng(41), h = hp1(ride ? 5000 : 3500), dec = (ride ? .45 : .8) * (p.dec || 1);
  for (let i = 0; i < n; i++) { const t = i / SR; L[i] = h(r() * 2 - 1) * Math.exp(-t / dec) * (ride ? .25 : .6); }
  metal(L, n, [205.3, 304.4, 369.6, 522.7, 540, 800], (ride ? 1.6 : 1) * (p.tone || 1), dec, ride ? 6000 : 4000, ride ? 1 : .7);
  if (ride) { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += 3500 * (p.tone || 1) / SR; L[i] += Math.sin(2 * Math.PI * ph) * Math.exp(-t / .3) * .25; } }
  return post(L, L, p);
}
const crash = (p) => platillo(p, 0), ride = (p) => platillo(p, 1);
function snarebreak(p) {
  const n = Math.floor(SR * .35), L = new Float32Array(n), r = rng(53), b = bp1(2200 * (p.tone || 1), .9), h = hp1(900), dec = .11 * (p.dec || 1); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 185 * (p.tone || 1) * (1 + .5 * Math.exp(-t / .01)); ph += f / SR; L[i] = (Math.sin(2 * Math.PI * ph) * Math.exp(-t / .05) * .8 + h(b(r() * 2 - 1)) * Math.exp(-t / dec) * 1.6) * Math.min(1, t / .0005); }
  return post(L, L, Object.assign({ drive: 2.2, crush: 7 }, p));
}
function chasquido(p) {
  const n = Math.floor(SR * .12), L = new Float32Array(n), r = rng(61), b = bp1(2600 * (p.tone || 1), 4);
  for (let i = 0; i < n; i++) { const t = i / SR; L[i] = (b(r() * 2 - 1) * 2 + (i < 30 ? (r() * 2 - 1) : 0)) * Math.exp(-t / (.012 * (p.dec || 1))); }
  return post(L, L, p);
}
function piano(p) {
  const n = Math.floor(SR * (p.len || 1.4)), L = new Float32Array(n), R = new Float32Array(n), br = p.bright == null ? 1 : p.bright, dec = p.dec || .5, ints = p.ints || [0, 3, 7, 10];
  const V = ints.map((s, k) => ({ f: 440 * Math.pow(2, ((p.root || 57) + s - 69) / 12), pan: (k / Math.max(1, ints.length - 1) - .5) * .6, ph: 0, pm: 0 }));
  for (let i = 0; i < n; i++) { const t = i / SR, ix = 2.2 * br * Math.exp(-t / .12), e = Math.exp(-t / dec) * (.7 + .3 * Math.exp(-t / .05)) * Math.min(1, t / .002); let l = 0, r = 0;
    for (const v of V) { v.ph += v.f / SR; v.pm += v.f * 1.002 / SR; const s = Math.sin(2 * Math.PI * v.ph + ix * Math.sin(2 * Math.PI * v.pm)) + .35 * br * Math.sin(4 * Math.PI * v.ph) * Math.exp(-t / .2); l += s * (1 - v.pan); r += s * (1 + v.pan); }
    L[i] = l * e * .3; R[i] = r * e * .3; }
  return post(L, R, p);
}
function pad(p) {
  const n = Math.floor(SR * (p.len || STEP * 16)), L = new Float32Array(n), R = new Float32Array(n), ints = p.ints || [0, 3, 7, 10], att = p.att || .35, rel = p.rel || .6, cut = p.cut || 1400, TAU = 2 * Math.PI;
  const V = []; ints.forEach((s, k) => { const f = 440 * Math.pow(2, ((p.root || 57) + s - 69) / 12); for (const d of [-1, 1]) V.push({ f: f * Math.pow(2, d * (p.det || 8) / 1200), ph: (k * .21 + (d > 0 ? .5 : 0)) % 1, side: d }); });
  let ll = 0, lb = 0, rl = 0, rb = 0; const T = n / SR;
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, r = 0;
    for (const v of V) { const dt = v.f / SR; v.ph += dt; if (v.ph >= 1) v.ph -= 1; const s = 2 * v.ph - 1 - blep(v.ph, dt); if (v.side < 0) l += s; else r += s; }
    const ch = 1 + .004 * Math.sin(TAU * .6 * t), fc = cut * (1 + .35 * Math.sin(TAU * (p.lfo || .25) * t)) * ch, g = 2 * Math.sin(Math.PI * Math.min(9000, fc) / SR);
    ll += g * lb; lb += g * (l - ll - .9 * lb); rl += g * rb; rb += g * (r - rl - .9 * rb);
    const e = Math.min(1, t / att) * Math.min(1, (T - t) / rel); L[i] = ll * e * .22; R[i] = rl * e * .22; }
  return post(L, R, p);
}
const PCH = [['seco', {}], ['largo', { dec: 2 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]], PTN = [['grave', .8], ['medio', 1], ['agudo', 1.3], ['muy agudo', 1.7]];
const pvar = (tn) => { const o = []; for (const [a, t] of (tn || PTN)) for (const [b, q] of PCH) o.push([a + ' · ' + b, Object.assign({ tone: t }, q)]); return o; };
Object.assign(BANK, { palmada: pvar(), rimshot: pvar(), cencerro: pvar(), shaker: pvar(), pandereta: pvar(), conga: pvar(), bongo: pvar(), tom: pvar(), crash: pvar(), ride: pvar(), snarebreak: pvar(), chasquido: pvar() });
const CH = [['menor 7', [0, 3, 7, 10]], ['menor 9', [0, 3, 7, 10, 14]], ['menor 11', [0, 3, 10, 14, 17]], ['sus', [0, 5, 7, 10]]];
BANK.piano = []; for (const [a, ints] of CH) for (const [b, q] of [['clásico', {}], ['brillante', { bright: 1.8 }], ['oscuro', { bright: .4 }], ['con eco', { dly: .4 }], ['corto', { dec: .18, len: .5 }]]) BANK.piano.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.pad = []; for (const [a, ints] of CH) for (const [b, q] of [['cálido', {}], ['abierto', { cut: 3200 }], ['oscuro', { cut: 600 }], ['ancho', { det: 20 }], ['respira', { lfo: 1, cut: 1800 }]]) BANK.pad.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
/* ---------- TANDA 2 · MÁQUINAS ---------- */
function ladder(cut, res) { const s = [0, 0, 0, 0]; let fc = cut; return { set(c) { fc = c; }, run(x) { const g = 1 - Math.exp(-2 * Math.PI * Math.min(.45 * SR, fc) / SR); x = Math.tanh(x - res * 4 * s[3]); for (let k = 0; k < 4; k++) { s[k] += g * ((k ? s[k - 1] : x) - s[k]); } return s[3]; } }; }
const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
const CHR = [['seco', {}], ['con eco', { dly: .45 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }]];
const xvar = (types) => { const o = []; for (const [a, q0] of types) for (const [b, q] of CHR) o.push([a + ' · ' + b, Object.assign({}, q0, q)]); return o; };
function tr909(p) {
  const v = p.voz || 'hatC', n = Math.floor(SR * ({ hatO: .6, crash: 1.8, ride: 1.4, kick: .6, tomL: .5, tomH: .4 }[v] || .3)), L = new Float32Array(n), r = rng(909), t0 = p.tone || 1;
  if (v === 'hatC' || v === 'hatO') { const h = hp1(7000 * t0); for (let i = 0; i < n; i++) L[i] = h(r() * 2 - 1) * Math.exp(-i / SR / (v === 'hatC' ? .03 : .22)) * .5; metal(L, n, [205.3, 304.4, 369.6, 522.7, 540, 800], 2.2 * t0, v === 'hatC' ? .025 : .2, 7000, .9); }
  else if (v === 'crash' || v === 'ride') { const h = hp1(4000); for (let i = 0; i < n; i++) L[i] = h(r() * 2 - 1) * Math.exp(-i / SR / (v === 'crash' ? .7 : .4)) * .4; metal(L, n, [205.3, 304.4, 369.6, 522.7, 540, 800], (v === 'ride' ? 1.9 : 1.3) * t0, v === 'crash' ? .7 : .45, 4500, .8); }
  else if (v === 'clap') { const f = bp1(1200 * t0, 1.5); for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (let k = 0; k < 4; k++) { const tk = t - k * .009; if (tk >= 0) e = Math.max(e, k < 3 ? Math.exp(-tk / .003) : Math.exp(-tk / .09)); } L[i] = f(r() * 2 - 1) * e * 2.4; } }
  else if (v === 'rim') { let ph = 0; const b = bp1(2200 * t0, 4); for (let i = 0; i < n; i++) { const t = i / SR; ph += 1900 * t0 / SR; L[i] = (Math.sin(2 * Math.PI * ph) * .7 + b(r() * 2 - 1)) * Math.exp(-t / .015); } }
  else if (v === 'snare') { let ph = 0; const h = hp1(1200); for (let i = 0; i < n; i++) { const t = i / SR; ph += 200 * t0 * (1 + .6 * Math.exp(-t / .008)) / SR; L[i] = Math.sin(2 * Math.PI * ph) * Math.exp(-t / .06) * .8 + h(r() * 2 - 1) * Math.exp(-t / .13) * .9; } }
  else { const f0 = { kick: 52, tomL: 110, tomH: 170 }[v] * t0, bend = v === 'kick' ? 3.5 : 1; let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + bend * Math.exp(-t / (v === 'kick' ? .03 : .04))) / SR; L[i] = Math.tanh(Math.sin(2 * Math.PI * ph) * 1.6) * Math.exp(-t / (v === 'kick' ? .25 : .2)) + (i < 60 ? (r() * 2 - 1) * .4 : 0); } }
  return post(L, L, p);
}
function dx7(p) {
  const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 69), ra = p.ratio || 1, ix = p.idx || 2.5, idec = p.idec || .3, dec = p.dec || .8, at = p.att || .002, t2 = p.tine || 0; let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, I = (p.swell ? ix * Math.min(1, t / .25) : ix * Math.exp(-t / idec)); b += f0 * ra / SR; c += f0 * 14 / SR; a += f0 / SR;
    const s = Math.sin(2 * Math.PI * a + I * Math.sin(2 * Math.PI * b)) + t2 * Math.sin(2 * Math.PI * c) * Math.exp(-t / .03), e = Math.min(1, t / at) * Math.exp(-t / dec); L[i] = s * e * .6; R[i] = Math.sin(2 * Math.PI * a * 1.003 + I * Math.sin(2 * Math.PI * b)) * e * .6; }
  return post(L, R, p);
}
function moog(p) {
  const n = Math.floor(SR * (p.len || .5)), o = new Float32Array(n), f0 = mf(p.root || 33), lf = ladder(300, p.res == null ? .45 : p.res), cut = p.cut || 300, env = p.env == null ? 2200 : p.env, fd = p.fdec || .12, gate = p.gate || .3, ph = [0, .33, .66], dt = [1, 1.004, .5];
  for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (let k = 0; k < 3; k++) { const d = f0 * dt[k] / SR; ph[k] += d; if (ph[k] >= 1) ph[k] -= 1; s += k === 2 ? (ph[k] < .5 ? .6 : -.6) : 2 * ph[k] - 1 - blep(ph[k], d); }
    lf.set(cut + env * Math.exp(-t / fd)); let e = Math.min(1, t / .003); if (t > gate) e *= Math.exp(-(t - gate) / .05); o[i] = Math.tanh(lf.run(s * .5) * (p.drive || 2)) * e; }
  return post(o, o, p);
}
function sh101(p) {
  const n = Math.floor(SR * (p.len || .3)), o = new Float32Array(n), f0 = mf(p.root || 45), lf = ladder(200, p.res == null ? .6 : p.res), cut = p.cut || 250, env = p.env == null ? 3200 : p.env, fd = p.fdec || .07, gate = p.gate || .14, sub = p.sub == null ? .6 : p.sub, pw = p.pw || .5; let ph = 0, ps = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, d = f0 / SR; ph += d; if (ph >= 1) ph -= 1; ps += d / 2; if (ps >= 1) ps -= 1; const s = (p.sq ? (ph < pw ? 1 : -1) : 2 * ph - 1 - blep(ph, d)) * .6 + sub * (ps < .5 ? .5 : -.5);
    lf.set(cut + env * Math.exp(-t / fd)); let e = Math.min(1, t / .002); if (t > gate) e *= Math.exp(-(t - gate) / .03); o[i] = Math.tanh(lf.run(s) * 2.2) * e; }
  return post(o, o, p);
}
function polyBrass(p, kind) {
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * (p.len || (kind === 'ham' ? .7 : 1))), L = new Float32Array(n), R = new Float32Array(n), TAU = 2 * Math.PI;
  const V = ints.map((s) => ({ f: mf((p.root || 57) + s), a: 0, b: .37 }));
  const lf = ladder(600, .15), rf = ladder(600, .15);
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, r = 0;
    for (const v of V) {
      if (kind === 'ham') { v.a += v.f / SR; const db = p.db || [.8, 1, .6, .4, .2], hs = [.5, 1, 2, 3, 4]; let s = 0; for (let k = 0; k < 5; k++) s += db[k] * Math.sin(TAU * v.a * hs[k]); s += (p.perc == null ? .5 : p.perc) * Math.sin(TAU * v.a * 3) * Math.exp(-t / .08); const les = 1 + .25 * Math.sin(TAU * (p.les || 6.5) * t); l += s * les; r += s * (2 - les); }
      else { const d1 = v.f * .996 / SR, d2 = v.f * 1.004 / SR; v.a += d1; if (v.a >= 1) v.a -= 1; v.b += d2; if (v.b >= 1) v.b -= 1; l += 2 * v.a - 1 - blep(v.a, d1); r += 2 * v.b - 1 - blep(v.b, d2); }
    }
    let e;
    if (kind === 'ham') { e = Math.min(1, t / .004) * Math.min(1, (n - i) / (SR * .04)); L[i] = l * e * .09; R[i] = r * e * .09; }
    else { const fe = (p.cut || 500) + (p.env || 2600) * Math.min(1, t / (p.fatt || .08)) * Math.exp(-t / (p.fdec || .4)); lf.set(fe); rf.set(fe); e = Math.min(1, t / (p.att || .02)) * Math.min(1, (n - i) / (SR * .12)); L[i] = lf.run(l * .3) * e; R[i] = rf.run(r * .3) * e; }
  }
  return post(L, R, p);
}
const prophet = (p) => polyBrass(p, 'pro'), hammond = (p) => polyBrass(p, 'ham');
function clavinet(p) {
  const n = Math.floor(SR * (p.len || .35)), o = new Float32Array(n), f0 = mf(p.root || 57), pw = p.pw || .12, dec = p.dec || .14; let ph = 0, lfo = 0, lo = 0, ba = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, d = f0 / SR; ph += d; if (ph >= 1) ph -= 1; lfo += (p.wah || 0) / SR; const s = (ph < pw ? 1 : -.15) - pw;
    const fc = 700 + 2600 * Math.exp(-t / .05) + (p.wah ? 1400 * (.5 + .5 * Math.sin(2 * Math.PI * lfo)) : 0), f = 2 * Math.sin(Math.PI * Math.min(9000, fc) / SR); lo += f * ba; ba += f * (s - lo - .35 * ba);
    o[i] = (ba * .5 + s * .35) * Math.exp(-t / dec) * Math.min(1, t / .001); }
  return post(o, o, p);
}
const VOW = { a: [800, 1150], e: [400, 2000], i: [300, 2300], o: [450, 800], u: [325, 700] };
function vocoder(p) {
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), R = new Float32Array(n), seq = (p.vow || 'aeo').split(''), V = ints.map((s) => ({ f: mf((p.root || 57) + s), a: Math.random() }));
  let f1 = bp1(800, 6), f2 = bp1(1200, 6), last = '';
  for (let i = 0; i < n; i++) { const t = i / SR, u = Math.min(seq.length - 1, Math.floor(t / (n / SR) * seq.length)), w = VOW[seq[u]] || VOW.a; if (seq[u] !== last) { last = seq[u]; f1 = bp1(w[0], 7); f2 = bp1(w[1], 7); }
    let s = 0; for (const v of V) { const d = v.f / SR; v.a += d; if (v.a >= 1) v.a -= 1; s += 2 * v.a - 1 - blep(v.a, d); }
    const y = (f1(s) * 1.6 + f2(s) * 1.2) * Math.min(1, t / .02) * Math.min(1, (n - i) / (SR * .1)); L[i] = y * .35; R[i] = y * .35; }
  return post(L, R, p);
}
function speak(p) {
  const seq = (p.say || 'aiu').split(''), dur = p.dur || .09, n = Math.floor(SR * (dur * seq.length + .05)), o = new Float32Array(n), f0 = p.f0 || 120; let ph = 0, f1 = bp1(800, 8), f2 = bp1(1200, 8), last = '';
  for (let i = 0; i < n; i++) { const t = i / SR, u = Math.min(seq.length - 1, Math.floor(t / dur)), w = VOW[seq[u]] || VOW.a; if (seq[u] !== last) { last = seq[u]; f1 = bp1(w[0], 9); f2 = bp1(w[1], 9); }
    ph += f0 * (1 + (p.glide || 0) * t) / SR; const s = (ph % 1) < .12 ? 1 : 0; o[i] = (f1(s) * 2 + f2(s) * 1.4) * Math.min(1, t / .004) * Math.min(1, (n - i) / (SR * .02)); }
  return post(o, o, Object.assign({ crush: 5 }, p));
}
function arpegiador(p) {
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * STEP * (p.pasos || 4)), o = new Float32Array(n), sub = (p.div || 2), seg = Math.floor(SR * STEP / sub), ord = p.up === 'down' ? ints.slice().reverse() : p.up === 'ud' ? ints.concat(ints.slice(1, -1).reverse()) : ints, lf = ladder(1200, .35); let ph = 0;
  for (let i = 0; i < n; i++) { const k = Math.floor(i / seg), ts = (i % seg) / SR, f = mf((p.root || 69) + ord[k % ord.length] + (p.oct && Math.floor(k / ord.length) % 2 ? 12 : 0)); ph += f / SR; if (ph >= 1) ph -= 1;
    lf.set((p.cut || 900) + 3000 * Math.exp(-ts / .03)); o[i] = lf.run((ph < (p.pw || .5) ? .6 : -.6)) * Math.exp(-ts / (p.dec || .06)) * Math.min(1, ts / .001) * 1.6; }
  return post(o, o, Object.assign({ dly: .35, ds: 3 }, p));
}
BANK.tr909 = []; for (const [a, v] of [['hat cerrado', 'hatC'], ['hat abierto', 'hatO'], ['palmada', 'clap'], ['crash', 'crash'], ['ride', 'ride'], ['rimshot', 'rim'], ['snare', 'snare'], ['tom grave', 'tomL'], ['tom agudo', 'tomH'], ['bombo', 'kick']]) for (const [b, q] of [['seco', {}], ['sucio', { drive: 3, crush: 7 }]]) BANK.tr909.push([a + ' · ' + b, Object.assign({ voz: v }, q)]);
BANK.dx7 = xvar([['piano eléctrico', { ratio: 1, idx: 2.2, idec: .5, tine: .35, dec: 1.1 }], ['campana', { ratio: 3.5, idx: 4, idec: 1, dec: 1.6 }], ['marimba FM', { ratio: 4, idx: 3, idec: .05, dec: .3, len: .5 }], ['bajo FM', { root: 45, ratio: 1, idx: 5, idec: .08, dec: .4, len: .5 }], ['metales', { ratio: 1, idx: 3.5, swell: 1, dec: .9 }]]);
BANK.moog = xvar([['bajo gordo', {}], ['bajo cerrado', { cut: 160, env: 900 }], ['lead', { root: 57, cut: 900, env: 2600, gate: .4, len: .6 }], ['resonante', { res: .85, env: 3200 }], ['sub', { cut: 120, env: 300, res: .1 }]]);
BANK.sh101 = xvar([['bajo saltón', {}], ['cuadrado', { sq: 1, pw: .3 }], ['ácido suave', { res: .8, env: 4200 }], ['sin sub', { sub: 0, cut: 500 }], ['largo', { gate: .3, len: .5, fdec: .15 }]]);
const CHB = [['menor 7', [0, 3, 7, 10]], ['menor 9', [0, 3, 7, 10, 14]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7, 10]], ['menor', [0, 3, 7]]];
BANK.prophet = []; for (const [a, ints] of CHB) for (const [b, q] of [['metales', {}], ['suave', { att: .15, env: 1200 }], ['brillante', { cut: 1200, env: 4200 }], ['corto', { len: .4, fdec: .12 }]]) BANK.prophet.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.hammond = []; for (const [a, ints] of CHB) for (const [b, q] of [['clásico', {}], ['jazz', { db: [1, 1, .3, 0, 0], perc: .8 }], ['iglesia', { db: [.8, 1, .8, .6, .5], perc: 0, les: 1.2 }], ['rápido', { les: 7.5, perc: .3 }]]) BANK.hammond.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.clavinet = xvar([['funk', {}], ['con wah', { wah: 4 }], ['grueso', { pw: .3 }], ['corto', { dec: .06, len: .2 }], ['grave', { root: 45 }]]);
BANK.vocoder = []; for (const [a, ints] of CHB) for (const [b, q] of [['a-e-o', {}], ['u-a', { vow: 'ua' }], ['i-o-u', { vow: 'iou' }], ['e largo', { vow: 'e', len: 1.4 }]]) BANK.vocoder.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.speak = xvar([['a-i-u', {}], ['o-e', { say: 'oe' }], ['grave', { f0: 80, say: 'aou' }], ['agudo', { f0: 200, say: 'iea' }], ['sube', { glide: 3, say: 'aei' }]]);
BANK.arpegiador = []; for (const [a, ints] of CHB) for (const [b, q] of [['sube', {}], ['baja', { up: 'down' }], ['sube y baja', { up: 'ud', div: 4 }], ['dos octavas', { oct: 1, div: 4 }]]) BANK.arpegiador.push([a + ' · ' + b, Object.assign({ root: 69, ints }, q)]);
/* ---------- TANDA 3: GÉNEROS (todo con electrónica en la esencia) ---------- */
function logdrum(p) {
  const n = Math.floor(SR * (p.len || .6)), o = new Float32Array(n), f0 = mf(p.root || 33), r = rng(77), cb = bp1(1600, 2), dec = p.dec || .32, dr = p.drive || 1.8; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 + .9 * Math.exp(-t / .018)) * Math.pow(2, -(p.fall || 0) * t * 2); ph += f / SR;
    const body = Math.sin(2 * Math.PI * ph) + (p.wood ? .45 : .22) * Math.sin(4 * Math.PI * ph) + (p.wood ? .25 : 0) * Math.sin(6 * Math.PI * ph);
    o[i] = (Math.tanh(body * dr) / Math.tanh(dr) * Math.exp(-t / dec) + cb(r() * 2 - 1) * Math.exp(-t / .004) * .5) * Math.min(1, t / .0006); }
  return post(o, o, Object.assign({}, p, { drive: 1 }));
}
function guira(p) {
  const st = Math.floor(SR * STEP), n = st * 2 + Math.floor(SR * .05), o = new Float32Array(n), r = rng(51), t0 = p.tone || 1, b = bp1(5200 * t0, 1.8), h = hp1(2800 * t0);
  const hits = [[0, .035, .7], [st, STEP * 1.05, 1]]; let rid = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (const [s, d, a] of hits) { const u = (i - s) / SR; if (u >= 0 && u < d) e = Math.max(e, a * Math.min(1, u / .002) * (1 - u / d)); }
    rid += (190 * t0) / SR; const ridge = .55 + .45 * Math.pow(Math.abs(Math.sin(Math.PI * rid)), 3), pump = 1 - .75 * Math.exp(-t / .07);
    o[i] = h(b(r() * 2 - 1)) * e * ridge * pump * 2.2;
    if (p.bombo) { const kph = 55 * (1 + 2.5 * Math.exp(-t / .02)); o[i] += Math.sin(2 * Math.PI * kph * t) * Math.exp(-t / .12) * .7; } }
  return post(o, o, p);
}
function dembow(p) {
  const n = Math.floor(SR * .35), o = new Float32Array(n), r = rng(88), t0 = p.tone || 1, b = bp1(3200 * t0, 1.2), cl = bp1(1300 * t0, 2); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 230 * t0 * (1 + .7 * Math.exp(-t / .006)) / SR; let ce = 0; for (let k = 0; k < 3; k++) { const tk = t - k * .007; if (tk >= 0) ce = Math.max(ce, k < 2 ? Math.exp(-tk / .003) : Math.exp(-tk / .05)); }
    o[i] = Math.tanh((Math.sin(2 * Math.PI * ph) * Math.exp(-t / .045) * 1.1 + b(r() * 2 - 1) * Math.exp(-t / (.08 * (p.dec || 1))) * 1.2 + cl(r() * 2 - 1) * ce * 1.6) * 1.6); }
  return post(o, o, p);
}
function guaracha(p) {
  const n = Math.floor(SR * (p.len || .35)), o = new Float32Array(n), f0 = mf(p.root || 33), lf = ladder(300, .35), gate = p.gate || .12, bend = p.bend == null ? 1 : p.bend; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * Math.pow(2, bend * Math.exp(-t / .025)), d = f / SR; ph += d; if (ph >= 1) ph -= 1;
    const s = p.sq ? (ph < .5 ? .7 : -.7) : (2 * ph - 1 - blep(ph, d)) * .7 + (ph < .5 ? .3 : -.3); lf.set(250 + 2600 * Math.exp(-t / .05));
    let e = Math.min(1, t / .002); if (t > gate) e *= Math.exp(-(t - gate) / .025); o[i] = Math.tanh(lf.run(s) * 2.6) * e; }
  return post(o, o, p);
}
function cuerdas(p) {
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * (p.len || 1.6)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(p.cut || 2200, .1), rf = ladder(p.cut || 2200, .1), att = p.att || .25;
  const V = []; for (const s of ints) for (const [dt, oc] of [[.994, 1], [1.006, 1], [1, 2]]) V.push({ f: mf((p.root || 57) + s) * dt * oc, a: Math.random(), oc });
  for (let i = 0; i < n; i++) { const t = i / SR, ch = .004 * Math.sin(2 * Math.PI * .6 * t); let l = 0, r = 0;
    V.forEach((v, k) => { const d = v.f * (1 + (k % 2 ? ch : -ch)) / SR; v.a += d; if (v.a >= 1) v.a -= 1; const s = (2 * v.a - 1 - blep(v.a, d)) * (v.oc === 2 ? .5 : 1); if (k % 2) l += s; else r += s; });
    const e = Math.min(1, t / att) * Math.min(1, (n - i) / (SR * .35)); L[i] = lf.run(l * .12) * e; R[i] = rf.run(r * .12) * e; }
  return post(L, R, Object.assign({ rev: .25 }, p));
}
function rave(p) {
  const ints = p.ints || [0, 3, 7], n = Math.floor(SR * (p.len || .45)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(400, .3), rf = ladder(400, .3), dt = (p.det || 8) / 1000;
  const V = []; for (const s of ints.concat(ints.map((x) => x + 12))) V.push({ f: mf((p.root || 57) + s), a: Math.random(), b: Math.random() });
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, r = 0;
    for (const v of V) { const d1 = v.f * (1 - dt) / SR, d2 = v.f * (1 + dt) / SR; v.a += d1; if (v.a >= 1) v.a -= 1; v.b += d2; if (v.b >= 1) v.b -= 1; l += 2 * v.a - 1 - blep(v.a, d1); r += 2 * v.b - 1 - blep(v.b, d2); }
    const fe = 400 + 5200 * Math.exp(-t / (p.fdec || .09)); lf.set(fe); rf.set(fe); const e = Math.min(1, t / .002) * Math.min(1, (n - i) / (SR * .05));
    L[i] = Math.tanh(lf.run(l * .2) * 1.6) * e; R[i] = Math.tanh(rf.run(r * .2) * 1.6) * e; }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function garage(p) {
  const ints = p.ints || [0, 3, 7, 10], st = Math.floor(SR * STEP), n = Math.floor(SR * (STEP * 3.5 + .25)), L = new Float32Array(n), R = new Float32Array(n), br = p.bright ? 1.6 : 1;
  const hits = p.one ? [[0, 1]] : [[0, 1], [Math.floor(st * 2.6), .7]];
  for (const [s0, amp] of hits) { const V = ints.map((x) => ({ f: mf((p.root || 57) + x), a: 0 }));
    for (let i = s0; i < n; i++) { const t = (i - s0) / SR; let y = 0; for (const v of V) { v.a += v.f / SR; const q = 2 * Math.PI * v.a; y += Math.sin(q) + .5 * br * Math.sin(2 * q) + .3 * br * Math.sin(4 * q) * Math.exp(-t / .05) + .25 * Math.sin(3 * q); }
      const e = Math.min(1, t / .002) * Math.exp(-t / .16) * amp * .16; L[i] += y * e; R[i] += y * e * .92; } }
  return post(L, R, p);
}
function psy(p) {
  const n = Math.floor(SR * .16), o = new Float32Array(n), f0 = mf(p.root || 33), lf = ladder(160, p.res == null ? .3 : p.res), env = p.env == null ? 1600 : p.env; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, d = f0 / SR; ph += d; if (ph >= 1) ph -= 1; lf.set(140 + env * Math.exp(-t / .035));
    let e = Math.min(1, t / .0015); if (t > .085) e *= Math.exp(-(t - .085) / .012); o[i] = Math.tanh(lf.run((2 * ph - 1 - blep(ph, d)) * .8) * 2.4) * e; }
  return post(o, o, p);
}
function synthwave(p) {
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * STEP * 4), L = new Float32Array(n), R = new Float32Array(n), sub = p.div || 2, seg = Math.floor(SR * STEP / sub), ord = p.up === 'down' ? ints.slice().reverse() : ints, lf = ladder(1000, .2), rf = ladder(1000, .2); let a = 0, b = .5;
  for (let i = 0; i < n; i++) { const k = Math.floor(i / seg), ts = (i % seg) / SR, f = mf((p.root || 69) + ord[k % ord.length]), d1 = f * .996 / SR, d2 = f * 1.004 / SR; a += d1; if (a >= 1) a -= 1; b += d2; if (b >= 1) b -= 1;
    const fe = (p.cut || 2100) + 1400 * Math.exp(-ts / .12); lf.set(fe); rf.set(fe); const e = Math.exp(-ts / (p.dec || .24)) * Math.min(1, ts / .002) * .8;
    L[i] = lf.run(2 * a - 1 - blep(a, d1)) * e; R[i] = rf.run(2 * b - 1 - blep(b, d2)) * e; }
  return post(L, R, Object.assign({ dly: .45, ds: 3, rev: .5 }, p));
}
function flauta(p) {
  const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 74), r = rng(12), nb = bp1(f0 * 2, 3), br = p.breath == null ? .25 : p.breath; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + .006 * Math.sin(2 * Math.PI * 5.2 * t) * Math.min(1, Math.max(0, (t - .15) / .2)); ph += f0 * vib / SR;
    const s = Math.sin(2 * Math.PI * ph) + .12 * Math.sin(4 * Math.PI * ph) + .05 * Math.sin(6 * Math.PI * ph) + br * nb(r() * 2 - 1) * 1.5, e = Math.min(1, t / .05) * Math.min(1, (n - i) / (SR * .12)) * .55;
    L[i] = s * e; R[i] = s * e; }
  return post(L, R, Object.assign({ dly: .35, ds: 3, rev: .25 }, p));
}
function footwork(p) {
  const n = Math.floor(SR * (p.len || .45)), o = new Float32Array(n), f0 = mf(p.root || 33), dr = p.drive || 2.2, ch = Math.floor(SR * STEP * 2 / 3); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 + 1.2 * Math.exp(-t / .015)) * Math.pow(2, -(p.fall || 0) * t * 2); ph += f / SR; const k = Math.floor(i / ch), tk = (i % ch) / SR;
    const g = p.chops ? 1 : (k < 3 ? Math.exp(-tk / .07) * Math.min(1, tk / .002) : Math.exp(-tk / .2) * Math.min(1, tk / .002)); o[i] = Math.tanh(Math.sin(2 * Math.PI * ph) * dr) / Math.tanh(dr) * g * Math.exp(-t / (p.chops ? .35 : 2)); }
  return post(o, o, Object.assign({}, p, { drive: 1 }));
}
const JCH = { a: [[0, 'k'], [1, 'h'], [2, 's'], [3, 'h']], b: [[0, 's'], [.5, 'g'], [1, 's'], [1.5, 's'], [2, 's'], [3, 'g']], c: [[0, 'k'], [1.5, 'k'], [2, 's'], [3, 'g']], d: [[0, 'k'], [.5, 'h'], [1, 'g'], [1.5, 's'], [2.5, 'k'], [3, 's']] };
function jungle(p) {
  const sp = Math.floor(SR * STEP), n = sp * 4 + Math.floor(SR * .15), o = new Float32Array(n), r = rng(1994), t0 = p.tone || 1, h = hp1(6000), sb = bp1(1800 * t0, 1.2);
  for (const [s, ty] of JCH[p.chop || 'a']) { const s0 = Math.floor(s * sp); let ph = 0;
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .2)); i++) { const t = (i - s0) / SR; let v = 0;
      if (ty === 'k') { ph += 58 * t0 * (1 + 3 * Math.exp(-t / .02)) / SR; v = Math.sin(2 * Math.PI * ph) * Math.exp(-t / .12); }
      else if (ty === 'h') v = h(r() * 2 - 1) * Math.exp(-t / .025) * .45;
      else { const a = ty === 'g' ? .35 : 1; ph += 190 * t0 / SR; v = (Math.sin(2 * Math.PI * ph) * Math.exp(-t / .04) * .6 + sb(r() * 2 - 1) * Math.exp(-t / .07)) * a; }
      o[i] += v; } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.5);
  return post(o, o, p);
}
function baile(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 74), lf = ladder(2500, .4), dir = p.dir || 1; let a = 0, b = .3;
  for (let i = 0; i < n; i++) { const t = i / SR, sw = dir > 0 ? Math.pow(2, -1 + Math.min(1, t / .12)) : Math.pow(2, Math.max(-1, -t / .2)), v = 1 + .02 * Math.sin(2 * Math.PI * (p.vib || 6) * t) * Math.min(1, t / .15), f = f0 * sw * v, d = f / SR;
    a += d; if (a >= 1) a -= 1; b += d * 1.005; if (b >= 1) b -= 1; lf.set(1800 + 1500 * Math.min(1, t / .1)); const e = Math.min(1, t / .01) * Math.min(1, (n - i) / (SR * .06)) * .6;
    const s = lf.run((2 * a - 1 - blep(a, d)) * .6 + (b < .5 ? .3 : -.3)); L[i] = s * e; R[i] = s * e * .9; }
  return post(L, R, Object.assign({ dly: .25, ds: 2 }, p));
}
function hardstyle(p) {
  const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 57), lf = ladder(2000, .25), rf = ladder(2000, .25), bend = p.bend == null ? 7 : p.bend, DT = [-.022, -.013, -.006, 0, .006, .013, .022], ph = DT.map(() => Math.random());
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * Math.pow(2, bend / 12 * Math.exp(-t / .03)); let l = 0, r = 0;
    DT.forEach((dt, k) => { const d = f * (1 + dt) / SR; ph[k] += d; if (ph[k] >= 1) ph[k] -= 1; const s = 2 * ph[k] - 1 - blep(ph[k], d); if (k % 2) l += s; else r += s; if (k === 3) { l += s * .5; r += s * .5; } });
    const fe = (p.cut || 1800) + 3500 * Math.exp(-t / .12); lf.set(fe); rf.set(fe); const e = Math.min(1, t / .003) * Math.min(1, (n - i) / (SR * .05));
    L[i] = Math.tanh(lf.run(l * .25) * 3.2) * e * .7; R[i] = Math.tanh(rf.run(r * .25) * 3.2) * e * .7; }
  return post(L, R, Object.assign({ rev: .2 }, p));
}
function campana(p) {
  const n = Math.floor(SR * .9 * (p.dec || 1)), L = new Float32Array(n), R = new Float32Array(n), f0 = 880 * (p.tone || 1); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, I = 3 * Math.exp(-t / .06); a += f0 / SR; b += f0 * 1.414 / SR; const s = Math.sin(2 * Math.PI * a + I * Math.sin(2 * Math.PI * b)) * Math.exp(-t / (.25 * (p.dec || 1))) * Math.min(1, t / .0008) * .7; L[i] = s; R[i] = s; }
  metal(L, n, [1, 1.48, 2.05], f0 * .5, .05 * (p.dec || 1), 1500, .25);
  for (let i = 0; i < n; i++) R[i] = R[i] * .7 + L[i] * .3;
  return post(L, R, Object.assign({ dly: .3, ds: 3 }, p));
}
const PCG = [['seco', {}], ['con bombo', { bombo: 1 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]];
BANK.logdrum = xvar([['clásico', {}], ['largo', { dec: .6, len: .9 }], ['madera', { wood: 1 }], ['cae', { fall: 1 }], ['grave', { root: 28 }]]);
BANK.guira = []; for (const [a, t] of PTN) for (const [b, q] of PCG) BANK.guira.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.dembow = pvar();
BANK.guaracha = xvar([['tribal', {}], ['aleteo', { bend: 2 }], ['cuadrado', { sq: 1 }], ['corto', { gate: .06 }], ['grave', { root: 28 }]]);
BANK.cuerdas = []; for (const [a, ints] of CHB) for (const [b, q] of [['ensamble', {}], ['abiertas', { cut: 5000 }], ['oscuras', { cut: 900 }], ['lentas', { att: .6, len: 2.2 }]]) BANK.cuerdas.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.rave = []; for (const [a, ints] of CHB) for (const [b, q] of [['clásico', {}], ['ancho', { det: 22 }], ['largo', { len: .9, fdec: .25 }], ['sucio', { drive: 3 }]]) BANK.rave.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.garage = []; for (const [a, ints] of CHB) for (const [b, q] of [['órgano', {}], ['un golpe', { one: 1 }], ['brillante', { bright: 1 }], ['con eco', { dly: .4 }]]) BANK.garage.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.psy = xvar([['rodante', {}], ['más filtro', { env: 2600 }], ['sub', { env: 500 }], ['ácido', { res: .75 }], ['grave', { root: 28 }]]);
BANK.synthwave = []; for (const [a, ints] of CHB) for (const [b, q] of [['sube', {}], ['baja', { up: 'down' }], ['lento', { div: 1, dec: .2 }], ['brillante', { cut: 2600 }]]) BANK.synthwave.push([a + ' · ' + b, Object.assign({ root: 69, ints }, q)]);
BANK.flauta = xvar([['suave', {}], ['con aire', { breath: .6 }], ['larga', { len: 1.4 }], ['aguda', { root: 81 }], ['grave', { root: 62 }]]);
BANK.footwork = xvar([['tresillo', {}], ['largo', { chops: 1, len: .9 }], ['cae', { fall: 1 }], ['saturado', { drive: 4 }], ['grave', { root: 28 }]]);
BANK.jungle = []; for (const [a, c] of [['amén', 'a'], ['redoble', 'b'], ['rolling', 'c'], ['partido', 'd']]) for (const [b, q] of PCH) BANK.jungle.push([a + ' · ' + b, Object.assign({ chop: c }, q)]);
BANK.baile = xvar([['sube', {}], ['baja', { dir: -1 }], ['corta', { len: .25 }], ['temblor', { vib: 11 }], ['grave', { root: 62 }]]);
BANK.hardstyle = xvar([['cuerno', {}], ['grito', { bend: 12 }], ['largo', { len: .9 }], ['oscuro', { cut: 800 }], ['grave', { root: 45 }]]);
BANK.campana = pvar([['grave', .6], ['medio', 1], ['agudo', 1.35], ['muy agudo', 1.8]]);
/* ---------- TANDA 5: ECUADOR Y ANDES (con electrónica en la esencia) ---------- */
function soplo(p, f0, o) { // tubo soplado: rondador, quena
  const n = Math.floor(SR * (p.len || .6)), L = new Float32Array(n), R = new Float32Array(n), r = rng(o.seed), fs = [f0].concat(p.pair ? [f0 * Math.pow(2, p.pair / 12)] : []), nb = fs.map((f) => bp1(f * 2, o.q)), lf = ladder(o.cut, .1), br = p.breath == null ? o.br : p.breath; const ph = fs.map(() => 0);
  for (let i = 0; i < n; i++) { const t = i / SR, vib = 1 + o.vib * Math.sin(2 * Math.PI * 5.5 * t) * Math.min(1, Math.max(0, (t - .12) / .25)), sc = 1 - o.scoop * Math.exp(-t / .05); let s = 0;
    fs.forEach((f, k) => { ph[k] += f * vib * sc / SR; const q = 2 * Math.PI * ph[k]; s += (Math.sin(q) + o.h2 * Math.sin(2 * q) + o.h3 * Math.sin(3 * q) + br * nb[k](r() * 2 - 1) * 2) / fs.length; });
    s += o.chiff * (r() * 2 - 1) * Math.exp(-t / .012); lf.set(o.cut + 2500 * Math.exp(-t / .08)); const e = Math.min(1, t / o.att) * Math.min(1, (n - i) / (SR * .1)) * .6, y = lf.run(s) * e; L[i] = y; R[i] = y; }
  return post(L, R, Object.assign({ dly: .3, ds: 3, rev: .2 }, p));
}
const rondador = (p) => soplo(p, mf(p.root || 69), { seed: 4, q: 4, cut: 2600, br: .3, vib: .003, scoop: 0, h2: .08, h3: .12, chiff: .25, att: .03 });
const quena = (p) => flQuena(p);
function bombo(p) {
  const n = Math.floor(SR * .7 * (p.dec || 1)), o = new Float32Array(n), r = rng(17), t0 = p.tone || 1, nb = bp1(900 * t0, 1.4), wb = bp1(2400 * t0, 5); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 62 * t0 * (1 + .5 * Math.exp(-t / .03)) / SR;
    const parche = Math.tanh(Math.sin(2 * Math.PI * ph) * 1.8) * Math.exp(-t / (.3 * (p.dec || 1))) + nb(r() * 2 - 1) * Math.exp(-t / .03) * .6, aro = wb(r() * 2 - 1) * Math.exp(-t / .02) * 2.5 + Math.sin(2 * Math.PI * 1100 * t0 * t) * Math.exp(-t / .015) * .5;
    o[i] = (p.aro ? aro + parche * .3 : parche + .15 * aro) * Math.min(1, t / .0008); }
  return post(o, o, p);
}
function marimbaE(p) {
  const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 69), bz = p.buzz == null ? .35 : p.buzz, r = rng(23), nb = bp1(f0 * 3, 3);
  for (let i = 0; i < n; i++) { const t = i / SR, q = 2 * Math.PI * f0 * t, body = Math.sin(q) * Math.exp(-t / (.35 * (p.dec || 1))) + .35 * Math.sin(4 * q) * Math.exp(-t / .05) + .12 * Math.sin(9.2 * q) * Math.exp(-t / .015);
    const buzz = bz * nb(r() * 2 - 1) * Math.abs(Math.sin(q)) * Math.exp(-t / .12), y = Math.tanh((body + buzz) * 1.3) * Math.min(1, t / .0006) * .7; L[i] = y; R[i] = y * .95; }
  return post(L, R, Object.assign({ dly: .25, ds: 3 }, p));
}
/* const cununo : ver identidad */
function guasa(p) {
  const st = Math.floor(SR * STEP), n = st * 2 + Math.floor(SR * .05), o = new Float32Array(n), r = rng(91), t0 = p.tone || 1, b = bp1(4200 * t0, 1.3), h = hp1(1800);
  for (let i = 0; i < n; i++) { const t = i / SR, u = i / st, e = u < 1 ? Math.sin(Math.PI * Math.min(1, u * 1.1)) * .55 : Math.min(1, (u - 1) / .08) * Math.exp(-(u - 1) / .35);
    const grano = r() < .18 + .5 * e ? (r() * 2 - 1) : 0; o[i] = h(b(grano)) * e * 2.6 * (1 - .6 * Math.exp(-t / .06)); }
  return post(o, o, p);
}
function bocina(p) {
  const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 45), f1 = bp1(700, 3), f2 = bp1(1300, 4), lf = ladder(400, .3); let a = 0, b = .4;
  for (let i = 0; i < n; i++) { const t = i / SR, sc = Math.pow(2, -(p.bend == null ? 2 : p.bend) / 12 * Math.exp(-t / .12)), d = f0 * sc / SR; a += d; if (a >= 1) a -= 1; b += d * 1.003; if (b >= 1) b -= 1;
    const s = (2 * a - 1 - blep(a, d)) + .6 * (2 * b - 1 - blep(b, d * 1.003)); lf.set(300 + 2200 * Math.min(1, t / (p.att || .25)) * (p.wah ? .6 + .4 * Math.sin(2 * Math.PI * p.wah * t) : 1));
    const y = (lf.run(s * .4) + f1(s) * .25 + f2(s) * .15) * Math.min(1, t / (p.att || .25)) * Math.min(1, (n - i) / (SR * .2)); L[i] = Math.tanh(y * 1.6) * .7; R[i] = Math.tanh(y * 1.6) * .66; }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function sanjuanito(p) {
  const ints = p.ints || [0, 3, 7], st = Math.floor(SR * STEP), n = Math.floor(SR * (STEP * 4 + .4)), L = new Float32Array(n), R = new Float32Array(n), r = rng(1);
  const strums = p.golpe || [[0, 1, 1], [2, .7, -1], [3, .6, 1]];
  for (const [s0, amp, dir] of strums) { const notes = p.single ? ints.slice() : ints.concat(ints.map((x) => x + 12)); const ord = dir > 0 ? notes : notes.slice().reverse();
    ord.forEach((x, k) => { const f = mf((p.root || 57) + x), N = Math.max(2, Math.round(SR / f)), buf = new Float32Array(N); for (let j = 0; j < N; j++) buf[j] = r() * 2 - 1; let w = 0, prev = 0; const s = s0 * st + k * Math.floor(SR * .009), damp = p.mute ? .93 : .996;
      for (let i = s; i < Math.min(n, s + Math.floor(SR * (p.mute ? .3 : p.ring || 1))); i++) { const y = buf[w]; const nv = damp * .5 * (y + prev); prev = y; buf[w] = nv; w = (w + 1) % N; const t = (i - s) / SR, v = y * amp * Math.exp(-t / (p.mute ? .08 : .5)) * .22; if (k % 2) L[i] += v; else R[i] += v; } }); }
  const lf = ladder(p.cut || 3200, .15), rf = ladder(p.cut || 3200, .15); for (let i = 0; i < n; i++) { L[i] = Math.tanh(lf.run(L[i]) * 1.4); R[i] = Math.tanh(rf.run(R[i]) * 1.4); }
  return post(L, R, p);
}
function bomba(p) {
  const st = Math.floor(SR * STEP), n = st * 4 + Math.floor(SR * .3), o = new Float32Array(n), r = rng(33), t0 = p.tone || 1, sb = bp1(1700 * t0, 1.8);
  const pat = { a: [[0, 'o'], [2, 't'], [3, 'o']], b: [[0, 'o'], [1.5, 't'], [3, 't']], c: [[0, 'o'], [1, 't'], [2, 'o'], [3, 't']], d: [[0, 't'], [1, 'o'], [3, 'o']] }[p.pat || 'a'];
  for (const [s, ty] of pat) { const s0 = Math.floor(s * st); let ph = 0;
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .3)); i++) { const t = (i - s0) / SR;
      if (ty === 'o') { ph += 85 * t0 * (1 + .6 * Math.exp(-t / .02)) / SR; o[i] += Math.sin(2 * Math.PI * ph) * Math.exp(-t / .2) + sb(r() * 2 - 1) * Math.exp(-t / .015) * .3; }
      else { ph += 210 * t0 / SR; o[i] += Math.sin(2 * Math.PI * ph) * Math.exp(-t / .03) * .5 + sb(r() * 2 - 1) * Math.exp(-t / .04) * 1.1; } } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.4);
  return post(o, o, p);
}
const PBO = [['parche', {}], ['aro', { aro: 1 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]];
BANK.rondador = xvar([['par en tercera', { pair: 3 }], ['par en quinta', { pair: 7 }], ['solo', { pair: 0 }], ['con aire', { pair: 4, breath: .6 }], ['grave', { pair: 3, root: 62 }]]);
BANK.quena = xvar([['clásica', {}], ['larga', { len: 1.2 }], ['con aire', { breath: .45 }], ['aguda', { root: 81 }], ['grave', { root: 69 }]]);
BANK.bombo = []; for (const [a, t] of PTN) for (const [b, q] of PBO) BANK.bombo.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.marimbae = xvar([['chonta', {}], ['sin zumbido', { buzz: 0 }], ['mucho zumbido', { buzz: .8 }], ['larga', { dec: 2, len: 1.2 }], ['grave', { root: 57 }]]);
BANK.cununo = []; for (const [a, t] of PTN) for (const [b, q] of [['abierto', {}], ['palmada', { slap: 1 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]]) BANK.cununo.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.guasa = pvar();
BANK.bocina = xvar([['llamado', {}], ['lenta', { att: .5, len: 1.8 }], ['recta', { bend: 0 }], ['con temblor', { wah: 5 }], ['aguda', { root: 52 }]]);
BANK.sanjuanito = []; for (const [a, ints] of [['menor', [0, 3, 7]], ['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['rasgueo', {}], ['apagado', { mute: 1 }], ['oscuro', { cut: 1400 }], ['con eco', { dly: .35 }], ['picado', { crush: 6 }]]) BANK.sanjuanito.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.bomba = []; for (const [a, c] of [['base', 'a'], ['corrida', 'b'], ['llena', 'c'], ['tapada', 'd']]) for (const [b, q] of PCH) BANK.bomba.push([a + ' · ' + b, Object.assign({ pat: c }, q)]);
/* ---------- TANDA 6: MUNDO (con electrónica en la esencia) ---------- */
function parciales(p, f0, P, o) { // golpe con parciales: marimba, kalimba, handpan, steel, campanas, gong
  const n = Math.floor(SR * (p.len || o.len)), L = new Float32Array(n), R = new Float32Array(n), r = rng(o.seed || 3), dk = p.dec || 1;
  const Q = P.map(([ra, a, d, sh]) => ({ f: f0 * ra / SR, a, k: Math.exp(-1 / (SR * d * dk)), e: 1, sh: sh || 0, ph: 0 }));
  for (let i = 0; i < n; i++) { const t = i / SR; let s = 0, vib = 0; const lv = sn(.7 * t);
    for (const q of Q) { q.ph += q.f * (1 + q.sh * lv); s += q.a * q.e * sn(q.ph); q.e *= q.k; }
    s += (o.click || 0) * (r() * 2 - 1) * Math.exp(-t / .003); const e = Math.min(1, t / (o.att || .001)) * Math.min(1, (n - i) / (SR * .05)); L[i] = s * e; R[i] = s * e * (o.wid ? .85 + .15 * sn(.4 * t + .25) : 1); }
  return post(L, R, Object.assign({ dly: o.dly || 0, ds: 3, rev: o.rev || 0 }, p));
}
const marimba = (p) => parciales(p, mf(p.root || 69), [[1, 1, .4], [4, .35, .06], [10, .08, .015]], { len: .8, click: .15, dly: .25 });
const kalimba = (p) => parciales(p, mf(p.root || 76), [[1, 1, .6], [5.43, .25, .05], [9.4, .1, .02], [2, .08, .3]], { len: 1, click: .25, dly: .3 });
const handpan = (p) => parciales(p, mf(p.root || 62), [[1, 1, 1.1, .002], [2, .5, .8], [3, .25, .5], [4.03, .1, .25]], { len: 1.6, att: .004, rev: .3, wid: 1 });
const steel = (p) => parciales(p, mf(p.root || 72), [[1, 1, .5], [2, .6, .35], [3, .2, .15], [4.1, .2, .08]], { len: .8, click: .1, dly: .25 });
const campanas = (p) => parciales(p, mf(p.root || 69), [[1, 1, 1.6], [2.76, .5, .9], [5.4, .3, .4], [8.93, .15, .2], [.5, .2, 2]], { len: 2.2, click: .2, rev: .3 });
const gong = (p) => parciales(Object.assign({}, p), 55 * (p.tone || 1), [[1, 1, 2.5, .004], [1.52, .7, 2, .006], [2.31, .5, 1.6, .008], [2.94, .4, 1.2], [4.05, .3, .8], [5.9, .2, .5]], { len: 3.2, att: .08, rev: .35, wid: 1 });
function cuerda(n, f0, s0, amp, damp, o, out, pan, r) { // Karplus-Strong
  const N = Math.max(2, Math.round(SR / f0)), b = new Float32Array(N); for (let j = 0; j < N; j++) b[j] = (r() * 2 - 1) * (o.bright ? 1 : .7); let w = 0, prev = 0;
  for (let i = s0; i < n; i++) { const y = b[w]; let nv = damp * ((1 - o.lp) * y + o.lp * prev); if (o.buzz) nv = Math.abs(nv) > .25 ? nv * (1 - o.buzz) + Math.sign(nv) * .25 * o.buzz : nv; prev = y; b[w] = nv; w = (w + 1) % N; const v = y * amp; out[0][i] += v * (pan ? .7 : 1); out[1][i] += v * (pan ? 1 : .7); }
}
function sitar(p) {
  const n = Math.floor(SR * (p.len || 1.4)), L = new Float32Array(n), R = new Float32Array(n), r = rng(8), f0 = mf(p.root || 57);
  cuerda(n, f0, 0, .6, .9993, { lp: .5, buzz: p.buzz == null ? .35 : p.buzz, bright: 1 }, [L, R], 0, r);
  if (p.drone !== 0) for (const k of [2, 3, 4]) cuerda(n, f0 * k * 1.002, Math.floor(SR * .02 * k), .08, .9996, { lp: .5 }, [L, R], k % 2, r);
  const hp = hp1(120); for (let i = 0; i < n; i++) { L[i] = Math.tanh(hp(L[i]) * 1.5); R[i] = Math.tanh(R[i] * 1.5); }
  return post(L, R, Object.assign({ dly: .3, ds: 3 }, p));
}
function berimbau(p) {
  const n = Math.floor(SR * (p.len || .6)), o = new Float32Array(n), r = rng(10), f0 = mf(p.root || 52) * (p.fech ? 1.122 : 1), lf = ladder(600, .6), cx = hp1(5000);
  const N = Math.round(SR / f0), b = new Float32Array(N); for (let j = 0; j < N; j++) b[j] = r() * 2 - 1; let w = 0, prev = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, y = b[w]; b[w] = .9985 * (.5 * y + .5 * prev); prev = y; w = (w + 1) % N;
    lf.set(500 + 1800 * (.5 + .5 * Math.sin(2 * Math.PI * (p.wah || 3) * t))); o[i] = Math.tanh(lf.run(y) * 2) * .9 + (p.caxixi ? cx(r() * 2 - 1) * Math.exp(-t / .04) * .4 : 0); }
  return post(o, o, Object.assign({ dly: .2, ds: 2 }, p));
}
function tabla(p) {
  const bol = p.bol || 'na', n = Math.floor(SR * .7), o = new Float32Array(n), r = rng(11), t0 = p.tone || 1;
  const dayan = (i, t, a) => a * (Math.sin(2 * Math.PI * 520 * t0 * t) + .5 * Math.sin(2 * Math.PI * 1040 * t0 * t) + .3 * Math.sin(2 * Math.PI * 1560 * t0 * t)) * Math.exp(-t / (bol === 'tin' ? .5 : bol === 'te' ? .03 : .18));
  let ph = 0; const bayan = (t, a) => { ph += 90 * t0 * (1 + (bol === 'ge' || bol === 'dha' ? .5 * Math.min(1, t / .15) : 0)) / SR; return a * Math.sin(2 * Math.PI * ph) * Math.exp(-t / .35); };
  const nb = bp1(3000 * t0, 2);
  for (let i = 0; i < n; i++) { const t = i / SR; let v = nb(r() * 2 - 1) * Math.exp(-t / .004) * .5;
    if (bol !== 'ge') v += dayan(i, t, bol === 'te' ? .4 : .6); if (bol === 'ge' || bol === 'dha') v += bayan(t, 1); o[i] = Math.tanh(v * 1.3); }
  return post(o, o, p);
}
function maracas(p) {
  const st = Math.floor(SR * STEP), n = st + Math.floor(SR * .08), o = new Float32Array(n), r = rng(12), t0 = p.tone || 1, b = bp1(6500 * t0, 1.5);
  for (let i = 0; i < n; i++) { let e = 0; for (const [s, a] of [[0, 1], [st / 2, .65]]) { const u = (i - s) / SR; if (u >= 0) e = Math.max(e, a * Math.min(1, u / .004) * Math.exp(-u / .035)); } o[i] = b(r() < .35 ? r() * 2 - 1 : 0) * e * 3; }
  return post(o, o, p);
}
function cajon(p) {
  const n = Math.floor(SR * .4), o = new Float32Array(n), r = rng(13), t0 = p.tone || 1, nb = bp1(2600 * t0, .9); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 78 * t0 * (1 + .4 * Math.exp(-t / .015)) / SR; const bajo = Math.sin(2 * Math.PI * ph) * Math.exp(-t / .16), wood = Math.sin(2 * Math.PI * 340 * t0 * t) * Math.exp(-t / .03), wires = nb(r() * 2 - 1) * Math.exp(-t / .09);
    o[i] = Math.tanh((p.slap ? bajo * .25 + wood * .6 + wires * 1.6 : bajo * 1.2 + wood * .3 + wires * .25) * 1.4) * Math.min(1, t / .0006); }
  return post(o, o, p);
}
/* const djembe : ver identidad */
const charango = (p) => sanjuanito(Object.assign({ root: 69, golpe: [[0, 1, 1], [.5, .55, -1], [1, .8, 1], [1.5, .5, -1], [2, .9, 1], [3, .7, -1], [3.5, .5, 1]] }, p, { mute: p.mute }));
const zampona = (p) => soplo(p, mf(p.root || 62), { seed: 14, q: 3, cut: 1800, br: .5, vib: .002, scoop: .02, h2: .05, h3: .05, chiff: .45, att: .02 });
const gaita = (p) => flGaita(p);
BANK.marimba = xvar([['madera', {}], ['larga', { dec: 2, len: 1.4 }], ['corta', { dec: .4, len: .4 }], ['aguda', { root: 81 }], ['grave', { root: 57 }]]);
BANK.kalimba = xvar([['pulgar', {}], ['larga', { dec: 1.8, len: 1.6 }], ['corta', { dec: .4, len: .4 }], ['aguda', { root: 84 }], ['grave', { root: 69 }]]);
BANK.handpan = xvar([['ding', {}], ['largo', { dec: 1.6, len: 2.4 }], ['corto', { dec: .4, len: .7 }], ['agudo', { root: 69 }], ['grave', { root: 57 }]]);
BANK.steel = xvar([['dulce', {}], ['largo', { dec: 1.8, len: 1.4 }], ['corto', { dec: .4, len: .4 }], ['agudo', { root: 79 }], ['grave', { root: 64 }]]);
BANK.campanas = xvar([['tubular', {}], ['templo', { root: 57, dec: 1.6, len: 3 }], ['corta', { dec: .4, len: .8 }], ['aguda', { root: 81 }], ['grave', { root: 52 }]]);
BANK.gong = pvar([['grave', .7], ['medio', 1], ['agudo', 1.4], ['chico', 2]]);
BANK.sitar = xvar([['con zumbido', {}], ['limpio', { buzz: .1 }], ['sin cuerdas al aire', { drone: 0 }], ['agudo', { root: 64 }], ['grave', { root: 50 }]]);
BANK.koto = xvar([['punteo', {}], ['con octava', { oct: 1 }], ['corto', { len: .5 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.berimbau = xvar([['abierto', {}], ['cerrado', { fech: 1 }], ['con caxixi', { caxixi: 1 }], ['wah lento', { wah: 1.2, len: 1 }], ['agudo', { root: 57 }]]);
BANK.tabla = xvar([['na', { bol: 'na' }], ['tin', { bol: 'tin' }], ['ge', { bol: 'ge' }], ['dha', { bol: 'dha' }], ['te', { bol: 'te' }]]);
BANK.maracas = pvar();
BANK.cajon = []; for (const [a, t] of PTN) for (const [b, q] of [['bajo', {}], ['slap', { slap: 1 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]]) BANK.cajon.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.djembe = []; for (const [a, g] of [['bajo', 'bajo'], ['tono', 'tono'], ['slap', 'slap'], ['bajo agudo', 'bajo']]) for (const [b, q] of PCH) BANK.djembe.push([a + ' · ' + b, Object.assign({ golpe: g, tone: a === 'bajo agudo' ? 1.4 : 1 }, q)]);
BANK.charango = []; for (const [a, ints] of [['menor', [0, 3, 7]], ['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['trémolo', {}], ['apagado', { mute: 1 }], ['oscuro', { cut: 1600 }], ['con eco', { dly: .35 }], ['sucio', { drive: 3 }]]) BANK.charango.push([a + ' · ' + b, Object.assign({ root: 69, ints }, q)]);
BANK.zampona = xvar([['siku', {}], ['con aire', { breath: .8 }], ['larga', { len: 1.2 }], ['aguda', { root: 69 }], ['grave', { root: 55 }]]);
BANK.gaita = xvar([['cumbia', {}], ['larga', { len: 1.2 }], ['con aire', { breath: .5 }], ['aguda', { root: 81 }], ['grave', { root: 67 }]]);
/* ---------- TANDA 7: MATEMÁTICA (con electrónica en la esencia) ---------- */
const SNT = new Float32Array(4097); for (let i = 0; i <= 4096; i++) SNT[i] = Math.sin(2 * Math.PI * i / 4096);
const sn = (ph) => { const x = (ph - Math.floor(ph)) * 4096, i = x | 0; return SNT[i] + (SNT[i + 1] - SNT[i]) * (x - i); }; // seno rápido por tabla (ph en vueltas)
function shepard(p) { // escalera sin fin: dura un compás y termina igual que empieza, así encadena sin costura
  const n = Math.floor(SR * STEP * 16 * (p.bars || 1)), L = new Float32Array(n), R = new Float32Array(n), dir = p.dir || 1, ints = p.ints || [0], K = 8, b0 = mf((p.root || 57) - 36), lf = ladder(p.cut || 4000, .1), pq = Math.floor(SR * STEP * 4), V = [];
  for (let k = 0; k < K; k++) for (const iv of ints) V.push({ o: k + iv / 12, ph: 0, w: 0, d: 0 });
  for (let i0 = 0; i0 < n; i0 += 64) { const u = i0 / n, sh = dir > 0 ? u : 1 - u; for (const v of V) { const oc = v.o + sh; v.w = Math.exp(-Math.pow((oc - K / 2) / 1.4, 2)); v.d = b0 * Math.pow(2, oc) / SR; }
    for (let i = i0; i < Math.min(n, i0 + 64); i++) { let s = 0; for (const v of V) { v.ph += v.d; if (v.ph > 1) v.ph -= 1; s += v.w * (p.saw ? 2 * v.ph - 1 : sn(v.ph)); }
      const y = lf.run(s * .18) * (1 - .55 * Math.exp(-(i % pq) / SR / .08) * (p.pump == null ? 1 : p.pump)); L[i] = y; R[i] = y; } }
  return post(L, R, p);
}
function risset(p) { // ritmo que acelera para siempre: al final del compás vuelve al mismo lugar
  const n = Math.floor(SR * STEP * 16), o = new Float32Array(n), r = rng(5), t0 = p.tone || 1, K = 4, ph = new Float64Array(K), bp = bp1(1800 * t0, 2.5), base = 1 / (STEP * 8), dir = p.dir || 1;
  const hits = [];
  for (let i = 0; i < n; i++) { const u = i / n; for (let k = 0; k < K; k++) { const oc = k + (dir > 0 ? u : 1 - u), rate = base * Math.pow(2, oc), w = Math.exp(-Math.pow((oc - K / 2) / .9, 2)); const prev = ph[k]; ph[k] += rate / SR; if (Math.floor(ph[k]) !== Math.floor(prev)) hits.push([i, w]); } }
  for (const [s, w] of hits) { let q = 0; for (let i = s; i < Math.min(n, s + Math.floor(SR * .06)); i++) { const t = (i - s) / SR; q += 160 * t0 * (1 + 2 * Math.exp(-t / .004)) / SR; o[i] += w * (Math.sin(2 * Math.PI * q) * Math.exp(-t / .018) * .7 + bp(r() * 2 - 1) * Math.exp(-t / .008) * (p.ruido || .8)); } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.3);
  return post(o, o, p);
}
function secuencia(p, seq) { // arpegio de un compás con notas de una secuencia matemática
  const ints = p.ints || [0, 2, 3, 5, 7, 8, 10], st = Math.floor(SR * STEP), n = st * 16 + Math.floor(SR * .3), L = new Float32Array(n), R = new Float32Array(n), div = p.div || 1;
  for (let k = 0; k < 16 * div / 2; k++) { if (p.huecos && seq[k] % 3 === 0) continue; const deg = seq[k] % (ints.length * (p.oct ? 2 : 1)), semi = ints[deg % ints.length] + 12 * Math.floor(deg / ints.length), f = mf((p.root || 69) + semi), s0 = Math.floor(k * st * 2 / div);
    let a = 0, b = 0; for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .5)); i++) { const t = (i - s0) / SR, I = (p.idx || 2.5) * Math.exp(-t / .06); a += f / SR; b += f * (p.ratio || 2) / SR; const y = Math.sin(2 * Math.PI * a + I * Math.sin(2 * Math.PI * b)) * Math.exp(-t / (p.dec || .18)) * Math.min(1, t / .002) * .35; L[i] += y * (k % 2 ? .75 : 1); R[i] += y * (k % 2 ? 1 : .75); } }
  return post(L, R, Object.assign({ dly: .3, ds: 3 }, p));
}
const FIB = (() => { const a = [1, 1]; while (a.length < 64) a.push(a[a.length - 1] + a[a.length - 2]); return a; })();
const fibonacci = (p) => secuencia(p, FIB.map((x) => x % 97));
const PRI = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131];
function primos(p) { // capas que laten cada 2, 3, 5 y 7 pasos: se cruzan como engranajes
  const ints = p.ints || [0, 3, 7, 10], st = Math.floor(SR * STEP), n = st * 16 + Math.floor(SR * .25), L = new Float32Array(n), R = new Float32Array(n), cap = (p.capas || [2, 3, 5, 7]);
  cap.forEach((per, j) => { const f = mf((p.root || 57) + ints[j % ints.length] + 12 * (j > 1 ? 1 : 0));
    for (let s = 0; s < 16; s += per) { const s0 = s * st; let a = 0; for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .22)); i++) { const t = (i - s0) / SR; a += f / SR; const y = (Math.sin(2 * Math.PI * a) + .3 * Math.sin(6 * Math.PI * a) * Math.exp(-t / .02)) * Math.exp(-t / (p.dec || .09)) * .3; if (j % 2) R[i] += y; else L[i] += y * 1; if (j % 2) L[i] += y * .5; else R[i] += y * .5; } } });
  return post(L, R, p);
}
function pi(p) {
  const n = Math.floor(SR * (p.len || .4)), L = new Float32Array(n), R = new Float32Array(n), f = mf(p.root || 69); let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, I = (p.idx || 3) * Math.exp(-t / (p.idec || .04)); a += f / SR; b += f * (p.ratio || 3.14159) / SR; const y = Math.sin(2 * Math.PI * a + I * Math.sin(2 * Math.PI * b)) * Math.exp(-t / (p.dec || .2)) * Math.min(1, t / .001) * .6; L[i] = y; R[i] = y; }
  return post(L, R, Object.assign({ dly: .3, ds: 3 }, p));
}
function fractal(p) { // tono de Weierstrass: la misma forma a toda escala
  const ints = p.ints || [0, 7], n = Math.floor(SR * (p.len || STEP * 8)), L = new Float32Array(n), R = new Float32Array(n), A = p.a || .6, B = p.b || 2.01, M = 9, lf = ladder(p.cut || 2400, .2), rf = ladder(p.cut || 2400, .2);
  const ph = ints.map(() => new Float64Array(M)), AK = Array.from({ length: M }, (_, k) => Math.pow(A, k));
  for (let i = 0; i < n; i++) { const t = i / SR; let s = 0, s2 = 0;
    ints.forEach((iv, j) => { const f0 = mf((p.root || 45) + iv); for (let k = 0; k < M; k++) { const fk = f0 * Math.pow(B, k); if (fk > 9000) break; ph[j][k] += fk / SR; s += AK[k] * sn(ph[j][k] + .25); } });
    const e = Math.min(1, t / (p.att || .05)) * Math.min(1, (n - i) / (SR * .1)), sw = (p.cut || 2400) * (1 + (p.mov || .6) * Math.sin(2 * Math.PI * t / (STEP * 8))); lf.set(sw); rf.set(sw * 1.05);
    L[i] = Math.tanh(lf.run(s * .12) * 1.6) * e; R[i] = Math.tanh(rf.run(s * .12) * 1.6) * e; }
  for (let i = n - 1; i >= 331; i--) R[i] = R[i - 331]; for (let i = 0; i < 331; i++) R[i] = 0;
  return post(L, R, p);
}
const ESCM = [['menor', [0, 2, 3, 5, 7, 8, 10]], ['pentatónica', [0, 3, 5, 7, 10]], ['dórica', [0, 2, 3, 5, 7, 9, 10]], ['acorde', [0, 3, 7, 10]]];
BANK.shepard = []; for (const [a, q0] of [['sube', {}], ['baja', { dir: -1 }], ['sube con quinta', { ints: [0, 7] }], ['sube áspera', { saw: 1, cut: 2200 }], ['sube sin bombeo', { pump: 0 }]]) for (const [b, q] of CHR) BANK.shepard.push([a + ' · ' + b, Object.assign({ root: 57, ints: [0] }, q0, q)]);
BANK.risset = []; for (const [a, q0] of [['acelera', {}], ['frena', { dir: -1 }], ['grave', { tone: .6 }], ['agudo', { tone: 1.6, ruido: .3 }]]) for (const [b, q] of PCH) BANK.risset.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.fibonacci = []; for (const [a, ints] of ESCM) for (const [b, q] of [['corcheas', {}], ['semicorcheas', { div: 2, dec: .1 }], ['con huecos', { huecos: 1 }], ['dos octavas', { oct: 1 }], ['campana', { ratio: 3.5, idx: 4 }]]) BANK.fibonacci.push([a + ' · ' + b, Object.assign({ root: 69, ints }, q)]);
BANK.primos = []; for (const [a, cp] of [['2 3 5 7', [2, 3, 5, 7]], ['3 5 7', [3, 5, 7]], ['5 7 11', [5, 7, 11]], ['2 5 13', [2, 5, 13]]]) for (const [b, q] of [['seco', {}], ['con eco', { dly: .4 }], ['con sala', { rev: .35 }], ['largo', { dec: .25 }], ['sucio', { drive: 3 }]]) BANK.primos.push([a + ' · ' + b, Object.assign({ root: 57, ints: [0, 3, 7, 10], capas: cp }, q)]);
BANK.pi = xvar([['vidrio', {}], ['campana', { ratio: 3.5, idx: 5, dec: .5, len: .7 }], ['suave', { idx: 1.2 }], ['aguda', { root: 81 }], ['grave', { root: 57 }]]);
BANK.fractal = []; for (const [a, ints] of [['quinta', [0, 7]], ['menor', [0, 3, 7]], ['sola', [0]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['suave', { a: .5 }], ['denso', { a: .72 }], ['brillante', { cut: 5000 }], ['oscuro', { cut: 900 }], ['raro', { b: 2.4 }]]) BANK.fractal.push([a + ' · ' + b, Object.assign({ root: 45, ints }, q)]);
/* ---------- TANDA 8: EFECTOS Y CLUB ---------- */
function riser(p) { // sube durante un compás y explota en el siguiente tiempo fuerte
  const n = Math.floor(SR * STEP * 16 * (p.bars || 1)), L = new Float32Array(n), R = new Float32Array(n), r = rng(41), lf = ladder(200, .55), rf = ladder(200, .55); let a = 0, b = .3;
  for (let i = 0; i < n; i++) { const u = i / n, f = 110 * Math.pow(2, 3 * u), d = f / SR; a += d; if (a >= 1) a -= 1; b += d * 1.01; if (b >= 1) b -= 1;
    const tono = p.ruido ? 0 : (2 * a - 1 - blep(a, d)) + (2 * b - 1 - blep(b, d * 1.01)), nz = p.tono ? 0 : (r() * 2 - 1) * 1.4, fc = 200 * Math.pow(60, u); lf.set(fc); rf.set(fc * 1.06);
    const e = Math.pow(u, 1.6) * .5, gate = p.gate ? (Math.floor(u * 16 * (1 + Math.floor(u * 4))) % 2 ? .25 : 1) : 1; L[i] = lf.run(tono * .5 + nz) * e * gate; R[i] = rf.run(tono * .5 + nz) * e * gate; }
  return post(L, R, Object.assign({ rev: .25 }, p));
}
function bajada(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(42), lf = ladder(9000, .4), rf = ladder(9000, .4); let a = 0;
  for (let i = 0; i < n; i++) { const u = i / n, f = 880 * Math.pow(2, -3 * u), d = f / SR; a += d; if (a >= 1) a -= 1; const fc = 9000 * Math.pow(1 / 60, u); lf.set(fc); rf.set(fc * 1.06);
    const s = (p.ruido ? 0 : (2 * a - 1 - blep(a, d)) * .5) + (p.tono ? 0 : (r() * 2 - 1) * 1.3), e = Math.pow(1 - u, 1.4) * Math.min(1, i / 400) * .5; L[i] = lf.run(s) * e; R[i] = rf.run(s) * e; }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function impacto(p) {
  const n = Math.floor(SR * (p.len || 2)), L = new Float32Array(n), R = new Float32Array(n), r = rng(43), f0 = 55 * (p.tone || 1), lf = ladder(4000, .1); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + 3 * Math.exp(-t / .05)) / SR; lf.set(300 + 8000 * Math.exp(-t / .15));
    const boom = Math.tanh(Math.sin(2 * Math.PI * ph) * 2.2) * Math.exp(-t / (.8 * (p.dec || 1))), nz = lf.run(r() * 2 - 1) * Math.exp(-t / .35) * .8, y = (boom + nz) * Math.min(1, t / .001); L[i] = y; R[i] = boom + lf.run(r() * 2 - 1) * Math.exp(-t / .35) * .8; }
  return post(L, R, Object.assign({ rev: .4 }, p));
}
function tapestop(p) { // un acorde que se frena hasta parar, como cinta
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(3000, .2), V = ints.map((s) => ({ f: mf((p.root || 45) + s), a: Math.random() })); let pos = 0;
  for (let i = 0; i < n; i++) { const u = i / n, sp = Math.max(0, 1 - Math.pow(u / (p.stop || .85), p.curve || 1.6)); pos += sp / SR; let s = 0;
    for (const v of V) { const d = v.f * sp / SR; v.a += d; if (v.a >= 1) v.a -= 1; s += 2 * v.a - 1 - blep(v.a, Math.max(1e-6, d)); }
    lf.set(200 + 3000 * sp); const y = Math.tanh(lf.run(s * .3) * 1.5) * Math.min(1, i / 200) * (sp > 0 ? 1 : 0) * .8; L[i] = y; R[i] = y; }
  return post(L, R, p);
}
function rewind(p) { // rebobinado de DJ: un loop que corre hacia atrás cada vez más rápido
  const lp = Math.floor(SR * STEP * 8), src = new Float32Array(lp), r = rng(44);
  for (const [s, ty] of [[0, 'k'], [4, 's'], [6, 'k'], [2, 'h'], [6, 'h']]) { const s0 = Math.floor(s * SR * STEP); let ph = 0; for (let i = s0; i < Math.min(lp, s0 + Math.floor(SR * .2)); i++) { const t = (i - s0) / SR; if (ty === 'k') { ph += 55 * (1 + 3 * Math.exp(-t / .02)) / SR; src[i] += Math.sin(2 * Math.PI * ph) * Math.exp(-t / .15); } else if (ty === 's') src[i] += (r() * 2 - 1) * Math.exp(-t / .08) * .7; else src[i] += (r() * 2 - 1) * Math.exp(-t / .02) * .3; } }
  const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(5000, .3); let pos = lp - 1;
  for (let i = 0; i < n; i++) { const u = i / n, sp = (p.vel || 2) * (.3 + 3 * u * u), e = Math.min(1, u / .05) * Math.min(1, (1 - u) / .1); pos -= sp; while (pos < 0) pos += lp; const k = Math.floor(pos), fr = pos - k, y = src[k] * (1 - fr) + src[(k + 1) % lp] * fr;
    lf.set(800 + 4000 * u); const v = Math.tanh(lf.run(y) * 1.5) * e; L[i] = v; R[i] = v; }
  return post(L, R, p);
}
function laser(p) {
  const n = Math.floor(SR * (p.len || .35)), o = new Float32Array(n), lf = ladder(3000, .8); let a = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = (p.f1 || 2600) * Math.exp(-t / (p.tau || .06)) + (p.f0 || 140), d = f / SR; a += d; if (a >= 1) a -= 1; lf.set(f * 2); o[i] = Math.tanh(lf.run(2 * a - 1 - blep(a, d)) * 1.6) * Math.min(1, t / .001) * Math.min(1, (n - i) / (SR * .03)) * .8; }
  return post(o, o, Object.assign({ dly: .5, ds: 3, fb: .6 }, p));
}
function sub(p) {
  const n = Math.floor(SR * (p.len || .8)), o = new Float32Array(n), f0 = mf(p.root || 33), dr = p.drive || 1.2; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + (p.punch == null ? .25 : p.punch) * Math.exp(-t / .02)) * Math.pow(2, -(p.fall || 0) * t) / SR; let e = Math.min(1, t / .004); if (t > (p.gate || .5)) e *= Math.exp(-(t - (p.gate || .5)) / .06); o[i] = Math.tanh(Math.sin(2 * Math.PI * ph) * dr) / Math.tanh(dr) * e; }
  return post(o, o, Object.assign({}, p, { drive: 1 }));
}
function vozSrc(n, f0, vows, r, breath) { // fuente de voz con formantes, para scratch, grito y eco
  const o = new Float32Array(n); let ph = 0, f1 = bp1(800, 7), f2 = bp1(1200, 8), f3 = bp1(2600, 9), last = ''; const nb = bp1(2500, 1.5);
  for (let i = 0; i < n; i++) { const u = i / n, k = Math.min(vows.length - 1, Math.floor(u * vows.length)), w = VOW[vows[k]] || VOW.a; if (vows[k] !== last) { last = vows[k]; f1 = bp1(w[0], 7); f2 = bp1(w[1], 8); }
    ph += f0(u) / SR; const g = (ph % 1) < .2 ? 1 - (ph % 1) * 5 : 0, s = g + breath * nb(r() * 2 - 1); o[i] = f1(s) * 1.8 + f2(s) * 1.2 + f3(s) * .5; }
  return o;
}
function scratch(p) {
  const ln = Math.floor(SR * .5), src = vozSrc(ln, () => 160, (p.say || 'ah').split(''), rng(45), .4), n = Math.floor(SR * STEP * 4), o = new Float32Array(n), mv = p.mov || 'baby';
  let pos = 0; for (let i = 0; i < n; i++) { const u = i / n * 4, c = u % 1, sp = mv === 'baby' ? 2.2 * Math.sin(2 * Math.PI * u) : mv === 'chirp' ? (c < .5 ? 2.5 : -2.5) : 2 * Math.sin(2 * Math.PI * u * 1.5), cut = mv === 'transformer' ? ((u * 8) % 1 < .5 ? 1 : 0) : mv === 'chirp' ? (c < .5 ? 1 : Math.max(0, 1 - (c - .5) * 6)) : 1;
    pos = Math.max(0, Math.min(ln - 2, pos + sp)); const k = Math.floor(pos), fr = pos - k, y = src[k] * (1 - fr) + src[k + 1] * fr; o[i] = Math.tanh(y * .6) * cut * Math.min(1, Math.abs(sp) * 2); }
  return post(o, o, p);
}
function airhorn(p) {
  const n = Math.floor(SR * STEP * 8), L = new Float32Array(n), R = new Float32Array(n), st = Math.floor(SR * STEP), f0 = mf(p.root || 70), b = bp1(1400, 1.2), pat = p.pat || [[0, 1.2], [1.5, 1.2], [3, 4.5]]; const ph = [0, 0, 0];
  for (const [s, d] of pat) { const s0 = Math.floor(s * st), s1 = Math.min(n, s0 + Math.floor(d * st));
    for (let i = s0; i < s1; i++) { const t = (i - s0) / SR, ben = 1 - .03 * Math.exp(-t / .04); let y = 0; [1, 1.006, 1.498].forEach((m, k) => { const dd = f0 * m * ben / SR; ph[k] += dd; if (ph[k] >= 1) ph[k] -= 1; y += 2 * ph[k] - 1 - blep(ph[k], dd); });
      const e = Math.min(1, t / .01) * Math.min(1, (s1 - i) / (SR * .02)), v = Math.tanh((b(y) * 1.5 + y * .2) * 1.8) * e * .55; L[i] = v; R[i] = v * .95; } }
  return post(L, R, Object.assign({ dly: .35, ds: 3, rev: .2 }, p));
}
function grito(p) {
  const n = Math.floor(SR * (p.len || .38)), f0 = p.f0 || 560, s = vozSrc(n, (u) => f0 * (1 + .45 * Math.exp(-u * 9) - (p.fall || .7) * u), (p.say || 'ei').split(''), rng(46), .95);
  for (let i = 0; i < n; i++) s[i] = Math.tanh(s[i] * 5.5) * Math.min(1, i / 300) * Math.min(1, (n - i) / (SR * .05)) * .6;
  return post(s, s, Object.assign({ rev: .25 }, p));
}
function ecomc(p) {
  const n = Math.floor(SR * STEP * 12), ln = Math.floor(SR * (p.len || .35)), f0 = p.f0 || 130, s = vozSrc(ln, (u) => f0 * (1.1 - .2 * u), (p.say || 'ie').split(''), rng(47), .5), o = new Float32Array(n);
  for (let i = 0; i < ln; i++) o[i] = Math.tanh(s[i] * 1.5) * Math.min(1, i / 200) * Math.min(1, (ln - i) / 400) * .6;
  return post(o, o.slice(), Object.assign({ dly: .7, ds: p.ds || 3, fb: .68 }, p));
}
BANK.riser = xvar([['ruido y tono', {}], ['solo ruido', { ruido: 1 }], ['solo tono', { tono: 1 }], ['cortado', { gate: 1 }], ['largo', { bars: 2 }]]);
BANK.bajada = xvar([['ruido y tono', {}], ['solo ruido', { ruido: 1 }], ['solo tono', { tono: 1 }], ['suave', { rev: .5 }], ['con eco', { dly: .5 }]]);
BANK.impacto = pvar([['grave', .7], ['medio', 1], ['agudo', 1.4], ['enorme', .5]]);
BANK.tapestop = []; for (const [a, ints] of [['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['menor', [0, 3, 7]], ['un bajo', [0]]]) for (const [b, q] of [['lento', {}], ['rápido', { stop: .4, len: .7 }], ['suave', { curve: .8 }], ['sucio', { drive: 3 }], ['con eco', { dly: .4 }]]) BANK.tapestop.push([a + ' · ' + b, Object.assign({ root: 45, ints }, q)]);
BANK.rewind = xvar([['clásico', {}], ['lento', { vel: 1.2, len: 1.6 }], ['rápido', { vel: 3.2, len: .8 }], ['largo', { len: 2 }], ['corto', { len: .6 }]]);
BANK.laser = xvar([['dub', {}], ['corto', { len: .15, tau: .03 }], ['grave', { f0: 60, f1: 1200 }], ['largo', { tau: .15, len: .6 }], ['agudo', { f0: 400, f1: 4000 }]]);
BANK.sub = xvar([['808 limpio', {}], ['con golpe', { punch: .8 }], ['cae', { fall: 1 }], ['saturado', { drive: 3 }], ['largo', { gate: 1.2, len: 1.5 }]]);
BANK.scratch = xvar([['baby ah', {}], ['chirp', { mov: 'chirp' }], ['transformer', { mov: 'transformer' }], ['baby oh', { say: 'oa' }], ['raro', { mov: 'raro', say: 'ei' }]]);
BANK.airhorn = xvar([['bocina', {}], ['corta', { pat: [[0, 1], [1.5, 1]] }], ['larga', { pat: [[0, 6]] }], ['ráfaga', { pat: [[0, .7], [1, .7], [2, .7], [3, .7], [4, 3]] }], ['grave', { root: 62 }]]);
BANK.grito = xvar([['hey', {}], ['oh', { say: 'o', f0: 180 }], ['ah', { say: 'a', len: .6 }], ['yeah', { say: 'iea', len: .5 }], ['agudo', { f0: 320 }]]);
BANK.ecomc = xvar([['yeah', {}], ['oh', { say: 'o' }], ['hey', { say: 'ei', f0: 170 }], ['corto', { len: .2 }], ['eco largo', { ds: 6 }]]);
/* ---------- TANDA 9: MATERIALES Y ELEMENTOS (con electrónica en la esencia) ---------- */
const bombeo = (i, k) => 1 - (k == null ? .55 : k) * Math.exp(-((i % Math.floor(SR * STEP * 4)) / SR) / .09); // late con las negras, como sidechain
function golpeado(p, f0, P, o) { // objeto golpeado: parciales + ruido de contacto
  const n = Math.floor(SR * (p.len || o.len)), L = new Float32Array(n), R = new Float32Array(n), r = rng(o.seed || 7), nb = bp1(o.nf || 3000, o.nq || 1.5), dk = p.dec || 1;
  for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (const [ra, a, d] of P) s += a * sn(f0 * ra * t) * Math.exp(-t / (d * dk));
    s += (o.ruido || 0) * nb(r() * 2 - 1) * Math.exp(-t / (o.nd || .01)); const y = Math.tanh(s * (o.dr || 1.2)) * Math.min(1, t / .0005) * Math.min(1, (n - i) / (SR * .02)); L[i] = y; R[i] = y * (o.w ? .9 : 1); }
  return post(L, R, Object.assign({ dly: o.dly || 0, ds: 3, rev: o.rev || 0 }, p));
}
const vidrio = (p) => golpeado(p, mf(p.root || 88), [[1, 1, .35], [2.32, .5, .2], [4.25, .3, .1], [6.63, .15, .05]], { len: .7, ruido: .3, nf: 7000, nd: .003, dly: .3, w: 1 });
const madera = (p) => golpeado(p, 820 * (p.tone || 1), [[1, 1, .04], [2.7, .3, .015]], { len: .2, ruido: .6, nf: 2200, nq: 3, nd: .006 });
const metal2 = (p) => golpeado(p, mf(p.root || 57), [[1, 1, .9], [2.76, .6, .6], [5.1, .4, .4], [8.2, .25, .25], [11.7, .15, .15]], { len: 1.4, ruido: .4, nf: 5000, nd: .004, rev: .25, dly: .25 });
function goma(p) {
  const n = Math.floor(SR * (p.len || .5)), o = new Float32Array(n), f0 = mf(p.root || 52), lf = ladder(1500, .5); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 + (p.boing || .5) * Math.exp(-t / .08) * Math.sin(2 * Math.PI * 14 * t)) * (1 + .3 * Math.exp(-t / .02)); ph += f / SR; lf.set(400 + 2500 * Math.exp(-t / .1));
    o[i] = Math.tanh(lf.run((ph % 1) * 2 - 1) * 2) * Math.exp(-t / (.25 * (p.dec || 1))) * Math.min(1, t / .001) * .8; }
  return post(o, o, Object.assign({ dly: .25, ds: 3 }, p));
}
const piedra = (p) => golpeado(p, 180 * (p.tone || 1), [[1, .8, .03], [3.9, .5, .01], [7.3, .3, .006]], { len: .25, ruido: 1.6, nf: 3500, nq: .8, nd: .008, dr: 1.6 });
function agua(p) { // burbujas: chirridos que suben, ordenados al compás
  const st = Math.floor(SR * STEP), n = st * 4 + Math.floor(SR * .1), o = new Float32Array(n), r = rng(61), k0 = p.n || 6;
  for (let k = 0; k < k0; k++) { const s0 = Math.floor((k * 4 / k0) * st * (p.suelto ? (.85 + r() * .3) : 1)), f0 = (300 + r() * 700) * (p.tone || 1), d = .03 + r() * .05; let ph = 0;
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * d * 3)); i++) { const t = (i - s0) / SR; ph += f0 * (1 + 2.5 * t / d) / SR; o[i] += sn(ph) * Math.exp(-t / d) * Math.min(1, t / .002) * .6; } }
  return post(o, o, Object.assign({ dly: .25, ds: 3 }, p));
}
function papel(p) {
  const n = Math.floor(SR * (p.len || .25)), o = new Float32Array(n), r = rng(62), b = bp1(3500 * (p.tone || 1), 1.2), h = hp1(1200);
  for (let i = 0; i < n; i++) { const t = i / SR, pop = r() < (p.rasga ? .6 : .12) * Math.exp(-t / .12) ? (r() * 2 - 1) * 3 : 0; o[i] = h(b(pop + (r() * 2 - 1) * .15 * Math.exp(-t / .06))) * Math.min(1, t / .002); }
  return post(o, o, p);
}
const bambu = (p) => golpeado(p, mf(p.root || 64), [[1, 1, .12], [2.0, .25, .06], [3.01, .2, .03]], { len: .4, ruido: .8, nf: mf(p.root || 64) * 2, nq: 6, nd: .02, dly: .25 });
function gota(p) {
  const n = Math.floor(SR * (p.len || .3)), o = new Float32Array(n), f0 = mf(p.root || 76); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (.6 + (p.sube || 1) * .8 * Math.min(1, t / .025)) / SR; o[i] = sn(ph) * Math.exp(-t / (.07 * (p.dec || 1))) * Math.min(1, t / .001); }
  return post(o, o, Object.assign({ dly: .4, ds: 3, fb: .5 }, p));
}
function lluvia(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(63), dens = p.dens || 90, lp = ladder(p.cut || 6000, .1), h = hp1(400);
  for (let k = 0; k < dens; k++) { const s0 = Math.floor((p.grilla ? Math.floor(r() * 64) / 64 : r()) * n), f0 = 1500 + r() * 3500, d = .006 + r() * .01, pan = r(); let ph = 0;
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * d * 4)); i++) { const t = (i - s0) / SR; ph += f0 * (1 + 3 * t / d) / SR; const v = sn(ph) * Math.exp(-t / d) * .25; L[i] += v * (1 - pan); R[i] += v * pan; } }
  for (let i = 0; i < n; i++) { const bg = h(r() * 2 - 1) * .05, g = bombeo(i, p.pump); L[i] = lp.run(L[i] + bg) * g; R[i] = (R[i] + bg) * g; }
  return post(L, R, p);
}
function viento(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(64), sp = p.vel || 1; let bl = bp1(600, 4), br = bp1(700, 4);
  for (let i = 0; i < n; i++) { const u = i / n; if (i % 256 === 0) { const fc = 400 + (p.agudo ? 1800 : 900) * (.5 + .5 * Math.sin(2 * Math.PI * (u * sp + .1))) + 300 * Math.sin(2 * Math.PI * u * 5.3 * sp); bl = bp1(fc, p.silbo ? 14 : 4); br = bp1(fc * 1.08, p.silbo ? 14 : 4); }
    const e = (.35 + .65 * Math.sin(Math.PI * u)) * bombeo(i, p.pump), x = r() * 2 - 1; L[i] = bl(x) * e * 1.5; R[i] = br(x) * e * 1.5; }
  return post(L, R, p);
}
function trueno(p) {
  const n = Math.floor(SR * (p.len || 3)), L = new Float32Array(n), R = new Float32Array(n), r = rng(65), lf = ladder(2000, .1), rf = ladder(2000, .1);
  for (let i = 0; i < n; i++) { const t = i / SR, crack = t < .25 ? (r() < .3 ? (r() * 2 - 1) * Math.exp(-t / .08) * 2 : 0) : 0, rum = (r() * 2 - 1) * (Math.min(1, t / .15) * Math.exp(-t / (.9 * (p.dec || 1)))) * (1 + .5 * Math.sin(2 * Math.PI * 3.1 * t) * Math.sin(2 * Math.PI * 1.3 * t));
    const fc = (p.cut || 220) + 2500 * Math.exp(-t / .1); lf.set(fc); rf.set(fc * 1.1); L[i] = Math.tanh(lf.run(rum * 2 + crack) * 2); R[i] = Math.tanh(rf.run(rum * 2 + crack) * 2); }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function fuego(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(66), st = SR * STEP, lp = ladder(p.cut || 500, .1), cb = bp1(2500, 1.5);
  const pops = []; for (let s = 0; s < 32; s++) if (r() < (p.dens || .4)) pops.push([Math.floor(s * st / 2 + (p.grilla === 0 ? r() * st / 2 : 0)), .4 + r() * .6, r()]);
  for (let i = 0; i < n; i++) { const roar = lp.run(r() * 2 - 1) * .6 * (.7 + .3 * Math.sin(2 * Math.PI * i / n * 3)); L[i] = roar; R[i] = roar; }
  for (const [s0, a, pan] of pops) for (let i = s0; i < Math.min(n, s0 + 600); i++) { const t = (i - s0) / SR, v = cb(r() * 2 - 1) * Math.exp(-t / .004) * a * 2.5; L[i] += v * (1 - pan); R[i] += v * pan; }
  for (let i = 0; i < n; i++) { const g = bombeo(i, p.pump); L[i] = Math.tanh(L[i]) * g; R[i] = Math.tanh(R[i]) * g; }
  return post(L, R, p);
}
function hielo(p) { // cristales con las notas del acorde, en fusas, más un crujido
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * STEP * 8), L = new Float32Array(n), R = new Float32Array(n), r = rng(67), st = SR * STEP / 2;
  for (let k = 0; k < (p.n || 10); k++) { const s0 = Math.floor(Math.floor(r() * 16) * st), f = mf((p.root || 81) + ints[Math.floor(r() * ints.length)] + (r() < .3 ? 12 : 0)), pan = r();
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .4)); i++) { const t = (i - s0) / SR, v = (sn(f * t) + .4 * sn(f * 2.76 * t) * Math.exp(-t / .03)) * Math.exp(-t / .12) * .22; L[i] += v * (1 - pan); R[i] += v * pan; } }
  if (p.cruje !== 0) { const b = bp1(4000, 1); for (let i = 0; i < Math.floor(SR * .08); i++) { const v = b(r() * 2 - 1) * Math.exp(-i / SR / .015) * 1.2; L[i] += v; R[i] += v; } }
  return post(L, R, Object.assign({ dly: .3, ds: 3 }, p));
}
function ola(p) {
  const n = Math.floor(SR * STEP * 16 * (p.bars || 1)), L = new Float32Array(n), R = new Float32Array(n), r = rng(68), lf = ladder(300, .15), rf = ladder(300, .15);
  for (let i = 0; i < n; i++) { const u = i / n, sw = Math.pow(Math.sin(Math.PI * Math.min(1, u / .7)), 2) * (u > .7 ? Math.exp(-(u - .7) / .12) : 1), fc = 200 + (p.cut || 3500) * sw; if (i % 64 === 0) { lf.set(fc); rf.set(fc * 1.1); }
    const x = r() * 2 - 1, g = bombeo(i, p.pump) * (.15 + .85 * sw); L[i] = lf.run(x) * g * 1.6; R[i] = rf.run(r() * 2 - 1) * g * 1.6; }
  return post(L, R, p);
}
BANK.vidrio = xvar([['copa', {}], ['botella', { root: 76 }], ['fino', { root: 95, dec: .6 }], ['largo', { dec: 2, len: 1.4 }], ['grave', { root: 81 }]]);
BANK.madera = pvar();
BANK.metal = xvar([['tubo', {}], ['yunque', { root: 69, dec: .4, len: .7 }], ['plancha', { root: 45, dec: 1.6, len: 2 }], ['agudo', { root: 72 }], ['grave', { root: 40 }]]);
BANK.goma = xvar([['elástico', {}], ['boing', { boing: 1 }], ['corta', { dec: .4, len: .3 }], ['aguda', { root: 64 }], ['grave', { root: 40 }]]);
BANK.piedra = pvar();
BANK.agua = []; for (const [a, q0] of [['burbujas', {}], ['muchas', { n: 12 }], ['pocas', { n: 3 }], ['graves', { tone: .6 }]]) for (const [b, q] of [['al compás', {}], ['sueltas', { suelto: 1 }], ['con sala', { rev: .35 }], ['sucias', { drive: 3 }], ['picadas', { crush: 6 }]]) BANK.agua.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.papel = []; for (const [a, t] of PTN) for (const [b, q] of [['arrugar', {}], ['rasgar', { rasga: 1 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]]) BANK.papel.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.bambu = xvar([['hueco', {}], ['largo', { dec: 2, len: .8 }], ['corto', { dec: .4, len: .2 }], ['agudo', { root: 76 }], ['grave', { root: 52 }]]);
BANK.gota = xvar([['gota', {}], ['grave', { root: 64 }], ['aguda', { root: 88 }], ['larga', { dec: 2 }], ['al revés', { sube: -.5 }]]);
BANK.lluvia = xvar([['suave', { dens: 60 }], ['fuerte', { dens: 180 }], ['al compás', { grilla: 1, dens: 70 }], ['oscura', { cut: 1500, dens: 120 }], ['sin bombeo', { pump: 0, dens: 90 }]]);
BANK.viento = xvar([['brisa', {}], ['silbido', { silbo: 1 }], ['ventarrón', { vel: 2.5 }], ['agudo', { agudo: 1 }], ['sin bombeo', { pump: 0 }]]);
BANK.trueno = pvar([['lejano', .6], ['medio', 1], ['cerca', 1.4], ['largo', 1]]).map(([a, q], i) => [a, Object.assign(q, { cut: 140 * q.tone, dec: a.startsWith('largo') ? 1.8 : 1 })]);
BANK.fuego = xvar([['fogata', {}], ['mucho chasquido', { dens: .7 }], ['brasas', { dens: .15, cut: 300 }], ['suelto', { grilla: 0 }], ['sin bombeo', { pump: 0 }]]);
BANK.hielo = []; for (const [a, ints] of [['menor 7', [0, 3, 7, 10]], ['menor 9', [0, 3, 7, 14]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['cristales', {}], ['muchos', { n: 18 }], ['pocos', { n: 5 }], ['sin crujido', { cruje: 0 }], ['grave', { root: 69 }]]) BANK.hielo.push([a + ' · ' + b, Object.assign({ root: 81, ints }, q)]);
BANK.ola = xvar([['ola', {}], ['larga', { bars: 2 }], ['suave', { cut: 1500 }], ['brava', { cut: 7000, drive: 2 }], ['sin bombeo', { pump: 0 }]]);
/* ---------- TANDA 10: ESPACIO (con electrónica en la esencia) ---------- */
function radio(n, r, amt, fc) { const b = bp1(fc || 2000, .7), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = b(r() * 2 - 1) * amt * (.6 + .4 * Math.sin(i / SR * 2 * Math.PI * .7)); return o; }
function pulsar(p) {
  const st = SR * STEP, n = Math.floor(st * 16), o = new Float32Array(n), r = rng(71), per = p.per || 2, bed = radio(n, r, p.estatica == null ? .05 : p.estatica), b = bp1(1400 * (p.tone || 1), 2.5);
  for (let k = 0; k * per < 16; k++) { const s0 = Math.floor(k * per * st); let ph = 0; for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .05)); i++) { const t = (i - s0) / SR; ph += 70 * (p.tone || 1) * (1 + 2 * Math.exp(-t / .006)) / SR; o[i] += (sn(ph) * Math.exp(-t / .02) * .8 + b(r() * 2 - 1) * Math.exp(-t / .004) * 1.5) * (k % 4 ? .7 : 1); } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] + bed[i]);
  return post(o, o, p);
}
function sputnik(p) {
  const n = Math.floor(SR * STEP * 4), o = new Float32Array(n), r = rng(72), f = mf(p.root || 81), st = SR * STEP, b = bp1(f, 3), bed = radio(n, r, p.estatica == null ? .08 : p.estatica, 1800), lf = ladder(3000, .2);
  for (let i = 0; i < n; i++) { const u = (i % (2 * st)) / (2 * st), on = u < (p.largo ? .6 : .3) ? 1 : 0, t = i / SR, s = sn(f * t) * .7 + .3 * sn(f * 2 * t); o[i] = lf.run(Math.tanh(b(s * on * 1.8) + s * on * .4 + bed[i])) * .8; }
  return post(o, o, Object.assign({ dly: .3, ds: 3 }, p));
}
function gravitacional(p) { // chirrido de dos agujeros negros fundiéndose: sube cada vez más rápido y suena una campana
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), fEnd = mf(p.root || 57), tc = n / SR * (p.merge || .85); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; let f, a;
    if (t < tc) { const tau = Math.max(.004, tc - t); f = Math.min(fEnd, fEnd * Math.pow(tau / .004, -3 / 8) * .9 + 30); a = Math.pow(Math.min(1, .02 / tau), .25) * .6; }
    else { f = fEnd * (1 + .2 * Math.exp(-(t - tc) / .05)); a = .6 * Math.exp(-(t - tc) / (p.ring || .25)); }
    ph += f / SR; const y = (sn(ph) + .3 * sn(ph * 2) * (t < tc ? .5 : 1)) * a; L[i] = y; R[i] = y * .95; }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function jupiter(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(73), lf = ladder(800, .5), rf = ladder(800, .5); let ph = 0;
  const wh = []; for (let k = 0; k < (p.silbos || 4); k++) wh.push(Math.floor(k * n / (p.silbos || 4)));
  for (let i = 0; i < n; i++) { const u = i / n, ola = .5 + .5 * Math.sin(2 * Math.PI * (u * (p.olas || 3))); if (i % 64 === 0) { lf.set(300 + 1500 * ola); rf.set(320 + 1500 * ola); }
    let w = 0; for (const s0 of wh) { const t = (i - s0) / SR; if (t >= 0 && t < .5) { ph += (3000 * Math.exp(-t / .12) + 300) / SR; w += sn(ph) * Math.exp(-t / .2) * .35; } }
    const x = r() * 2 - 1, g = bombeo(i, p.pump); L[i] = (lf.run(x) * ola * 1.3 + w) * g; R[i] = (rf.run(r() * 2 - 1) * ola * 1.3 + w) * g; }
  return post(L, R, p);
}
function geiger(p) {
  const st = SR * STEP / 2, n = Math.floor(st * 32), o = new Float32Array(n), r = rng(74 + (p.seed || 0)), h = hp1(2500);
  for (let k = 0; k < 32; k++) { if (r() > (p.dens || .35) * (k % 4 === 0 ? 1.5 : 1)) continue; const s0 = Math.floor(k * st + (p.suelto ? r() * st * .8 : 0)), a = .5 + r() * .5;
    for (let i = s0; i < Math.min(n, s0 + 220); i++) { const t = (i - s0) / SR; o[i] += h((r() * 2 - 1) + sn(3200 * (p.tone || 1) * t)) * Math.exp(-t / .0012) * a * 2; } }
  return post(o, o, p);
}
function sonar(p) {
  const n = Math.floor(SR * (p.len || 1.2)), o = new Float32Array(n), f = mf(p.root || 76); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f * (1 - .015 * Math.min(1, t / .5)) / SR; o[i] = (sn(ph) + .15 * sn(ph * 3) * Math.exp(-t / .05)) * Math.exp(-t / (.35 * (p.dec || 1))) * Math.min(1, t / .002) * .7; }
  return post(o, o.slice(), Object.assign({ dly: .55, ds: p.ds || 6, fb: .6, rev: .35 }, p));
}
const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
function morse(p) { // la palabra en código morse, cuadrada a semicorcheas
  const st = SR * STEP, U = (p.rapido ? .5 : 1), bits = []; for (const ch of (p.palabra || 'LIENZO')) { for (const c of MORSE[ch] || '') { bits.push([c === '.' ? 1 : 3, 1]); bits.push([1, 0]); } bits.push([2, 0]); }
  const n = Math.floor(st * 16 * (p.bars || 1)), o = new Float32Array(n), f = mf(p.root || 76), lf = ladder(2400, .3); let pos = 0, k = 0;
  while (pos < n) { const [d, on] = bits[k % bits.length], len = Math.floor(d * U * st); if (on) for (let i = pos; i < Math.min(n, pos + len); i++) { const t = (i - pos) / SR, e = Math.min(1, t / .003) * Math.min(1, (pos + len - i) / (SR * .004)); o[i] = lf.run(sn(f * t) * .8 + .2 * sn(f * 2 * t)) * e * .7; } pos += len; k++; }
  return post(o, o, Object.assign({ dly: .25, ds: 3 }, p));
}
BANK.pulsar = []; for (const [a, q0] of [['rápido', { per: 1 }], ['medio', { per: 2 }], ['lento', { per: 4 }], ['tresillo', { per: 3 }]]) for (const [b, q] of [['limpio', { estatica: 0 }], ['con estática', {}], ['con sala', { rev: .35 }], ['sucio', { drive: 3 }], ['grave', { tone: .6 }]]) BANK.pulsar.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.sputnik = xvar([['bip bip', {}], ['largo', { largo: 1 }], ['limpio', { estatica: 0 }], ['grave', { root: 69 }], ['agudo', { root: 88 }]]);
BANK.gravitacional = xvar([['fusión', {}], ['temprano', { merge: .6, ring: .5 }], ['campana larga', { ring: .8 }], ['grave', { root: 45 }], ['agudo', { root: 69 }]]);
BANK.jupiter = xvar([['tormenta', {}], ['olas lentas', { olas: 1.5 }], ['muchos silbos', { silbos: 8 }], ['calma', { silbos: 1, olas: 2 }], ['sin bombeo', { pump: 0 }]]);
BANK.geiger = []; for (const [a, q0] of [['poco', { dens: .2 }], ['medio', { dens: .4 }], ['mucho', { dens: .7 }], ['suelto', { dens: .4, suelto: 1 }]]) for (const [b, q] of [['seco', {}], ['con eco', { dly: .35 }], ['con sala', { rev: .3 }], ['otro', { seed: 9 }], ['grave', { tone: .5 }]]) BANK.geiger.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.sonar = xvar([['ping', {}], ['grave', { root: 64 }], ['corto', { dec: .4, len: .6 }], ['eco lento', { ds: 8 }], ['agudo', { root: 84 }]]);
BANK.morse = []; for (const w of ['LIENZO', 'SOS', 'JAY', 'CUENCA']) for (const [b, q] of [['', {}], [' rápido', { rapido: 1 }], [' grave', { root: 64 }], [' con sala', { rev: .35 }], [' sucio', { drive: 3 }]]) BANK.morse.push([w.toLowerCase() + b, Object.assign({ palabra: w }, q)]);
/* ---------- TANDA 11: CUERPO Y ANIMALES (con electrónica en la esencia) ---------- */
function latido(p) {
  const n = Math.floor(SR * (STEP * 2 + .35)), o = new Float32Array(n), t0 = p.tone || 1, gap = Math.floor(SR * STEP * (p.gap || 1));
  for (const [s0, f, a] of [[0, 62, 1], [gap, 48, .8]]) { let ph = 0; for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .3)); i++) { const t = (i - s0) / SR; ph += f * t0 * (1 + .6 * Math.exp(-t / .02)) / SR; o[i] += Math.tanh(sn(ph) * 1.8) * Math.exp(-t / .09) * Math.min(1, t / .004) * a; } }
  return post(o, o, p);
}
function respiracion(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(81), f1 = bp1(p.boca ? 700 : 1200, 2), f2 = bp1(p.boca ? 1200 : 2600, 3), h = hp1(300);
  for (let i = 0; i < n; i++) { const u = i / n, ph = u < .45 ? u / .45 : u < .5 ? 1 : 1 - (u - .5) / .5, e = Math.pow(Math.sin(Math.PI * Math.min(1, u < .5 ? u / .45 : (u - .5) / .5)), 1.5) * (u < .5 ? .8 : 1);
    const x = h(r() * 2 - 1), y = (f1(x) * 1.2 + f2(x)) * e * bombeo(i, p.pump == null ? .35 : p.pump) * 1.4; L[i] = y; R[i] = y * (.9 + .1 * ph); }
  return post(L, R, p);
}
function pisada(p) {
  const n = Math.floor(SR * .25), o = new Float32Array(n), r = rng(82), t0 = p.tone || 1, b = bp1(900 * t0, .8), lb = bp1(120 * t0, 1);
  for (let i = 0; i < n; i++) { const t = i / SR, grano = r() < .25 * Math.exp(-t / .05) ? (r() * 2 - 1) * 2 : 0; o[i] = (b(grano + (r() * 2 - 1) * .2) * Math.exp(-t / .06) + lb(r() * 2 - 1) * Math.exp(-t / .03) * 2) * Math.min(1, t / .002); }
  return post(o, o, p);
}
function silbido(p) {
  const n = Math.floor(SR * (p.len || .5)), o = new Float32Array(n), f0 = mf(p.root || 83), r = rng(83), nb = bp1(f0, 8); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 - (p.slide == null ? .06 : p.slide) * Math.exp(-t / .05)) * (1 + .008 * Math.sin(2 * Math.PI * 6 * t) * Math.min(1, t / .2)); ph += f / SR;
    o[i] = (sn(ph) * .8 + nb(r() * 2 - 1) * .5) * Math.min(1, t / .03) * Math.min(1, (n - i) / (SR * .06)) * .7; }
  return post(o, o, Object.assign({ dly: .3, ds: 3, rev: .2 }, p));
}
function beatbox(p) {
  const v = p.voz || 'b', n = Math.floor(SR * (v === 'b' ? .3 : v === 'ch' ? .25 : .18)), o = new Float32Array(n), r = rng(84), t0 = p.tone || 1; let ph = 0;
  const hp = hp1(5000), fk = bp1(1800 * t0, 2), fpf = bp1(900 * t0, 1.5), lp = bp1(4000 * t0, 1.2);
  for (let i = 0; i < n; i++) { const t = i / SR, x = r() * 2 - 1; let y = 0;
    if (v === 'b') { ph += 55 * t0 * (1 + 2.5 * Math.exp(-t / .015)) / SR; y = Math.tanh(sn(ph) * 2) * Math.exp(-t / .1) + fpf(x) * Math.exp(-t / .006) * 1.5; }
    else if (v === 'k') y = fk(x) * Math.exp(-t / .012) * 2.2 + fpf(x) * Math.exp(-t / .05) * .8;
    else if (v === 't') y = hp(x) * Math.exp(-t / .02) * 1.4;
    else if (v === 'pf') y = fpf(x) * Math.exp(-t / .04) * 2 + lp(x) * Math.exp(-t / .015);
    else y = lp(x) * Math.min(1, t / .01) * Math.exp(-t / .08) * 1.6;
    o[i] = Math.tanh(y * 1.3) * Math.min(1, t / .0008); }
  return post(o, o, p);
}
function aplauso(p) {
  const n = Math.floor(SR * .4), o = new Float32Array(n), r = rng(85 + (p.seed || 0)), N = p.gente || 8;
  for (let k = 0; k < N; k++) { const s0 = Math.floor(r() * SR * (p.suelto ? .04 : .012)), b = bp1((900 + r() * 1200) * (p.tone || 1), 2); for (let i = s0; i < n; i++) { const t = (i - s0) / SR; o[i] += b(r() * 2 - 1) * Math.exp(-t / .025) * (1.5 / Math.sqrt(N)); } }
  return post(o, o, p);
}
function grillo(p) {
  const n = Math.floor(SR * STEP * 2), o = new Float32Array(n), f = 4300 * (p.tone || 1), np = p.pulsos || 3, pl = Math.floor(SR * .016);
  for (let k = 0; k < np; k++) { const s0 = k * Math.floor(SR * .028); for (let i = s0; i < Math.min(n, s0 + pl); i++) { const t = (i - s0) / SR; o[i] += sn(f * t) * Math.sin(Math.PI * (i - s0) / pl) * .7; } }
  return post(o, o, Object.assign({ dly: .25, ds: 3 }, p));
}
function rana(p) {
  const n = Math.floor(SR * (p.len || .35)), o = new Float32Array(n), r = rng(86), f1 = bp1(650 * (p.tone || 1), 4), f2 = bp1(1300 * (p.tone || 1), 5), pr = (p.pulso || 48) * (p.tone || 1); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / (n / SR), seg = p.dos ? (u < .4 || u > .5 ? 1 : 0) : 1; ph += pr * (1 + .15 * u) / SR; const g = (ph % 1) < .15 ? 1 : 0, s = g + (r() * 2 - 1) * .05;
    o[i] = Math.tanh((f1(s) * 2 + f2(s)) * 1.5) * seg * Math.min(1, t / .01) * Math.min(1, (n - i) / (SR * .03)); }
  return post(o, o, p);
}
function ballena(p) {
  const n = Math.floor(SR * (p.len || 2.4)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 52), sube = p.sube == null ? 5 : p.sube; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / (n / SR), f = f0 * Math.pow(2, (sube * Math.sin(Math.PI * u) - (p.cae || 0) * u) / 12); ph += f / SR;
    const s = sn(ph) + .4 * sn(ph * 2) * (.5 + .5 * Math.sin(2 * Math.PI * .7 * t)) + .15 * sn(ph * 3), e = Math.pow(Math.sin(Math.PI * u), .7) * .5; L[i] = s * e; R[i] = s * e * .92; }
  return post(L, R, Object.assign({ rev: .45, dly: .3, ds: 6 }, p));
}
function pajaro(p) {
  const n = Math.floor(SR * (p.len || .35)), o = new Float32Array(n), f0 = mf(p.root || 88), k = p.notas || 3, seg = n / k; let ph = 0;
  for (let i = 0; i < n; i++) { const j = Math.floor(i / seg), u = (i % seg) / seg, t = i / SR, f = f0 * (1 + (p.baja ? -.35 : .45) * u + .03 * Math.sin(2 * Math.PI * 60 * t)) * (j % 2 ? 1.12 : 1); ph += f / SR;
    o[i] = sn(ph) * Math.sin(Math.PI * Math.min(1, u * 1.15)) * .7; }
  return post(o, o, Object.assign({ dly: .3, ds: 3 }, p));
}
function abeja(p) {
  const n = Math.floor(SR * STEP * 8), L = new Float32Array(n), R = new Float32Array(n), f0 = 220 * (p.tone || 1), b = bp1(900 * (p.tone || 1), 1.5); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, f = f0 * (1 + .04 * Math.sin(2 * Math.PI * 3.3 * t) + .02 * Math.sin(2 * Math.PI * 7.1 * t) + (p.vuela ? .15 * (u - .5) : 0)); ph += f / SR;
    const s = b((ph % 1) * 2 - 1) * 1.6, e = Math.sin(Math.PI * u) * (.7 + .3 * Math.sin(2 * Math.PI * 1.7 * t)) * bombeo(i, p.pump == null ? .3 : p.pump), pan = p.vuela ? u : .5; L[i] = Math.tanh(s) * e * (1 - pan * .7); R[i] = Math.tanh(s) * e * (.3 + pan * .7); }
  return post(L, R, p);
}
BANK.latido = pvar([['reposo', 1], ['agitado', 1.2], ['grave', .75], ['corto', 1]]).map(([a, q]) => [a, Object.assign(q, { gap: a.startsWith('corto') ? .5 : a.startsWith('agitado') ? .75 : 1 })]);
BANK.respiracion = xvar([['nariz', {}], ['boca', { boca: 1 }], ['honda', { pump: .6 }], ['sin bombeo', { pump: 0 }], ['sucia', { boca: 1, crush: 7 }]]);
BANK.pisada = []; for (const [a, t] of PTN) for (const [b, q] of [['grava', {}], ['seco', { rev: 0 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]]) BANK.pisada.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.silbido = xvar([['silbo', {}], ['sube', { slide: .25 }], ['largo', { len: 1 }], ['agudo', { root: 88 }], ['grave', { root: 76 }]]);
BANK.beatbox = []; for (const [a, v] of [['bum', 'b'], ['ka', 'k'], ['ts', 't'], ['pf', 'pf'], ['ch', 'ch']]) for (const [b, q] of CHR) BANK.beatbox.push([a + ' · ' + b, Object.assign({ voz: v }, q)]);
BANK.aplauso = []; for (const [a, q0] of [['pocos', { gente: 3 }], ['grupo', { gente: 8 }], ['multitud', { gente: 24, suelto: 1 }], ['uno', { gente: 1 }]]) for (const [b, q] of PCH) BANK.aplauso.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.grillo = xvar([['tres', {}], ['cinco', { pulsos: 5 }], ['grave', { tone: .7 }], ['agudo', { tone: 1.3 }], ['uno', { pulsos: 1 }]]);
BANK.rana = xvar([['croac', {}], ['ribbit', { dos: 1 }], ['grande', { tone: .7, len: .5 }], ['chica', { tone: 1.4, len: .2 }], ['ronca', { pulso: 30 }]]);
BANK.ballena = xvar([['canto', {}], ['baja', { sube: -4 }], ['larga', { len: 4 }], ['grave', { root: 40 }], ['cae', { cae: 7 }]]);
BANK.pajaro = xvar([['pío', {}], ['trino', { notas: 6, len: .4 }], ['baja', { baja: 1 }], ['dos notas', { notas: 2 }], ['grave', { root: 81 }]]);
BANK.abeja = xvar([['zumbido', {}], ['pasa volando', { vuela: 1 }], ['grande', { tone: .7 }], ['chica', { tone: 1.5 }], ['sin bombeo', { pump: 0 }]]);
/* ---------- TANDA 12: CIUDAD Y CINE (con electrónica en la esencia) ---------- */
function metro(p) {
  const st = SR * STEP, n = Math.floor(st * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(91), lf = ladder(400, .2), cb = bp1(1800, 2);
  const hits = []; for (let b = 0; b < 4; b++) for (const off of (p.pat || [0, .5])) hits.push(Math.floor((b * 4 + off * (p.rapido ? .5 : 1)) * st));
  for (let i = 0; i < n; i++) { const u = i / n, sw = Math.sin(Math.PI * u); if (i % 64 === 0) lf.set(200 + 1600 * sw); const y = lf.run(r() * 2 - 1) * sw * .7 * bombeo(i, .3); L[i] = y * (1 - u * .6); R[i] = y * (.4 + u * .6); }
  for (const s0 of hits) for (let i = s0; i < Math.min(n, s0 + 1500); i++) { const t = (i - s0) / SR, v = (cb(r() * 2 - 1) * Math.exp(-t / .008) * 1.6 + sn(95 * t) * Math.exp(-t / .03)) * Math.sin(Math.PI * i / n); L[i] += v; R[i] += v; }
  if (p.freno) for (let i = Math.floor(n * .7); i < n; i++) { const t = i / SR, v = sn(2900 * t + .02 * Math.sin(2 * Math.PI * 7 * t)) * .15 * Math.sin(Math.PI * (i - n * .7) / (n * .3)); L[i] += v; R[i] += v; }
  for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i]); R[i] = Math.tanh(R[i]); }
  return post(L, R, p);
}
function semaforo(p) {
  const st = SR * STEP, n = Math.floor(st * 4), o = new Float32Array(n), f = 2200 * (p.tone || 1), k = p.rapido ? 8 : 2;
  for (let j = 0; j < k; j++) { const s0 = Math.floor(j * n / k); for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * .03)); i++) { const t = (i - s0) / SR; o[i] += (sn(f * t) + .3 * sn(f * 2 * t)) * Math.exp(-t / .008) * Math.min(1, t / .0005) * .8; } }
  return post(o, o, p);
}
function alarma(p) {
  const n = Math.floor(SR * STEP * 16), o = new Float32Array(n), f1 = mf(p.root || 76), f2 = f1 * Math.pow(2, (p.int || -5) / 12), b = bp1(1500, 1.2), per = SR * STEP * (p.per || 2), lf = ladder(2500, .3); let ph = 0;
  for (let i = 0; i < n; i++) { const alt = Math.floor(i / per) % 2, f = p.barrido ? f2 + (f1 - f2) * (.5 + .5 * Math.sin(2 * Math.PI * i / (per * 2))) : alt ? f2 : f1; ph += f / SR; if (ph > 1) ph -= 1;
    o[i] = lf.run(b(2 * ph - 1) * 1.4 + (ph < .5 ? .2 : -.2)) * .6 * bombeo(i, .4); }
  return post(o, o, Object.assign({ rev: .25 }, p));
}
function ascensor(p) {
  const n = Math.floor(SR * (p.len || 1.4)), L = new Float32Array(n), R = new Float32Array(n), f = mf(p.root || 76), notas = p.notas || [0, -4];
  notas.forEach((s, j) => { const s0 = Math.floor(j * SR * STEP * 2), fq = f * Math.pow(2, s / 12); for (let i = s0; i < n; i++) { const t = (i - s0) / SR, v = (sn(fq * t) + .25 * sn(fq * 2.76 * t) * Math.exp(-t / .1) + .1 * sn(fq * 5.4 * t) * Math.exp(-t / .05)) * Math.exp(-t / .6) * Math.min(1, t / .001) * .45; L[i] += v; R[i] += v * .95; } });
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function lavadora(p) {
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(92), lf = ladder(600, .3), sp = p.centrifuga ? 4 : 1; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, ola = .5 + .5 * Math.sin(2 * Math.PI * (u * 4 * sp)); if (i % 64 === 0) lf.set(300 + 1400 * ola); ph += (50 + (p.centrifuga ? 80 * u : 0)) / SR;
    const hum = (sn(ph) + .4 * sn(ph * 2)) * .3, y = (lf.run(r() * 2 - 1) * ola * 1.2 + hum) * bombeo(i, .35); L[i] = Math.tanh(y); R[i] = Math.tanh(y * .9 + lf.run(r() * 2 - 1) * .1); }
  return post(L, R, p);
}
function teclado(p) {
  const st = SR * STEP, n = Math.floor(st * 4), o = new Float32Array(n), r = rng(93 + (p.seed || 0)), b = bp1(3000 * (p.tone || 1), 1.5), lb = bp1(500 * (p.tone || 1), 2);
  for (let k = 0; k < 8; k++) { if (r() > (p.dens || .7)) continue; const s0 = Math.floor(k * st / 2), a = k % 2 ? .6 : 1, big = p.espacio && k === 6;
    for (let i = s0; i < Math.min(n, s0 + 1200); i++) { const t = (i - s0) / SR; o[i] += (b(r() * 2 - 1) * Math.exp(-t / .004) * 1.5 + lb(r() * 2 - 1) * Math.exp(-t / (big ? .03 : .012)) * (big ? 2 : 1)) * a; } }
  return post(o, o, p);
}
function reloj(p) {
  const st = SR * STEP, n = Math.floor(st * 4), o = new Float32Array(n), r = rng(94), t0 = p.tone || 1;
  for (let k = 0; k < 2; k++) { const s0 = Math.floor(k * st * 2), f = (k ? 2600 : 3300) * t0, b = bp1(f, 6); for (let i = s0; i < Math.min(n, s0 + 1500); i++) { const t = (i - s0) / SR; o[i] += (b(r() * 2 - 1) * 2 + sn(f * .5 * t) * .4) * Math.exp(-t / .006); } }
  return post(o, o, Object.assign({ rev: p.rev == null ? .15 : p.rev }, p));
}
function braam(p) { // el golpe grave de las películas de acción
  const ints = p.ints || [0, 7, 12], n = Math.floor(SR * (p.len || 2.2)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(200, .3), rf = ladder(200, .3), V = []; for (const s of ints) for (const d of [.997, 1.003]) V.push({ f: mf((p.root || 33) + s) * d, a: Math.random() });
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / (n / SR); let l = 0, r2 = 0; V.forEach((v, k) => { const d = v.f / SR; v.a += d; if (v.a >= 1) v.a -= 1; const s = 2 * v.a - 1 - blep(v.a, d); if (k % 2) l += s; else r2 += s; });
    const fe = 120 + (p.cut || 1800) * Math.min(1, t / (p.att || .25)) * Math.exp(-t / 1.2); if (i % 32 === 0) { lf.set(fe); rf.set(fe); } const e = Math.min(1, t / .06) * Math.pow(1 - u, 1.3);
    L[i] = Math.tanh(lf.run(l * .3) * 3) * e * .8; R[i] = Math.tanh(rf.run(r2 * .3) * 3) * e * .8; }
  return post(L, R, Object.assign({ rev: .4 }, p));
}
function theremin(p) {
  const n = Math.floor(SR * (p.len || .7)), o = new Float32Array(n), f0 = mf(p.root || 76), sc = p.scoop == null ? 3 : p.scoop; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * Math.pow(2, -sc / 12 * Math.exp(-t / .07)) * (1 + .012 * Math.sin(2 * Math.PI * (p.vib || 5.5) * t) * Math.min(1, t / .25)); ph += f / SR;
    o[i] = (sn(ph) + .08 * sn(ph * 2) + .03 * sn(ph * 3)) * Math.min(1, t / .06) * Math.min(1, (n - i) / (SR * .1)) * .6; }
  return post(o, o, Object.assign({ rev: .3, dly: .25, ds: 3 }, p));
}
function timbal(p) {
  const n = Math.floor(SR * (p.len || 1.6)), o = new Float32Array(n), r = rng(95), f0 = mf(p.root || 40), nb = bp1(f0 * 4, 1.2), hits = p.redoble ? Math.floor((p.len || 1.6) / (STEP / 2)) : 1;
  for (let k = 0; k < hits; k++) { const s0 = Math.floor(k * SR * STEP / 2), a = p.redoble ? .35 + .65 * k / hits : 1; let ph = 0;
    for (let i = s0; i < Math.min(n, s0 + Math.floor(SR * (p.redoble ? .9 : 2))); i++) { const t = (i - s0) / SR; ph += f0 * (1 + .08 * Math.exp(-t / .03)) / SR; o[i] += (sn(ph) + .5 * sn(ph * 1.5) * Math.exp(-t / .3) + .25 * sn(ph * 1.98) * Math.exp(-t / .2)) * Math.exp(-t / (p.redoble ? .3 : .8)) * a * .5 + nb(r() * 2 - 1) * Math.exp(-t / .01) * a * .4; } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] * 1.2);
  return post(o, o, Object.assign({ rev: .3 }, p));
}
BANK.metro = xvar([['pasa', {}], ['rápido', { rapido: 1 }], ['frena', { freno: 1 }], ['tres golpes', { pat: [0, .5, 2] }], ['solo ruedas', { pat: [0, .5, 1, 1.5] }]]);
BANK.semaforo = []; for (const [a, t] of PTN) for (const [b, q] of [['lento', {}], ['rápido', { rapido: 1 }], ['con eco', { dly: .4 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3 }]]) BANK.semaforo.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.alarma = xvar([['dos tonos', {}], ['barrido', { barrido: 1 }], ['rápida', { per: 1 }], ['grave', { root: 64 }], ['lenta', { per: 4, int: -7 }]]);
BANK.ascensor = xvar([['ding dong', {}], ['un ding', { notas: [0] }], ['sube', { notas: [0, 4, 7] }], ['grave', { root: 64 }], ['largo', { len: 2.2 }]]);
BANK.lavadora = xvar([['lavado', {}], ['centrifuga', { centrifuga: 1 }], ['sucia', { drive: 3 }], ['con eco', { dly: .3 }], ['picada', { crush: 7 }]]);
BANK.teclado = []; for (const [a, q0] of [['escribe', {}], ['rápido', { dens: 1 }], ['pausado', { dens: .4 }], ['con espacio', { espacio: 1 }]]) for (const [b, q] of [['seco', {}], ['otro', { seed: 7 }], ['con sala', { rev: .3 }], ['grave', { tone: .7 }], ['picado', { crush: 6 }]]) BANK.teclado.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.reloj = []; for (const [a, t] of PTN) for (const [b, q] of [['pared', {}], ['seco', { rev: 0 }], ['iglesia', { rev: .5 }], ['sucio', { drive: 3 }], ['con eco', { dly: .4 }]]) BANK.reloj.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.braam = []; for (const [a, ints] of [['quinta', [0, 7, 12]], ['menor', [0, 3, 7, 12]], ['octavas', [0, 12, 24]], ['tensión', [0, 1, 7]]]) for (const [b, q] of [['golpe', {}], ['lento', { att: .8, len: 3 }], ['corto', { len: 1.2 }], ['brillante', { cut: 3500 }], ['oscuro', { cut: 700 }]]) BANK.braam.push([a + ' · ' + b, Object.assign({ root: 33, ints }, q)]);
BANK.theremin = xvar([['clásico', {}], ['largo', { len: 1.4 }], ['sin deslizar', { scoop: 0 }], ['mucho temblor', { vib: 8 }], ['grave', { root: 64 }]]);
BANK.timbal = xvar([['golpe', {}], ['redoble', { redoble: 1, len: 1.6 }], ['corto', { len: .6 }], ['agudo', { root: 47 }], ['grave', { root: 33 }]]);
/* ---------- TANDA 13: ÉPOCAS E IMPOSIBLES (con electrónica en la esencia) ---------- */
function gramofono(p) { // una nota que sale de un disco de 78: banda angosta, crepitar y vaivén
  const n = Math.floor(SR * (p.len || .7)), o = new Float32Array(n), r = rng(101), f0 = mf(p.root || 69), b = bp1(1200, .7), h = hp1(300); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + .006 * Math.sin(2 * Math.PI * .8 * t)) / SR; const nota = (sn(ph) + .5 * sn(ph * 2) + .3 * sn(ph * 3)) * Math.exp(-t / .35) * Math.min(1, t / .01),
    crac = (r() < .004 ? (r() * 2 - 1) * 1.5 : 0) + (r() * 2 - 1) * .03; o[i] = Math.tanh(h(b(nota * .8 + crac)) * 2.2) * .8; }
  return post(o, o, Object.assign({ dly: .25, ds: 3 }, p));
}
const cajamusica = (p) => golpeado(p, mf(p.root || 84), [[1, 1, .7], [3.9, .3, .08], [9.1, .12, .02]], { len: 1.1, ruido: .15, nf: 6000, nd: .002, dly: .25, rev: .2 });
function radio40(p) { // golpe de big band en radio AM
  const ints = p.ints || [0, 3, 7, 10], n = Math.floor(SR * (p.len || .5)), o = new Float32Array(n), r = rng(102), b = bp1(1400, .8), V = ints.map((s) => ({ f: mf((p.root || 57) + s), a: Math.random() }));
  for (let i = 0; i < n; i++) { const t = i / SR; let s = 0; for (const v of V) { const d = v.f / SR; v.a += d; if (v.a >= 1) v.a -= 1; s += 2 * v.a - 1 - blep(v.a, d); }
    const e = Math.min(1, t / .015) * Math.exp(-t / .22); o[i] = Math.tanh(b(s * .35 * e + (r() * 2 - 1) * .04) * 2.4) * (1 + .15 * Math.sin(2 * Math.PI * 60 * t)) * .7; }
  return post(o, o, p);
}
function cinta60(p) { // cuerdas de cinta (tipo Mellotron) con vaivén
  const ints = p.ints || [0, 3, 7], n = Math.floor(SR * (p.len || 1.6)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(p.cut || 1800, .1), rf = ladder(p.cut || 1800, .1), V = ints.map((s) => ({ f: mf((p.root || 57) + s), a: Math.random(), b: Math.random() }));
  for (let i = 0; i < n; i++) { const t = i / SR, w = 1 + .004 * Math.sin(2 * Math.PI * .55 * t) + .002 * Math.sin(2 * Math.PI * 6.2 * t); let l = 0, r = 0;
    for (const v of V) { const d = v.f * w / SR; v.a += d; if (v.a >= 1) v.a -= 1; v.b += d * 1.003; if (v.b >= 1) v.b -= 1; l += (p.flauta ? sn(v.a) : 2 * v.a - 1 - blep(v.a, d)); r += (p.flauta ? sn(v.b) : 2 * v.b - 1 - blep(v.b, d)); }
    const e = Math.min(1, t / .08) * Math.min(1, (n - i) / (SR * .2)); L[i] = lf.run(l * .2) * e; R[i] = rf.run(r * .2) * e; }
  return post(L, R, Object.assign({ rev: .25 }, p));
}
function disco70(p) { // bajo en octavas de la disco
  const n = Math.floor(SR * STEP * 2), o = new Float32Array(n), f0 = mf(p.root || 33), lf = ladder(300, .4), st = Math.floor(SR * STEP); let ph = 0;
  for (let i = 0; i < n; i++) { const k = Math.floor(i / st), t = (i % st) / SR, f = f0 * (k ? 2 : 1), d = f / SR; ph += d; if (ph >= 1) ph -= 1; lf.set((p.cut || 400) + 2200 * Math.exp(-t / .04));
    let e = Math.min(1, t / .002); if (t > STEP * .6) e *= Math.exp(-(t - STEP * .6) / .02); o[i] = Math.tanh(lf.run(2 * ph - 1 - blep(ph, d)) * 2.2) * e * .9; }
  return post(o, o, p);
}
function gated80(p) { // caja con reverb cortada de golpe, la de los 80
  const n = Math.floor(SR * .5), L = new Float32Array(n), R = new Float32Array(n), r = rng(103), t0 = p.tone || 1, h = hp1(400), b = bp1(1800 * t0, .9), gate = p.gate || .28; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 190 * t0 * (1 + .5 * Math.exp(-t / .01)) / SR; const golpe = sn(ph) * Math.exp(-t / .05) * .8 + b(r() * 2 - 1) * Math.exp(-t / .08),
    cola = h(r() * 2 - 1) * .35 * Math.min(1, t / .02) * (t < gate ? 1 : Math.exp(-(t - gate) / .006)); L[i] = Math.tanh((golpe + cola) * 1.3); R[i] = Math.tanh((golpe + h(r() * 2 - 1) * .35 * (t < gate ? Math.min(1, t / .02) : Math.exp(-(t - gate) / .006))) * 1.3); }
  return post(L, R, p);
}
function modem90(p) { // el saludo del módem de internet de los 90, como textura
  const n = Math.floor(SR * STEP * 16), o = new Float32Array(n), r = rng(104), lf = ladder(3200, .2); let ph = 0, ph2 = 0;
  for (let i = 0; i < n; i++) { const u = i / n, t = i / SR; let s = 0;
    if (u < .12) s = sn(2100 * t) * .5; else if (u < .25) { ph += (980 + 200 * Math.sign(Math.sin(2 * Math.PI * 30 * t))) / SR; s = sn(ph) * .5; }
    else if (u < .5) { ph2 += (1200 + 600 * Math.floor(r() * 4) / 3) / SR; s = sn(ph2) * .35 + (r() * 2 - 1) * .1; } else s = (r() * 2 - 1) * .35 * (.6 + .4 * Math.sin(2 * Math.PI * 40 * t));
    o[i] = lf.run(s) * bombeo(i, p.pump == null ? .45 : p.pump) * Math.min(1, (n - i) / 2000); }
  return post(o, o, p);
}
const campanagigante = (p) => parciales(p, mf(p.root || 28), [[1, 1, 4], [2.76, .6, 2.5], [5.4, .4, 1.5], [8.93, .25, .8], [.5, .5, 5]], { len: 5, att: .01, rev: .4, wid: 1, click: .3 });
function coro(p) { // un coro de mil voces
  const ints = p.ints || [0, 7, 12, 15], n = Math.floor(SR * (p.len || 1.8)), L = new Float32Array(n), R = new Float32Array(n), w = VOW[p.vocal || 'a'], V = [];
  for (const s of ints) for (let k = 0; k < (p.voces || 6); k++) V.push({ f: mf((p.root || 57) + s) * (1 + (Math.random() - .5) * .016), a: Math.random(), pan: Math.random() });
  const fl = [bp1(w[0], 6), bp1(w[1], 7)], fr = [bp1(w[0] * 1.02, 6), bp1(w[1] * 1.02, 7)];
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, r = 0; for (const v of V) { v.a += v.f * (1 + .004 * sn(5 * t + v.pan * 1.4)) / SR; if (v.a >= 1) v.a -= 1; const g = v.a < .15 ? 1 - v.a / .15 : 0; l += g * (1 - v.pan); r += g * v.pan; }
    const e = Math.min(1, t / .25) * Math.min(1, (n - i) / (SR * .3)) * 2.4 / Math.sqrt(V.length); L[i] = (fl[0](l) * 1.4 + fl[1](l)) * e; R[i] = (fr[0](r) * 1.4 + fr[1](r)) * e; }
  return post(L, R, Object.assign({ rev: .4 }, p));
}
function cuerdainf(p) { // una cuerda que nunca se apaga y va cambiando de color
  const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), r = rng(105), f0 = mf(p.root || 45), N = Math.round(SR / f0), b = new Float32Array(N), lf = ladder(1000, .3); for (let j = 0; j < N; j++) b[j] = r() * 2 - 1; let w = 0, prev = 0;
  for (let i = 0; i < n; i++) { const u = i / n, y = b[w]; b[w] = .9999 * (.5 * y + .5 * prev) + (r() * 2 - 1) * .0015 * (p.arco || 1); prev = y; w = (w + 1) % N;
    if (i % 64 === 0) lf.set(400 + (p.cut || 2500) * (.5 + .5 * Math.sin(2 * Math.PI * u * (p.giros || 1)))); const v = Math.tanh(lf.run(y) * 3) * Math.min(1, i / 2000) * Math.min(1, (n - i) / 2000); L[i] = v; R[i] = v * (.85 + .15 * Math.cos(2 * Math.PI * u)); }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function alreves(p) { // nota de piano tocada al revés: crece y se corta
  const n = Math.floor(SR * (p.len || STEP * 4)), o = new Float32Array(n), f0 = mf(p.root || 69);
  for (let i = 0; i < n; i++) { const t = (n - i) / SR; o[i] = (sn(f0 * t) + .4 * sn(f0 * 2.002 * t) + .2 * sn(f0 * 3.01 * t)) * Math.exp(-t / (.4 * (p.dec || 1))) * Math.min(1, (n - i) / 200) * .5; }
  return post(o, o, Object.assign({ rev: .25 }, p));
}
function tamborgigante(p) { // un tambor del tamaño de una montaña
  const n = Math.floor(SR * (p.len || 2.5)), L = new Float32Array(n), R = new Float32Array(n), r = rng(106), t0 = p.tone || 1, lf = ladder(1500, .1); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 32 * t0 * (1 + 1.2 * Math.exp(-t / .08)) / SR; lf.set(200 + 3000 * Math.exp(-t / .05)); const y = Math.tanh(sn(ph) * 2.5) * Math.exp(-t / (1 * (p.dec || 1))) + lf.run(r() * 2 - 1) * Math.exp(-t / .3) * .6;
    L[i] = y * Math.min(1, t / .002); R[i] = (Math.tanh(sn(ph) * 2.5) * Math.exp(-t / (1 * (p.dec || 1))) + lf.run(r() * 2 - 1) * Math.exp(-t / .3) * .6) * Math.min(1, t / .002); }
  return post(L, R, Object.assign({ rev: .45 }, p));
}
BANK.gramofono = xvar([['78 rpm', {}], ['grave', { root: 57 }], ['agudo', { root: 81 }], ['largo', { len: 1.3 }], ['gastado', { crush: 7 }]]);
BANK.cajamusica = xvar([['cajita', {}], ['lenta', { dec: 1.8, len: 1.8 }], ['aguda', { root: 91 }], ['grave', { root: 76 }], ['rota', { crush: 6 }]]);
BANK.radio40 = []; for (const [a, ints] of [['menor 7', [0, 3, 7, 10]], ['sexta', [0, 4, 7, 9]], ['menor', [0, 3, 7]], ['novena', [0, 4, 10, 14]]]) for (const [b, q] of [['golpe', {}], ['largo', { len: 1 }], ['con eco', { dly: .4 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3 }]]) BANK.radio40.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.cinta60 = []; for (const [a, ints] of [['menor', [0, 3, 7]], ['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['cuerdas', {}], ['flautas', { flauta: 1 }], ['oscuras', { cut: 800 }], ['largas', { len: 3 }], ['gastadas', { crush: 8 }]]) BANK.cinta60.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.disco70 = xvar([['octavas', {}], ['brillante', { cut: 900 }], ['oscuro', { cut: 200 }], ['grave', { root: 28 }], ['agudo', { root: 40 }]]);
BANK.gated80 = pvar();
BANK.modem90 = xvar([['conectando', {}], ['sin bombeo', { pump: 0 }], ['ruido', { drive: 2 }], ['lejano', { rev: .5 }], ['roto', { crush: 6 }]]);
BANK.campanagigante = xvar([['montaña', {}], ['menos grave', { root: 40 }], ['larga', { dec: 1.6, len: 7 }], ['corta', { dec: .5, len: 2.5 }], ['dos', { root: 35 }]]);
BANK.coro = []; for (const [a, ints] of [['menor', [0, 3, 7, 12]], ['quinta', [0, 7, 12, 19]], ['menor 9', [0, 3, 7, 14]], ['unísono', [0, 12]]]) for (const [b, q] of [['a', {}], ['o', { vocal: 'o' }], ['u', { vocal: 'u' }], ['e', { vocal: 'e' }], ['multitud', { voces: 12 }]]) BANK.coro.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.cuerdainf = xvar([['infinita', {}], ['con arco', { arco: 3 }], ['gira rápido', { giros: 4 }], ['oscura', { cut: 900 }], ['aguda', { root: 57 }]]);
BANK.alreves = xvar([['piano', {}], ['largo', { len: STEP * 8, dec: 2 }], ['corto', { len: STEP * 2 }], ['agudo', { root: 81 }], ['grave', { root: 57 }]]);
BANK.tamborgigante = pvar([['montaña', .7], ['volcán', .55], ['colina', 1], ['planeta', .45]]);
/* ---------- KICKS PRO: 3 capas (clic, cuerpo, cola sub), afinados a la tonalidad ---------- */
function kickpro(p) {
  const rum = p.rumble || 0, n = Math.floor(SR * (rum ? STEP * 4 : Math.min(1.6, Math.max(.25, (p.dec || .3) * 3 + (p.sub ? (p.subdec || .3) * 2 : 0))))), L = new Float32Array(n), R = new Float32Array(n), r = rng(111 + (p.seed || 0));
  const f0 = mf(p.root || 33), bend = p.bend == null ? 3 : p.bend, bdec = p.bdec || .028, dec = p.dec || .3, hold = p.hold || .02, ch = hp1(p.chp || 3000), dr = p.drive || 1.4; let ph = 0, phs = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + bend * Math.exp(-t / bdec)) / SR; phs += f0 / SR;
    const env = t < hold ? 1 : Math.exp(-(t - hold) / dec), body = sn(ph) * env * Math.min(1, t / .0004),
      sub = (p.sub || 0) * sn(phs) * (t < hold ? 0 : Math.exp(-(t - hold) / (p.subdec || .3))) * Math.min(1, t / .01),
      clic = (p.click == null ? .35 : p.click) * (ch(r() * 2 - 1) * Math.exp(-t / .0018) + .6 * sn((p.ctone || 1800) * t) * Math.exp(-t / .004));
    let x = body + sub + clic; x = p.clip ? Math.max(-1, Math.min(1, x * dr)) : Math.tanh(x * dr) / Math.tanh(dr); L[i] = x; R[i] = x; }
  if (rum) { // cola rumble: el kick ensuciado y filtrado, que late a semicorcheas por debajo
    const lf = ladder(p.rcut || 160, .35), st = SR * STEP, nz = bp1(90, .8); let q = 0;
    for (let i = Math.floor(SR * .03); i < n; i++) { const t = i / SR; q += f0 / SR; const src = Math.tanh(sn(q) * 3 + nz(r() * 2 - 1) * .8), tail = Math.exp(-t / (p.rdec || .5)) * Math.min(1, t / .06), puls = p.rpuls ? 1 - .8 * Math.exp(-((i % st) / SR) / .03) * 0 - .6 * (1 - Math.exp(-((i % st) / SR) / .05)) : 1;
      const y = lf.run(src) * tail * puls * rum; L[i] += y; R[i] += y * .96; }
    for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.2); R[i] = Math.tanh(R[i] * 1.2); }
  }
  if (p.ruido) { const h = hp1(800); for (let i = 0; i < n; i++) { const t = i / SR, v = h(r() * 2 - 1) * Math.exp(-t / .06) * p.ruido; L[i] += v; R[i] += v; } }
  return post(L, R, Object.assign({}, p, { drive: 1 }));
}
const KT = [['La', 33], ['Sol', 31], ['Fa', 29], ['Mi', 28]];
const kbank = (chars) => { const o = []; for (const [a, root] of KT) for (const [b, q] of chars) o.push([b + ' · ' + a, Object.assign({ root }, q)]); return o; };
BANK.ktechno = kbank([['seco', { dec: .17, bend: 4.2, click: .6, ctone: 3200, drive: 2.8 }], ['medio', { dec: .3, bend: 3, click: .3, drive: 1.8 }], ['con clic', { dec: .22, click: .9, ctone: 2600, drive: 2 }], ['sucio', { dec: .25, drive: 5, click: .4 }], ['apretado', { dec: .12, hold: .01, bend: 4, click: .5, drive: 2.5 }]]);
BANK.krumble = kbank([['rumble suave', { dec: .22, rumble: .55, drive: 1.8 }], ['rumble largo', { dec: .22, rumble: .7, rdec: .9 }], ['rumble sucio', { dec: .2, rumble: .7, drive: 4, rcut: 220 }], ['rumble pulsado', { dec: .2, rumble: .8, rpuls: 1 }], ['rumble oscuro', { dec: .25, rumble: .6, rcut: 100 }]]);
BANK.khouse = kbank([['redondo', { dec: .38, bend: 2.2, click: .2, sub: .3, drive: 1.3 }], ['con pegada', { dec: .32, bend: 2.6, click: .55, ctone: 1400, drive: 1.6 }], ['suave', { dec: .4, bend: 1.6, click: .08, drive: 1.1 }], ['largo', { dec: .55, sub: .5, subdec: .5, bend: 2 }], ['con cuerpo', { dec: .35, bend: 2.4, hold: .045, drive: 1.8 }]]);
BANK.kminimal = kbank([['clic', { dec: .1, bend: 2, click: .9, ctone: 3200, hold: .005 }], ['madera', { dec: .09, bend: 1.4, click: .5, ctone: 900, hold: .004 }], ['seco', { dec: .14, bend: 2.5, click: .3, hold: .008 }], ['sub corto', { dec: .12, sub: .6, subdec: .15, click: .2 }], ['metálico', { dec: .1, click: .7, ctone: 5200, chp: 6000 }]]);
BANK.kclasico = kbank([['909', { dec: .3, bend: 3.8, bdec: .022, click: .2, ruido: .35, drive: 1.6 }], ['909 sucio', { dec: .28, bend: 3.8, ruido: .4, drive: 4 }], ['808 corto', { dec: .35, bend: 1.2, bdec: .04, click: .05, drive: 1.2 }], ['808 largo', { dec: .9, bend: 1.2, bdec: .04, click: .05, sub: .4, subdec: .9 }], ['808 que cae', { dec: .7, bend: 1.8, bdec: .12, click: .1 }]]);
BANK.kduro = kbank([['saturado', { dec: .28, drive: 7, click: .5 }], ['roto', { dec: .25, drive: 9, clip: 1, click: .4 }], ['clip', { dec: .3, drive: 5, clip: 1 }], ['industrial', { dec: .26, drive: 6, ruido: .5, click: .6 }], ['hard', { dec: .35, bend: 5, bdec: .02, drive: 10, click: .7 }]]);
const ktechno = kickpro, krumble = kickpro, khouse = kickpro, kminimal = kickpro, kclasico = kickpro, kduro = kickpro;
/* ---------- PAÍSES: Italia, Japón, Brasil (con electrónica en la esencia) ---------- */
function mandolina(p) { // trémolo de púa: la misma nota repetida muy rápido
  const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), R = new Float32Array(n), r = rng(121), f0 = mf(p.root || 76), k = Math.floor(SR * STEP / (p.trem || 2));
  for (let s = 0, j = 0; s < n; s += k, j++) { const a = (j % 2 ? .7 : 1) * (p.trem ? 1 : (j ? 0 : 1)); if (!a) break; cuerda(n, f0, s, .35 * a, .996, { lp: .3, bright: 1 }, [L, R], j % 2, r); cuerda(n, f0 * 1.003, s, .25 * a, .996, { lp: .3, bright: 1 }, [L, R], 1 - j % 2, r); }
  for (let i = 0; i < n; i++) { const e = Math.min(1, (n - i) / (SR * .05)); L[i] *= e; R[i] *= e; }
  return post(L, R, Object.assign({ dly: .25, ds: 3, rev: .2 }, p));
}
function fisarmonica(p) { // acordeón: lengüetas apenas desafinadas (musette) y fuelle que respira
  const ints = p.ints || [0, 3, 7], n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(p.cut || 2600, .1), rf = ladder(p.cut || 2600, .1), mus = p.musette == null ? .006 : p.musette;
  const V = []; for (const s of ints) for (const d of [1 - mus, 1 + mus]) V.push({ f: mf((p.root || 57) + s) * d, a: Math.random() });
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, r = 0; V.forEach((v, k) => { const d = v.f / SR; v.a += d; if (v.a >= 1) v.a -= 1; const s = (v.a < .3 ? 1 : -.43) - blep(v.a, d) * .5; if (k % 2) l += s; else r += s; });
    const e = Math.min(1, t / .05) * (1 + .08 * sn(5.5 * t)) * Math.min(1, (n - i) / (SR * .08)); L[i] = lf.run(l * .14) * e; R[i] = rf.run(r * .14) * e; }
  return post(L, R, p);
}
function tamburello(p) { // pandero de la tarantela: parche + sonajas
  const n = Math.floor(SR * .45), o = new Float32Array(n), r = rng(122), t0 = p.tone || 1; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 160 * t0 * (1 + .3 * Math.exp(-t / .02)) / SR; o[i] = sn(ph) * Math.exp(-t / .07) * (p.parche == null ? .7 : p.parche); }
  metal(o, n, [1, 1.34, 1.78, 2.41], 2600 * t0, .12 * (p.dec || 1), 5000, .55);
  return post(o, o, p);
}
function zampogna(p) { // gaita italiana: bordón de fondo y la melodía encima
  const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 69), fd = mf(((p.root || 69) - 24)), b = bp1(1400, 1.2); let a = 0, d1 = 0, d2 = .3;
  for (let i = 0; i < n; i++) { const t = i / SR, sc = 1 - .03 * Math.exp(-t / .04), dd = f0 * sc / SR; a += dd; if (a >= 1) a -= 1; d1 += fd / SR; if (d1 >= 1) d1 -= 1; d2 += fd * 1.5 / SR; if (d2 >= 1) d2 -= 1;
    const chant = b(2 * a - 1 - blep(a, dd)) * 1.2, dron = (2 * d1 - 1) * .25 + (2 * d2 - 1) * .18 * (p.bordon == null ? 1 : p.bordon), e = Math.min(1, t / .03) * Math.min(1, (n - i) / (SR * .08));
    const y = Math.tanh((chant + dron) * 1.2) * e * .6; L[i] = y; R[i] = y * .95; }
  return post(L, R, Object.assign({ rev: .2 }, p));
}
const taiko = (p) => { const r = tambor(70 * (p.tone || 1), .6, .45 * (p.dec || 1), .35, Object.assign({}, p, { rev: 0, dly: 0 })); return post(r[0], r[1], Object.assign({ rev: .3 }, p, { drive: 1, crush: 0 })); };
const shakuhachi = (p) => flShakuhachi(p);
function cuica(p) { // cuíca brasileña: un tono que sube o baja frotando
  const n = Math.floor(SR * (p.len || .18)), o = new Float32Array(n), f0 = 420 * (p.tone || 1), b = bp1(900 * (p.tone || 1), 3), dir = p.baja ? -1 : 1; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / (n / SR), f = f0 * Math.pow(2, dir * (u - .3) * 1.2); ph += f / SR; const s = (ph % 1) < .2 ? 1 : 0; o[i] = Math.tanh(b(s) * 4 + sn(ph) * .4) * Math.sin(Math.PI * Math.min(1, u * 1.2)) * .8; }
  return post(o, o, p);
}
BANK.mandolina = xvar([['trémolo', {}], ['rápido', { trem: 4 }], ['una púa', { trem: 0 }], ['aguda', { root: 81 }], ['grave', { root: 69 }]]);
BANK.fisarmonica = []; for (const [a, ints] of [['menor', [0, 3, 7]], ['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['sus', [0, 5, 7]]]) for (const [b, q] of [['musette', {}], ['seca', { musette: .001 }], ['oscura', { cut: 1200 }], ['larga', { len: 1.8 }], ['con eco', { dly: .35 }]]) BANK.fisarmonica.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.tamburello = []; for (const [a, t] of PTN) for (const [b, q] of [['tarantela', {}], ['solo sonajas', { parche: 0 }], ['con sala', { rev: .35 }], ['sucio', { drive: 3.5 }], ['picado', { crush: 5 }]]) BANK.tamburello.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.zampogna = xvar([['con bordón', {}], ['sin bordón', { bordon: 0 }], ['larga', { len: 1.4 }], ['aguda', { root: 76 }], ['grave', { root: 62 }]]);
BANK.taiko = pvar([['grande', .7], ['medio', 1], ['chico', 1.4], ['enorme', .5]]);
BANK.shakuhachi = xvar([['soplo', {}], ['mucho aire', { breath: 1 }], ['largo', { len: 1.4 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.cuica = []; for (const [a, q0] of [['sube', {}], ['baja', { baja: 1 }], ['larga', { len: .35 }], ['aguda', { tone: 1.5 }]]) for (const [b, q] of PCH) BANK.cuica.push([a + ' · ' + b, Object.assign({}, q0, q)]);
/* ---------- MÁS PAÍSES (con electrónica en la esencia) ---------- */
const pingullo = (p) => flPingullo(p);
const churo = (p) => bocina(Object.assign({ root: 50, bend: 3, att: .15, len: 1.4 }, p));
const launeddas = (p) => zampogna(Object.assign({ root: 72, len: .7 }, p));
function tanpura(p) { // bordón indio: cuatro cuerdas con zumbido, una por tiempo
  const ints = p.ints || [7, 12, 12, 0], n = Math.floor(SR * STEP * 16 + SR * .6), L = new Float32Array(n), R = new Float32Array(n), r = rng(131);
  ints.forEach((s, k) => cuerda(n, mf((p.root || 45) + s), Math.floor(k * SR * STEP * 4), .45, .9997, { lp: .5, buzz: p.buzz == null ? .4 : p.buzz }, [L, R], k % 2, r));
  for (let i = 0; i < n; i++) { L[i] = Math.tanh(L[i] * 1.4); R[i] = Math.tanh(R[i] * 1.4); }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
const bansuri = (p) => flBansuri(p);
/* const dhol : ver identidad */
function shamisen(p) {
  const n = Math.floor(SR * (p.len || .6)), L = new Float32Array(n), R = new Float32Array(n), r = rng(132);
  cuerda(n, mf(p.root || 69), 0, .6, .997, { lp: .18, buzz: p.buzz == null ? .5 : p.buzz, bright: 1 }, [L, R], 0, r);
  for (let i = 0; i < 300; i++) { const v = (r() * 2 - 1) * Math.exp(-i / 60) * .8; L[i] += v; R[i] += v; }
  return post(L, R, Object.assign({ dly: .25, ds: 3 }, p));
}
const surdo = (p) => tambor(58 * (p.tone || 1), .35, .5 * (p.dec || 1), .25, p);
const agogo = (p) => golpeado(p, (p.alto ? 1050 : 780) * (p.tone || 1), [[1, 1, .25], [2.71, .45, .1], [5.2, .2, .04]], { len: .5, ruido: .3, nf: 4000, nd: .003 });
/* guacharaca: ver identidad */
const claves = (p) => golpeado(p, 2400 * (p.tone || 1), [[1, 1, .045], [2.9, .25, .012]], { len: .15, ruido: .4, nf: 3000, nq: 4, nd: .003, dr: 1.4 });
function timbales(p) { const n = Math.floor(SR * .5), o = new Float32Array(n), r = rng(133), t0 = p.tone || 1; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; ph += 380 * t0 * (1 + .2 * Math.exp(-t / .01)) / SR; o[i] = sn(ph) * Math.exp(-t / .12) * .8 + (r() * 2 - 1) * Math.exp(-t / .01) * .5; }
  metal(o, n, [1, 1.47, 2.13], 1900 * t0, p.casco ? .25 : .08, 2500, p.casco ? .8 : .35); return post(o, o, p); }
function talkingdrum(p) { const n = Math.floor(SR * (p.len || .4)), o = new Float32Array(n), r = rng(135), f0 = 140 * (p.tone || 1), gl = p.glide == null ? .6 : p.glide; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = t / (n / SR); ph += f0 * (1 + gl * (u < .5 ? u * 2 : 1 - (u - .5) * 2) * (p.baja ? -.6 : 1)) / SR; o[i] = (sn(ph) + .3 * sn(ph * 2.3)) * Math.exp(-t / .22) * Math.min(1, t / .002) + (r() * 2 - 1) * Math.exp(-t / .008) * .4; }
  return post(o, o, p); }
function erhu(p) { const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 69), f1 = bp1(900, 2), f2 = bp1(2600, 3), r = rng(136); let a = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * Math.pow(2, -(p.slide == null ? 2 : p.slide) / 12 * Math.exp(-t / .08)) * (1 + .01 * sn(6 * t) * Math.min(1, t / .25)), d = f / SR; a += d; if (a >= 1) a -= 1;
    const s = 2 * a - 1 - blep(a, d) + (r() * 2 - 1) * .05, y = (f1(s) * 1.5 + f2(s) * .8 + s * .1) * Math.min(1, t / .07) * Math.min(1, (n - i) / (SR * .1)) * .5; L[i] = y; R[i] = y * .95; }
  return post(L, R, Object.assign({ rev: .25 }, p)); }
function guzheng(p) { const n = Math.floor(SR * (p.len || 1)), o = new Float32Array(n), f0 = mf(p.root || 69), b = p.bend == null ? 1 : p.bend; let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * Math.pow(2, b * Math.max(0, Math.min(1, (t - .25) / .15)) / 12); ph += f / SR; o[i] = (sn(ph) + .5 * sn(ph * 2) * Math.exp(-t / .3) + .3 * sn(ph * 3) * Math.exp(-t / .1)) * Math.exp(-t / .6) * Math.min(1, t / .0008) * .5; }
  return post(o, o, Object.assign({ dly: .3, ds: 3, rev: .2 }, p)); }
const gamelan = (p) => parciales(p, mf(p.root || 69), [[1, 1, .9], [1.012, .9, .9], [2.76, .35, .3], [2.79, .3, .3], [5.4, .15, .1]], { len: 1.6, click: .25, rev: .3 });
/* bandoneón: ver identidad */
function castanuelas(p) { const n = Math.floor(SR * .3), o = new Float32Array(n), r = rng(137), t0 = p.tone || 1, k = p.golpes || 3;
  for (let j = 0; j < k; j++) { const s0 = Math.floor(j * SR * (p.rapido ? .025 : .045)), b = bp1(3000 * t0 * (1 + j * .05), 3); for (let i = s0; i < Math.min(n, s0 + 900); i++) { const t = (i - s0) / SR; o[i] += (b(r() * 2 - 1) * 2 + sn(1800 * t0 * t) * .5) * Math.exp(-t / .006) * (j === k - 1 ? 1 : .7); } }
  return post(o, o, p); }
const flamenca = (p) => sanjuanito(Object.assign({ root: 52, single: 1, ring: .45, golpe: [[0, 1, 1], [.25, .6, -1], [.5, .6, 1], [.75, .7, -1], [2, .9, 1], [3, .8, 1]] }, p));
function oud(p) { const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), R = new Float32Array(n), r = rng(138);
  cuerda(n, mf(p.root || 57), 0, .55, .9975, { lp: .45 }, [L, R], 0, r); cuerda(n, mf(p.root || 57) * 1.004, Math.floor(SR * .004), .4, .9975, { lp: .45 }, [L, R], 1, r);
  return post(L, R, Object.assign({ dly: .25, ds: 3, rev: .2 }, p)); }
/* const darbuka : ver identidad */
const ney = (p) => flNey(p);
function didgeridoo(p) { const n = Math.floor(SR * STEP * 16), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 28), lf = ladder(400, .5); let a = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, d = f0 / SR; a += d; if (a >= 1) a -= 1; if (i % 64 === 0) lf.set(300 + 900 * (.5 + .5 * sn((p.wah || 2) * t / (STEP * 4) * STEP * 4 * .25 + .2))); const y = Math.tanh(lf.run((2 * a - 1 - blep(a, d)) * .9) * 2.5) * Math.min(1, i / 2000) * Math.min(1, (n - i) / 2000) * bombeo(i, p.pump == null ? .25 : p.pump); L[i] = y; R[i] = y * .96; }
  return post(L, R, p); }
const tinwhistle = (p) => flTinwhistle(p);
const bodhran = (p) => tambor(105 * (p.tone || 1), .35, .14 * (p.dec || 1), .5, p);
BANK.pingullo = xvar([['fiesta', {}], ['con aire', { breath: .8 }], ['largo', { len: 1.2 }], ['agudo', { root: 88 }], ['grave', { root: 74 }]]);
BANK.churo = xvar([['llamado', {}], ['largo', { len: 2.2 }], ['recto', { bend: 0 }], ['con temblor', { wah: 5 }], ['grave', { root: 45 }]]);
BANK.launeddas = xvar([['con bordón', {}], ['sin bordón', { bordon: 0 }], ['larga', { len: 1.3 }], ['aguda', { root: 79 }], ['grave', { root: 64 }]]);
BANK.tanpura = []; for (const [a, ints] of [['pa-sa', [7, 12, 12, 0]], ['ma-sa', [5, 12, 12, 0]], ['ni-sa', [11, 12, 12, 0]], ['solo sa', [0, 12, 12, 0]]]) for (const [b, q] of [['con zumbido', {}], ['limpio', { buzz: .1 }], ['con eco', { dly: .3 }], ['oscuro', { lp: .7 }], ['picado', { crush: 7 }]]) BANK.tanpura.push([a + ' · ' + b, Object.assign({ root: 45, ints }, q)]);
BANK.bansuri = xvar([['soplo', {}], ['mucho aire', { breath: .8 }], ['larga', { len: 1.4 }], ['aguda', { root: 79 }], ['grave', { root: 64 }]]);
BANK.dhol = []; for (const [a, q0] of [['dagga', {}], ['tilli', { golpe: 'tilli' }], ['dagga grave', { tone: .75 }], ['tilli agudo', { golpe: 'tilli', tone: 1.3 }]]) for (const [b, q] of PCH) BANK.dhol.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.shamisen = xvar([['bachi', {}], ['limpio', { buzz: .1 }], ['largo', { len: 1.1 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.surdo = pvar([['grave', .8], ['medio', 1], ['agudo', 1.25], ['enorme', .65]]);
BANK.agogo = []; for (const [a, q0] of [['bajo', {}], ['alto', { alto: 1 }], ['bajo grave', { tone: .8 }], ['alto agudo', { alto: 1, tone: 1.2 }]]) for (const [b, q] of PCH) BANK.agogo.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.guacharaca = []; for (const [a, t] of PTN) for (const [b, q] of PCG) BANK.guacharaca.push([a + ' · ' + b, Object.assign({ tone: t }, q)]);
BANK.claves = pvar();
BANK.timbales = []; for (const [a, q0] of [['parche', {}], ['casco', { casco: 1 }], ['parche agudo', { tone: 1.25 }], ['casco grave', { casco: 1, tone: .85 }]]) for (const [b, q] of PCH) BANK.timbales.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.kora = xvar([['arpa', {}], ['con octava', { oct: 1 }], ['corta', { len: .5 }], ['aguda', { root: 76 }], ['grave', { root: 62 }]]);
BANK.talkingdrum = []; for (const [a, q0] of [['habla', {}], ['baja', { baja: 1 }], ['mucho', { glide: 1.2 }], ['agudo', { tone: 1.4 }]]) for (const [b, q] of PCH) BANK.talkingdrum.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.erhu = xvar([['arco', {}], ['sin deslizar', { slide: 0 }], ['largo', { len: 1.5 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.guzheng = xvar([['punteo', {}], ['sin doblar', { bend: 0 }], ['dobla dos', { bend: 2 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.gamelan = xvar([['bonang', {}], ['largo', { dec: 1.8, len: 2.4 }], ['corto', { dec: .4, len: .6 }], ['agudo', { root: 76 }], ['grave', { root: 57 }]]);
BANK.bandoneon = []; for (const [a, ints] of [['menor', [0, 3, 7]], ['menor 7', [0, 3, 7, 10]], ['quinta', [0, 7, 12]], ['disminuido', [0, 3, 6]]]) for (const [b, q] of [['tango', {}], ['largo', { len: 1.8 }], ['oscuro', { cut: 900 }], ['abierto', { cut: 3200 }], ['con eco', { dly: .35 }]]) BANK.bandoneon.push([a + ' · ' + b, Object.assign({ root: 57, ints }, q)]);
BANK.castanuelas = []; for (const [a, q0] of [['ria-pi-ta', {}], ['rápidas', { rapido: 1, golpes: 4 }], ['una', { golpes: 1 }], ['graves', { tone: .75 }]]) for (const [b, q] of PCH) BANK.castanuelas.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.flamenca = []; for (const [a, ints] of [['frigio', [0, 1, 7]], ['menor', [0, 3, 7]], ['quinta', [0, 7, 12]], ['menor 7', [0, 3, 7, 10]]]) for (const [b, q] of [['rasgueo', {}], ['apagado', { mute: 1 }], ['oscuro', { cut: 1400 }], ['con eco', { dly: .3 }], ['sucio', { drive: 3 }]]) BANK.flamenca.push([a + ' · ' + b, Object.assign({ root: 52, ints }, q)]);
BANK.oud = xvar([['laúd', {}], ['largo', { len: 1.3 }], ['corto', { len: .4 }], ['agudo', { root: 64 }], ['grave', { root: 50 }]]);
BANK.darbuka = []; for (const [a, q0] of [['dum', {}], ['tek', { golpe: 'tek' }], ['ka', { golpe: 'ka' }], ['dum grave', { tone: .8 }]]) for (const [b, q] of PCH) BANK.darbuka.push([a + ' · ' + b, Object.assign({}, q0, q)]);
BANK.ney = xvar([['soplo', {}], ['menos aire', { breath: .5 }], ['largo', { len: 1.5 }], ['agudo', { root: 76 }], ['grave', { root: 62 }]]);
BANK.didgeridoo = xvar([['respira', {}], ['rápido', { wah: 6 }], ['lento', { wah: 1 }], ['sin bombeo', { pump: 0 }], ['agudo', { root: 33 }]]);
BANK.tinwhistle = xvar([['silbato', {}], ['con aire', { breath: .4 }], ['largo', { len: 1 }], ['agudo', { root: 91 }], ['grave', { root: 79 }]]);
BANK.bodhran = pvar([['grave', .8], ['medio', 1], ['agudo', 1.3], ['seco', 1.1]]);
/* ===== TU VOZ: 2 s del micrófono convertidos en instrumento ===== */
let MIC = null, MICF0 = 0, MICPH = null, MICR = null;
function micF0(a) { // tono de la voz (autocorrelación en la parte más fuerte); 0 si no tiene tono claro
  const W = 2048; if (a.length < W * 2) return 0; let bi = 0, be = 0;
  for (let i = 0; i + W < a.length; i += 512) { let e = 0; for (let k = 0; k < W; k += 4) e += a[i + k] * a[i + k]; if (e > be) { be = e; bi = i; } }
  const x = a.subarray(bi, bi + W); let e0 = 0; for (let k = 0; k < W; k++) e0 += x[k] * x[k]; if (e0 <= 0) return 0;
  const lo = Math.floor(SR / 900), hi = Math.floor(SR / 70); let bl = 0, bv = 0;
  for (let l = lo; l <= hi; l++) { let s = 0; for (let k = 0; k + l < W; k++) s += x[k] * x[k + l]; s /= e0; if (s > bv) { bv = s; bl = l; } }
  return bv > .45 ? SR / bl : 0;
}
let MICRAW = false; // muestra recortada de un track: suena tal cual (sin filtro de graves, largo real) y se afina solo si trae tono
function setMic(a, f0, crudo, der) { MIC = a && a.length > (crudo ? 200 : 2000) ? a : null; MICRAW = !!(MIC && crudo); MICR = MICRAW && der && der.length === MIC.length ? der : null; MICF0 = MIC ? (typeof f0 === 'number' ? f0 : micF0(MIC)) : 0; return MICF0; }
function micSrc() { if (MIC) return MIC; if (!MICPH) { MICPH = renderWith('speak', BANK.speak[0][1]).L.slice(); MICF0 = 0; } return MICPH; }
const EST = new WeakMap(); // compás de canción estirado: se calcula una vez por largo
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
function vzRatio(p) { const t = mf(p.root || 57); if (MIC && MICF0) { let r = t / MICF0; while (r > 1.42) r /= 2; while (r < .707) r *= 2; return r; } return Math.pow(2, ((p.root || 57) - 57) / 12); }
function vzRead(src, pos) { const i = pos | 0; if (i < 0 || i + 1 >= src.length) return 0; const f = pos - i; return src[i] + (src[i + 1] - src[i]) * f; }
function tuvoz(p) {
  const src = micSrc(), rt = vzRatio(p), modo = p.modo || 'nota', ints = p.ints || [0];
  if (modo === 'nube') { // granos: nube de voz que flota en el acorde
    const n = Math.floor(SR * (p.len || 2.2)), L = new Float32Array(n), R = new Float32Array(n), r = rng(p.seed || 31), g = Math.floor(SR * .07), avail = Math.max(1, src.length - g * 3);
    for (let t0 = 0; t0 < n - g; t0 += Math.floor(SR / 38)) {
      const st = Math.floor(r() * avail), q = rt * Math.pow(2, ints[Math.floor(r() * ints.length)] / 12) * (r() < .25 ? 2 : 1), pan = r(), env = Math.min(1, t0 / (SR * .35), (n - t0) / (SR * .5));
      for (let k = 0; k < g && t0 + k < n; k++) { const w = .5 - .5 * Math.cos(2 * Math.PI * k / g), v = vzRead(src, st + k * q) * w * env * .35; L[t0 + k] += v * (1 - pan * .7); R[t0 + k] += v * (.3 + pan * .7); }
    }
    return post(L, R, p);
  }
  if (modo === 'robot') { // vocoder: tu voz le da forma a un sinte afinado
    const n = Math.min(Math.floor(src.length / rt), Math.floor(SR * (p.len || .9))), L = new Float32Array(n), R = new Float32Array(n), NB = 12, bs = [];
    for (let b = 0; b < NB; b++) { const fc = 180 * Math.pow(5200 / 180, b / (NB - 1)); bs.push({ m: bp1(fc, 6), c: bp1(fc, 6), e: 0 }); }
    const fr = ints.slice(0, 3).map((q) => mf((p.root || 57) + q) / SR), ph = fr.map(() => 0), at = Math.exp(-1 / (SR * .004)), rl = Math.exp(-1 / (SR * .03));
    for (let i = 0; i < n; i++) {
      const m = vzRead(src, i * rt); let c = 0; for (let k = 0; k < fr.length; k++) { ph[k] += fr[k]; if (ph[k] >= 1) ph[k] -= 1; c += (2 * ph[k] - 1 - blep(ph[k], fr[k])) / fr.length; }
      let y = 0; for (const b of bs) { const a = Math.abs(b.m(m)); b.e = a > b.e ? at * b.e + (1 - at) * a : rl * b.e + (1 - rl) * a; y += b.c(c) * b.e; }
      L[i] = y * 6; R[i] = y * 6;
    }
    for (let i = 0; i < n; i++) { const e = Math.min(1, i / 220, (n - i) / 2200); L[i] *= e; R[i] *= e; }
    return post(L, R, p);
  }
  if (MICRAW && p.cmp && modo === 'nota') { // compás de una canción: dura lo que dura en el tempo de ahora; se mueve de tono si se pide
    const tr = Math.pow(2, (p.st || 0) / 12), fac = (p.est || 1) * tr; let A = src, B = MICR; if (Math.abs(fac - 1) > .002) { const q = estira(src, MICR, fac, !!p.gol); A = q[0]; B = q[1]; }
    const n = Math.max(200, Math.min(Math.floor(A.length / tr), Math.floor(SR * 24))), L = new Float32Array(n), R = B ? new Float32Array(n) : null;
    for (let i = 0; i < n; i++) { const e = Math.min(1, i / 24, (n - i) / 300); L[i] = (tr === 1 ? A[i] || 0 : vzRead(A, i * tr)) * e; if (R) R[i] = (tr === 1 ? B[i] || 0 : vzRead(B, i * tr)) * e; }
    return post(L, R || L.slice(), p); }
  if (MICRAW && (modo === 'nota' || modo === 'corte' || modo === 'reves')) { const r2 = MICF0 ? rt : 1, n = Math.max(200, Math.min(Math.floor(src.length / r2), Math.floor(SR * (modo === 'corte' ? .16 : 3)))), L = new Float32Array(n), fo = modo === 'corte' ? 900 : 600;
    for (let i = 0; i < n; i++) L[i] = vzRead(src, (modo === 'reves' ? n - 1 - i : i) * r2) * Math.min(1, i / 24, (n - i) / fo) * (modo === 'reves' ? Math.pow(i / n, 1.6) : 1);
    let R = L.slice(); if (MICR) { R = new Float32Array(n); for (let i = 0; i < n; i++) R[i] = vzRead(MICR, (modo === 'reves' ? n - 1 - i : i) * r2) * Math.min(1, i / 24, (n - i) / fo) * (modo === 'reves' ? Math.pow(i / n, 1.6) : 1); } return post(L, R, p); }
  const dur = modo === 'corte' ? .16 : (p.len || .9), n = Math.max(400, Math.min(Math.floor(src.length / rt), Math.floor(SR * dur))), L = new Float32Array(n);
  const h = hp1(90);
  for (let i = 0; i < n; i++) {
    const pos = modo === 'reves' ? (n - 1 - i) * rt : i * rt;
    let e = Math.min(1, i / 160, (n - i) / (modo === 'corte' ? 900 : 3000));
    if (modo === 'corte') e *= Math.exp(-i / (SR * .07));
    if (modo === 'reves') e *= Math.pow(i / n, 1.6);
    L[i] = h(vzRead(src, pos)) * e;
  }
  const R = L.slice(); return post(L, R, p);
}
BANK.tuvoz = xvar([['nota', { modo: 'nota' }], ['corte', { modo: 'corte' }], ['robot', { modo: 'robot', ints: [0, 7, 12] }], ['nube', { modo: 'nube', ints: [0, 3, 7, 12] }], ['al revés', { modo: 'reves' }]]);
/* ===== tanda LOCOS: sonidos raros, siempre con electrónica ===== */
function glitch(p) { // cortes digitales: tartamudea, se da vuelta y salta de tono
  const n = Math.floor(SR * STEP * 4), L = new Float32Array(n), R = new Float32Array(n), t = p.tone || 1, r = rng(Math.floor(77 + t * 31)), sl = Math.floor(SR * .09), src = new Float32Array(sl);
  let ph = 0, ph2 = 0; for (let i = 0; i < sl; i++) { const u = i / sl, f = 300 * t * (1 + 3 * u * u); ph += f / SR; ph2 += f * 1.5 / SR; src[i] = sn(ph + .8 * sn(ph2)) * .6 + (r() * 2 - 1) * .25 * (1 - u); }
  const seg = Math.floor(SR * STEP / 2); for (let s0 = 0; s0 < n; s0 += seg) { const op = r(); if (op < .18) continue; const w = Math.floor(SR * (.008 + r() * .03)), st = Math.floor(r() * (sl - w)), rate = [.5, 1, 1, 2, 1.5][Math.floor(r() * 5)], rev = r() < .3, pan = r();
    for (let i = 0; i < seg && s0 + i < n; i++) { const k = (i * rate) % w, pos = st + (rev ? w - 1 - k : k), e = Math.min(1, i / 40, (seg - i) / 60) * (op < .5 ? Math.exp(-i / (seg * .4)) : 1); const v = vzRead(src, pos) * e; L[s0 + i] = v * (1 - pan * .6); R[s0 + i] = v * (.4 + pan * .6); } }
  return post(L, R, Object.assign({ dec: 1 }, p));
}
function resorte(p) { // boing: resorte que vibra y se apaga
  const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), f0 = mf(p.root || 57), lf = ladder(2400, .55); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = f0 * (1 + .55 * Math.sin(2 * Math.PI * 11 * t) * Math.exp(-t * 4.5) + .3 * Math.exp(-t * 18)); ph += f / SR; const s = 2 * (ph % 1) - 1; if (i % 32 === 0) lf.set(500 + 3500 * Math.exp(-t * 3)); let y = lf.run(s * .8) * Math.exp(-t * 3.2); if (p.ring) y += sn(ph * 2.76) * .25 * Math.exp(-t * 6); L[i] = y * Math.min(1, i / 60); }
  return post(L, L.slice(), Object.assign({ dly: .25 }, p));
}
function motosierra(p) { // sierra eléctrica que acelera
  const n = Math.floor(SR * (p.len || 1.1)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 33), lf = ladder(p.cut || 1400, .45), rv = p.rev == null ? 1 : p.rev; let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const u = i / n, acc = 1 + rv * (u < .5 ? u * 2 : 2 - u * 2) * .9, d = f0 * acc * (1 + .02 * sn(i / SR * 23)) / SR; a += d; if (a >= 1) a -= 1; b += d * 1.01; if (b >= 1) b -= 1; const s = (2 * a - 1 - blep(a, d)) + (2 * b - 1) * .6; const y = Math.tanh(lf.run(s * .7) * 5) * (.8 + .2 * sn(i / SR * 37)); const e = Math.min(1, i / 400, (n - i) / 2000); L[i] = y * e; R[i] = y * e * .95; }
  return post(L, R, p);
}
function alien(p) { // voz de otro planeta: FM que habla
  const n = Math.floor(SR * (p.len || .6)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 60), r = rng(81), fb = bp1(900, 4); let pc = 0, pm = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, gl = p.chirp ? Math.pow(3, u) : 1 + .3 * sn(t * 7.3) * sn(t * 2.1), f = f0 * gl, idx = (p.idx || 3) * (.5 + .5 * sn(t * 9 + .3)); pm += f * 1.5 / SR; pc += f / SR; const y0 = sn(pc + idx * sn(pm) / 6.283); const y = Math.tanh(y0 * 1.5 + fb(y0) * .8); const e = Math.min(1, i / 300, (n - i) / 1500); L[i] = y * e * (.6 + .4 * sn(t * 13)); R[i] = L[i] * .9 + (r() - .5) * .01; }
  return post(L, R, Object.assign({ dly: .3 }, p));
}
function monstruo(p) { // rugido de monstruo electrónico
  const n = Math.floor(SR * (p.len || 1.2)), f0 = p.f0 || 70, s = vozSrc(n, (u) => f0 * (1.2 - .5 * u) * (1 + .06 * Math.sin(u * 90)), (p.say || 'oa').split(''), rng(83), .9), rm = p.ring || 31;
  for (let i = 0; i < n; i++) { const t = i / SR; s[i] = Math.tanh(s[i] * (2.5 + 1.5 * sn(t * rm)) ) * Math.min(1, i / 800) * Math.min(1, (n - i) / (SR * .2)); }
  return post(s, s.slice(), Object.assign({ rev: .3 }, p));
}
function burbuja(p) { // burbujas que suben
  const n = Math.floor(SR * .55), L = new Float32Array(n), R = new Float32Array(n), r = rng(84), k = p.n || 4, f0 = mf(p.root || 69);
  for (let j = 0; j < k; j++) { const t0 = Math.floor(n * .8 * (j / k) + r() * SR * .03), len = Math.floor(SR * (.03 + r() * .04)), fa = f0 * (.7 + r() * .8), pan = r(); let ph = 0;
    for (let i = 0; i < len && t0 + i < n; i++) { const u = i / len, f = fa * Math.pow(3, u); ph += f / SR; const v = sn(ph) * Math.sin(Math.PI * u) * .7; L[t0 + i] += v * (1 - pan * .6); R[t0 + i] += v * (.4 + pan * .6); } }
  return post(L, R, Object.assign({ dly: .3, rev: .2 }, p));
}
function risa(p) { // risa sintética: ja ja ja
  const n = Math.floor(SR * (p.len || 1)), f0 = p.f0 || 190, sy = p.say || 'a', st = (u) => (p.robot ? Math.round(5 - u * 4) / 5 : 1 - u * .3);
  const s = vozSrc(n, (u) => f0 * st(u) * (1 + .1 * Math.sin(u * 40)), (sy + 'h' + sy + 'h' + sy).split('').map((c) => (c === 'h' ? 'e' : c)), rng(85), .5);
  for (let i = 0; i < n; i++) { const u = i / n, sil = (u * 6) % 1, g = sil < .62 ? Math.sin(Math.PI * sil / .62) : 0; s[i] = Math.tanh(s[i] * 1.6) * g * (1 - u * .4); if (p.robot) s[i] = Math.round(s[i] * 24) / 24 * .9 + s[i] * .1; }
  return post(s, s.slice(), Object.assign({ dly: .25 }, p));
}
function telefono(p) { // teléfono que suena, filtrado como bocina chica
  const n = Math.floor(SR * (p.len || 1)), L = new Float32Array(n), f0 = mf(p.root || 69), h = hp1(350), b = bp1(1400, .7); let a1 = 0, a2 = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, on = p.busy ? ((t * 2) % 1 < .5) : (t % 1) < .7; a1 += f0 / SR; a2 += f0 * 1.09 / SR; let y = p.bell ? (sn(a1 * 2) * .5 + sn(a2 * 3.1) * .3) * (.5 + .5 * Math.sign(sn(t * 20))) : (sn(a1) + sn(a2)) * .5 * (.6 + .4 * Math.sign(sn(t * 20))); y = Math.tanh(b(h(y)) * 2.2); L[i] = on ? y * Math.min(1, ((t % 1) * SR) / 80) : 0; }
  return post(L, L.slice(), Object.assign({ dly: .35 }, p));
}
function ovni(p) { // nave que pasa: theremin con fase y Doppler
  const n = Math.floor(SR * (p.len || 2)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 72); let ph = 0; const ap = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, dop = p.float ? 1 + .04 * sn(t * .7) : p.dir ? Math.pow(2, u * 1.2) : 1 + .25 * (.5 - u), f = f0 * dop * (1 + .035 * sn(t * 6.2)); ph += f / SR; let y = sn(ph) * .7 + sn(ph * 2) * .15; const c = .6 + .35 * sn(t * .45); for (let k = 0; k < 4; k++) { const z = ap[k]; const o = -c * y + z; ap[k] = y + c * o; y = o; } y = (y + sn(ph)) * .5; const pan = p.float ? .5 + .4 * sn(t * .3) : u, e = Math.min(1, i / (SR * .3), (n - i) / (SR * .4)); L[i] = y * e * (1 - pan * .7); R[i] = y * e * (.3 + pan * .7); }
  return post(L, R, Object.assign({ rev: .3 }, p));
}
function pelota(p) { // pelota que rebota cada vez más rápido
  const n = Math.floor(SR * 1.3), L = new Float32Array(n), t = p.tone || 1; let at = 0, gap = .28, amp = 1;
  while (at < 1.25 && amp > .05) { const i0 = Math.floor(at * SR), len = Math.floor(SR * .08 * (p.dec || 1)); let ph = 0; for (let i = 0; i < len && i0 + i < n; i++) { const u = i / SR, f = 110 * t * (1 + 2 * Math.exp(-u * 60)); ph += f / SR; L[i0 + i] += (sn(ph) * Math.exp(-u * 40) + (i < 30 ? (Math.random() * 2 - 1) * .5 : 0)) * amp; } at += gap; gap *= .72; amp *= .8; }
  return post(L, L.slice(), p);
}
function pato(p) { // cuac
  const n = Math.floor(SR * (p.len || .22) * (p.n || 1) * 1.3), L = new Float32Array(n), f0 = mf(p.root || 60), f1 = bp1(1000, 5), f2 = bp1(1750, 7), h = hp1(200), q = Math.floor(SR * (p.len || .22));
  for (let k = 0; k < (p.n || 1); k++) { const o = Math.floor(k * q * 1.25); let ph = 0; for (let i = 0; i < q && o + i < n; i++) { const u = i / q, f = f0 * (1.25 - .4 * u); ph += f / SR; const pu = (ph % 1) < .12 ? 1 : -.12; const y = h(f1(pu) * 1.6 + f2(pu)) * Math.sin(Math.PI * Math.min(1, u * 1.4)) ; L[o + i] = Math.tanh(y * 2); } }
  return post(L, L.slice(), Object.assign({ dly: .2 }, p));
}
function cremallera(p) { // cierre que se abre: clics que se aceleran
  const n = Math.floor(SR * .45 * (p.dec || 1)), L = new Float32Array(n), t = p.tone || 1, b = bp1(3200 * t, 3), r = rng(86); let nx = 0, rate = 50;
  for (let i = 0; i < n; i++) { if (i >= nx) { rate *= 1.07; nx = i + Math.floor(SR / rate); } const c = i - (nx - Math.floor(SR / rate)) < 40 ? (r() * 2 - 1) : 0; L[i] = b(c) * 2.5 * Math.min(1, (n - i) / 400); }
  return post(L, L.slice(), p);
}
function latigo(p) { // latigazo
  const n = Math.floor(SR * .35 * (p.dec || 1)), L = new Float32Array(n), t = p.tone || 1, r = rng(87); let b = bp1(900, 2);
  for (let i = 0; i < n; i++) { const u = i / SR; if (i % 32 === 0) b = bp1(Math.min(9000, 900 * t * Math.pow(9, Math.min(1, u / .04))), 2.5); const crack = u > .04 && u < .046 ? (r() * 2 - 1) * 3 : 0; L[i] = (b(r() * 2 - 1) * Math.exp(-Math.max(0, u - .04) * 35) * Math.min(1, u / .03) + crack) * .9; }
  return post(L, L.slice(), Object.assign({ rev: .15 }, p));
}
function cohete(p) { // despegue: ruido que sube y silbido
  const n = Math.floor(SR * (p.len || 2)), L = new Float32Array(n), R = new Float32Array(n), r = rng(88), f0 = mf(p.root || 57), lo = ladder(120, .3); let b = bp1(200, 1.5), ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n; if (i % 64 === 0) b = bp1(200 * Math.pow(20, u), 1.8); ph += f0 * Math.pow(4, u) / SR; const no = r() * 2 - 1, y = b(no) * .8 + lo.run(no) * 2.5 * (1 - u) + sn(ph) * .25 * u; const e = Math.min(1, i / (SR * .4), (n - i) / (SR * .3)) * (p.far ? 1 - u * .7 : 1); L[i] = y * e; R[i] = (b(no) * .8 + sn(ph * 1.003) * .25 * u) * e; }
  return post(L, R, p);
}
function tobogan(p) { // silbato de tobogán (dibujo animado)
  const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), f0 = mf(p.root || 79), r = rng(89), nb = bp1(f0, 6), sh = p.shape || 'updown'; let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n, c = sh === 'up' ? u : sh === 'down' ? 1 - u : Math.sin(Math.PI * u), f = f0 * Math.pow(2, (c - .5) * 1.5) * (1 + .006 * sn(i / SR * 5.5)); ph += f / SR; const y = sn(ph) * .8 + nb(r() * 2 - 1) * .4; L[i] = y * Math.min(1, i / 400, (n - i) / 800); }
  return post(L, L.slice(), Object.assign({ dly: .3 }, p));
}
function achis(p) { // estornudo: a... a... ¡CHÍS!
  const t = p.tone || 1, n1 = Math.floor(SR * .4), n = Math.floor(SR * .85), L = new Float32Array(n), a = vozSrc(n1, (u) => 230 * t * (1 + u * .5), 'aa'.split(''), rng(90), .7), r = rng(91), h = hp1(2500), b = bp1(5200, 1.4);
  for (let i = 0; i < n1; i++) L[i] = Math.tanh(a[i] * 1.4) * Math.min(1, i / 2000) * (.35 + .4 * i / n1) * (((i / n1) * 2) % 1 < .8 ? 1 : .2);
  const s0 = n1 + Math.floor(SR * .06); for (let i = s0; i < n; i++) { const u = (i - s0) / SR; L[i] = (b(h(r() * 2 - 1)) * 2.2 * Math.exp(-u * 9) + (u < .015 ? (r() * 2 - 1) : 0)) * Math.min(1, u * 400); }
  return post(L, L.slice(), Object.assign({ rev: .2 }, p));
}
BANK.glitch = pvar([['corto', .8], ['medio', 1], ['agudo', 1.3], ['loco', 1.7]]);
BANK.resorte = xvar([['boing', {}], ['largo', { len: 1.2 }], ['metálico', { ring: 1 }], ['grave', { root: 45 }], ['agudo', { root: 69 }]]);
BANK.motosierra = xvar([['arranca', {}], ['acelera', { rev: 2 }], ['ralentí', { rev: .3 }], ['grave', { root: 28 }], ['filtrada', { cut: 600 }]]);
BANK.alien = xvar([['habla', {}], ['canta', { idx: 1.5 }], ['chirrido', { chirp: 1 }], ['grave', { root: 45 }], ['agudo', { root: 72 }]]);
BANK.monstruo = xvar([['rugido', {}], ['gruñido', { len: .6 }], ['gigante', { f0: 45 }], ['robot', { ring: 60 }], ['aullido', { say: 'ou', f0: 110 }]]);
BANK.burbuja = xvar([['burbujas', {}], ['pocas', { n: 2 }], ['muchas', { n: 8 }], ['graves', { root: 57 }], ['agudas', { root: 81 }]]);
BANK.risa = xvar([['ja ja', {}], ['je je', { say: 'e' }], ['grave', { f0: 110 }], ['aguda', { f0: 320 }], ['robot', { robot: 1 }]]);
BANK.telefono = xvar([['timbre', {}], ['campanilla', { bell: 1 }], ['ocupado', { busy: 1 }], ['grave', { root: 57 }], ['agudo', { root: 81 }]]);
BANK.ovni = xvar([['pasa', {}], ['despega', { dir: 1 }], ['flota', { float: 1 }], ['grave', { root: 57 }], ['agudo', { root: 84 }]]);
BANK.pelota = pvar();
BANK.pato = xvar([['cuac', {}], ['doble', { n: 2 }], ['largo', { len: .35 }], ['grave', { root: 52 }], ['agudo', { root: 67 }]]);
BANK.cremallera = pvar();
BANK.latigo = pvar();
BANK.cohete = xvar([['despegue', {}], ['se aleja', { far: 1 }], ['rápido', { len: 1 }], ['grave', { root: 45 }], ['largo', { len: 3 }]]);
BANK.tobogan = xvar([['sube y baja', {}], ['sube', { shape: 'up' }], ['baja', { shape: 'down' }], ['grave', { root: 69 }], ['agudo', { root: 88 }]]);
BANK.achis = pvar([['chico', 1.3], ['normal', 1], ['grande', .8], ['gigante', .6]]);
/* ===== tanda 15: animales, naturaleza, ciudad y cosas de la casa (siempre con electrónica) ===== */
function vocal(p, len, f0f, vows, br, gate, dr, seed) { const n = Math.floor(SR * len), s = vozSrc(n, f0f, vows.split(''), rng(seed || 101), br); for (let i = 0; i < n; i++) { const u = i / n; s[i] = Math.tanh(s[i] * (dr || 1.6)) * (gate ? gate(u) : 1) * Math.min(1, i / 300) * Math.min(1, (n - i) / (SR * .04)); } return s; }
function ruidoF(n, seed, f0f, q, env, lo) { const L = new Float32Array(n), r = rng(seed); let b = bp1(f0f(0), q); const lp = lo ? ladder(lo, .2) : null; for (let i = 0; i < n; i++) { const u = i / n; if (i % 64 === 0) b = bp1(f0f(u), q); let y = b(r() * 2 - 1); if (lp) y = lp.run(y * 3); L[i] = y * env(u, i); } return L; }
const env1 = (a, d) => (u) => Math.min(1, u / a) * Math.max(0, 1 - Math.max(0, u - a) / d);
// --- animales ---
const lobo = (p) => { const s = vocal(p, p.len || 2.2, (u) => (p.f0 || 300) * (.75 + .45 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - .25 * u), p.say || 'ouu', .25, env1(.15, .9), 1.3, 102); return post(s, s.slice(), Object.assign({ rev: .45 }, p)); };
const gato = (p) => { const s = vocal(p, p.len || .7, (u) => mf(p.root || 76) * (.72 + .5 * Math.sin(Math.PI * u)), 'iiaau', .12, env1(.12, .85), 1.15, 103); return post(s, s.slice(), Object.assign({ dly: .25 }, p)); };
const perro = (p) => { const t = p.tone || 1, n = Math.floor(SR * .9), L = new Float32Array(n), k = p.n || 2; for (let j = 0; j < k; j++) { const s = vocal(p, .16, (u) => 260 * t * (1.2 - .5 * u), 'ao', .8, env1(.05, .95), 3, 104 + j), o = Math.floor(j * SR * .2); for (let i = 0; i < s.length && o + i < n; i++) L[o + i] += s[i]; } return post(L, L.slice(), Object.assign({ rev: .15 }, p)); };
const vaca = (p) => { const s = vocal(p, p.len || 1.4, (u) => (p.f0 || 110) * (1 + .15 * Math.sin(Math.PI * u) - .1 * u), 'muuu'.replace('m', 'u'), .35, env1(.12, .9), 1.8, 105); return post(s, s.slice(), Object.assign({ rev: .2 }, p)); };
const gallo = (p) => { const s = vocal(p, p.len || 1.3, (u) => (p.f0 || 520) * (u < .15 ? 1 : u < .3 ? 1.2 : u < .75 ? 1.35 - .1 * u : 1.1 - .6 * (u - .75)), 'iiiiuu', .3, (u) => (u % .2 < .17 || u > .3 ? 1 : .2), 2, 106); return post(s, s.slice(), Object.assign({ dly: .3, rev: .2 }, p)); };
const buho = (p) => { const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), f0 = mf(p.root || 55); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n, g = u < .25 ? Math.sin(Math.PI * u / .25) : u > .4 ? Math.sin(Math.PI * Math.min(1, (u - .4) / .6)) : 0; ph += f0 * (1 - .06 * u) / SR; L[i] = (sn(ph) * .8 + sn(ph * 2) * .12) * g * .8; } return post(L, L.slice(), Object.assign({ rev: .45, dly: .3 }, p)); };
const delfin = (p) => { const n = Math.floor(SR * .9), L = new Float32Array(n), R = new Float32Array(n), r = rng(107), t = p.tone || 1, h = hp1(2500); let ph = 0, rate = 18; for (let i = 0; i < n; i++) { const u = i / n; if (u < .5) { rate *= 1.0001; if ((i % Math.floor(SR / (rate * (1 + 3 * u)))) < 30) L[i] = h(r() * 2 - 1) * .9; } else { ph += 2600 * t * (1 + .5 * Math.sin(u * 20)) / SR; L[i] = sn(ph) * .5 * Math.sin(Math.PI * (u - .5) * 2); } R[i] = L[i]; } return post(L, R, Object.assign({ dly: .3, rev: .3 }, p)); };
const mosquito = (p) => { const n = Math.floor(SR * (p.len || 1.6)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 81); let a = 0; for (let i = 0; i < n; i++) { const t = i / SR, u = i / n, d = f0 * (1 + .03 * sn(t * 7) + .02 * sn(t * 13.1)) / SR; a += d; if (a >= 1) a -= 1; const y = (2 * a - 1 - blep(a, d)) * .35 * Math.min(1, u * 6, (1 - u) * 6), pan = .5 + .45 * sn(t * .6); L[i] = y * (1 - pan); R[i] = y * pan; } return post(L, R, p); };
const cigarra = (p) => { const n = Math.floor(SR * (p.len || 1.8)), r = rng(108), t = p.tone || 1, L = ruidoF(n, 108, () => 5200 * t, 9, (u, i) => ((i / SR * 70) % 1 < .55 ? 1 : .15) * Math.min(1, u * 5, (1 - u) * 4) * (.6 + .4 * Math.sin(u * 9))); return post(L, L.slice(), Object.assign({ dly: .2 }, p)); };
const elefante = (p) => { const s = vocal(p, p.len || 1.1, (u) => (p.f0 || 250) * (1 + 1.1 * Math.min(1, u * 5) - .25 * u) * (1 + .04 * Math.sin(u * 140)), 'ooaa', .3, env1(.05, .95), 5.5, 109); return post(s, s.slice(), Object.assign({ rev: .3 }, p)); };
const mono = (p) => { const n = Math.floor(SR * 1.1), L = new Float32Array(n), f = p.f0 || 330; for (let j = 0; j < 4; j++) { const s = vocal(p, .2, (u) => f * (j % 2 ? 1.3 : 1) * (1 + .3 * u), j % 2 ? 'ia' : 'uo', .4, env1(.2, .8), 2, 110 + j), o = Math.floor(j * SR * .24); for (let i = 0; i < s.length && o + i < n; i++) L[o + i] += s[i]; } return post(L, L.slice(), Object.assign({ dly: .25 }, p)); };
const cuervo = (p) => { const n = Math.floor(SR * .9), L = new Float32Array(n); for (let j = 0; j < (p.n || 2); j++) { const s = vocal(p, .28, (u) => (p.f0 || 620) * (1 - .3 * u), 'aa', 1.2, env1(.1, .9), 3.5, 114 + j), o = Math.floor(j * SR * .35); for (let i = 0; i < s.length && o + i < n; i++) L[o + i] += s[i]; } return post(L, L.slice(), Object.assign({ rev: .25 }, p)); };
const murcielago = (p) => { const n = Math.floor(SR * .5), L = new Float32Array(n), t = p.tone || 1; for (let j = 0; j < 5; j++) { const o = Math.floor(j * SR * .085), ln = Math.floor(SR * .02); let ph = 0; for (let i = 0; i < ln && o + i < n; i++) { const u = i / ln; ph += 9000 * t * (1 - .6 * u) / SR; L[o + i] += sn(ph) * Math.sin(Math.PI * u) * (1 - j * .15); } } return post(L, L.slice(), Object.assign({ dly: .35, rev: .25 }, p)); };
// --- naturaleza ---
const volcan = (p) => { const n = Math.floor(SR * (p.len || 2.5)), r = rng(116), lo = ladder(90, .3), L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { const u = i / n, x = r() * 2 - 1, boom = u > .35 && u < .4 ? (r() * 2 - 1) * 2 * (1 - (u - .35) / .05) : 0, y = Math.tanh(lo.run(x * 4) * 3) * (.4 + .6 * Math.min(1, u * 2)) + boom * .6; L[i] = y * Math.min(1, (1 - u) * 5); R[i] = L[i] * .95; } return post(L, R, Object.assign({ rev: .3 }, p)); };
const terremoto = (p) => { const n = Math.floor(SR * (p.len || 2)), L = new Float32Array(n), f0 = mf(p.root || 28), r = rng(117), lo = ladder(140, .4); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n; ph += f0 * (1 + .1 * sn(u * 7)) / SR; L[i] = (sn(ph) * .7 + lo.run(r() * 2 - 1) * 1.5) * (.6 + .4 * sn(u * 23)) * Math.min(1, u * 4, (1 - u) * 3); } return post(L, L.slice(), p); };
const granizo = (p) => { const n = Math.floor(SR * 1.2), L = new Float32Array(n), R = new Float32Array(n), r = rng(118), t = p.tone || 1; for (let j = 0; j < 40 * (p.dec || 1); j++) { const o = Math.floor(r() * (n - 2000)), f = (2500 + r() * 3000) * t, pan = r(), a = .3 + .7 * r(); for (let i = 0; i < 900; i++) { const v = sn(f * i / SR) * Math.exp(-i / 120) * a; L[o + i] += v * (1 - pan); R[o + i] += v * pan; } } return post(L, R, Object.assign({ rev: .2 }, p)); };
const cascada = (p) => { const n = Math.floor(SR * (p.len || 2.2)), r = rng(119), L = new Float32Array(n), R = new Float32Array(n), lo = ladder(p.cut || 1800, .1), lo2 = ladder(p.cut || 1800, .1); let b = 0; for (let i = 0; i < n; i++) { const u = i / n; b = .98 * b + .02 * (r() * 2 - 1); const e = Math.min(1, u * 3, (1 - u) * 3); L[i] = lo.run((r() * 2 - 1) * .5 + b * 4) * e; R[i] = lo2.run((r() * 2 - 1) * .5 + b * 4) * e; } return post(L, R, p); };
const hojas = (p) => { const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), r = rng(120), t = p.tone || 1, h = hp1(1500 * t); for (let i = 0; i < n; i++) { const u = i / n, crk = r() < .02 ? (r() * 2 - 1) * 2 : 0; L[i] = h((r() * 2 - 1) * .3 + crk) * (.5 + .5 * Math.sin(u * 30 + Math.sin(u * 7) * 3)) * Math.min(1, u * 8, (1 - u) * 4); } return post(L, L.slice(), p); };
const cueva = (p) => { const n = Math.floor(SR * 1.5), L = new Float32Array(n), f0 = mf(p.root || 76); let ph = 0; for (let i = 0; i < SR * .12; i++) { const u = i / (SR * .12); ph += f0 * (1 + 1.5 * Math.exp(-u * 8)) / SR; L[i] = sn(ph) * Math.exp(-u * 5); } return post(L, L.slice(), Object.assign({ rev: .8, dly: .5, fb: .6 }, p)); };
const geiser = (p) => { const n = Math.floor(SR * (p.len || 1.8)), L = ruidoF(n, 121, (u) => 900 + 5000 * Math.min(1, u * 2), 1.2, (u) => (u < .1 ? u * 3 : Math.min(1, u * 2)) * Math.min(1, (1 - u) * 2.5)); return post(L, L.slice(), Object.assign({ rev: .25 }, p)); };
// --- ciudad ---
const claxon = (p) => { const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), f0 = mf(p.root || 64), b = bp1(1100, 1.5); let a = 0, c = 0; for (let i = 0; i < n; i++) { a += f0 / SR; c += f0 * 1.26 / SR; const y = Math.tanh(((a % 1) < .5 ? 1 : -1) * .5 + ((c % 1) < .5 ? 1 : -1) * .5) ; L[i] = Math.tanh(b(y) * 3) * Math.min(1, i / 200, (n - i) / 600) * (p.n === 2 && i > n * .45 && i < n * .55 ? 0 : 1); } return post(L, L.slice(), Object.assign({ dly: .3 }, p)); };
const tren = (p) => { const n = Math.floor(SR * STEP * 8), L = new Float32Array(n), t = p.tone || 1, r = rng(122); const gol = [0, .125, .5, .625]; for (const g of gol) { const o = Math.floor(g * n); for (let i = 0; i < 2500 && o + i < n; i++) L[o + i] += (sn(140 * t * i / SR) * Math.exp(-i / 500) + (r() * 2 - 1) * Math.exp(-i / 150) * .6) * .8; } for (let i = 0; i < n; i++) L[i] += (r() * 2 - 1) * .05; return post(L, L.slice(), Object.assign({ dec: 1 }, p)); };
const obra = (p) => { const n = Math.floor(SR * .7 * (p.dec || 1)), L = new Float32Array(n), t = p.tone || 1, r = rng(123); for (let i = 0; i < n; i++) { const ph = (i / SR * 22) % 1; L[i] = ph < .3 ? (sn(170 * t * i / SR) * .6 + (r() * 2 - 1) * .5) * Math.exp(-ph * 12) : 0; } return post(L, L.slice(), p); };
const puerta = (p) => { const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), f0 = mf(p.root || 45), b = bp1(900, 6); let a = 0; for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + .8 * Math.sin(u * 3) + .2 * Math.sin(u * 17)); a += f / SR; const pul = (a % 1) < .05 ? 1 : 0; L[i] = Math.tanh(b(pul) * 6) * Math.min(1, u * 10, (1 - u) * 4); } return post(L, L.slice(), Object.assign({ rev: .25 }, p)); };
const skate = (p) => { const n = Math.floor(SR * 1.1), L = new Float32Array(n), r = rng(124), lo = ladder(500, .2), t = p.tone || 1; for (let i = 0; i < n; i++) { const u = i / n; let y = lo.run(r() * 2 - 1) * .8 * (u < .7 ? 1 : 0) * (1 + .3 * sn(u * 40)); if (u > .7 && u < .72) y += sn(300 * t * i / SR) * 1.5 * Math.exp(-(u - .7) * 300) + (r() * 2 - 1); if (u > .88) y += sn(120 * t * i / SR) * Math.exp(-(u - .88) * 60) * (u < .95 ? 1.4 : 0); L[i] = y; } return post(L, L.slice(), p); };
const monedas = (p) => { const n = Math.floor(SR * .9), L = new Float32Array(n), R = new Float32Array(n), r = rng(125), t = p.tone || 1; for (let j = 0; j < 7; j++) { const o = Math.floor((j * .09 + r() * .05) * SR), f = (3200 + r() * 1800) * t, pan = r(); for (let i = 0; i < SR * .25 && o + i < n; i++) { const v = (sn(f * i / SR) + .5 * sn(f * 2.7 * i / SR)) * Math.exp(-i / (SR * .06)) * .5; L[o + i] += v * (1 - pan); R[o + i] += v * pan; } } return post(L, R, Object.assign({ rev: .15 }, p)); };
const spray = (p) => { const n = Math.floor(SR * (p.len || .9)), L = ruidoF(n, 126, () => 7000 * (p.tone || 1), 1.5, (u) => Math.min(1, u * 30) * Math.min(1, (1 - u) * 8) * (u < .08 ? 1.5 : 1)); return post(L, L.slice(), p); };
// --- cosas de la casa ---
const plastico = (p) => { const n = Math.floor(SR * .8), L = new Float32Array(n), r = rng(127), t = p.tone || 1, h = hp1(800); for (let j = 0; j < (p.n || 5); j++) { const o = Math.floor((j * .14 + r() * .05) * SR); for (let i = 0; i < 1200 && o + i < n; i++) L[o + i] += h((r() * 2 - 1) * Math.exp(-i / 90) + sn(1800 * t * i / SR) * Math.exp(-i / 200) * .5); } return post(L, L.slice(), p); };
const globo = (p) => { const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), f0 = mf(p.root || 60), b = bp1(1400, 3); let a = 0; for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + .4 * Math.sin(u * 9) * Math.sin(u * 3)); a += f / SR; const st = (a % 1) < .15 ? 1 : 0; L[i] = Math.tanh(b(st) * 5) * Math.min(1, u * 15, (1 - u) * 5); } return post(L, L.slice(), Object.assign({ dly: .25 }, p)); };
const tenedor = (p) => parciales(p, mf(p.root || 81), [[1, 1, 2.5], [6.27, .15, .2]], { len: 2.2, click: .3, seed: 128, wid: 1 });
const regla = (p) => { const n = Math.floor(SR * (p.len || 1)), L = new Float32Array(n), f0 = mf(p.root || 45), r = rng(129); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + 1.2 * Math.exp(-u * 6)); ph += f / SR; const y = (sn(ph) + .5 * ((ph % 1) < .5 ? 1 : -1)) * Math.exp(-u * 4) + (i < 300 ? (r() * 2 - 1) * .5 : 0); L[i] = Math.tanh(y * 1.5) * (1 - .5 * ((i / SR * f * .5) % 1 < .5 ? 0 : 1) * Math.exp(-u * 3)); } return post(L, L.slice(), p); };
const liga = (p) => { const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), f0 = mf(p.root || 52); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n, f = f0 * (1 + .3 * Math.exp(-u * 10)) * (1 + .02 * sn(u * 40)); ph += f / SR; L[i] = (sn(ph) + .3 * sn(ph * 2.01)) * Math.exp(-u * 5) * Math.min(1, i / 40); } return post(L, L.slice(), Object.assign({ dly: .25 }, p)); };
const copa = (p) => { const n = Math.floor(SR * (p.len || 2.4)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 76); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n; ph += f0 * (1 + .004 * sn(u * 9)) / SR; const y = (sn(ph) + .12 * sn(ph * 2.3)) * Math.min(1, u * 2.5) * Math.min(1, (1 - u) * 3) * (.85 + .15 * sn(u * 5.3)); L[i] = y; R[i] = y * (.9 + .1 * sn(u * 3.1)); } return post(L, R, Object.assign({ rev: .3 }, p)); };
const botella = (p) => { const n = Math.floor(SR * (p.len || 1)), L = new Float32Array(n), f0 = mf(p.root || 62), r = rng(130), nb = bp1(f0, 25); let ph = 0; for (let i = 0; i < n; i++) { const u = i / n; ph += f0 / SR; L[i] = (sn(ph) * .6 + nb(r() * 2 - 1) * 1.6) * Math.min(1, u * 6) * Math.min(1, (1 - u) * 5); } return post(L, L.slice(), Object.assign({ rev: .2 }, p)); };
const corcho = (p) => { const n = Math.floor(SR * .5), L = new Float32Array(n), r = rng(131), t = p.tone || 1; let ph = 0; for (let i = 0; i < n; i++) { const u = i / SR; ph += 600 * t * (1 + 2 * Math.exp(-u * 60)) / SR; L[i] = (sn(ph) * Math.exp(-u * 30) + (r() * 2 - 1) * Math.exp(-u * 300) + (u > .08 ? (r() * 2 - 1) * .15 * Math.exp(-(u - .08) * 8) : 0)) * .9; } return post(L, L.slice(), p); };
BANK.lobo = xvar([['aullido', {}], ['corto', { len: 1.2 }], ['grave', { f0: 200 }], ['agudo', { f0: 420 }], ['triste', { say: 'uuo' }]]);
BANK.gato = xvar([['miau', {}], ['largo', { len: 1.1 }], ['grave', { root: 57 }], ['agudo', { root: 76 }], ['cortito', { len: .3 }]]);
BANK.perro = pvar([['grande', .7], ['mediano', 1], ['chico', 1.4], ['chihuahua', 1.9]]);
BANK.vaca = xvar([['muu', {}], ['largo', { len: 2.2 }], ['grave', { f0: 80 }], ['ternero', { f0: 170 }], ['corto', { len: .7 }]]);
BANK.gallo = xvar([['kikirikí', {}], ['largo', { len: 1.8 }], ['grave', { f0: 380 }], ['agudo', { f0: 700 }], ['corto', { len: .8 }]]);
BANK.buho = xvar([['uh-uuh', {}], ['largo', { len: 2 }], ['grave', { root: 48 }], ['agudo', { root: 62 }], ['corto', { len: .7 }]]);
BANK.delfin = pvar([['grave', .7], ['medio', 1], ['agudo', 1.3], ['bebé', 1.7]]);
BANK.mosquito = xvar([['zumbido', {}], ['corto', { len: .7 }], ['largo', { len: 2.6 }], ['grave', { root: 69 }], ['agudo', { root: 88 }]]);
BANK.cigarra = pvar([['grave', .7], ['media', 1], ['aguda', 1.25], ['loca', 1.5]]);
BANK.elefante = xvar([['trompeta', {}], ['larga', { len: 1.6 }], ['grave', { f0: 300 }], ['bebé', { f0: 650 }], ['corta', { len: .5 }]]);
BANK.mono = xvar([['uh-ah', {}], ['grave', { f0: 220 }], ['agudo', { f0: 480 }], ['loco', { f0: 600 }], ['bajo', { f0: 160 }]]);
BANK.cuervo = xvar([['cra-cra', {}], ['uno', { n: 1 }], ['tres', { n: 3 }], ['grave', { f0: 420 }], ['agudo', { f0: 850 }]]);
BANK.murcielago = pvar([['grave', .7], ['medio', 1], ['agudo', 1.25], ['ultra', 1.5]]);
BANK.volcan = xvar([['erupción', {}], ['larga', { len: 3.5 }], ['corta', { len: 1.4 }], ['dormido', { len: 3 }], ['furia', { len: 2 }]]);
BANK.terremoto = xvar([['temblor', {}], ['largo', { len: 3.2 }], ['corto', { len: 1.1 }], ['profundo', { root: 24 }], ['medio', { root: 33 }]]);
BANK.granizo = pvar([['grueso', .75], ['medio', 1], ['fino', 1.3], ['hielo', 1.6]]);
BANK.cascada = xvar([['cascada', {}], ['lejana', { cut: 700 }], ['cerca', { cut: 4200 }], ['larga', { len: 3.4 }], ['corta', { len: 1.2 }]]);
BANK.hojas = pvar([['secas', 1], ['muchas', .8], ['finas', 1.4], ['crujientes', 1.8]]);
BANK.cueva = xvar([['gota', {}], ['profunda', { root: 64 }], ['aguda', { root: 88 }], ['lejana', { root: 72 }], ['cristal', { root: 93 }]]);
BANK.geiser = xvar([['chorro', {}], ['largo', { len: 3 }], ['corto', { len: 1 }], ['silbido', { len: 2.4 }], ['pequeño', { len: .7 }]]);
BANK.claxon = xvar([['pito', {}], ['doble', { n: 2 }], ['largo', { len: 1 }], ['grave', { root: 55 }], ['agudo', { root: 72 }]]);
BANK.tren = pvar([['grave', .75], ['medio', 1], ['agudo', 1.3], ['juguete', 1.8]]);
BANK.obra = pvar([['grave', .75], ['medio', 1], ['agudo', 1.3], ['taladro', 1.7]]);
BANK.puerta = xvar([['rechina', {}], ['larga', { len: 2 }], ['corta', { len: .6 }], ['grave', { root: 38 }], ['aguda', { root: 57 }]]);
BANK.skate = pvar([['grave', .75], ['medio', 1], ['agudo', 1.3], ['mini', 1.6]]);
BANK.monedas = pvar([['grandes', .75], ['medianas', 1], ['chicas', 1.25], ['muchas', 1.5]]);
BANK.spray = pvar([['grueso', .6], ['medio', 1], ['fino', 1.4], ['silbido', 1.8]]);
BANK.plastico = pvar([['grande', .75], ['medio', 1], ['chico', 1.3], ['mini', 1.7]]);
BANK.globo = xvar([['frotado', {}], ['largo', { len: 1.4 }], ['corto', { len: .4 }], ['grave', { root: 48 }], ['agudo', { root: 72 }]]);
BANK.tenedor = xvar([['diapasón', {}], ['largo', { len: 3.5 }], ['corto', { len: .9 }], ['grave', { root: 69 }], ['agudo', { root: 93 }]]);
BANK.regla = xvar([['mesa', {}], ['larga', { len: 1.6 }], ['corta', { len: .5 }], ['grave', { root: 36 }], ['aguda', { root: 57 }]]);
BANK.liga = xvar([['estirada', {}], ['larga', { len: 1.2 }], ['corta', { len: .35 }], ['grave', { root: 40 }], ['aguda', { root: 64 }]]);
BANK.copa = xvar([['canta', {}], ['larga', { len: 3.5 }], ['corta', { len: 1.2 }], ['grave', { root: 64 }], ['aguda', { root: 88 }]]);
BANK.botella = xvar([['soplo', {}], ['larga', { len: 1.6 }], ['corta', { len: .5 }], ['grave', { root: 50 }], ['aguda', { root: 74 }]]);
BANK.corcho = pvar([['champán', .8], ['vino', 1], ['chico', 1.3], ['mini', 1.7]]);
/* ===== tanda ESTILOS: instrumentos y gestos de voz que se reconocen por cómo se tocan (sin imitar a nadie) ===== */
function gtrLead(p, f0, o) { // guitarra con distorsión: ataque, bend, vibrato, wah
  const n = Math.floor(SR * (p.len || o.len || 1)), L = new Float32Array(n), R = new Float32Array(n), lp = ladder(o.cut || 3200, .25), h = hp1(110), w = o.wah ? bp1(800, 3) : null; let a = 0, b = 0, wb = w;
  for (let i = 0; i < n; i++) { const t = i / SR, bend = o.bend ? Math.pow(2, -o.bend * Math.exp(-t / .07) / 12) : 1, vib = 1 + (o.vib || 0) * Math.sin(2 * Math.PI * (o.vr || 5.5) * t) * Math.min(1, Math.max(0, (t - .18) / .3)), f = f0 * bend * vib; a += f / SR; b += f * 1.004 / SR; let x = (2 * (a % 1) - 1) + .6 * (2 * (b % 1) - 1) + (o.oct ? .5 * Math.sin(2 * Math.PI * a * 2) : 0);
    x = Math.tanh(x * (o.dist || 6)); if (w && i % 32 === 0) wb = bp1(500 + 1800 * (.5 + .5 * Math.sin(2 * Math.PI * (o.wr || 2.5) * t)), 3.5); let y = lp.run(h(x)) * .5; if (wb) y = y * .4 + wb(y) * 1.6; const e = Math.min(1, t / (o.att || .005)) * Math.exp(-t / (o.dec || 3)) * Math.min(1, (n - i) / (SR * .06)); L[i] = y * e; R[i] = y * e * .95; }
  return post(L, R, Object.assign({ dly: o.dly || 0, rev: o.rev || .15 }, p)); }
const llorona = (p) => gtrLead(p, mf(p.root || 64), { bend: 2, vib: .012, vr: 5.8, dist: 7, cut: 2800, wah: p.wah, dec: 4, len: 1.6, dly: .3, rev: .3 });
const surf = (p) => { const n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), R = new Float32Array(n), r = rng(201), f0 = mf(p.root || 64); for (let k = 0; k < 4; k++) cuerda(n, f0 * (1 + k * .0015), Math.floor(k * SR * STEP * .5), .5, .9985, { lp: .3, bright: 1 }, [L, R], k % 2, r); for (let i = 0; i < n; i++) { const tr = .65 + .35 * Math.sin(2 * Math.PI * 7 * i / SR); L[i] *= tr; R[i] *= tr; } return post(L, R, Object.assign({ rev: .5, dly: .2 }, p)); };
function powerchord(p) { const n = Math.floor(SR * (p.len || .8)), L = new Float32Array(n), f0 = mf(p.root || 40), lp = ladder(2600, .2), h = hp1(90); let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { const t = i / SR; a += f0 / SR; b += f0 * 1.4983 / SR; c += f0 * 2 / SR; const x = Math.tanh(((2 * (a % 1) - 1) + (2 * (b % 1) - 1) + .6 * (2 * (c % 1) - 1)) * (p.mute ? 4 : 8)); L[i] = lp.run(h(x)) * .55 * Math.min(1, t / .004) * (p.mute ? Math.exp(-t / .07) : Math.exp(-t / 2.5)) * Math.min(1, (n - i) / 600); } return post(L, L.slice(), Object.assign({ rev: .12 }, p)); }
const palmmute = (p) => powerchord(Object.assign({}, p, { mute: 1, len: p.len || .25, root: p.root || 40 }));
function funkgtr(p) { const n = Math.floor(SR * STEP * 4), L = new Float32Array(n), R = new Float32Array(n), r = rng(202), f0 = mf(p.root || 57), ch = [0, 3, 7, 10]; const pat = p.pat || [1, .4, .8, .4]; for (let s = 0; s < 4; s++) { const o = Math.floor(s * SR * STEP), amp = pat[s]; for (const q of ch) cuerda(Math.min(n, o + Math.floor(SR * STEP * (amp > .5 ? .9 : .25))), f0 * Math.pow(2, q / 12), o, .22 * amp, amp > .5 ? .995 : .97, { lp: .2, bright: 1 }, [L, R], q % 2, r); } const w = bp1(1400, 1.8); for (let i = 0; i < n; i++) { L[i] = L[i] * .5 + w(L[i]) * (p.wah ? 2 : .6); R[i] = R[i] * .5 + L[i] * .3; } return post(L, R, p); }
function skank(p) { const n = Math.floor(SR * .25), L = new Float32Array(n), R = new Float32Array(n), r = rng(203), f0 = mf(p.root || 57); for (const q of [0, 3, 7, 12]) cuerda(n, f0 * Math.pow(2, q / 12), Math.floor(q * 12), .25, .96, { lp: .15, bright: 1 }, [L, R], q % 2, r); const h = hp1(500); for (let i = 0; i < n; i++) { const e = Math.exp(-i / (SR * .05)); L[i] = h(L[i]) * e; R[i] = L[i] * .9; } return post(L, R, Object.assign({ dly: .35, ds: 3 }, p)); }
function slap(p) { const n = Math.floor(SR * (p.len || .5)), L = new Float32Array(n), t0 = p.tone || 1, f0 = 55 * t0 * (p.pop ? 2 : 1), r = rng(204), lp = ladder(p.pop ? 4200 : 2200, .3); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 * (1 + .05 * Math.exp(-t / .02)) / SR; const x = Math.tanh((Math.sin(2 * Math.PI * ph) + .5 * Math.sin(4 * Math.PI * ph) + (p.pop ? .4 * Math.sin(6 * Math.PI * ph) : 0)) * 2.2) + (t < .004 ? (r() * 2 - 1) * (p.pop ? 1.5 : 1) : 0); L[i] = lp.run(x) * Math.exp(-t / (p.pop ? .12 : .35) / (p.dec || 1)); } return post(L, L.slice(), p); }
function bajo80(p) { const n = Math.floor(SR * STEP * 2), L = new Float32Array(n), f0 = mf(p.root || 33), lp = ladder(900, .45); let a = 0; for (let i = 0; i < n; i++) { const t = i / SR, oc = (i / (SR * STEP)) % 1 < .5 ? 1 : 2, d = f0 * oc / SR; a += d; if (a >= 1) a -= 1; if (i % 32 === 0) lp.set(300 + 1600 * Math.exp(-((i / (SR * STEP * .5)) % 1) * 4) * (p.cut || 1)); L[i] = Math.tanh(lp.run(2 * a - 1 - blep(a, d)) * 1.6) * Math.min(1, (n - i) / 400); } return post(L, L.slice(), p); }
function fretless(p) { const n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), f0 = mf(p.root || 40), lp = ladder(700, .55); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR, sl = Math.pow(2, -1 * Math.exp(-t / .09) / 12), f = f0 * sl * (1 + .006 * Math.sin(2 * Math.PI * 5 * t)); ph += f / SR; if (i % 32 === 0) lp.set(350 + 900 * Math.exp(-t / .25)); L[i] = lp.run(Math.tanh((2 * (ph % 1) - 1) * 1.5)) * Math.min(1, t / .01) * Math.exp(-t / 1.4); } return post(L, L.slice(), p); }
function dub(p) { const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), f0 = mf(p.root || 31); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += f0 / SR; L[i] = (Math.sin(2 * Math.PI * ph) + .15 * Math.sin(4 * Math.PI * ph)) * Math.min(1, t / .012) * Math.exp(-t / 1.2) * Math.min(1, (n - i) / 800); } return post(L, L.slice(), p); }
function honky(p) { const n = Math.floor(SR * (p.len || 1.2)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 60), ints = p.ints || [0, 4, 7]; for (const q of ints) { const f = f0 * Math.pow(2, q / 12); for (const [dt, side] of [[1, 0], [1.006, 1], [.995, 0]]) { let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; ph += f * dt / SR; const v = (Math.sin(2 * Math.PI * ph) + .4 * Math.sin(4 * Math.PI * ph) + .2 * Math.sin(6 * Math.PI * ph)) * Math.exp(-t / .9) * Math.min(1, t / .002) * .12; if (side) R[i] += v; else L[i] += v; } } } return post(L, R, Object.assign({ rev: .2 }, p)); }
function rhodes(p) { const n = Math.floor(SR * (p.len || 1.6)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 57), ints = p.ints || [0, 3, 7, 10]; for (const q of ints) { const f = f0 * Math.pow(2, q / 12); let ph = 0, pm = 0; for (let i = 0; i < n; i++) { const t = i / SR; pm += f * 14 / SR; ph += f / SR; const v = Math.sin(2 * Math.PI * ph + 1.3 * Math.exp(-t / .03) * Math.sin(2 * Math.PI * pm)) * Math.exp(-t / 1.5) * Math.min(1, t / .002) * .2, tr = .5 + .5 * Math.sin(2 * Math.PI * 4.5 * t); L[i] += v * (.4 + .6 * tr); R[i] += v * (1 - .6 * tr); } } return post(L, R, Object.assign({ dly: .2 }, p)); }
function vientoLead(p, f0, o) { const n = Math.floor(SR * (p.len || o.len || .8)), L = new Float32Array(n), r = rng(o.seed || 205), lp = ladder(o.cut, .2), nb = bp1(f0 * 3, 3); let a = 0; for (let i = 0; i < n; i++) { const t = i / SR, sc = 1 - (o.scoop || 0) * Math.exp(-t / .06), vib = 1 + (o.vib || 0) * Math.sin(2 * Math.PI * (o.vr || 5.5) * t) * Math.min(1, Math.max(0, (t - .15) / .25)), d = f0 * sc * vib / SR; a += d; if (a >= 1) a -= 1; if (i % 32 === 0) lp.set(o.cut * (.4 + .6 * Math.min(1, t / .05))); let x = (2 * a - 1 - blep(a, d)); x = Math.tanh(x * (o.dr || 1.5)) + (o.growl || 0) * nb(r() * 2 - 1) * (1 + Math.sin(2 * Math.PI * 30 * t)); L[i] = lp.run(x) * Math.min(1, t / (o.att || .02)) * Math.min(1, (n - i) / (SR * .06)) * .7; } return post(L, L.slice(), Object.assign({ rev: .2, dly: o.dly || 0 }, p)); }
const saxo = (p) => vientoLead(p, mf(p.root || 62), { cut: 2400, scoop: .06, vib: .01, growl: .5, dr: 2.5, len: .9 });
const trompeta = (p) => vientoLead(p, mf(p.root || 69), { cut: 3800, scoop: .03, vib: .018, vr: 6.5, dr: 3, att: .015, len: .9, dly: .25 });
const metales = (p) => { const n = Math.floor(SR * (p.len || .3)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 60), lp = ladder(3000, .2); const fs = (p.ints || [0, 4, 7, 12]).map((q) => f0 * Math.pow(2, q / 12)), ph = fs.map(() => 0); for (let i = 0; i < n; i++) { const t = i / SR; let x = 0; fs.forEach((f, k) => { ph[k] += f * (1 + .003 * k) / SR; x += 2 * (ph[k] % 1) - 1; }); if (i % 32 === 0) lp.set(800 + 3200 * Math.exp(-t / .08)); const y = lp.run(Math.tanh(x * .8)) * .5 * Math.min(1, t / .01) * Math.exp(-t / .25); L[i] = y; R[i] = y * .92; } return post(L, R, Object.assign({ rev: .2 }, p)); };
const armonica = (p) => { const n = Math.floor(SR * (p.len || .9)), L = new Float32Array(n), f0 = mf(p.root || 67), b1 = bp1(f0 * 2, 2), b2 = bp1(f0 * 4, 3); let a = 0; for (let i = 0; i < n; i++) { const t = i / SR, bend = Math.pow(2, -1.5 * Math.exp(-t / .12) / 12), f = f0 * bend * (1 + .015 * Math.sin(2 * Math.PI * 6 * t) * Math.min(1, t / .3)); a += f / SR; const pul = (a % 1) < .3 ? 1 : -.4, y = b1(pul) * 1.2 + b2(pul) * .8; L[i] = Math.tanh(y * 1.5) * Math.min(1, t / .03) * Math.min(1, (n - i) / (SR * .05)) * .7; } return post(L, L.slice(), Object.assign({ rev: .2 }, p)); };
function talkbox(p) { const n = Math.floor(SR * (p.len || .7)), L = new Float32Array(n), f0 = mf(p.root || 57), vs = (p.say || 'uoa').split(''); let a = 0; let f1 = bp1(400, 7), f2 = bp1(900, 8), last = ''; for (let i = 0; i < n; i++) { const u = i / n, k = Math.min(vs.length - 1, Math.floor(u * vs.length)), w = VOW[vs[k]] || VOW.a; if (vs[k] !== last) { last = vs[k]; f1 = bp1(w[0], 7); f2 = bp1(w[1], 8); } const d = f0 * (1 + .01 * Math.sin(2 * Math.PI * 5 * i / SR)) / SR; a += d; if (a >= 1) a -= 1; const x = 2 * a - 1 - blep(a, d); L[i] = Math.tanh((f1(x) * 1.6 + f2(x)) * 1.5) * Math.min(1, i / 300, (n - i) / 600) * .7; } return post(L, L.slice(), Object.assign({ dly: .25 }, p)); }
function gfunk(p) { const n = Math.floor(SR * (p.len || 1.1)), L = new Float32Array(n), R = new Float32Array(n), f0 = mf(p.root || 76); let ph = 0, fc = f0 * Math.pow(2, -5 / 12); for (let i = 0; i < n; i++) { const t = i / SR; fc += (f0 - fc) * .0009; ph += fc * (1 + .02 * Math.sin(2 * Math.PI * 6 * t) * Math.min(1, t / .4)) / SR; const v = (Math.sin(2 * Math.PI * ph) + .25 * Math.sin(6 * Math.PI * ph)) * .5 * Math.min(1, t / .02) * Math.min(1, (n - i) / (SR * .08)); L[i] = v; R[i] = v * .9; } return post(L, R, Object.assign({ dly: .3, rev: .2 }, p)); }
// --- gestos de voz ---
const vozji = (p) => { const s = vocal(p, .32, (u) => (p.f0 || 520) * (1 + .5 * Math.exp(-u * 10) - .2 * u), 'iii', .45, (u) => (u < .1 ? 1 : Math.exp(-(u - .1) * 4)), 2.4, 206); for (let i = 0; i < Math.floor(SR * .04); i++) s[s.length - 1 - i] *= 1; return post(s, s.slice(), Object.assign({ dly: .25, rev: .2 }, p)); };
const vozgrito = (p) => { const s = vocal(p, p.len || 1.3, (u) => (p.f0 || 330) * (1 + .12 * Math.min(1, u * 3) + .02 * Math.sin(u * 60)), 'eeaa', .7, (u) => Math.min(1, u * 6) * (u > .85 ? (1 - u) / .15 : 1), 3.5, 207); return post(s, s.slice(), Object.assign({ rev: .35 }, p)); };
const vozopera = (p) => { const s = vocal(p, p.len || 1.6, (u) => (p.f0 || 290) * (1 + .4 * Math.min(1, u * 2)) * (1 + .03 * Math.sin(u * 2 * Math.PI * 9)), 'aaao', .15, (u) => Math.min(1, u * 4) * Math.min(1, (1 - u) * 5), 1.6, 208); return post(s, s.slice(), Object.assign({ rev: .45 }, p)); };
const vozulula = (p) => { const s = vocal(p, p.len || 1.1, (u) => (p.f0 || 690) * (1 + .03 * Math.sin(u * 70)), 'aiaiaiaiaiaiaiaiai', .15, (u) => Math.min(1, u * 8) * Math.min(1, (1 - u) * 5) * (.35 + .65 * (Math.sin(2 * Math.PI * u * 13) > -.2 ? 1 : 0)), 1.4, 209); return post(s, s.slice(), Object.assign({ dly: .3, rev: .3 }, p)); };
const vozlamento = (p) => { const s = vocal(p, p.len || 1.8, (u) => (p.f0 || 240) * (1.1 - .25 * u) * (1 + .04 * Math.sin(u * 2 * Math.PI * 7)), 'aaayy'.replace(/y/g, 'i'), .35, (u) => Math.min(1, u * 5) * Math.min(1, (1 - u) * 3), 1.8, 210); return post(s, s.slice(), Object.assign({ rev: .4, dly: .25 }, p)); };
const vozscat = (p) => { const n = Math.floor(SR * STEP * 6), L = new Float32Array(n), sy = ['du', 'bi', 'du', 'ba'], fs = [1, 1.25, 1.5, 1.12]; for (let k = 0; k < 4; k++) { const s = vocal(p, STEP * 1.3, (u) => (p.f0 || 220) * fs[k], sy[k].replace('d', 'u').replace('b', 'u'), .25, (u) => Math.sin(Math.PI * Math.min(1, u * 1.2)), 1.8, 211 + k), o = Math.floor(k * SR * STEP * 1.5); for (let i = 0; i < s.length && o + i < n; i++) L[o + i] += s[i]; } return post(L, L.slice(), Object.assign({ dly: .25 }, p)); };
const vozcoro = (p) => { const n = Math.floor(SR * (p.len || 1.4)), L = new Float32Array(n), R = new Float32Array(n), f0 = p.f0 || 196; for (const [q, sd] of [[1, 0], [1.26, 1], [1.5, 0]]) { const s = vocal(p, p.len || 1.4, (u) => f0 * q * (1 + .008 * Math.sin(u * 40 + q)), 'oooo', .2, (u) => Math.min(1, u * 3) * Math.min(1, (1 - u) * 3), 1.3, 215 + q * 10); for (let i = 0; i < n; i++) { if (sd) R[i] += s[i] * .35; else L[i] += s[i] * .35; } } return post(L, R, Object.assign({ rev: .45 }, p)); };
const vozyeah = (p) => { const s = vocal(p, .85, (u) => (p.f0 || 205) * (1.12 - .3 * u) * (1 + .012 * Math.sin(u * 38)), 'ieaa', .22, (u) => Math.min(1, u * 6) * Math.min(1, (1 - u) * 2.5), 1.15, 220); return post(s, s.slice(), Object.assign({ dly: .45, rev: .3 }, p)); }; // cantado y limpio, con vibrato: ya no es un grito
BANK.llorona = xvar([['llora', {}], ['con wah', { wah: 1 }], ['larga', { len: 2.6 }], ['grave', { root: 57 }], ['aguda', { root: 71 }]]);
BANK.surf = xvar([['trémolo', {}], ['larga', { len: 1.5 }], ['corta', { len: .5 }], ['grave', { root: 52 }], ['aguda', { root: 71 }]]);
BANK.powerchord = xvar([['abierto', {}], ['largo', { len: 1.6 }], ['corto', { len: .35 }], ['grave', { root: 35 }], ['agudo', { root: 47 }]]);
BANK.palmmute = pvar([['grave', .8], ['medio', 1], ['agudo', 1.2], ['seco', 1.05]]);
BANK.funkgtr = xvar([['rasgueo', {}], ['con wah', { wah: 1 }], ['corto', { pat: [1, .3, 0, .3] }], ['grave', { root: 52 }], ['agudo', { root: 64 }]]);
BANK.skank = xvar([['contratiempo', {}], ['grave', { root: 52 }], ['agudo', { root: 64 }], ['brillante', { root: 60 }], ['oscuro', { root: 55 }]]);
BANK.slap = pvar([['golpe', .8], ['golpe agudo', 1], ['pop', 1.2], ['pop agudo', 1.5]]);
BANK.slap.forEach((v, i) => { if (i >= 10) v[1].pop = 1; });
BANK.bajo80 = xvar([['octavas', {}], ['brillante', { cut: 1.6 }], ['oscuro', { cut: .6 }], ['grave', { root: 28 }], ['agudo', { root: 40 }]]);
BANK.fretless = xvar([['desliza', {}], ['largo', { len: 1.6 }], ['corto', { len: .45 }], ['grave', { root: 33 }], ['agudo', { root: 45 }]]);
BANK.dub = xvar([['redondo', {}], ['largo', { len: 1.3 }], ['corto', { len: .35 }], ['profundo', { root: 26 }], ['medio', { root: 36 }]]);
BANK.honky = xvar([['mayor', {}], ['menor', { ints: [0, 3, 7] }], ['séptima', { ints: [0, 4, 7, 10] }], ['grave', { root: 52 }], ['agudo', { root: 67 }]]);
BANK.rhodes = xvar([['menor 7', {}], ['mayor 7', { ints: [0, 4, 7, 11] }], ['novena', { ints: [0, 3, 7, 14] }], ['grave', { root: 50 }], ['agudo', { root: 64 }]]);
BANK.saxo = xvar([['ronco', {}], ['largo', { len: 1.5 }], ['corto', { len: .35 }], ['grave', { root: 55 }], ['agudo', { root: 69 }]]);
BANK.trompeta = xvar([['brillante', {}], ['larga', { len: 1.5 }], ['corta', { len: .35 }], ['grave', { root: 62 }], ['aguda', { root: 76 }]]);
BANK.metales = xvar([['golpe', {}], ['largo', { len: .7 }], ['menor', { ints: [0, 3, 7, 12] }], ['grave', { root: 53 }], ['agudo', { root: 67 }]]);
BANK.armonica = xvar([['blues', {}], ['larga', { len: 1.5 }], ['corta', { len: .4 }], ['grave', { root: 60 }], ['aguda', { root: 74 }]]);
BANK.talkbox = xvar([['wa-u', {}], ['ie-a', { say: 'iea' }], ['largo', { len: 1.3 }], ['grave', { root: 50 }], ['agudo', { root: 64 }]]);
BANK.gfunk = xvar([['silbido', {}], ['largo', { len: 1.8 }], ['corto', { len: .5 }], ['grave', { root: 69 }], ['agudo', { root: 83 }]]);
for (const [ty, rt, it] of [['honky', 60, [0, 4, 7]], ['rhodes', 57, [0, 3, 7, 10]], ['metales', 60, [0, 4, 7, 12]]]) for (const v of BANK[ty]) { if (v[1].root == null) v[1].root = rt; if (!v[1].ints) v[1].ints = it.slice(); }
BANK.vozji = xvar([['¡ji!', {}], ['grave', { f0: 400 }], ['agudo', { f0: 680 }], ['muy agudo', { f0: 820 }], ['bajo', { f0: 330 }]]);
BANK.vozgrito = xvar([['grito', {}], ['largo', { len: 2.2 }], ['corto', { len: .6 }], ['grave', { f0: 240 }], ['agudo', { f0: 440 }]]);
BANK.vozopera = xvar([['sube', {}], ['larga', { len: 2.6 }], ['corta', { len: .8 }], ['grave', { f0: 220 }], ['aguda', { f0: 370 }]]);
BANK.vozulula = xvar([['ay-ay', {}], ['larga', { len: 1.8 }], ['corta', { len: .5 }], ['grave', { f0: 300 }], ['aguda', { f0: 480 }]]);
BANK.vozlamento = xvar([['lamento', {}], ['largo', { len: 2.8 }], ['corto', { len: .9 }], ['grave', { f0: 180 }], ['agudo', { f0: 320 }]]);
BANK.vozscat = xvar([['du-bi', {}], ['grave', { f0: 165 }], ['agudo', { f0: 290 }], ['medio', { f0: 196 }], ['alto', { f0: 260 }]]);
BANK.vozcoro = xvar([['oh', {}], ['largo', { len: 2.8 }], ['corto', { len: .9 }], ['grave', { f0: 147 }], ['agudo', { f0: 247 }]]);
BANK.vozyeah = xvar([['¡yeah!', {}], ['grave', { f0: 220 }], ['agudo', { f0: 400 }], ['ronco', { f0: 180 }], ['alto', { f0: 350 }]]);
/* ===== tanda CLAPS: cada uno suena una sola vez por golpe (sin ecos que se repitan) ===== */
function clapBase(p, o) { const t0 = p.tone || 1, n = Math.floor(SR * (o.len || .45) * (p.dec || 1)), L = new Float32Array(n), R = new Float32Array(n), r = rng(o.seed || 300), r2 = rng((o.seed || 300) + 1), f = bp1((o.f || 1150) * t0, o.q || 1.6), f2 = bp1((o.f || 1150) * t0 * 1.07, o.q || 1.6), h = hp1(o.hp || 500), bu = o.bursts || 3, sp = o.spread || .011, dec = (o.dec || .07) * (p.dec || 1);
  for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (let k = 0; k < bu; k++) { const tk = t - k * sp * (1 + .2 * ((k * 7) % 3)); if (tk >= 0) e = Math.max(e, k < bu - 1 ? Math.exp(-tk / .0035) : Math.exp(-tk / dec)); }
    let a = h(f(r() * 2 - 1)) * e * 2.2, b = o.wide ? h(f2(r2() * 2 - 1)) * e * 2.2 : a; if (o.body) { const bd = Math.sin(2 * Math.PI * o.body * t0 * t) * Math.exp(-t / .03) * .8; a += bd; b += bd; } if (o.gate && t > o.gate) { a *= .05; b *= .05; } L[i] = a; R[i] = b; }
  return post(L, R, Object.assign({ rev: o.rev || 0 }, p)); }
const clap808 = (p) => clapBase(p, { f: 1050, q: 1.3, bursts: 4, spread: .009, dec: .16, len: .6, rev: .1, seed: 301 });
const clapgrande = (p) => clapBase(p, { f: 820, q: .8, bursts: 5, spread: .007, dec: .34, len: 1.3, rev: .7, hp: 260, wide: 1, seed: 303 }); // sala grande: oscuro y largo
const palmas = (p) => clapBase(p, { f: 2300, q: .7, bursts: 8, spread: .013, dec: .06, len: .4, hp: 1100, wide: 1, seed: 305 }); // muchas manos sueltas, brillantes
const clapgate = (p) => clapBase(p, { f: 1450, q: 2.2, bursts: 3, spread: .01, dec: .6, len: .4, rev: .75, gate: .085, seed: 307 }); // cola de sala cortada en seco
const clapseco = (p) => clapBase(p, { f: 1600, q: 2.5, bursts: 2, spread: .006, dec: .03, len: .2, body: 420, seed: 309 });
const palmasflam = (p) => clapBase(p, { f: p.sorda ? 700 : 2400, q: p.sorda ? 1.2 : 2, bursts: 2, spread: .024, dec: p.sorda ? .04 : .025, len: .25, hp: p.sorda ? 200 : 900, body: p.sorda ? 260 : 0, seed: 311 });
const claptrap = (p) => clapBase(p, { f: 1900, q: 2.4, bursts: 3, spread: .017, dec: .11, len: .45, rev: .05, hp: 1200, body: 330, wide: 1, seed: 313 }); // trap: brillante, abierto en flam, con cuerpo
const clapsnare = (p) => { const a = clapBase(p, { f: 1250, q: 1.4, bursts: 3, spread: .01, dec: .1, len: .45, body: 190, seed: 315 }); const n = a[0].length, r = rng(316), h = hp1(1800); for (let i = 0; i < n; i++) { const t = i / SR, s = h(r() * 2 - 1) * Math.exp(-t / .09) * .8; a[0][i] += s; a[1][i] += s; } return a; };
Object.assign(BANK, { clap808: pvar(), clapgrande: pvar(), palmas: pvar(), clapgate: pvar(), clapseco: pvar(), claptrap: pvar(), clapsnare: pvar() });
BANK.palmasflam = []; for (const [a, q0] of [['claras', {}], ['sordas', { sorda: 1 }], ['claras agudas', { tone: 1.25 }], ['sordas graves', { sorda: 1, tone: .85 }]]) for (const [b, q] of PCH) BANK.palmasflam.push([a + ' · ' + b, Object.assign({}, q0, q)]);
/* ===== IDENTIDAD: instrumentos que antes salían de la misma receta, ahora con su propio modelo y su forma de tocarse ===== */
const FN = 4096, FM = FN - 1;
function rdF(buf, w, d) { let p = w - d; while (p < 0) p += FN; const i = p | 0, fr = p - i; return buf[i & FM] * (1 - fr) + buf[(i + 1) & FM] * fr; }
// FLAUTA FÍSICA: tubo con reflexiones + chorro de aire contra el bisel (familia de STK Flute). o.curva(t) = semitonos, o.env(t) = soplo extra
const FCAL = {};
function flCal(f0, o) { const key = o.seed + '|' + (o.jr || .32) + '|' + (o.pmax || .9) + '|' + Math.round(f0); if (FCAL[key]) return FCAL[key]; // el tubo mide su propio tono y se corrige
  const n = Math.floor(SR * .4), bore = new Float32Array(FN), jet = new Float32Array(FN), out = new Float32Array(n), D0 = SR / f0, jr = o.jr || .32, er = o.er == null ? .5 : o.er, jrf = o.jrf == null ? .5 : o.jrf, pmax = o.pmax || .9, pole = .7 - .1 * 22050 / SR, r = rng(7); let w = 0, y1 = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { const bp = pmax * Math.min(1, i / (SR * .03)) * (1 + .02 * (r() * 2 - 1)), b = rdF(bore, w, D0); y1 = -(1 - pole) * b + pole * y1; const tmp = y1 - dx + .995 * dy; dx = y1; dy = tmp; let pd = bp - jrf * tmp; jet[w] = pd; pd = rdF(jet, w + 1, D0 * jr); let j = pd * (pd * pd - 1); j = j > 1 ? 1 : j < -1 ? -1 : j; bore[w] = j + er * tmp; w = (w + 1) & FM; out[i] = b; }
  const a0 = n - 4096; let e0 = 0; for (let k = a0; k < n; k++) e0 += out[k] * out[k]; let best = -1, bl = D0;
  for (let l = Math.floor(D0 * .3); l <= Math.ceil(D0 * 1.3); l++) { let s = 0; for (let k = a0; k + l < n; k++) s += out[k] * out[k + l]; s /= e0 || 1; if (s > best) { best = s; bl = l; } }
  { let sm = 0, s0 = 0, sp = 0; for (const [l, q] of [[bl - 1, -1], [bl, 0], [bl + 1, 1]]) { let s = 0; for (let k = a0; k + l < n; k++) s += out[k] * out[k + l]; if (q < 0) sm = s; else if (q > 0) sp = s; else s0 = s; } const den = sm - 2 * s0 + sp; if (den) bl += .5 * (sm - sp) / den; }
  return (FCAL[key] = bl / D0); }
function flautaFis(p, f0, o) { const kc = flCal(f0, o);
  const n = Math.floor(SR * (p.len || o.len || .7)), L = new Float32Array(n), R = new Float32Array(n), r = rng(o.seed), bore = new Float32Array(FN), jet = new Float32Array(FN);
  let w = 0, y1 = 0, dx = 0, dy = 0; const pole = .7 - .1 * 22050 / SR, br = p.breath == null ? o.br : p.breath, air = bp1(Math.min(9000, f0 * (o.airF || 3)), .8), air2 = hp1(1800), body = o.formant ? bp1(o.formant, 1.4) : null;
  const jr = o.jr || .32, er = o.er == null ? .5 : o.er, jrf = o.jrf == null ? .5 : o.jrf, pmax = o.pmax || .9; let dl = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, st = o.curva ? o.curva(t) : 0, vb = (o.vib || 0) * Math.sin(2 * Math.PI * (o.vf || 5) * t) * Math.min(1, Math.max(0, (t - (o.vd == null ? .2 : o.vd)) / .3));
    const f = f0 * Math.pow(2, st / 12) * (1 + vb), D = Math.min(FN - 4, Math.max(4, SR / f / kc)), Dj = D * jr;
    const env = Math.min(1, t / o.att) * Math.min(1, (n - i) / (SR * (o.rel || .08))) * (o.env ? o.env(t) : 1), nz = r() * 2 - 1, trem = o.trem ? 1 + o.trem * Math.sin(2 * Math.PI * (o.tf || 8) * t) : 1;
    const bp = pmax * env * trem * (1 + br * nz * .5);
    const b = rdF(bore, w, D); y1 = -(1 - pole) * b + pole * y1; const tmp = y1 - dx + .995 * dy; dx = y1; dy = tmp;
    let pd = bp - jrf * tmp; jet[w] = pd; pd = rdF(jet, w + 1, Dj); let j = pd * (pd * pd - 1); j = j > 1 ? 1 : j < -1 ? -1 : j; bore[w] = j + er * tmp; w = (w + 1) & FM;
    let y = b * .45 + air2(air(nz)) * br * (o.aire || .25) * env + (o.chiff || 0) * nz * Math.exp(-t / .015) * Math.min(1, t / .002);
    if (body) y = y * .6 + body(y) * (o.nasal || 1.2); if (o.sat) y = Math.tanh(y * o.sat) / Math.tanh(o.sat);
    dl = o.ancho ? dl * .9 + y * .1 : y; L[i] = y; R[i] = o.ancho ? y * (1 - o.ancho) + dl * o.ancho : y; }
  return post(L, R, Object.assign({ dly: .25, ds: 3, rev: o.rev == null ? .22 : o.rev }, p));
}
const sCurva = (pts) => (t) => { if (t <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (t < pts[k][0]) { const [t0, v0] = pts[k - 1], [t1, v1] = pts[k], u = (t - t0) / (t1 - t0), s = u * u * (3 - 2 * u); return v0 + (v1 - v0) * s; } return pts[pts.length - 1][1]; };
// shakuhachi: entra desde abajo (meri) y sube, mucho aire, ráfaga de soplo al inicio, vibrato tardío y hondo
function flShakuhachi(p) { return flautaFis(p, mf(p.root || 69), { seed: 16, br: .55, aire: .5, airF: 2.6, att: .08, jr: .34, pmax: 1, curva: sCurva([[0, -1.6], [.28, -.2], [.5, 0]]), vib: .022, vf: 4.3, vd: .4, chiff: .55, formant: 1700, nasal: 1, sat: 1.7, env: (t) => 1 + .7 * Math.exp(-t / .06), len: .9, rev: .3 }); }
// ney: casi solo aire, ataque suave, se desliza lento hacia la nota, sonido abierto y ancho
function flNey(p) { return flautaFis(p, mf(p.root || 64), { seed: 19, br: .4, aire: 1.35, airF: 1.3, att: .2, jr: .32, pmax: .9, curva: sCurva([[0, -.8], [.5, 0]]), vib: .016, vf: 5.2, vd: .12, ancho: .7, len: 1, rev: .4 }); }
// bansuri: redonda y dulce, adorno que cae desde arriba, vibrato temprano y parejo
function flBansuri(p) { return flautaFis(p, mf(p.root || 72), { seed: 18, br: .3, aire: .25, airF: 2.5, att: .06, jr: .32, pmax: .93, curva: sCurva([[0, 2], [.05, 2], [.09, 0]]), vib: .016, vf: 6, vd: .14, len: .85 }); }
// quena: brillante y articulada con la lengua, golpe de aire al entrar, vibrato rápido
function flQuena(p) { return flautaFis(Object.assign({ pair: 0 }, p, { pair: 0 }), mf(p.root || 76), { seed: 6, br: .2, aire: .18, airF: 3.4, att: .025, jr: .29, pmax: 1.05, curva: sCurva([[0, -.35], [.04, 0]]), vib: .011, vf: 6.6, vd: .18, chiff: .45, formant: 2600, nasal: .5, len: .6 }); }
// gaita colombiana: caña nasal y rasposa, corta y picada, con temblor
function flGaita(p) { return flautaFis(p, mf(p.root || 74), { seed: 15, br: .35, aire: .3, airF: 2.8, att: .015, jr: .37, pmax: 1.15, er: .55, curva: sCurva([[0, .4], [.03, 0]]), vib: .02, vf: 7.5, vd: .05, formant: 1100, nasal: 2.6, sat: 3.2, rel: .05, len: .45 }); }
// tin whistle: aguda y limpia, el "corte" irlandés (golpecito de nota alta) al empezar
function flTinwhistle(p) { return flautaFis(p, mf(p.root || 86), { seed: 20, br: .12, aire: .1, airF: 3.5, att: .012, jr: .31, pmax: .95, curva: sCurva([[0, 5], [.022, 5], [.03, 0]]), vib: .007, vf: 5.8, vd: .25, len: .5, rev: .18 }); }
// pingullo: chillón y festivo, con trémolo de aliento
function flPingullo(p) { return flautaFis(p, mf(p.root || 81), { seed: 17, br: .38, aire: .35, airF: 3, att: .02, jr: .33, pmax: 1.1, trem: .28, tf: 9, curva: sCurva([[0, -.5], [.03, 0]]), vib: .004, formant: 3200, nasal: .7, len: .55 }); }

// CUERDA PULSADA con afinación que se mueve (para doblar la cuerda) y posición de la uña/dedo
function pulsada(n, f0, s0, o, out, r) { const buf = new Float32Array(FN); const D0 = SR / f0; let w = 0, lp = 0;
  // excitación: ruido coloreado + filtro peine por la posición de pulsación
  const len = Math.round(D0), ex = new Float32Array(len); let m = 0; for (let j = 0; j < len; j++) { m = m * (1 - (o.blando || .2)) + (r() * 2 - 1) * (o.blando || .2) * 3; ex[j] = m; } const pk = Math.max(1, Math.round(len * (o.pos || .13))); for (let j = len - 1; j >= pk; j--) ex[j] -= ex[j - pk];
  for (let j = 0; j < len; j++) buf[j] = ex[j] * .8; w = len;
  for (let i = s0; i < n; i++) { const t = (i - s0) / SR, st = o.curva ? o.curva(t) : 0, D = Math.min(FN - 4, SR / (f0 * Math.pow(2, st / 12)) - .5);
    const y = rdF(buf, w, D); lp = lp + (o.lp || .5) * (y - lp); let v = lp * (o.damp || .996); if (o.buzz) { const a = Math.abs(v); if (a > o.bz) v = Math.sign(v) * (o.bz + (a - o.bz) * (1 - o.buzz)); } buf[w] = v; w = (w + 1) & FM;
    const s = y * (o.amp || .6); out[0][i] += s * (o.pan ? .75 : 1); out[1][i] += s * (o.pan ? 1 : .75); } }
// koto: púa cerca del puente (brillante y seco), y la mano izquierda empuja la cuerda: la nota sube (oshide)
function koto(p) { const n = Math.floor(SR * (p.len || 1)), L = new Float32Array(n), R = new Float32Array(n), r = rng(9), f0 = mf(p.root || 69);
  pulsada(n, f0, 0, { pos: .08, blando: .9, lp: .62, damp: .9965, amp: .7, curva: sCurva([[0, 0], [.16, 0], [.3, p.bend == null ? 1 : p.bend]]) }, [L, R], r);
  if (p.oct) pulsada(n, f0 * 2, Math.floor(SR * .06), { pos: .08, blando: .9, lp: .6, damp: .996, amp: .35, pan: 1 }, [L, R], r);
  const bd = bp1(700, 1.6), hp = hp1(90); for (let i = 0; i < n; i++) { const a = hp(L[i]); L[i] = a + bd(a) * .5; R[i] = hp(R[i]); }
  return post(L, R, Object.assign({ dly: .3, ds: 3, rev: .15 }, p)); }
// kora: arpa con el dedo (más suave y larga), las sonajas de metal zumban con la cuerda, y la otra mano repica una quinta arriba (kumbengo)
function kora(p) { const n = Math.floor(SR * (p.len || 1.1)), L = new Float32Array(n), R = new Float32Array(n), r = rng(134), f0 = mf(p.root || 69);
  pulsada(n, f0, 0, { pos: .3, blando: .25, lp: .38, damp: .9988, amp: .6 }, [L, R], r);
  pulsada(n, f0 * 1.5, Math.floor(SR * STEP), { pos: .3, blando: .25, lp: .36, damp: .9985, amp: .35, pan: 1 }, [L, R], r);
  if (p.oct) pulsada(n, f0 * 2, Math.floor(SR * STEP * 2), { pos: .3, blando: .25, lp: .36, damp: .9985, amp: .3 }, [L, R], r);
  const hz = hp1(3500); let e = 0; for (let i = 0; i < n; i++) { e = e * .995 + Math.abs(L[i]) * .005; const zz = hz(r() * 2 - 1) * e * 1.6; L[i] += zz; R[i] += zz * .8; }
  return post(L, R, Object.assign({ dly: .3, ds: 3, rev: .22 }, p)); }
// bandoneón: lengüetas a la octava (sin musette), el fuelle crece y empuja, oscuro y con aire
function bandoneon(p) { const ints = p.ints || [0, 3, 7], n = Math.floor(SR * (p.len || 1)), L = new Float32Array(n), R = new Float32Array(n), lf = ladder(p.cut || 1500, .15), rf = ladder(p.cut || 1500, .15), r = rng(140), an = bp1(1200, .7);
  const V = []; for (const s of ints) for (const k of [1, 2]) V.push({ f: mf((p.root || 57) + s) * k, a: Math.random(), g: k === 1 ? 1 : .55 });
  for (let i = 0; i < n; i++) { const t = i / SR; let l = 0, rr = 0; V.forEach((v, k) => { const d = v.f / SR; v.a += d; if (v.a >= 1) v.a -= 1; const s = ((v.a < .12 ? 1 : -.14) - blep(v.a, d) * .6) * v.g; if (k % 2) l += s; else rr += s; });
    const fu = Math.min(1, Math.pow(t / .22, 1.6)) * (1 + .12 * Math.sin(2 * Math.PI * 1.3 * t)) * Math.min(1, (n - i) / (SR * .12)), aire = an(r() * 2 - 1) * .05 * fu;
    L[i] = Math.tanh(lf.run(l * .16) * 1.4) * fu + aire; R[i] = Math.tanh(rf.run(rr * .16) * 1.4) * fu + aire; }
  return post(L, R, Object.assign({ rev: .18 }, p)); }
// guacharaca: caña raspada, más grave, grano grueso y trazo largo de ida y vuelta, con el golpe seco de la madera
function guacharaca(p) { const st = Math.floor(SR * STEP), n = st * 2 + Math.floor(SR * .05), o = new Float32Array(n), r = rng(52), t0 = p.tone || 1, b = bp1(2300 * t0, 1.1), wd = bp1(900 * t0, 6);
  const hits = [[0, STEP * 1.6, 1], [Math.floor(st * 1.5), STEP * .45, .7]]; let rid = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; let e = 0, u0 = 9; for (const [s, d, a] of hits) { const u = (i - s) / SR; if (u >= 0 && u < d) { e = Math.max(e, a * Math.min(1, u / .006) * Math.pow(1 - u / d, .6)); u0 = Math.min(u0, u); } }
    rid += (85 * t0) / SR; const ridge = .3 + .7 * Math.pow(Math.abs(Math.sin(Math.PI * rid)), 6);
    o[i] = b(r() * 2 - 1) * e * ridge * 2.6 + wd(r() * 2 - 1) * Math.exp(-u0 / .012) * 1.5; }
  return post(o, o, p); }
// MEMBRANA: un parche redondo vibra en modos (Bessel); dónde y con qué se golpea decide cuáles suenan
const MODOS = [1, 1.594, 2.136, 2.296, 2.653, 2.918, 3.156, 3.501, 3.6, 3.652, 4.06, 4.154];
function membrana(p, o) { const f0 = o.f0 * (p.tone || 1), dur = Math.min(1.6, o.dec * 5 * (p.dec || 1) + .06), n = Math.floor(SR * dur), L = new Float32Array(n), r = rng(o.seed || 31);
  const nm = o.modos || 8, amps = [], decs = [], ph = []; for (let k = 0; k < nm; k++) { const m = MODOS[k], cen = o.centro == null ? .5 : o.centro; amps.push((k === 0 ? 1 : Math.pow(1 - cen, 1.2) * .9 / Math.sqrt(k)) * (o.brillo ? Math.pow(m, o.brillo) : 1)); decs.push(o.dec * (p.dec || 1) / Math.pow(m, o.caida == null ? 1.2 : o.caida)); ph.push(0); }
  const cont = bp1(o.golpeF || 2500, o.golpeQ || 1.2), body = o.cuerpo ? bp1(o.cuerpo, o.cuerpoQ || 3) : null; let bd = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, gl = 1 + (o.bend || 0) * Math.exp(-t / (o.bt || .03)) + (o.dip || 0) * Math.min(1, t / .08) * Math.exp(-t / .25); let s = 0;
    for (let k = 0; k < nm; k++) { ph[k] += f0 * MODOS[k] * gl / SR; s += Math.sin(2 * Math.PI * ph[k]) * amps[k] * Math.exp(-t / decs[k]); }
    s += (o.golpe || .4) * cont(r() * 2 - 1) * Math.exp(-t / (o.golpeT || .006));
    if (body) { bd = body(s); s += bd * (o.cuerpoG || .6); }
    if (o.zumbido) s += (r() * 2 - 1) * Math.abs(s) * o.zumbido;
    L[i] = Math.tanh(s * (o.sat || 1)) * Math.min(1, t / .0006); }
  return post(L, L, p); }
// dhol: parche grave con la mano que lo aprieta (la nota cae y vuelve) / tilli: varilla fina, chasquido agudo que canta
const dhol = (p) => (p.golpe === 'tilli' ? membrana(p, { seed: 61, f0: 410, dec: .09, centro: .1, brillo: .6, golpe: 1.1, golpeF: 5200, golpeT: .003, cuerpo: 900, sat: 1.3 }) : membrana(p, { seed: 62, f0: 54, dec: .5, centro: .9, bend: 1.4, bt: .025, dip: -.25, golpe: .55, golpeF: 600, cuerpo: 110, cuerpoG: 1.1, sat: 2 }));
// darbuka: copa de metal: DUM hondo que se queda vibrando / TEK y KA: el borde, seco, agudo y metálico
const darbuka = (p) => (p.golpe === 'tek' ? membrana(p, { seed: 63, f0: 720, dec: .05, centro: 0, brillo: .9, golpe: 1.4, golpeF: 7000, golpeT: .002, cuerpo: 3200, cuerpoQ: 8, cuerpoG: .5, modos: 12 }) : p.golpe === 'ka' ? membrana(p, { seed: 64, f0: 640, dec: .035, centro: .05, brillo: .8, golpe: 1.2, golpeF: 6000, golpeT: .002, modos: 12 }) : membrana(p, { seed: 65, f0: 132, dec: .45, centro: .9, golpe: .3, golpeF: 1500, cuerpo: 1650, cuerpoQ: 14, cuerpoG: .55, caida: .8, brillo: .2 }));
// djembé: madera y cuero: bajo con el resoplido del cuerpo, tono redondo, slap que revienta
const djembe = (p) => (p.golpe === 'slap' ? membrana(p, { seed: 66, f0: 460, dec: .045, centro: 0, brillo: 1.1, golpe: 1.6, golpeF: 3800, golpeQ: .7, golpeT: .004, sat: 1.8, modos: 12 }) : p.golpe === 'tono' ? membrana(p, { seed: 67, f0: 235, dec: .16, centro: .35, golpe: .5, golpeF: 1800, cuerpo: 470, cuerpoG: .4 }) : membrana(p, { seed: 68, f0: 62, dec: .3, centro: 1, golpe: .3, golpeF: 500, cuerpo: 75, cuerpoQ: 6, cuerpoG: 1.4, zumbido: .08 }));
// cununo: tambor cónico de la marimba: madera grave y apagada, con el cuero que zumba un poco
const cununo = (p) => (p.slap ? membrana(p, { seed: 69, f0: 300, dec: .06, centro: .1, brillo: .5, golpe: 1, golpeF: 2600, golpeT: .004, cuerpo: 650, zumbido: .12 }) : membrana(p, { seed: 70, f0: 128, dec: .2, centro: .7, golpe: .45, golpeF: 900, cuerpo: 300, cuerpoQ: 2, cuerpoG: .8, zumbido: .1, sat: 1.3 }));
// tom de batería: baqueta, parche afinado que cae fuerte, punch
const tom = (p) => membrana(p, { seed: 71, f0: 120, dec: .24, centro: .6, bend: 1.3, bt: .025, golpe: .8, golpeF: 3200, golpeT: .003, cuerpo: 240, cuerpoG: .5, sat: 1.4 });
const GEN = { clap808, clapgrande, palmas, clapgate, clapseco, palmasflam, claptrap, clapsnare, llorona, surf, powerchord, palmmute, funkgtr, skank, slap, bajo80, fretless, dub, honky, rhodes, saxo, trompeta, metales, armonica, talkbox, gfunk, vozji, vozgrito, vozopera, vozulula, vozlamento, vozscat, vozcoro, vozyeah, lobo, gato, perro, vaca, gallo, buho, delfin, mosquito, cigarra, elefante, mono, cuervo, murcielago, volcan, terremoto, granizo, cascada, hojas, cueva, geiser, claxon, tren, obra, puerta, skate, monedas, spray, plastico, globo, tenedor, regla, liga, copa, botella, corcho, glitch, resorte, motosierra, alien, monstruo, burbuja, risa, telefono, ovni, pelota, pato, cremallera, latigo, cohete, tobogan, achis, tuvoz, kick, bajo: bass, hat, perc, acorde: chord, acido: acid, stab: chord, drone, bleep, ruido: noise, voz, zap, organo, reese, wobble, super: supersierra, tr808, sirena, hoover, palmada, rimshot, cencerro, shaker, pandereta, conga, bongo, tom, crash, ride, snarebreak, chasquido, piano, pad, tr909, dx7, moog, sh101, prophet, hammond, clavinet, vocoder, speak, arpegiador, logdrum, guira, dembow, guaracha, cuerdas, rave, garage, psy, synthwave, flauta, footwork, jungle, baile, hardstyle, campana, rondador, quena, bombo, marimbae: marimbaE, cununo, guasa, bocina, sanjuanito, bomba, marimba, kalimba, handpan, steel, tabla, gong, campanas, maracas, cajon, djembe, charango, zampona, gaita, sitar, koto, berimbau, shepard, risset, fibonacci, primos, pi, fractal, riser, bajada, impacto, tapestop, rewind, laser, sub, scratch, airhorn, grito, ecomc, vidrio, madera, metal: metal2, goma, piedra, agua, papel, bambu, gota, lluvia, viento, trueno, fuego, hielo, ola, pulsar, sputnik, gravitacional, jupiter, geiger, sonar, morse, latido, respiracion, pisada, silbido, beatbox, aplauso, grillo, rana, ballena, pajaro, abeja, metro, semaforo, alarma, ascensor, lavadora, teclado, reloj, braam, theremin, timbal, gramofono, cajamusica, radio40, cinta60, disco70, gated80, modem90, campanagigante, coro, cuerdainf, alreves, tamborgigante, ktechno, krumble, khouse, kminimal, kclasico, kduro, mandolina, fisarmonica, tamburello, zampogna, taiko, shakuhachi, cuica, pingullo, churo, launeddas, tanpura, bansuri, dhol, shamisen, surdo, agogo, guacharaca, claves, timbales, kora, talkingdrum, erhu, guzheng, gamelan, bandoneon, castanuelas, flamenca, oud, darbuka, ney, didgeridoo, tinwhistle, bodhran };
const PEAK = { clap808: .8, clapgrande: .8, palmas: .8, clapgate: .8, clapseco: .8, palmasflam: .8, claptrap: .8, clapsnare: .8, llorona: .62, surf: .62, powerchord: .62, palmmute: .62, funkgtr: .62, skank: .62, slap: .62, bajo80: .62, fretless: .62, dub: .62, honky: .62, rhodes: .62, saxo: .62, trompeta: .62, metales: .62, armonica: .62, talkbox: .62, gfunk: .62, vozji: .62, vozgrito: .62, vozopera: .62, vozulula: .62, vozlamento: .62, vozscat: .62, vozcoro: .62, vozyeah: .62, lobo: .6, gato: .6, perro: .6, vaca: .6, gallo: .6, buho: .6, delfin: .6, mosquito: .6, cigarra: .6, elefante: .6, mono: .6, cuervo: .6, murcielago: .6, volcan: .6, terremoto: .6, granizo: .6, cascada: .6, hojas: .6, cueva: .6, geiser: .6, claxon: .6, tren: .6, obra: .6, puerta: .6, skate: .6, monedas: .6, spray: .6, plastico: .6, globo: .6, tenedor: .6, regla: .6, liga: .6, copa: .6, botella: .6, corcho: .6, glitch: 0.6, resorte: 0.6, motosierra: 0.8, alien: 0.55, monstruo: 0.75, burbuja: 0.55, risa: 0.6, telefono: 0.5, ovni: 0.5, pelota: 0.8, pato: 0.6, cremallera: 0.6, latigo: 0.7, cohete: 0.55, tobogan: 0.5, achis: 0.7, tuvoz: .62, kick: .92, bajo: .9, hat: .5, perc: .65, acorde: .9, acido: .9, stab: .9, drone: .9, bleep: .6, ruido: .55, voz: .7, zap: .7 , organo: .85, reese: .85 , wobble: .85, super: .8 , tr808: .9, sirena: .55, hoover: .8 , palmada: .8, rimshot: .6, cencerro: .6, shaker: .45, pandereta: .5, conga: .75, bongo: .65, tom: .8, crash: .45, ride: .4, snarebreak: .85, chasquido: .55, piano: .75, pad: .6 , tr909: .8, dx7: .7, moog: .85, sh101: .8, prophet: .7, hammond: .7, clavinet: .7, vocoder: .65, speak: .6, arpegiador: .6, logdrum: .85, guira: .55, dembow: .8, guaracha: .85, cuerdas: .6, rave: .75, garage: .7, psy: .85, synthwave: .6, flauta: .6, footwork: .88, jungle: .8, baile: .6, hardstyle: .75, campana: .55, rondador: .6, quena: .6, bombo: .88, marimbae: .65, cununo: .75, guasa: .5, bocina: .7, sanjuanito: .65, bomba: .82, marimba: .65, kalimba: .6, handpan: .65, steel: .6, tabla: .75, gong: .6, campanas: .55, maracas: .45, cajon: .82, djembe: .78, charango: .6, zampona: .6, gaita: .6, sitar: .6, koto: .6, berimbau: .65, shepard: .55, risset: .7, fibonacci: .6, primos: .6, pi: .6, fractal: .6, riser: .55, bajada: .5, impacto: .85, tapestop: .7, rewind: .7, laser: .55, sub: .9, scratch: .6, airhorn: .55, grito: .6, ecomc: .55, vidrio: .55, madera: .65, metal: .6, goma: .65, piedra: .7, agua: .55, papel: .5, bambu: .65, gota: .6, lluvia: .45, viento: .45, trueno: .75, fuego: .5, hielo: .5, ola: .5, pulsar: .7, sputnik: .5, gravitacional: .6, jupiter: .45, geiger: .5, sonar: .55, morse: .5, latido: .85, respiracion: .45, pisada: .65, silbido: .5, beatbox: .8, aplauso: .7, grillo: .45, rana: .6, ballena: .5, pajaro: .5, abeja: .45, metro: .6, semaforo: .5, alarma: .45, ascensor: .5, lavadora: .5, teclado: .6, reloj: .55, braam: .8, theremin: .5, timbal: .8, gramofono: .55, cajamusica: .5, radio40: .6, cinta60: .55, disco70: .85, gated80: .8, modem90: .45, campanagigante: .6, coro: .55, cuerdainf: .5, alreves: .55, tamborgigante: .85, ktechno: .92, krumble: .92, khouse: .92, kminimal: .9, kclasico: .92, kduro: .92, mandolina: .55, fisarmonica: .55, tamburello: .65, zampogna: .55, taiko: .88, shakuhachi: .55, cuica: .6, pingullo: 0.55, churo: 0.65, launeddas: 0.55, tanpura: 0.55, bansuri: 0.55, dhol: 0.85, shamisen: 0.6, surdo: 0.88, agogo: 0.55, guacharaca: 0.55, claves: 0.6, timbales: 0.7, kora: 0.6, talkingdrum: 0.75, erhu: 0.55, guzheng: 0.6, gamelan: 0.55, bandoneon: 0.55, castanuelas: 0.6, flamenca: 0.6, oud: 0.6, darbuka: 0.8, ney: 0.55, didgeridoo: 0.6, tinwhistle: 0.5, bodhran: 0.8 };
const LOUD = { llorona: 0.16, surf: 0.16, powerchord: 0.24, funkgtr: 0.16, bajo80: 0.24, fretless: 0.24, dub: 0.24, honky: 0.16, rhodes: 0.16, saxo: 0.16, trompeta: 0.16, armonica: 0.16, talkbox: 0.16, gfunk: 0.16, vozji: 0.16, vozgrito: 0.16, vozopera: 0.16, vozulula: 0.16, vozlamento: 0.16, vozscat: 0.16, vozcoro: 0.16, vozyeah: 0.16, lobo: .15, gato: .15, vaca: .15, gallo: .15, buho: .15, mosquito: .15, elefante: .15, mono: .15, cuervo: .15, volcan: .15, terremoto: .15, cascada: .15, cueva: .15, geiser: .15, claxon: .15, puerta: .15, globo: .15, tenedor: .15, regla: .15, liga: .15, copa: .15, botella: .15, resorte: 0.17, motosierra: 0.26, alien: 0.16, monstruo: 0.22, burbuja: 0.14, risa: 0.16, telefono: 0.13, ovni: 0.14, pato: 0.16, cohete: 0.16, tobogan: 0.15, tuvoz: .17, bajo: .34, acorde: .2, acido: .28, stab: .2, drone: .22 , organo: .3, reese: .3 , wobble: .3, super: .22 , tr808: .34, sirena: .24, hoover: .24 , piano: .2, pad: .16 , moog: .3, sh101: .28, prophet: .2, hammond: .2, vocoder: .18, dx7: .2, logdrum: .32, guaracha: .3, cuerdas: .16, rave: .2, garage: .2, psy: .3, synthwave: .16, flauta: .18, footwork: .32, hardstyle: .22, baile: .2, rondador: .17, quena: .17, marimbae: .18, bocina: .2, sanjuanito: .18, marimba: .18, kalimba: .17, handpan: .17, steel: .17, campanas: .15, gong: .15, charango: .17, zampona: .17, gaita: .17, sitar: .17, koto: .17, berimbau: .2, shepard: .15, fibonacci: .16, primos: .16, pi: .17, fractal: .15, riser: .16, bajada: .16, tapestop: .2, rewind: .2, sub: .34, airhorn: .18, ecomc: .14, vidrio: .14, metal: .16, goma: .2, bambu: .18, gota: .17, lluvia: .12, viento: .14, trueno: .2, fuego: .13, hielo: .13, ola: .14, sputnik: .14, gravitacional: .15, jupiter: .13, sonar: .16, morse: .14, respiracion: .13, silbido: .16, ballena: .15, pajaro: .15, abeja: .13, metro: .14, alarma: .12, ascensor: .15, lavadora: .14, braam: .22, theremin: .16, timbal: .2, gramofono: .16, cajamusica: .14, radio40: .18, cinta60: .15, disco70: .32, modem90: .13, campanagigante: .16, coro: .15, cuerdainf: .14, alreves: .15, tamborgigante: .24, mandolina: .16, fisarmonica: .16, zampogna: .17, shakuhachi: .16, taiko: .22, pingullo: 0.16, churo: 0.2, launeddas: 0.17, tanpura: 0.15, bansuri: 0.16, shamisen: 0.17, kora: 0.16, erhu: 0.17, guzheng: 0.16, gamelan: 0.15, bandoneon: 0.16, flamenca: 0.17, oud: 0.17, ney: 0.16, didgeridoo: 0.22, tinwhistle: 0.15 }; // volumen parejo (RMS de la ventana más fuerte de 100 ms)

/* Devuelve { L, R, raw } ya nivelado y con salida suave al final */
function render(tipo, i) { return renderWith(tipo, BANK[tipo][i][1]); }
function renderWith(tipo, params) {
  const out = GEN[tipo](params);
  const L = Array.isArray(out) ? out[0] : out, R = Array.isArray(out) ? out[1] : out;
  let pk = 0; for (let k = 0; k < L.length; k++) { const a = Math.abs(L[k]), b = Math.abs(R[k]); if (a > pk) pk = a; if (b > pk) pk = b; }
  let g = pk > 0 ? PEAK[tipo] / pk : 0;
  if (LOUD[tipo] && pk > 0) {
    const w = 4410; let acc = 0, mx = 0;
    for (let k = 0; k < L.length; k++) { acc += L[k] * L[k]; if (k >= w) acc -= L[k - w] * L[k - w]; if (acc > mx) mx = acc; }
    g = Math.min(g, LOUD[tipo] / Math.sqrt(mx / w));
  }
  const fade = GEN[tipo] === drone ? 0 : Math.min(L.length, 441), chans = L === R ? [L] : [L, R];
  for (const c of chans) for (let k = 0; k < c.length; k++) { c[k] *= g; const e = c.length - k; if (e < fade) c[k] *= e / fade; }
  return { L, R, raw: pk };
}
if (typeof module !== 'undefined') module.exports = { BANK, render, renderWith, SR, APAT, get STEP() { return STEP; }, setStep, setMic };
