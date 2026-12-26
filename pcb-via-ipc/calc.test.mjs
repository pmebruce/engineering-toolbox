import assert from 'node:assert/strict';
import {viaResistance, viaArray, ipc2221Rise, ipc2152Rise, traceRise, traceSection} from './calc.mjs';

const close = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

const air = viaResistance({thickness: 0.0016, drill: 0.0003, plate: 25e-6, fill: 'air'});
const copper = viaResistance({thickness: 0.0016, drill: 0.0003, plate: 25e-6, fill: 'copper'});
assert.ok(copper.R < air.R);
const arr = viaArray({
  thickness: 0.0016, drill: 0.0003, plate: 25e-6, fill: 'air', N: 16, Q: 3,
  viaInPad: true, pitch: 0.0008, padArea: 64e-6
});
close(arr.Rarr, air.R / 16);
close(arr.dT, 3 * arr.Rarr);
assert.ok(arr.warnings.length >= 1);

const {areaMil2} = traceSection(0.001, 1);
assert.ok(areaMil2 > 50 && areaMil2 < 60);
const dT = ipc2221Rise(2, areaMil2, false);
assert.ok(dT > 5 && dT < 40, dT);
assert.ok(ipc2152Rise(2, areaMil2, false, 1) < dT);

const tr = traceRise({
  width: 0.001, oz: 1, current: 2, length: 0.1, Tamb: 25, internal: false, targetDT: 10
});
assert.ok(tr.dT2152 > 0 && tr.R > 0 && tr.vDrop > 0);
assert.ok(tr.reverse.width > 0.0002);
console.log('pcb-via defaults', {
  Rvia: +air.R.toFixed(2), Rarr: +arr.Rarr.toFixed(3), dTvia: +arr.dT.toFixed(2),
  dT2152: +tr.dT2152.toFixed(2), widthMin: +(tr.reverse.width * 1000).toFixed(3)
});
