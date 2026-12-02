// Renderiza cada sonido del Lienzo (tipo × variante) con su propio motor y lo guarda para medirlo.
// Uso: node renderizar.cjs ../../../src/engine.js salida_dir
const fs = require('fs'), path = require('path');
const src = process.argv[2], out = process.argv[3];
const tmp = path.join(out, 'engine.cjs'); fs.mkdirSync(out, { recursive: true }); fs.copyFileSync(src, tmp);
const E = require(path.resolve(tmp));
const idx = []; const fd = fs.openSync(path.join(out, 'sonidos.f32'), 'w'); let off = 0;
for (const ty of Object.keys(E.BANK)) {
  if (ty === 'tuvoz') continue;
  E.BANK[ty].forEach((b, i) => {
    let r; try { r = E.render(ty, i); } catch (e) { return; }
    const L = r.L, R = r.R, n = Math.min(L.length, 44100 * 2), m = new Float32Array(n);
    for (let k = 0; k < n; k++) m[k] = (L[k] + R[k]) / 2;
    fs.writeSync(fd, Buffer.from(m.buffer)); idx.push({ ty, v: i, n: b[0], off, len: n }); off += n;
  });
}
fs.closeSync(fd); fs.writeFileSync(path.join(out, 'indice.json'), JSON.stringify(idx)); fs.unlinkSync(tmp);
console.log('sonidos', idx.length);
