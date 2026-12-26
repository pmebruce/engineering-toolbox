import assert from 'node:assert/strict';
import {planLayout, sectionLayout, renderSchematic} from './schematic.mjs';

const demo = {
  shape: 'rect', a: 0.012, b: 0.012, radius: 0.006, c: 0.06, d: 0.06, t: 0.005,
  k: 167, Q: 25, hMode: 'h', h: 600, Rsink: 0.4, Tref: 35
};
const result = {k: 167, h: 600, Tmax: 50.7, Tavg: 49.9};

const small = planLayout(demo);
const large = planLayout({...demo, a: 0.03, b: 0.03});
assert.ok(large.sw > small.sw && large.sd > small.sd);

const thin = sectionLayout(demo);
const thick = sectionLayout({...demo, t: 0.02});
assert.ok(thick.plateH > thin.plateH);
assert.ok(sectionLayout({...demo, a: 0.03}).srcW > thin.srcW);

const html = renderSchematic(demo, result);
for (const token of ['schematic-plan', 'schematic-section', '熱點', 'T_max', '平均', 'T_avg', 'h / R_sink', '50.7', '49.9', 'a 12.0', 'b 12.0', 'c 60.0', 'd 60.0', 't 5.00']) {
  assert.ok(html.includes(token), token);
}

const circ = renderSchematic({...demo, shape: 'circle'}, result);
assert.ok(circ.includes('圓形') && circ.includes(' r ') && circ.includes('<circle'));

const sink = renderSchematic({...demo, hMode: 'rsink'}, result);
assert.ok(sink.includes('R_sink'));
