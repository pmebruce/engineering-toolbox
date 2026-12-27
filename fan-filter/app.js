import {FLOW,PRESSURE,parsePoints,intersections,calculate,interpolate,advancedResistance} from './calc.mjs?v=1.2.2';
const $=id=>document.getElementById(id),ids=['dustMode','cleanPa','finalPa','media','meshK','exponent','fanName','filterName','fanText','filterText','fanFlow','fanPressure','filterFlow','filterPressure','width','height','count','arrangement','speed','method','reference','extra','dirty','displayFlow','displayPressure','samples','resistanceType','density','viscosity','lengthScale','depth'];
const units={CFM:'CFM','m3/h':'m³/h','L/s':'L/s','m3/s':'m³/s',Pa:'Pa',kPa:'kPa',mmH2O:'mmH₂O',inH2O:'inH₂O'};
const example={dustMode:'1.5',cleanPa:'',finalPa:'',media:'',meshK:'5.7',exponent:'1.5',fanName:'示範 120 mm 風扇',filterName:'示範濾網',fanText:'0, 95\n20, 88\n40, 72\n60, 50\n80, 27\n99, 0',filterText:'0, 0\n40, 7\n80, 23\n120, 46\n160, 77\n200, 115',fanFlow:'CFM',fanPressure:'Pa',filterFlow:'CFM',filterPressure:'Pa',width:'263',height:'120',count:'2',arrangement:'parallel',speed:'100',method:'interpolation',reference:'100',extra:'0',dirty:'1.5',displayFlow:'CFM',displayPressure:'Pa',samples:'21',resistanceType:'planar',density:'1.2',viscosity:'0.0000181',lengthScale:'1',depth:'10'};
let isDemo=true,result=null,state=null,chartSvg='',toastTimer,advancedResult=null;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
function read(){return Object.fromEntries(ids.map(id=>[id,$(id).value]));}
function apply(s){for(const id of ids)if(s[id]!==undefined)$(id).value=String(s[id]);}
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3500);}
function save(){try{localStorage.setItem('fan-filter-v1',JSON.stringify({...read(),isDemo}));$('save-status').textContent='已保存於本機 · 不上傳';}catch{$('save-status').textContent='本機儲存不可用 · 請匯出留存';}}
function rootMarkup(roots){if(!roots.length)return '<p class="op-detail">有效資料範圍內沒有交點</p>';return roots.map((r,i)=>`<div class="op-detail">${roots.length>1?`交點 ${i+1} · `:''}<div class="metric"><b>${fmt(r.q/FLOW[state.displayFlow],state.displayFlow==='m3/s'?4:2)}</b><span>${units[state.displayFlow]}</span></div><div>系統壓差 ${fmt(r.p/PRESSURE[state.displayPressure],state.displayPressure==='Pa'?2:3)} ${units[state.displayPressure]}</div><small>${r.coincident?'曲線重合 · 工作點不唯一':r.stable?'局部斜率：恢復方向（僅初步判讀）':'局部斜率：需進一步確認'}</small></div>`).join('');}
// Leave the user's manual curve in the form. Only the working copy uses a preset.
const pads={
 g2:[5,2.5,34],g3a:[10,2.5,46],g3b:[15,2.5,63],g4a:[20,2,64],g4b:[25,2,69]
};
const hencolin='https://www.hencolin.com/wp-content/uploads/2023/12/Polyester-Filter-Media-Rolls-Pads.pdf';
const spcb='https://assets.spcb.co.uk/docs/specification-files/specs-filters/Finepleat-Panels-M5-M6-Technical-Sheets.pdf#page=1';
const gradeNotes={
 G2:'適合先攔截較大的粉塵。若重視細塵，請另查粒子效率。',
 G3:'可用於電源進風預過濾。比較 10 與 15 mm 時，請用同一迎風面積和風扇設定。',
 G4:'初效濾網中重量捕集率較高。可比較 20 與 25 mm 在相同風量下的壓降。',
 M5:'舊稱 F5。用 0.4 μm 粒子效率評估細塵，請注意本款摺疊濾網的曲線只到 2 m/s。'
};
function syncGrade(id){
 const grade=({g2:'G2',g3a:'G3',g3b:'G3',g4a:'G4',g4b:'G4',m5:'M5'})[id];
 const badge=grade==='M5'?'M5 / F5':grade||'G1–F9';
 if($('grade-guide').dataset.selection===id)return;
 $('grade-guide').dataset.selection=id;
 $('grade-badge').textContent=badge;
 $('grade-tip').textContent=grade?'已選 '+badge+'　'+gradeNotes[grade]:
   id==='mesh'?'網片的 K 值只描述阻抗，無法由 K 判定過濾等級。':
   id==='none'?'目前以無濾網作比較基準。':'自訂曲線請依產品規格查等級，單靠壓降無法判定。';
 for(const row of $('grade-guide').querySelectorAll('[data-grade]')){
  if(row.dataset.grade===grade)row.setAttribute('aria-current','true');
  else row.removeAttribute('aria-current');
 }
}
function chooseMedia(s){
 syncGrade(s.media);
 const id=s.media,pad=pads[id],mesh=id==='mesh',off=id==='none',pleat=id==='m5';
 $('power-field').hidden=!pad;
 $('k-field').hidden=!mesh;
 $('manual-curve').hidden=$('manual-method').hidden=!!id;
 $('preset-details').hidden=!id;
 $('source-link').hidden=!(pad||pleat);
 $('source-link').href=pleat?spcb:hencolin;
 $('media-summary').textContent='自訂曲線保留在本機。切換濾網會沿用風扇、迎風尺寸與其他阻抗。';
 $('media-result').textContent='';
 $('advanced-source').textContent='';
 if(!id)return;
 const label=$('media').selectedOptions[0].textContent;
 let points=[],note='',model='';
 if(pleat){
  // SPCB NP512424 p.1. Approximate readings from the curve, not a certified table.
  points=[0,4,10,16,24,33,43,53,64].map((p,i)=>[i/4,p]);
  model='原圖估讀';
  note='SPCB NP512424，594 × 594 mm。依原圖估讀 0–2 m/s，超出範圍不外推。縮放尺寸假設摺距與有效面積比例相同。';
 }else{
  const rho=Number(s.density),k=Number(s.meshK),n=Number(s.exponent);
  if(pad){
   const [mm,v,p]=pad;
   model='單點推估 n='+n;
   note='漢克林 '+mm+' mm，規格表初阻 '+p+' Pa @ '+v+' m/s。由單點推估 Δp = '+p+' × (v / '+v+')ⁿ，指數為假設。';
   s.rated=v;
  }else if(mesh){
   model='K='+s.meshK+' 推估';
   note='以迎風面風速計算 Δp = Kρv² / 2。K 預填 5.7 是試算值，請依開孔率或實測修正。密度沿用 Advanced 設定。';
  }else{
   model='基準';
   note='濾網壓降設為零，保留其他系統阻抗。';
  }
  let vmax=pad?pad[1]:1;
  try{
   const free=parsePoints(s.fanText).at(-1).q*FLOW[s.fanFlow]*Number(s.speed)/100*(s.arrangement==='parallel'?Number(s.count):1);
   const v=free*1e6/(Number(s.width)*Number(s.height));
   if(Number.isFinite(v)&&v>0)vmax=Math.max(vmax,v);
  }catch{} // The calculator reports invalid fan data separately.
  const vs=Array.from({length:25},(_,i)=>vmax*(i/24));
  if(pad){
   const near=vs.findIndex(v=>Math.abs(v-pad[1])<1e-9);
   if(near<0)vs.push(pad[1]);else vs[near]=pad[1];
  }
  vs.sort((a,b)=>a-b);
  points=vs.map(v=>[v,off?0:pad?pad[2]*(v/pad[1])**n:.5*rho*k*v*v]);
 }
 $('media-summary').textContent=note;
 s.filterName=label+' · '+model;
 s.filterFlow='m/s';s.filterPressure='Pa';s.method='interpolation';
 s.filterText=points.map(([v,p])=>v+', '+p).join('\n');
 if(mesh&&(!Number.isFinite(+s.meshK)||+s.meshK<=0||!(Number(s.density)>0))){
  s.filterText='';$('media-summary').textContent='請輸入正的 K 值及空氣密度。';
 }
 $('preset-values').textContent=s.filterText?points.map(([v,p])=>fmt(v,4)+' m/s　'+fmt(p,3)+' Pa').join('\n'):'等待有效參數';
 $('active-curve').textContent=s.filterName;
 $('advanced-source').textContent=s.filterName+'。係數由所選模型換算，請勿當作實測。Volume 請核對模型厚度。';
}


