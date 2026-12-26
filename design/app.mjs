let view=1,compact=false;
import {diagram,chart,stack,materials,budget} from './figures.mjs';
import {network,airCase,liquidCase} from './model.mjs';
import {FAN_PRESETS} from '../forced-heatsink/calc.mjs';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(n,d=1)=>Number.isFinite(n)?+n.toFixed(d):'超出範圍';
const layer=(name,r,path=0,kind='r')=>({name,r,path,kind,t:0.2,k:4,area:400});
const group=()=>({count:1,ref:4,dp:30,r:0.06,bg:120});
const example=()=>({q:80,tj:125,plate:40,layers:[layer('封裝',0.18,1),layer('TIM',0.125,1,'k'),layer('接觸',0.04,1),layer('PCB 路徑',2,2)],
 inlet:35,alt:0,other:20,length:120,width:110,height:35,n:24,thick:1.2,kfin:201,minor:1.5,bypass:10,
 fans:2,arr:'parallel',speed:100,pq:FAN_PRESETS['120mm'],refair:60,filter:18,exponent:2,duct:8,dirty:1,db:36,dist:1,noiseExp:50,
 spread:'no',a:20,b:20,bt:5,fluid:'water',tin:28,air:35,rh:65,dewMargin:2,mode:'flow',flow:400,head:160,free:600,pipe:40,pipeRef:400,effPump:60,exp:0.6,
 hx:'external',ua:3000,hxAir:24,hxCfm:6000,groups:[{...group(),count:89},{...group(),dp:45}]});
