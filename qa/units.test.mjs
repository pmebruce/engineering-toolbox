import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../appearance.js',import.meta.url),'utf8');
const {convert,groups,fieldMap}=vm.runInNewContext(js.slice(js.indexOf('const groups={'),js.indexOf('// End unit definitions'))+';({convert,groups,fieldMap})');
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b)));
assert.equal(Object.keys(fieldMap).length,23);
for(const spec of Object.values(fieldMap))for(const field of spec.split(' ')){
  const [id,label,g,u]=field.split(':');assert.ok(id&&label&&groups[g]&&(!u||groups[g][1][u]));
}
assert.equal(Object.keys(groups.air[1])[0],'CFM');
assert.equal(Object.keys(groups.liquid[1])[0],'L/min');
assert.equal(Object.keys(groups.temp[1])[0],'°C');
close(convert(1,'air','CFM','m³/h'),1.69901079552);
close(convert(1,'liquid','US GPM','L/min'),3.785411784);
close(convert(0,'temp','°C','°F'),32);
close(convert(10,'delta','K','Δ°F'),18);
close(convert(1,'pressure','psi','Pa'),6894.757293168);
close(convert(1,'size','in','mm'),25.4);
for(const [g,[,u]] of Object.entries(groups))for(const a of Object.keys(u))for(const b of Object.keys(u))
 for(const x of [0,.0001,1,400,10000]) close(convert(convert(x,g,a,b),g,b,a),x);