const presetFactors=['1','1.25','1.5','2','3'];
function factorMode(v){
 const n=String(Number(v));
 return presetFactors.includes(n)?n:'custom';
}
function syncDust(){
 const mode=$('dustMode').value,ratio=mode==='ratio',off=$('media').value==='none';
 const input=$('dirty'),hint=$('dustHint');
 $('ratioFields').hidden=!ratio||off;
 input.readOnly=ratio;
 input.disabled=$('dustMode').disabled=off;
 hint.textContent='';
 if(off){hint.textContent='無濾網時積塵不影響風量。切回濾網後會沿用原設定。';return}
 if(ratio){
  const a=+$('cleanPa').value,b=+$('finalPa').value;
  const valid=a>0&&b>=a&&b/a<=10;
  input.value=valid?String(b/a):'';
  hint.textContent=valid?fmt(b,4)+' ÷ '+fmt(a,4)+' ≈ '+fmt(b/a,4)+' 倍':'初期壓降須大於 0，終期壓降須為初期的 1～10 倍。';
 }else if(mode!=='custom')input.value=mode;
 else hint.textContent='可輸入 1～10 倍，例如 1.75。';
}
// Re-solve the fan/system intersections at each multiplier. Never bridge
// a missing, ambiguous or coincident operating point.
function drawDust(r,s){
 const box=$('dustPlot'),readout=$('dustReadout');
 const single=roots=>roots.length===1&&!roots[0].coincident?roots[0].q:null;
 const clean=single(r.roots),dirty=single(r.dirtyRoots);
 const flow=q=>fmt(q/FLOW[s.displayFlow],s.displayFlow==='m3/s'?5:2)+' '+units[s.displayFlow];
 const limit=Math.max(3,Math.ceil(r.dirty));
 const markers=[...new Set([1,1.25,1.5,2,3,limit,r.dirty])].sort((a,b)=>a-b);
 const knots=s.method==='quadratic'?[r.fan[0].q,r.fan.at(-1).q]:r.filter.map(p=>p.q);
 const points=markers.map(m=>{
  const q=m===1?clean:m===r.dirty?dirty:single(intersections(r.fan,v=>r.system(v,m),knots));
  return {m,q};
 });
 readout.textContent='基準 '+(clean===null?'無唯一交點':flow(clean))+'　→　'+fmt(r.dirty,4)+' 倍 '+(dirty===null?'無唯一交點':flow(dirty));
 if(clean>0&&dirty!==null)readout.textContent+='（保留 '+fmt(100*dirty/clean,1)+'%）';
 const valid=points.filter(p=>p.q!==null);
 if(!valid.length){box.textContent='資料範圍內找不到唯一工作點，請檢查曲線。';return}
 const top=Math.max(...valid.map(p=>p.q))||1;
 const x=m=>66+(m-1)*254/(limit-1),y=q=>172-q/top*126;
 const label=(a,b,str,anchor='middle')=>`<text x="${a}" y="${b}" text-anchor="${anchor}" fill="#244861" font-size="16">${str}</text>`;
 let art=label(6,22,'工作風量 ('+units[s.displayFlow]+')','start');
 for(let i=0;i<=4;i++){
  const q=top*i/4;
  const n=q/FLOW[s.displayFlow];
  const val=String(+n.toPrecision(3));
  art+=`<path d="M66 ${y(q)}H320" stroke="#cddfe5"/>`+label(60,y(q)+5,val.length>6?n.toExponential(1):val,'end');
 }
 const ticks=limit===3?[1,1.5,2,2.5,3]:[1,(limit+1)/2,limit];
 for(const m of ticks)art+=label(x(m),195,m);
 art+=label(180,220,'濾網壓降倍率 (×)');
 let last;
 for(const {m,q} of points){
  if(q===null){last=null;continue}
  if(last)art+=`<path d="M${last}L${x(m)} ${y(q)}" stroke="#007274" stroke-width="3"/>`;
  last=x(m)+' '+y(q);
 }
 for(const {m,q} of valid){
  const active=m===r.dirty;
  if(active)art+=`<path d="M${x(m)} ${y(q)}V172" stroke="#af4519" stroke-width="2" stroke-dasharray="4 4"/>`;
  art+=`<circle cx="${x(m)}" cy="${y(q)}" r="${active?7:4}" fill="${active?'#b74711':'#007274'}" stroke="white" stroke-width="1.5"><title>${fmt(m,4)} × · ${flow(q)}</title></circle>`;
 }
 box.innerHTML=`<svg role="img" aria-label="濾網壓降倍率與工作風量" viewBox="0 0 350 230">${art}</svg>`;
 const missing=points.filter(p=>p.q===null).map(p=>fmt(p.m,4));
 if(missing.length)box.append('無唯一交點，略過 '+missing.join('、')+' 倍。');
}
function update(){
 syncDust();
 $('dustChart').hidden=true;
 state=read();
 if(state.media==='none')state.dirty='1';
 chooseMedia(state);updateAdvanced();$('demo-status').hidden=!isDemo;$('reference-unit').textContent=units[state.displayFlow];$('extra-unit').textContent=units[state.displayPressure];
 try{
  result=calculate(state);
  if(state.media){
   const v=result.roots[0]?.q/result.area;
   const beyond=state.rated&&v>state.rated;
   $('media-result').textContent=result.roots.length===1?'面風速 '+fmt(v)+' m/s · 濾網壓降 '+fmt(result.filterAt(result.roots[0].q))+' Pa'+(beyond?'（超過額定風速，屬外推）':''):result.roots.length?'多個交點，請查看工作點。':'資料範圍內沒有交點。';
   if(state.media==='m5'&&!result.roots.length){
    const max=2*result.area/FLOW[state.displayFlow];
    $('media-result').textContent='原圖只到 2 m/s，對應 '+fmt(max,3)+' '+units[state.displayFlow]+'。範圍內沒有交點，請補充實測曲線或比較更大的迎風面。';
   }
   if(beyond)result.warnings.push('工作點超出濾棉額定風速，請以廠商曲線確認。');
  }
  $('error').hidden=true;$('operating').innerHTML=rootMarkup(result.roots);
  const unique=result.roots.length===1&&result.dirtyRoots.length===1&&!result.roots[0].coincident&&!result.dirtyRoots[0].coincident;
  $('dirty-result').innerHTML=`<div class="dirty-summary">濾網壓降 × ${escape(state.dirty)}：${result.dirtyRoots.length?result.dirtyRoots.map(r=>`${fmt(r.q/FLOW[state.displayFlow],state.displayFlow==='m3/s'?4:2)} ${units[state.displayFlow]} / ${fmt(r.p/PRESSURE[state.displayPressure],3)} ${units[state.displayPressure]}`).join('；'):'有效範圍內無交點'}${unique&&result.roots[0].q>0?`<br>流量變化 ${fmt((result.dirtyRoots[0].q/result.roots[0].q-1)*100,1)}%`:''}</div>`;
  $('area-info').textContent=`有效迎風面積 ${fmt(result.area,6)} m²。${unique?`原工作點面風速 ${fmt(result.roots[0].q/result.area,2)} m/s。`:''}`;
  $('point-count').textContent=`風扇 ${result.fan.length} 點 · 阻抗 ${result.filter.length} 點`;
  $('warnings').innerHTML=(result.warnings.length?result.warnings:['共同範圍內曲線可計算。請確認輸入資料與實際配置一致。']).map(w=>`<li>${escape(w)}</li>`).join('');
  $('fit-info').textContent=state.method==='quadratic'?`平方擬合 K = ${result.fit.k.toExponential(5)} Pa/(m³/s)²；RMSE = ${fmt(result.fit.rmse,3)} Pa。壓降倍率 ${state.dirty} 僅作用於濾網。`:'使用輸入阻抗的分段線性插值；不增加原點、不外推。壓降倍率僅作用於濾網，其他阻抗保持原設定。';
  drawChart();preview();
  if(state.media!=='none'){
   drawDust(result,state);
   $('dustChart').hidden=false;
  }
  for(const id of ['fan-export','system-export','all-export','svg-export','fan-copy','system-copy'])$(id).disabled=['system-export','system-copy'].includes(id)?result.maxQ<=result.minQ:false;
 }catch(e){
  result=null;$('error').hidden=false;$('error').textContent=e.message;$('operating').innerHTML='<p class="op-detail">請修正輸入後再計算</p>';$('dirty-result').textContent='';$('chart').innerHTML='<p class="note">等待有效曲線資料</p>';$('warnings').innerHTML='';$('fit-info').textContent='';$('point-count').textContent='';$('area-info').textContent='';$('preview-head').textContent='';$('preview-body').textContent='';
  for(const id of ['fan-export','system-export','all-export','svg-export','fan-copy','system-copy'])$(id).disabled=true;
 }
}
function chartLine(points,x,y,color,dash=''){return `<path d="${points.map((p,i)=>`${i?'L':'M'}${x(p.q).toFixed(2)},${y(p.p).toFixed(2)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" ${dash?`stroke-dasharray="${dash}"`:''}/>`;}
function sample(fn,lo,hi,n=81){if(hi<lo)return [];return Array.from({length:n},(_,i)=>{const q=lo+(hi-lo)*i/(n-1);return {q,p:fn(q)};}).filter(p=>p.p!==null&&Number.isFinite(p.p));}
function drawChart(){
 const {fan,filter,system,filterAt,minQ,maxQ,dirty}=result;
 const qmax=Math.max(fan.at(-1).q,filter.at(-1).q)*1.04;
 const filterLine=state.method==='quadratic'?sample(filterAt,fan[0].q,fan.at(-1).q):filter;
 const systemLine=sample(q=>system(q),minQ,maxQ),dirtyLine=sample(q=>system(q,dirty),minQ,maxQ);
 const all=[...fan,...filterLine,...systemLine,...dirtyLine];const pmax=Math.max(1,...all.map(p=>p.p))*1.12;
 const W=620,H=350,L=108,R=52,T=48,B=78,x=q=>L+q/qmax*(W-L-R),y=p=>H-B-p/pmax*(H-T-B);
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="風扇與阻抗比較圖"><rect width="${W}" height="${H}" fill="white"/><g font-family="Arial, sans-serif" style="font-size:25px" fill="#25485e"><text x="${L}" y="30">靜壓 / 壓降 (${units[state.displayPressure]})</text>`;
 for(let i=0;i<=4;i++){const q=qmax*i/4,p=pmax*i/4;svg+=`<path d="M${x(q)},${T}V${H-B} M${L},${y(p)}H${W-R}" stroke="#e3ecf1" fill="none"/><text x="${x(q)}" y="${H-B+32}" text-anchor="middle">${fmt(q/FLOW[state.displayFlow],state.displayFlow==='m3/s'?3:1)}</text><text x="${L-10}" y="${y(p)+4}" text-anchor="end">${fmt(p/PRESSURE[state.displayPressure],state.displayPressure==='Pa'?0:2)}</text>`;}
 svg+=`<text x="${(L+W-R)/2}" y="${H-10}" text-anchor="middle">體積流量 (${units[state.displayFlow]})</text></g>`;
 svg+=chartLine(filterLine,x,y,'#078879')+chartLine(systemLine,x,y,'#9c5c14','7 4')+chartLine(dirtyLine,x,y,'#a04879','3 5')+chartLine(fan,x,y,'#1767b1');
 for(const p of fan)svg+=`<circle cx="${x(p.q)}" cy="${y(p.p)}" r="3" fill="#1767b1"/>`;
 for(const p of filter)svg+=`<circle cx="${x(p.q)}" cy="${y(p.p)}" r="3" fill="#078879"/>`;
 for(const p of result.roots)svg+=`<path d="M${L} ${y(p.p)}H${x(p.q)}V${H-B}" fill="none" stroke="#173f55" stroke-dasharray="5 6" stroke-width="2"/><circle cx="${x(p.q)}" cy="${y(p.p)}" r="6" fill="#fff" stroke="#173f55" stroke-width="3"><title>${fmt(p.q/FLOW[state.displayFlow],4)} ${units[state.displayFlow]}, ${fmt(p.p/PRESSURE[state.displayPressure],3)} ${units[state.displayPressure]}</title></circle>`;
 svg+='</svg>';chartSvg=svg;$('chart').innerHTML=svg;
}
function tableRows(kind){
 const n=Number(state.samples),qf=FLOW[state.displayFlow],pf=PRESSURE[state.displayPressure];
 const start=kind==='fan'?result.fan[0].q:kind==='system'?result.minQ:Math.min(result.fan[0].q,result.filter[0].q);
 const end=kind==='fan'?result.fan.at(-1).q:kind==='system'?result.maxQ:Math.max(result.fan.at(-1).q,result.filter.at(-1).q);
 const decimal=v=>v===null||!Number.isFinite(v)?'':Number(v.toPrecision(9));
 return Array.from({length:n},(_,i)=>{const q=start+(end-start)*i/(n-1),f=interpolate(result.fan,q),within=q>=result.minQ-1e-10&&q<=result.maxQ+1e-10;
  if(kind==='fan')return [decimal(q/qf),decimal(f/pf)];
  if(kind==='system')return [decimal(q/qf),decimal(result.system(q)/pf)];
  const filterIn=state.method==='quadratic'?q>=result.fan[0].q&&q<=result.fan.at(-1).q:q>=result.filter[0].q&&q<=result.filter.at(-1).q;
  const filterP=filterIn?result.filterAt(q):null;
  return [decimal(q/qf),f===null?'':decimal(f/pf),filterP===null?'':decimal(filterP/pf),within?decimal(result.system(q)/pf):'',within?decimal(result.system(q,result.dirty)/pf):''];
 });
}
function headers(kind){const flow=`流量 (${units[state.displayFlow]})`,p=units[state.displayPressure];return kind==='fan'?[flow,`風扇靜壓 (${p})`]:kind==='system'?[flow,`總系統壓降 (${p})`]:[flow,`風扇 (${p})`,`濾網 (${p})`,`總系統 (${p})`,`倍率情境 ×${fmt(state.dirty,4)} (${p})`];}
function preview(){const hs=headers('all');$('preview-head').innerHTML='<tr>'+hs.map(h=>`<th>${escape(h)}</th>`).join('')+'</tr>';$('preview-body').innerHTML=tableRows('all').map(r=>'<tr>'+r.map(v=>`<td>${v===''?'—':escape(v)}</td>`).join('')+'</tr>').join('');}
function download(text,type,name){const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
function csv(kind){if(!result)return;const rows=[headers(kind),...tableRows(kind)];const contents=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');download('\uFEFF'+contents,'text/csv;charset=utf-8',`fan-filter-${kind}${state.media&&kind!=="fan"?"-"+state.media+"-estimate":""}.csv`);toast('已產生曲線 CSV');}
for(const id of ids)$(id).addEventListener('input',()=>{
 if(id==='dirty')$('dustMode').value='custom';
 if(id==='dustMode'&&$('dustMode').value==='custom')$('dirty').focus();
 if(id==='displayFlow'&&state&&$('reference').value!==''){const q=Number($('reference').value);if(Number.isFinite(q))$('reference').value=Number((q*FLOW[state.displayFlow]/FLOW[$('displayFlow').value]).toPrecision(10));}
 if(id==='displayPressure'&&state&&$('extra').value!==''){const p=Number($('extra').value);if(Number.isFinite(p))$('extra').value=Number((p*PRESSURE[state.displayPressure]/PRESSURE[$('displayPressure').value]).toPrecision(10));}
 if(!['dustMode','cleanPa','finalPa','dirty','media','exponent','meshK','displayFlow','displayPressure','samples','resistanceType','density','viscosity','lengthScale','depth'].includes(id))isDemo=false;
 update();save();
});
$('example').addEventListener('click',()=>{if((!isDemo||$('media').value)&&!confirm('載入示範會取代目前輸入，是否繼續？'))return;apply(example);isDemo=true;update();save();});
$('clear').addEventListener('click',()=>{if(!confirm('清空風扇與保留的自訂濾網曲線，並退出預設模式？'))return;$('media').value='';$('fanText').value='';$('filterText').value='';isDemo=false;update();save();});
for(const kind of ['fan','filter'])$(kind+'-file').addEventListener('change',async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>150000)throw Error('檔案過大，請限制在 150 KB 以內。');$(kind+'Text').value=(await file.text()).replace(/^\uFEFF/,'');isDemo=false;update();save();}catch(e){toast(e.message);}event.target.value='';});
async function copyTable(kind){if(!result)return;const text=tableRows(kind).map(r=>r.join('\t')).join('\n');try{await navigator.clipboard.writeText(text);toast('已複製 '+(kind==='fan'?'風扇':'系統阻抗')+'兩欄，單位：'+units[state.displayFlow]+' / '+units[state.displayPressure]);}catch{$('copy-buffer').hidden=false;$('copy-buffer').value=text;$('copy-buffer').focus();$('copy-buffer').select();toast('請在下方資料框手動複製');}}
$('fan-copy').addEventListener('click',()=>copyTable('fan'));$('system-copy').addEventListener('click',()=>copyTable('system'));
$('fan-export').addEventListener('click',()=>csv('fan'));$('system-export').addEventListener('click',()=>csv('system'));$('all-export').addEventListener('click',()=>csv('all'));
$('svg-export').addEventListener('click',()=>{if(!result)return;const name=`${state.fanName} × ${state.filterName}${isDemo?' · 示範資料':''}`;const exported=chartSvg.replace('height="350"','height="410"').replace('viewBox="0 0 620 350"','viewBox="0 0 620 410"').replace('</svg>',`<text x="70" y="374" font-family="sans-serif" font-size="13" fill="#385665">${escape(name)}</text><text x="70" y="398" font-family="sans-serif" font-size="12" fill="#385665">藍：風扇　綠：濾網　棕：系統　紫：倍率情境 × ${escape(state.dirty)}</text></svg>`);download(exported,'image/svg+xml','fan-filter-curves.svg');});
function updateAdvanced(){
 $('depth-field').hidden=state.resistanceType!=='volume';
 try{
  advancedResult=advancedResistance(state);const r=advancedResult;
  $('advanced-error').hidden=true;$('advanced-output').hidden=false;
  $('advanced-a').textContent=r.A.toExponential(6);$('advanced-b').textContent=r.B.toExponential(6);
  $('advanced-settings').textContent=`${r.type==='planar'?'Planar / Collapsed · A、B 無因次':'Volume / Non-Collapsed · A、B 單位 1/m'}；Length Scale = ${r.L} m；Index = 0。Based On：Approach Velocity。`;
  $('advanced-fit').textContent=`Δp = ${fmt(r.c1,5)} v + ${fmt(r.c2,5)} v² (Pa)；RMSE ${fmt(r.rmse,3)} Pa；最大絕對誤差 ${fmt(r.maxError,3)} Pa。資料範圍 ${fmt(r.minV,3)}–${fmt(r.maxV,3)} m/s。`;
  $('advanced-warning').textContent=r.constrained?'自由擬合會出現負係數，已改用非負限制的最佳擬合；請檢查曲線形狀與量測偏移。':r.rows[0].v===0&&r.rows[0].p>0?'零風速仍有壓差；此擬合不保留固定偏壓，請檢查量測零點。':'A、B 由目前濾網資料換算；工作點仍依「資料處理」選擇計算，未自動改用此擬合。';
  $('advanced-preview').innerHTML=r.rows.map(p=>`<tr><td>${fmt(p.v,4)}</td><td>${fmt(p.p,3)}</td><td>${fmt(p.predicted,3)}</td><td>${fmt(p.predicted-p.p,3)}</td></tr>`).join('');
 }catch(e){advancedResult=null;$('advanced-output').hidden=true;$('advanced-error').hidden=false;$('advanced-error').textContent=e.message;}
}
function advancedText(){const r=advancedResult;return [
 'FloTHERM Advanced Resistance — '+state.filterName+(isDemo?' (synthetic demo data)':''),
 'Source: input filter/resistance curve only; excludes extra resistance and dirty multiplier.',
 'Resistance Type: '+(r.type==='planar'?'Planar / Collapsed':'Volume / Non-Collapsed'),
 'Loss Coefficients Based On: Approach Velocity','Resistance Formula: Advanced',
 'A Coefficient: '+r.A.toPrecision(10),'B Coefficient: '+r.B.toPrecision(10),
 'Coefficient units: '+(r.type==='planar'?'dimensionless':'1/m'),
 'Index: 0','Length Scale: '+r.L+' m',...(r.type==='volume'?['Flow-direction thickness: '+r.d+' m']:[]),
 'Density: '+r.rho+' kg/m3','Dynamic viscosity: '+r.mu+' Pa.s','Frontal area: '+r.area+' m2',
 'Fit: deltaP(Pa) = '+r.c1.toPrecision(10)+' * v(m/s) + '+r.c2.toPrecision(10)+' * v(m/s)^2',
 'Input velocity range: '+r.minV+' to '+r.maxV+' m/s','Fit RMSE: '+r.rmse+' Pa',
 'Check software model type, direction, velocity basis and thickness before use.'
 ].join('\n');}
$('advanced-copy').addEventListener('click',async()=>{if(!advancedResult)return;const text=advancedText();try{await navigator.clipboard.writeText(text);toast('已複製 A、B、Index 與完整設定');}catch{$('copy-buffer').hidden=false;$('copy-buffer').value=text;$('copy-buffer').focus();$('copy-buffer').select();toast('請在資料框手動複製設定');}});
$('advanced-export').addEventListener('click',()=>{if(advancedResult){download(advancedText(),'text/plain;charset=utf-8','flotherm-advanced-resistance.txt');toast('已產生 Advanced 設定 TXT');}});

apply(example);try{const saved=JSON.parse(localStorage.getItem('fan-filter-v1'));if(saved&&typeof saved==='object'){apply(saved);if(!saved.dustMode)$('dustMode').value=factorMode(saved.dirty);isDemo=saved.isDemo===true;}}catch{}update();
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
$('install').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;}else toast('iPhone：用 Safari 分享選單，選擇「加入主畫面」。');});
if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone){$('install').textContent='已安裝';$('install').disabled=true;}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
