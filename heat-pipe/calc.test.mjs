import assert from 'node:assert/strict';
import {waterProps, capillaryLimit} from './calc.mjs';

const w = waterProps(60);
assert.ok(w.sigma > 0.06 && w.hfg > 2e6);

const base = {
  kind: 'hp', diameter: 0.006, wick: 'sintered', Le: 0.03, La: 0.08, Lc: 0.04,
  Leff: 0.115, bends: 0, tiltDeg: 0, temp: 60, Q: 15
};
const r = capillaryLimit(base);
assert.ok(r.Qmax > 10, r.Qmax);
assert.ok(r.dT > 0 && r.keff > 1000);
assert.equal(r.dry, r.Qmax < 15);

const anti = capillaryLimit({...base, tiltDeg: 90});
assert.ok(anti.Qmax < r.Qmax);
const assist = capillaryLimit({...base, tiltDeg: -90});
assert.ok(assist.Qmax > r.Qmax);
const bent = capillaryLimit({...base, bends: 2});
assert.ok(bent.Qmax < r.Qmax);
const groove = capillaryLimit({...base, wick: 'groove', tiltDeg: 90});
assert.ok(groove.Qmax < capillaryLimit({...base, wick: 'groove'}).Qmax);

const vc = capillaryLimit({
  kind: 'vc', thickness: 0.003, width: 0.08, length: 0.10, wick: 'sintered',
  Le: 0.02, La: 0.04, Lc: 0.03, Leff: 0.07, bends: 0, tiltDeg: 0, temp: 55, Q: 40,
  diameter: 0.006
});
assert.ok(vc.Qmax > 0 && vc.keff > 500);
console.log('heat-pipe defaults', {
  Qmax: +r.Qmax.toFixed(2), margin: +r.margin.toFixed(3), dT: +r.dT.toFixed(2), keff: +r.keff.toFixed(0)
});