const projectKey='engineering-toolbox-projects-v1';
function project(){try{const d=JSON.parse(localStorage.getItem(projectKey));return d?.items.find(x=>x.id===d.id)}catch{return null}}
const current=project(),key='et-design-v1-'+(current?.id||'scratch');
let s=example(),dirty=false,mode,raw=null;
try{raw=localStorage.getItem(key);if(raw){s=JSON.parse(raw);$('state').textContent='已讀取本機方案'}}catch{$('state').textContent='無法讀取本機資料'}
$('name').textContent=current?.name||'獨立試算';
const label={q:'元件損耗 W',tj:'結溫上限 °C',plate:'接觸面溫度 °C',inlet:'進風溫度 °C',alt:'海拔 m',fans:'風扇數量',dist:'評估距離 m',fluid:'冷卻液',tin:'入口液溫 °C',flow:'系統總流量 L/min',air:'環境溫度 °C',rh:'相對濕度 %'};
const fluids={water:'水',eg50:'EG 50 wt%',pg25:'PG 25 wt%'};
const get=k=>k.split('.').reduce((a,b)=>a[b],s);
function set(k,v){const a=k.split('.'),last=a.pop();a.reduce((x,y)=>x[y],s)[last]=v}
function field(k,title=label[k],min=0,max=1e6,step='any'){
 const val=get(k)??'auto',attrs='data-k="'+k+'"';
 const widget=typeof min==='object'?'<select '+attrs+'>'+Object.entries(min).map(([v,t])=>'<option value="'+v+'" '+(String(val)===v?'selected':'')+'>'+t+'</option>').join('')+'</select>':
 '<input required type="number" '+attrs+' min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(val)+'">';
 return '<label>'+title+widget+'</label>';
}
const fields=(...arr)=>'<div class="fields">'+arr.join('')+'</div>';
const box=(t,html)=>'<section><h2>'+t+'</h2>'+html+'</section>';
const note=t=>'<p>'+t+'</p>';
const warn=t=>'<div class="warn">'+t+'</div>';
const details=(t,body)=>'<details><summary>'+t+'</summary>'+body+'</details>';
const link=(id,title)=>'<a href="../'+id+'/" target="_blank" rel="noopener">'+title+' ↗</a>';
function layers(){
 return box('熱阻網路',note('共用段串聯在分流之前。同一路徑內各段串聯，A、B、C 並聯至同一接觸面。上移、下移調整同一路徑的層序。剖面外觀只影響繪圖，材料參數請在「材料與尺寸」中設定。')+
 s.layers.map((l,i)=>{
 const k='layers.'+i+'.';
 const same=s.layers.map((a,j)=>a.path===l.path?j:-1).filter(j=>j>=0);
 const n=same.indexOf(i);
 const move=(j,title)=>'<button data-move="'+i+'" data-to="'+j+'" '+(j==null?'disabled':'')+'>'+title+'</button>';
 return '<div class="block"><div class="line"><strong>第 '+(i+1)+' 段</strong>'+move(same[n-1],'上移')+move(same[n+1],'下移')+'<button data-del="'+i+'">移除</button></div><label>名稱<input required maxlength="22" data-k="'+k+'name" value="'+esc(l.name)+'"></label>'+
 fields(field(k+'material','剖面外觀',{...materials}),field(k+'path','位置',{0:'共用段',1:'路徑 A',2:'路徑 B',3:'路徑 C'}),field(k+'kind','計算方式',{r:'直接輸入',k:'材料與尺寸'}),...(l.kind==='k'?[field(k+'t','厚度 mm',0.00001),field(k+'k','k · W/(m·K)',0.00001),field(k+'area','面積 mm²',0.00001,1e9)]:[field(k+'r','熱阻 K/W',0.000001)]))+'</div>';
 }).join('')+'<button data-add="layer">＋ 新增熱阻</button>'+details('熱阻怎麼填？',note('材料熱阻 R = t/(kA)。使用 PCB 等效 k 時，如果已含通孔貢獻，請勿再並聯同一組通孔。每條支路都需完整連到相同的散熱面。')+link('pcb-k-v2','PCB 導熱')+' · '+link('spreading-resistance','3D 擴散')+' · '+link('heat-pipe','熱管極限')));
}
function airInputs(){
 return box('風扇與風路',fields(field('inlet',undefined,-40,120),field('alt',undefined,0,11000),field('fans',undefined,1,30,1),field('arr','排列',{parallel:'並聯',series:'串聯'}),field('speed','轉速 %',10,100),field('bypass','旁通 %',0,95),field('refair','參考風量 CFM',0.01),field('filter','濾網壓降 Pa'),field('duct','風道壓降 Pa'),field('dirty','濾網阻力倍率',0.01,100),field('exponent','濾網流量指數',1,2),field('other','其他基板熱源 W'))+
 details('單顆全速 P-Q 曲線與噪音',note('每行填 CFM, Pa，含兩端點。範例為示意曲線，參考密度 1.2 kg/m³。')+'<textarea aria-label="風扇曲線" data-k="pq">'+esc(s.pq)+'</textarea>'+fields(field('db','單顆 1 m dBA',0,160),field('dist',undefined,0.1,100),field('noiseExp','轉速對數係數',0,100))))+
 box('散熱片與擴散',fields(field('length','流向長度 mm',1),field('width','基板寬 mm',1),field('height','鰭高 mm',0.1),field('n','鰭片數',2,1000,1),field('thick','鰭厚 mm',0.01),field('kfin','k · W/(m·K)',0.01),field('minor','局部損失 K'),field('spread','底板 3D 擴散',{no:'不另計',yes:'自動估算'}))+
 (s.spread==='yes'?fields(field('a','熱源寬 mm',0.01),field('b','熱源長 mm',0.01),field('bt','底板厚 mm',0.01))+warn('使用置中矩形熱源的平均擴散＋穿板導熱。請移除網路中重複的底板熱阻。'):''));
}
function liquidInputs(){
 return box('液冷迴路',fields(field('fluid',undefined,fluids),field('tin',undefined,0,90),field('mode','工作點',{flow:'指定總流量',pump:'泵浦曲線'}),...(s.mode==='flow'?[field('flow',undefined,0.01)]:[field('head','截止壓力 kPa',0.01),field('free','零壓流量 L/min',0.01)]),field('pipeRef','共管參考 L/min',0.01),field('pipe','共管壓降 kPa'),field('effPump','泵浦效率 %',1,100),field('exp','板熱阻流量指數',0,1))+
 note('共管壓降包含供回管及熱交換器。各組共用相同供回壓差，支路阻抗需含各自的配管。')+
 fields(field('air',undefined,0,60),field('rh',undefined,1,100),field('dewMargin','露點安全差 K',0,30))+
 fields(field('hx','供液來源',{external:'外部供液',dry:'氣液熱交換器'}))+
 (s.hx==='dry'?fields(field('ua','UA · W/K',0.1),field('hxAir','換熱器進風 °C',-30,80),field('hxCfm','換熱器 CFM',0.1))+note('另以逆流 ε-NTU 估算達到指定供液溫度的能力。'):''))+
 box('並聯冷板分組',note('每片有一個受評元件，其他熱源另填。板熱阻由接觸面算到平均液溫，不含封裝與 TIM。請使用所選冷卻液的實測參考值。')+
 s.groups.map((g,i)=>{const k='groups.'+i+'.';return '<div class="block"><div class="line"><strong>第 '+(i+1)+' 組</strong><button data-group="'+i+'">移除</button></div>'+fields(field(k+'count','並聯片數',1,10000,1),field(k+'bg','每片其他熱源 W'),field(k+'ref','每片參考 L/min',0.001),field(k+'dp','支路壓降 kPa',0.001),field(k+'r','板熱阻 K/W',0.000001))+'</div>'}).join('')+'<button data-add="group">＋ 新增冷板組</button>');
}
const tiles=items=>'<div class="tiles">'+items.map(([t,n,u='',d=1])=>'<div class="tile"><small>'+t+'</small><b>'+(typeof n==='string'?n:fmt(n,d))+' '+u+'</b></div>').join('')+'</div>';
const table=(head,rows)=>'<table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function airResult(r){
 const cases=[['目前',r],['濾阻 ×2',airCase(s,s.speed,s.dirty*2)],['降速 20%',airCase(s,s.speed*0.8)]];
 return box('氣冷工作點',tiles([['總風量',r.flow,'CFM'],['過鰭風量',r.channel,'CFM'],['系統壓降',r.dp,'Pa'],['鰭間出口',r.th.Tout,'°C'],['散熱片 Rsa',r.th.rsa,'K/W',3],['預估聲壓',r.noise,'dBA']])+chart(r.chart,'CFM / Pa')+
 note('鰭片 '+fmt(r.sink)+' Pa ＋ 濾網 '+fmt(r.filter)+' Pa ＋ 風道 '+fmt(r.dp-r.sink-r.filter)+' Pa。鰭距 '+fmt(r.gap,2)+' mm，Re '+fmt(r.th.re,0)+'，h '+fmt(r.th.h)+' W/(m²·K)。')+
 table(['情境','CFM','Tj °C','dBA'],cases.map(([t,c])=>[t,fmt(c.flow),fmt(c.T),fmt(c.noise)]))+
 details('工作點與聲學假設',note('濾網與風道承受總風量，鰭片只承受未旁通部分。壓降依參考點冪次縮放，鰭片採矩形通道關係式。風量隨轉速、靜壓隨轉速平方調整。使用基板總熱量求溫升，封裝路徑只用元件損耗。')+note('自由場、等距、互不相關聲源，聲壓修正為 10 log₁₀ N ＋ 係數 × log₁₀ 轉速比 − 20 log₁₀ 距離。未含背壓音調與機殼共振。')+link('forced-heatsink','鰭片模型')+' · '+link('fan-filter','濾網曲線')));
}
function liquidResult(r){
 const rates=r.rows.map(g=>g.rate);
 return box('液冷工作點',tiles([['總流量',r.flow,'L/min'],['最小單片流量',Math.min(...rates),'L/min',2],['系統壓降',r.dp,'kPa'],['泵浦輸入',r.electric,'W'],['混合回液',r.out,'°C'],['換熱器負荷',r.heat/1000,'kW',2]])+chart(r.chart,'L/min / kPa')+
 note('共管 '+fmt(r.dp-r.branchDp)+' kPa ＋ 並聯區 '+fmt(r.branchDp)+' kPa。最高結溫在第 '+(r.worst+1)+' 組。')+
 table(['組 × 片','單片 L/min','出口 °C','Tj °C'],r.rows.map((g,i)=>[(i+1)+' × '+s.groups[i].count,fmt(g.rate,2),fmt(g.out),fmt(g.T)]))+
 (r.rows.some(g=>g.out>95)?warn('出口溫度超出物性模型範圍，請確認液相與操作壓力。'):'')+
 (r.hx?tiles([['換熱能力',r.hx.capacity/1000,'kW',2],['預估平衡供液',r.hx.balance,'°C']])+(r.hx.balance>s.tin?warn('換熱器無法維持設定液溫。上方結溫以指定供液為前提。'):'')+note('逆流近似，空氣密度 1.2 kg/m³，Cp 1006 J/(kg·K)。平衡供液採固定物性，未含泵浦入熱。'):'')+
 note('以入口物性計算，ρ '+fmt(r.rho)+' kg/m³，Cp '+fmt(r.cp,0)+' J/(kg·K)。換熱器負荷未計泵浦入熱。'))+
 box('供液溫度與流量限制',tiles([['露點',r.dew,'°C'],['防露下限',r.minTin,'°C'],['結溫允許上限',r.maxTin,'°C'],['熱限制最低總流量',r.minFlow,'L/min',2]])+
 (r.minTin>r.maxTin?warn('目前流量下，結溫與裸管防露條件無交集。'):s.tin<r.minTin?warn('供液低於防露下限，需檢查接頭、保溫或除濕。'):note('入口液溫相對防露下限的裕度為 '+fmt(s.tin-r.minTin)+' K。'))+
 details('計算假設與限制',note('支路 ΔP ∝ 流量²，泵浦壓力 = 截止壓力 × [1 − (流量 / 零壓流量)²]。指定流量模式只計算所需壓力。板熱阻按參考流量比的負冪縮放，板溫 = 平均液溫 ＋ 每片總熱 × 板熱阻。未解歧管沿程壓力差。')+note('以入口液溫近似裸管最低表溫。最低流量只考慮結溫，供液上限採當前物性與流量線性推估。外推超過量測範圍請重新驗證。')+link('rack-liquid','歧管分流')+' · '+link('pipe-condensation','管路防露')+' · <a href="/heat-exchanger-estimator/">換熱器選型 ↗</a>'));
}
function draw(){
 const problem=document.querySelector('#inputs :invalid');
 try{
  if(problem)throw Error('請檢查「'+problem.parentElement.firstChild.textContent+'」的值與允許範圍。');
  const r=mode==='air'?airCase(s):mode==='liquid'?liquidCase(s):network(s,s.plate);
  if(!Number.isFinite(r.T))throw Error('請檢查輸入範圍。');
  const sorted=[...r.layers].sort((a,b)=>b.sensitivity-a.sensitivity);
  const path=l=>['共','A','B','C'][l.path]+' · '+esc(l.name);
  const output=budget(mode,r,s)+box('接面到散熱面',tiles([['接面 Tj',r.T,'°C'],['接觸面',r.base,'°C'],['等效熱阻',r.total,'K/W',4],['容許接觸面',r.allowed,'°C']])+
   (r.margin<0?warn('結溫超限 '+fmt(-r.margin)+' K，請降低熱阻、損耗或冷卻邊界溫度。'):'')+
   table(['熱阻段','K/W','熱流 W','溫差 K'],r.layers.map(l=>[path(l),fmt(l.r,4),fmt(l.w,2),fmt(l.dt,2)]))+
   note('並聯段的溫差不可相加。共用段承受全部元件熱量。'))+
   box('優先改善哪一段？',note('單獨降低各段熱阻 10% 時的預估結溫降幅。採一階敏感度，冷卻邊界固定。')+
    sorted.map(l=>'<div class="line"><span style="overflow-wrap:anywhere">'+path(l)+'</span><strong>'+fmt(l.sensitivity/10,3)+' K</strong></div><div class="bar"><i style="width:'+100*l.sensitivity/sorted[0].sensitivity+'%"></i></div>').join(''));
  $('result').innerHTML=(mode==='air'?airResult(r):mode==='liquid'?liquidResult(r):'')+output;
  const preview=$('preview');
  if(preview)preview.innerHTML=mode!=='network'?diagram(mode,r,s):view==='flow'?'<div class="stack-tabs"><button data-stack="1">實體堆疊</button><button aria-pressed="true" data-stack="flow">熱流圖</button></div>'+diagram(mode,r,s):stack(r,s,view,compact);
  $('live').className=r.margin<0||(mode==='liquid'&&(s.tin<r.minTin||r.hx?.balance>s.tin))?'bad':'';
  $('live').innerHTML='<b>Tj '+fmt(r.T)+' °C</b><span>裕度 '+fmt(r.margin)+' K</span><a href="#result">結果 ↓</a>'+(mode==='liquid'&&s.tin<r.minTin?'<span style="width:100%">防露不足 · 供液低於下限 '+fmt(r.minTin-s.tin,2)+' K</span>':'')+(r.hx?.balance>s.tin?'<span>換熱能力不足</span>':'');
 }catch(e){$('preview')?.replaceChildren();$('live').className='bad';$('live').textContent=e.message;$('result').replaceChildren()}
}
function render(){
 $('inputs').innerHTML='<div id="preview"></div>'+box('熱源與限制',fields(field('q',undefined,0.001),field('tj',undefined,-60,500),...(mode==='network'?[field('plate',undefined,-60,500)]:[]))+note('三種設計共用元件損耗、結溫上限與熱阻網路。'))+
 (mode==='air'?airInputs():mode==='liquid'?liquidInputs():'')+layers();
 draw();
}
function navigate(){
 if(location.hash==='#result')return;
 mode=['air','liquid'].includes(location.hash.slice(1))?location.hash.slice(1):'network';
 document.querySelectorAll('nav a').forEach(a=>{a.toggleAttribute('aria-current',a.hash==='#'+mode);if(a.hasAttribute('aria-current'))document.title=a.textContent+'｜工程工具箱'});
 const keys=['q','tj',...({network:['plate'],air:['inlet','alt','fans','dist'],liquid:['fluid','tin','flow','air','rh']})[mode]].filter(k=>current?.values[k]!=null);
 $('choices').innerHTML=keys.map(k=>'<label><input type="checkbox" checked value="'+k+'">'+label[k]+' · '+esc(k==='fluid'?fluids[current.values[k]]:current.values[k])+'</label>').join('')||'此專案沒有對應條件，請先回首頁設定。';
 $('use').hidden=!keys.length;
 render();window.scrollTo(0,0);
}
function changed(){dirty=true;$('state').textContent='尚未儲存 · 切換頁籤會保留輸入'}
$('inputs').oninput=e=>{
 const el=e.target,k=el.dataset.k;if(!k)return;
 set(k,el.type==='number'?(el.value===''?'':Number(el.value)):k.endsWith('.path')?+el.value:el.value);
 changed();
 if(el.tagName==='SELECT')render();else draw();
};
$('inputs').onclick=e=>{
 const d=e.target.dataset;
 if(d.stack==="compact"){compact=!compact;draw();return}
 if(d.stack){view=d.stack==='flow'?'flow':Number(d.stack);draw();return}
 if(d.move!=null){
  const i=+d.move,j=+d.to;
  [s.layers[i],s.layers[j]]=[s.layers[j],s.layers[i]];
  changed();render();return;
 }
 if(d.add==='layer')s.layers.push(layer('新增段',0.1));
 else if(d.add==='group')s.groups.push(group());
 else if(d.del!=null&&s.layers.length>1)s.layers.splice(+d.del,1);
 else if(d.group!=null&&s.groups.length>1)s.groups.splice(+d.group,1);
 else if(d.del!=null||d.group!=null)return alert('至少保留一項。');
 else return;
 changed();render();
};
$('use').onclick=()=>{
 if(JSON.stringify(project())!==JSON.stringify(current))return alert('首頁專案已更新，請先儲存目前方案再重新整理。');
 for(const el of document.querySelectorAll('#choices :checked')){
  s[el.value]=current.values[el.value];if(el.value==='flow')s.mode='flow';
 }
 changed();render();$('import').open=false;
};
$('reset').onclick=()=>{if(confirm('將三頁的輸入還原成示例？已儲存方案會保留到下次儲存。')){s=example();changed();render()}};
$('save').onclick=()=>{
 if(!$('result').children.length)return alert('請先修正目前頁面的輸入。');
 try{
  if(localStorage.getItem(key)!==raw||project()?.id!==current?.id)return alert('專案或方案已在其他分頁變更，請先重新整理。');
  const next=JSON.stringify(s);localStorage.setItem(key,next);raw=next;dirty=false;$('state').textContent='已儲存三頁條件至本機';
 }catch{alert('無法儲存，請檢查瀏覽器儲存權限。')}
};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
addEventListener('hashchange',navigate);
if(location.hash==='#result')history.replaceState(null,'','#network');
$('live').onclick=e=>{if(e.target.tagName==='A'){e.preventDefault();$('result').scrollIntoView()}};
navigate();

