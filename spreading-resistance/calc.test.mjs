import assert from 'node:assert/strict';
import {spreading, calculate} from './calc.mjs';

const close = (a, b, tol = 0.02) => assert.ok(Math.abs(a - b) < tol * Math.max(1e-9, Math.abs(b)), `${a} != ${b}`);

const full = spreading({
  shape: 'rect', a: 0.04, b: 0.04, c: 0.04, d: 0.04, t: 0.005, k: 200, h: 500, Q: 20, Tref: 25, modes: 24
});
assert.ok(Math.abs(full.RsAvg) < 0.02, full.RsAvg);
close(full.R1d, 0.005 / (200 * 0.04 * 0.04), 1e-9);

const small = spreading({
  shape: 'rect', a: 0.01, b: 0.01, c: 0.05, d: 0.05, t: 0.004, k: 167, h: 800, Q: 15, Tref: 40, modes: 36
});
assert.ok(small.RsMax > small.RsAvg && small.RsAvg > 0);
assert.ok(small.Tmax > small.Tavg && small.Tavg > small.Tbase);
assert.ok(small.R1d > 0);

const thin = spreading({shape: 'rect', a: 0.01, b: 0.01, c: 0.05, d: 0.05, t: 0.001, k: 167, h: 800, Q: 15, Tref: 40, modes: 36});
const thick = spreading({shape: 'rect', a: 0.01, b: 0.01, c: 0.05, d: 0.05, t: 0.012, k: 167, h: 800, Q: 15, Tref: 40, modes: 36});
assert.ok(thick.RsMax > thin.RsMax);
assert.ok(thick.RsMax < 0.35);

const circ = spreading({
  shape: 'circle', radius: 0.005, c: 0.05, d: 0.05, t: 0.004, k: 167, h: 800, Q: 15, Tref: 40, modes: 36
});
assert.ok(circ.RsAvg > 0);

const demo = calculate({
  shape: 'rect', a: 0.012, b: 0.012, radius: 0.006, c: 0.06, d: 0.06, t: 0.005,
  material: 'al6061', k: 167, hMode: 'h', h: 600, Rsink: 0.4, Q: 25, Tref: 35
});
assert.ok(demo.scan.rows.length > 10);
console.log('spreading defaults', {
  RsAvg: +demo.RsAvg.toFixed(4), RsMax: +demo.RsMax.toFixed(4),
  Tmax: +demo.Tmax.toFixed(2), Tavg: +demo.Tavg.toFixed(2), R1d: +demo.R1d.toFixed(4)
});
