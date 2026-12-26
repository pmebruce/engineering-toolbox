import assert from 'node:assert/strict';
import {atmosphere, parseCurve, scaleFan, calculate, FAN_PRESETS, CFM} from './calc.mjs';

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

const sea = atmosphere(0, 35);
close(sea.p, 101325, 1e-9);
assert.ok(sea.rho > 1.1 && sea.rho < 1.2);
const high = atmosphere(3000, 35);
assert.ok(high.rho < sea.rho * 0.75);

const fan = parseCurve(FAN_PRESETS['80mm']);
assert.equal(fan[0].q, 0);
assert.equal(fan.at(-1).p, 0);
const parallel = scaleFan(fan, {count: 2, arrangement: 'parallel'});
close(parallel.at(-1).q, 64);
const series = scaleFan(fan, {count: 2, arrangement: 'series'});
close(series[0].p, 90);
const thin = scaleFan(fan, {densityRatio: 0.7});
close(thin[0].p, 31.5);

const input = {
  L: 0.10, baseW: 0.080, finH: 0.025, tFin: 0.0015, nFin: 12, kFin: 200,
  Q: 40, Tin: 35, altitude: 0, bypass: 0, minorK: 1.5,
  pq: FAN_PRESETS['80mm'], fanCount: 1, arrangement: 'parallel'
};
const r = calculate(input);
assert.ok(r.op.qCfm > 8 && r.op.qCfm < 32, r.op.qCfm);
assert.ok(Math.abs(r.op.pFan - r.op.pSys) < 0.4);
assert.ok(r.th.v > 0.5 && r.th.h > 15);
assert.ok(r.th.eta > 0.5 && r.th.eta <= 1);
assert.ok(r.th.Tb > input.Tin && r.th.dTair > 0);
assert.ok(r.th.rsa > 0.05 && r.th.rsa < 3);

const bypass = calculate({...input, bypass: 0.25});
assert.ok(bypass.op.qCfm > r.op.qCfm);
assert.ok(bypass.th.Tb > r.th.Tb);

const alt = calculate({...input, altitude: 3000});
assert.ok(alt.dens < 0.75);
assert.ok(alt.th.Tb > r.th.Tb);

assert.throws(() => parseCurve('0,10\n10,12'));
assert.throws(() => calculate({...input, nFin: 80}));
console.log('forced-heatsink defaults', {
  cfm: +r.op.qCfm.toFixed(2), Pa: +r.op.p.toFixed(2),
  Tb: +r.th.Tb.toFixed(2), rsa: +r.th.rsa.toFixed(3), h: +r.th.h.toFixed(1)
});
