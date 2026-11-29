/* Voz ácida en vivo: misma receta que el banco, pero calculada en tiempo real */
function blepA(t, dt) { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; }
class AcidVoice {
  constructor(sr) {
    this.sr = sr; this.seed = 7; this.s = [0, 0, 0, 0]; this.x1 = 0; this.y1 = 0;
    this.p = { on: false, start: 0, step: 60 / 124 / 4, pat: null, root: 55, type: 'saw', cut: 300, env: 2600, dec: .16, res: .8, drive: 1.8, sub: 0, fold: 3, idx: 4, ratio: 2.5, mult: 2, gate: .55, pre: 1, gain: .5 };
    this.ph = 0; this.mph = 0; this.sph = 0; this.cph = 0; this.freq = 55; this.target = 55; this.tOn = -1; this.acc = 0; this.gateEnd = -1; this.prev = false; this.last = -1;
  }
  set(d) { if (d && 'start' in d) { this.last = -1; this.prev = false; } Object.assign(this.p, d); }
  rnd() { this.seed = (this.seed * 1664525 + 1013904223) >>> 0; return this.seed / 4294967296; }
  render(out, n, t0, mod) {
    const p = this.p, sr = this.sr, gk = 1 - Math.exp(-1 / (sr * 0.035)), s = this.s, res = p.res;
    for (let i = 0; i < n; i++) {
      const t = t0 + i / sr;
      if (p.on && p.pat && t >= p.start) {
        const si = Math.floor((t - p.start) / p.step);
        if (si !== this.last) {
          this.last = si; const L = p.pat.length, st = p.pat[(((si - (p.off || 0)) % L) + L) % L];
          if (st) {
            this.target = p.root * Math.pow(2, st[0] / 12);
            if (!this.prev) { this.tOn = t; this.acc = st[1]; this.freq = this.target; } else if (st[1]) this.acc = Math.max(this.acc, .6);
            this.gateEnd = t + p.step * (st[2] ? 1.02 : p.gate); this.prev = !!st[2];
          } else this.prev = false;
        }
      }
      if (this.tOn < 0) { out[i] = 0; continue; }
      this.freq += (this.target - this.freq) * gk;
      const f = this.freq, tn = t - this.tOn, fe = Math.exp(-tn / (this.acc ? p.dec * .7 : p.dec)), dt = f / sr;
      let a = Math.min(1, tn / .002) * (.55 + .45 * Math.exp(-tn / .25));
      if (t > this.gateEnd) a *= Math.exp(-(t - this.gateEnd) / .012);
      a *= this.acc ? 1.35 : 1;
      let x;
      if (p.type === 'sq') x = (this.ph < .5 ? 1 : -1) + blepA(this.ph, dt) - blepA((this.ph + .5) % 1, dt);
      else if (p.type === 'fold') { const d = p.fold * (.4 + .6 * fe) * (this.acc ? 1.4 : 1); x = Math.sin(d * Math.sin(2 * Math.PI * this.ph)); }
      else if (p.type === 'ping') x = (tn < .0015 ? 3 : 0) + (this.rnd() * 2 - 1) * .02;
      else if (p.type === 'fm') { x = Math.sin(2 * Math.PI * this.cph + p.idx * fe * Math.sin(2 * Math.PI * this.mph)); this.mph += f * p.ratio / sr; if (this.mph >= 1) this.mph -= 1; this.cph += dt; if (this.cph >= 1) this.cph -= 1; }
      else x = 2 * this.ph - 1 - blepA(this.ph, dt);
      this.ph += dt; if (this.ph >= 1) this.ph -= 1;
      if (p.sub) { x += p.sub * Math.sin(2 * Math.PI * this.sph); this.sph += f * .5 / sr; if (this.sph >= 1) this.sph -= 1; }
      const base = p.type === 'ping' ? f * p.mult : p.cut;
      const mm = mod ? mod[i] : 0, fc = Math.max(20, Math.min((base + p.env * fe * (this.acc ? 1.7 : 1)) * (mm ? Math.pow(2, 2.5 * Math.max(-1, Math.min(1, mm))) : 1), 16000)), g = 1 - Math.exp(-Math.PI * fc / sr), y = x * p.pre;
      for (let k = 0; k < 2; k++) { const u = Math.tanh(y - 4 * res * s[3]); s[0] += g * (u - s[0]); s[1] += g * (s[0] - s[1]); s[2] += g * (s[1] - s[2]); s[3] += g * (s[2] - s[3]); }
      const o = Math.tanh(s[3] * (1 + res * 2) * a * p.drive) * p.gain;
      let v = .995 * (this.y1 + o - this.x1); this.x1 = o;
      if (!(v === v) || Math.abs(v) > 4) { v = 0; s.fill(0); this.x1 = 0; }
      this.y1 = v; out[i] = v;
    }
  }
}


class AcidProc extends AudioWorkletProcessor {
  constructor() { super(); this.v = new AcidVoice(sampleRate); this.port.onmessage = (e) => this.v.set(e.data); }
  process(inp, outs) { const out = outs[0]; if (!out || !out[0]) return true; this.v.render(out[0], out[0].length, currentTime, inp[0] && inp[0][0]); for (let c = 1; c < out.length; c++) out[c].set(out[0]); return true; }
}
registerProcessor('acid-voice', AcidProc);

