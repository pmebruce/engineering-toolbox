import {CFM,atmosphere,parseCurve,interpolate,scaleFan,systemPressure,thermalResult} from '../forced-heatsink/calc.mjs';
import {spreading} from '../spreading-resistance/calc.mjs';
import {properties} from './fluid.mjs';

const sum=xs=>xs.reduce((a,b)=>a+b,0);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function root(lo,hi,positive){
 for(let i=0;i<60;i++){let m=(lo+hi)/2;if(positive(m))hi=m;else lo=m}
 return (lo+hi)/2;
}
// All paths meet at the same isothermal surface. Shared layers carry Q once.
export function network(s,base,extra=0){
 const layers=s.layers.map(l=>({...l,r:l.kind==='k'?1000*l.t/(l.k*l.area):l.r}));
 const paths=[...new Set(layers.map(l=>l.path).filter(Boolean))];
 const R=id=>sum(layers.filter(l=>l.path===id).map(l=>l.r));
 const rp=paths.length?1/sum(paths.map(id=>1/R(id))):0;
 const total=R(0)+rp+extra;
 check(total>0&&Number.isFinite(total),'請至少保留一段有效熱阻。');
 const T=base+s.q*total;
 for(const l of layers){
  l.w=l.path?s.q*rp/R(l.path):s.q;
  l.dt=l.w*l.r;
  // Local derivative of Tj w.r.t. a proportional change of this resistance.
  l.sensitivity=l.dt*l.w/s.q;
 }
 if(extra)layers.push({name:'底板導熱與擴散',r:extra,w:s.q,dt:extra*s.q,sensitivity:extra*s.q,path:0});
 return {T,margin:s.tj-T,total,layers,base,allowed:s.tj-s.q*total};
}
export function airCase(s,speed=s.speed,dirty=s.dirty){
 const air=atmosphere(s.alt,s.inlet),factor=speed/100;
 const points=parseCurve(s.pq);
 check(points[0].p>0&&points.every((a,i)=>!i||a.p<=points[i-1].p),'請使用靜壓隨風量不增加的穩定段，起始靜壓須為正。');
 const fan=scaleFan(points.map(a=>({q:a.q*factor,p:a.p*factor**2})),{count:s.fans,arrangement:s.arr,densityRatio:air.rho/1.2});
 const g={L:s.length/1000,nFin:s.n,finH:s.height/1000,tFin:s.thick/1000,kFin:s.kfin,minorK:s.minor,gap:(s.width-s.n*s.thick)/(s.n-1)/1000};
 check(g.gap>0,'鰭片總厚度必須小於基板寬度。');
 const filter=q=>s.filter*dirty*(q/s.refair)**s.exponent;
 const sink=q=>systemPressure(g,air,q*CFM,s.bypass/100);
 const sys=q=>sink(q)+filter(q)+s.duct*(q/s.refair)**2;
 const end=fan.at(-1).q;
 const flow=root(0,end,q=>sys(q)>=interpolate(fan,q));
 const channel=flow*(1-s.bypass/100);
 const th=thermalResult(g,air,channel*CFM,s.q+s.other,s.inlet);
 const spread=s.spread==='yes'?spreading({a:s.a/1000,b:s.b/1000,c:s.width/1000,d:g.L,t:s.bt/1000,k:s.kfin,Q:s.q,Tref:s.inlet,h:1/(th.rsa*g.L*s.width/1000)}).Ravg:0;
 const net=network(s,th.Tb,spread);
 return {...net,flow,channel,dp:sys(flow),filter:filter(flow),sink:sink(flow),gap:g.gap*1000,th,
  noise:s.db+10*Math.log10(s.fans)+s.noiseExp*Math.log10(factor)-20*Math.log10(s.dist),
  chart:{end,flow,sys,source:q=>interpolate(fan,Math.min(q,end))}};
}
export function liquidCase(s){
 const [type,x]={water:['Water',0],eg50:['MEG',50],pg25:['MPG',25]}[s.fluid];
 const {rho,cp}=properties(type,s.tin,x,101325);
 const groups=s.groups;
 const K=sum(groups.map(g=>g.count*g.ref/Math.sqrt(g.dp)));
 const coeff=1/K**2+s.pipe/s.pipeRef**2;
 const pump=f=>Math.max(0,s.head*(1-(f/s.free)**2));
 const sys=f=>coeff*f*f;
 const flow=s.mode==='pump'?Math.sqrt(s.head/(coeff+s.head/s.free**2)):s.flow;
 const heat=sum(groups.map(g=>g.count*(s.q+g.bg)));
 const C=cp*rho/60000;
 const local=network(s,0);
 const rows=groups.map(g=>{
  const fraction=g.ref/Math.sqrt(g.dp)/K;
  const rate=fraction*flow,power=s.q+g.bg;
  const rise=q=>power/(2*C*q)+power*g.r*(g.ref/q)**s.exp;
  const avg=s.tin+power/(2*C*rate);
  const out=2*avg-s.tin,base=s.tin+rise(rate);
  const required=rise(fraction*1e6)>local.allowed-s.tin?Infinity:root(0,1e6,f=>rise(fraction*f)<=local.allowed-s.tin);
  return {rate,avg,out,base,power,required,T:base+local.T};
 });
 const worst=rows.reduce((a,b)=>a.T>b.T?a:b);
 const net=network(s,worst.base);
 const gamma=Math.log(s.rh/100)+17.62*s.air/(243.12+s.air);
 const dew=243.12*gamma/(17.62-gamma);
 const minTin=dew+s.dewMargin;
 const maxTin=s.tin+net.margin;
 const out=s.tin+heat/(C*flow);
 let hx=null;
 if(s.hx==='dry'){
  const ca=1.2*1006*s.hxCfm*CFM,cl=C*flow;
  const low=Math.min(ca,cl),ratio=low/Math.max(ca,cl),ntu=s.ua/low;
  const f=-Math.expm1(-ntu*(1-ratio));
  const effectiveness=ratio>0.999999?ntu/(1+ntu):f/(1-ratio+ratio*f);
  hx={capacity:effectiveness*low*(out-s.hxAir),balance:s.hxAir+heat/(effectiveness*low)-heat/cl};
 }
 const electric=sys(flow)*flow/60/(s.effPump/100);
 return {...net,hx,rows,worst:rows.indexOf(worst),heat,flow,dp:sys(flow),branchDp:(flow/K)**2,out,dew,minTin,maxTin,electric,
  minFlow:Math.max(...rows.map(r=>r.required)),rho,cp,
  chart:{end:s.mode==='pump'?s.free:flow*1.35,flow,sys,source:s.mode==='pump'?pump:null}};
}
