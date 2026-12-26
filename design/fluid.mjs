// Coefficients and property model from fluid-properties/index.html (v2.8).
const DATA={"Air":{"name":"Air","description":"Air, gaseous phase at 1 atm (101325 Pa)","reference":"Lemmon-JPCRD-2000; Lemmon-IJT-2004","Tbase":360.65,"Tmin":198.14999999999998,"Tmax":523.15,"xbase":0,"xmin":0,"xmax":1,"xid":"pure","density":{"NRMS":0.004810727683739646,"coeffs":[[0.9731377204938464],[-0.002673260039587141],[0.000009363176076421318],[-2.7779101420879868e-8]],"type":"polynomial"},"density_cheb":{"NRMS":0.004810727683739646,"Trange":[198.14999999999998,523.15],"coeffs":[[1.0967609046278466],[-0.5238051751170018],[0.12362318413400042],[-0.029800139561363737]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0},"specific_heat":{"NRMS":0.0015192579258026188,"coeffs":[[1010.1381836670001],[0.08724844745590299],[0.00040064968051053973],[-8.867789581359177e-8]],"type":"polynomial"},"specific_heat_cheb":{"NRMS":0.0015192579258026188,"Trange":[198.14999999999998,523.15],"coeffs":[[1015.4280114799908],[13.892484034188158],[5.289827812990723],[-0.09512955913203314]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0},"conductivity":{"NRMS":0.00011341350214211215,"coeffs":[[0.030754271682824127],[0.0000698795213954844],[-3.35034769348712e-8],[3.7728711330538117e-11]],"type":"polynomial"},"viscosity":{"NRMS":0.0017310189869592459,"coeffs":[-700.879168909965,216.13711261844045,9.538652479388192],"type":"exponential"},"T_freeze":{"NRMS":null,"coeffs":"null","type":"notdefined"}},"MEG":{"name":"MEG","description":"Ethylene Glycol - aq","reference":"Melinder2010","Tbase":304.878,"Tmin":173.15,"Tmax":373.15,"xbase":0.308462,"xmin":0,"xmax":0.6,"xid":"mass","density":{"NRMS":null,"coeffs":[[1034,131.1,0.749,-106.2,-96.23,489.1],[-0.4781,-0.6876,0.7855,1.229,-7.211,0],[-0.002692,0.004805,-0.003995,-0.01153,0,0],[0.000004725,0.00000169,0.00004982,0,0,0]],"type":"polynomial"},"density_cheb":{"NRMS":null,"Trange":[173.15,373.15],"coeffs":[[1030.59957584,180.919920301,-73.4715348134,-214.450570796,132.560608,489.1],[-25.7569457677,-97.4727283461,156.311301797,196.064768,-721.1,0],[-15.708722,23.2206952,-43.6853344,-57.65,0,0],[1.18125,0.4225,12.455,-2.84217094304e-14,9.94759830064e-14,0]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0.308462},"specific_heat":{"NRMS":null,"coeffs":[[3737,-1799,-993.3,2610,1537,-16180],[2.93,10.46,3.516,-1.189,-42.72,0],[-0.004675,-0.04147,0.05109,-0.1643,0,0],[-0.00001389,0.00001847,-0.0007138,0,0,0]],"type":"polynomial"},"specific_heat_cheb":{"NRMS":null,"Trange":[173.15,373.15],"coeffs":[[3623.00996496,-2389.35148329,-435.464972962,1660.82937083,2892.42016,-16180],[308.053402845,1328.58246822,-723.514157814,923.68208,-4272,0],[-16.7644712,-216.1402424,595.161696,-821.5,0,0],[-3.4725,4.6175,-178.45,-2.27373675443e-13,1.13686837722e-12,0]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0.308462},"conductivity":{"NRMS":null,"coeffs":[[0.472,-0.4286,0.1747,0.03017,-0.1322,0.2678],[0.0008903,-0.001473,0.0006814,-0.002412,0.002555,0],[-0.000001058,0.00001059,-0.00003612,0.00004004,0,0],[-2.789e-9,-1.142e-8,2.365e-8,0,0,0]],"type":"polynomial"},"viscosity":{"NRMS":null,"coeffs":[[-6.437255,2.471,0.03328,1.659,3.089,-18.65],[-0.0255,-0.01171,0.01086,0.003157,0.01831,0],[0.0001782,0.0001052,0.0001051,0.0004063,0,0],[-7.669e-7,-0.000001634,-0.000006475,0,0,0]],"type":"exppolynomial"},"T_freeze":{"NRMS":null,"coeffs":[[257.9,-80.8,-133.4,-72.93,100.6,11.4]],"type":"polynomial"}},"MPG":{"name":"MPG","description":"Propylene Glycol - aq","reference":"Melinder2010","Tbase":305.8583,"Tmin":173.15,"Tmax":373.15,"xbase":0.307031,"xmin":0,"xmax":0.6,"xid":"mass","density":{"NRMS":null,"coeffs":[[1018,76.04,-24.98,-155,-113.1,234.2],[-0.5406,-0.945,0.27,2.829,-2.221,0],[-0.002666,0.005541,-0.004018,-0.007175,0,0],[0.00001347,-0.00001343,0.00003376,0,0,0]],"type":"polynomial"},"density_cheb":{"NRMS":null,"Trange":[173.15,373.15],"coeffs":[[1012.41987265,147.641322707,-75.9446566007,-291.082831678,-40.4548657,234.2],[-22.194239736,-145.130194769,89.4396573787,329.8364105,-222.1,0],[-19.938712015,34.294087035,-36.65348312,-35.875,-1.42108547152e-14,0],[3.3675,-3.3575,8.44,-5.68434188608e-14,4.61852778244e-14,0]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0.307031},"specific_heat":{"NRMS":null,"coeffs":[[3882,-1304,-1598,353.9,5000,-4959],[2.699,5.07,0.9534,31.02,-71.35,0],[-0.001659,-0.004752,0.1167,-0.295,0,0],[-0.00001032,0.0001522,-0.000487,0,0,0]],"type":"polynomial"},"specific_heat_cheb":{"NRMS":null,"Trange":[173.15,373.15],"coeffs":[[3789.0748121,-1578.67382136,-664.859157443,-2451.31216822,7333.737205,-4959],[269.700411316,701.084538027,-1189.62430707,5031.7897,-7135,0],[-3.23175516,-98.4330489,822.4341315,-1475,4.54747350886e-13,0],[-2.58,38.05,-121.75,-9.09494701773e-13,9.09494701773e-13,0]],"fit_source":"basis_conversion","type":"chebyshev","xbase":0.307031},"conductivity":{"NRMS":null,"coeffs":[[0.4513,-0.4795,0.2076,-0.09083,-0.05952,0.2104],[0.0007955,-0.001678,0.001563,-0.002518,-0.003605,0],[3.482e-8,0.000008941,-0.00004615,0.00006543,0,0],[-5.966e-9,1.493e-8,9.897e-8,0,0,0]],"type":"polynomial"},"viscosity":{"NRMS":null,"coeffs":[[-6.224055,3.328,0.5453,-3.9,-1.587,35.64],[-0.03045,-0.03984,-0.00086,0.1054,0.04475,0],[0.0002525,0.0004332,-0.0001593,-0.001589,0,0],[-0.000001399,-0.00000186,-4.465e-7,0,0,0]],"type":"exppolynomial"},"T_freeze":{"NRMS":null,"coeffs":[[259.9,-66.31,-109.4,-228.3,-340.9,146.5]],"type":"polynomial"}},"Water":{"name":"Water"}};

function polynomial(c,t,x){return c.reduce((sum,row,i)=>sum+row.reduce((s,a,j)=>s+a*Math.pow(x,j),0)*Math.pow(t,i),0)}
function chebyshev(block,T){
 const z=(2*T-block.Trange[0]-block.Trange[1])/(block.Trange[1]-block.Trange[0]);
 let a=1,b=z,sum=block.coeffs[0][0];
 if(block.coeffs.length>1)sum+=block.coeffs[1][0]*b;
 for(let i=2;i<block.coeffs.length;i++){const c=2*z*b-a;sum+=block.coeffs[i][0]*c;a=b;b=c}return sum;
}
function value(d,key,T,x){
 const block=d[key],dt=T-d.Tbase,dx=x-d.xbase;
 if((key==='density'||key==='specific_heat')&&d.name==='Water'&&d[key+'_cheb'])return chebyshev(d[key+'_cheb'],T);
 if(block.type==='polynomial')return polynomial(block.coeffs,dt,dx);
 if(block.type==='exppolynomial')return Math.exp(polynomial(block.coeffs,dt,dx));
 if(block.type==='exponential'){const c=block.coeffs;return Math.exp(c[0]/(T+c[1])-c[2])}
 throw Error('不支援的物性公式');
}
function limits(fluid,conc){
 if(!DATA[fluid])throw Error('請選擇有效流體。');
 if(!Number.isFinite(conc)||conc<0||conc>60)throw Error('EG／PG 濃度範圍為 0～60 wt%。');
 if(fluid==='Air')return {min:-50,max:200,freeze:null};
 if(fluid==='Water')return {min:0,max:95,freeze:0};
 const d=DATA[fluid],f=conc===0?0:polynomial(d.T_freeze.coeffs,0,conc/100-d.xbase)-273.15;
 return {min:Math.max(-50,f),max:95,freeze:f};
}
const altitudeScale=unit=>unit==='ft'?0.3048:1;
function pressureAt(altitude){
 if(Math.abs(altitude-11000)<1e-8)altitude=11000;
 if(!(altitude>=0 && altitude<=11000))return NaN;
 return 101325*(1-0.00649*altitude/288.14)**5.256;
}
function waterBoiling(pressure){
 const coefficients=[-7.85951783,1.84408259,-11.7866497,22.6807411,-15.9618719,1.80122502];
 const powers=[1,1.5,3,3.5,4,7.5];
 let low=273.16,high=374;
 for(let i=0;i<32;i++){
  const t=(low+high)/2,tau=1-t/647.096;
  const sum=coefficients.reduce((acc,c,j)=>acc+c*tau**powers[j],0);
  if(22.064e6*Math.exp(647.096/t*sum)<pressure)low=t;
  else high=t;
 }
 return (low+high)/2-273.15;
}
function properties(fluid,temp,conc,pressure){
 if(!Number.isFinite(pressure))throw Error('海拔超出範圍或未填寫（上限 11,000 m）。');
 if(!Number.isFinite(temp))throw Error('請輸入有效溫度。');
 const l=limits(fluid,conc);
 if(temp<l.min-1e-8||temp>l.max+1e-8)throw Error('此條件允許溫度 '+l.min.toFixed(1)+'～'+l.max+'°C；低於冰點或超出範圍時不計算。');
 const d=DATA[fluid==='Water'?'MEG':fluid],T=temp+273.15,x=(fluid==='MEG'||fluid==='MPG')?conc/100:0;
 const rho=fluid==='Air'?pressure/(287.05*T):value(d,'density',T,x),cp=value(d,'specific_heat',T,x),k=value(d,'conductivity',T,x),mu=value(d,'viscosity',T,x);
 const r={rho,cp,k,mu,nu:mu/rho,pr:mu*cp/k,diff:k/(rho*cp),volcp:rho*cp};
 if(Object.values(r).some(v=>!Number.isFinite(v)||v<=0))throw Error('此條件下物性無效，請修改輸入。');
 return {...r,freeze:l.freeze};
}

export {properties};