const zoom=document.createElement('dialog');
zoom.className='zoom-figure';
zoom.setAttribute('aria-label','工程圖放大檢視');
zoom.innerHTML='<div class="line"><strong></strong><button type="button" data-less aria-label="縮小">−</button><button type="button" data-more aria-label="放大">＋</button><button type="button" data-scale>適寬</button><button type="button" data-close>關閉</button></div><div class="zoom-scroll"></div>';
document.body.append(zoom);
const canvas=zoom.querySelector('.zoom-scroll'),scaleButton=zoom.querySelector('[data-scale]');
zoom.querySelector('[data-close]').onclick=()=>zoom.close();
let magnification=1,drag;
function resizeFigure(value){
 magnification=Math.min(4,Math.max(1,value));
 canvas.firstElementChild.style.width=magnification*100+'%';
 canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;
}
scaleButton.onclick=()=>resizeFigure(1);
zoom.querySelector('[data-more]').onclick=()=>resizeFigure(magnification+.5);
zoom.querySelector('[data-less]').onclick=()=>resizeFigure(magnification-.5);
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse'){
  drag=[e.clientX+canvas.scrollLeft,e.clientY+canvas.scrollTop];
  canvas.setPointerCapture(e.pointerId);
 }
};
canvas.onpointermove=e=>{if(drag)canvas.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY)};
canvas.onlostpointercapture=()=>drag=null;
document.addEventListener('click',e=>{
 const fig=e.target.closest('.engineering-figure');
 if(!fig||!e.target.closest('[data-zoom],svg'))return;
 zoom.querySelector('strong').textContent=fig.querySelector('strong').textContent;
 canvas.replaceChildren(fig.querySelector('svg').cloneNode(true));
 zoom.showModal();
 resizeFigure(canvas.clientWidth<600?1.8:1);
 canvas.scrollTop=0;
});
addEventListener('hashchange',()=>zoom.close());
