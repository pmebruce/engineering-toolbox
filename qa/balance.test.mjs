import assert from 'node:assert/strict';
import {solveEnclosure} from '../enclosure-thermal/calc.mjs';
const p={L:.6,W:.5,H:.8,Ta:25,Tr:25,limit:80,bottom:true};
let max=0;
for(const eps of [.1,.9]){
  let last=0;
  for(let Q=0;Q<=1000;Q++){
    const r=solveEnclosure({...p,eps,Q});
    max=Math.max(max,Math.abs(Q-r.qc-r.qr));
    assert.ok(r.Ts>last && max<1e-7);
    last=r.Ts;
  }
}
const manual=solveEnclosure({...p,Q:100,eps:0,mode:'manual',h:5});
assert.ok(Math.abs(manual.Ts-(25+100/(5*2*(.3+.48+.4))))<1e-8);
console.log('2002 balance checks, max error (W)',max);
