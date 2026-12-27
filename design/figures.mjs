// Diagram geometry uses a 360-unit canvas. Text is always rendered as SVG text.
const ink='#14354c',blue='#145faa',teal='#00766e',hot='#ad431a',line='#66849a';
const safe=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const num=(x,d=1)=>Math.abs(x)>9999||x!==0&&Math.abs(x)<10**(-d)/2?x.toExponential(1):String(+x.toFixed(d));
const text=(x,y,t,c=ink,size=16,bold=600,anchor='middle',max=340)=>{
 const w=Array.from(String(t)).reduce((a,ch)=>a+(ch.charCodeAt(0)>255?1:.61)*size,0);
 return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${bold}" fill="${c}" ${w>max?'textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':''}>${safe(t)}</text>`;
};
const rect=(x,y,w,h,bg,border='none',r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${bg}" stroke="${border}"/>`;
const path=(d,c=line,w=2,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash}"/>`;
const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const arrow=(x,y,deg,c)=>`<path transform="translate(${x} ${y}) rotate(${deg})" d="M-10 -5 L0 0 L-10 5Z" fill="${c}"/>`;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function figure(title,height,content,caption){
 return `<div class="engineering-figure"><div class="line"><strong>${title}</strong></div><svg viewBox="0 0 360 ${height}" role="img" aria-label="${title}"><title>${title}</title>${content}</svg><small>${caption}</small></div>`;
}
function thermal(r,s){
 const branches=[1,2,3].map(id=>r.layers.filter(l=>l.path===id)).filter(a=>a.length);
 const common=r.layers.filter(l=>!l.path);
 let y=52,out=rect(5,2,350,49,'#fff0e5','#edc1a6')+text(180,33,'接面 '+num(r.T)+' °C   ·   '+num(s.q,2)+' W',hot,19);
 for(const l of common){
  out+=path('M180 '+y+' v19')+arrow(180,y+19,90,hot);
  y+=20;
  out+=rect(21,y,318,40,'#f0f5f9','#c8dae5')+text(31,y+26,l.name,ink,16,650,'start',166)+text(328,y+26,num(l.r,4)+' K/W',teal,16,650,'end',125);
  y+=40;
 }
 if(branches.length){
  const w=360/branches.length,mid=i=>w*(i+.5),bottom=y+111+60*Math.max(...branches.map(a=>a.length));
  out+=path('M180 '+y+' v14 M'+mid(0)+' '+(y+14)+' H'+mid(branches.length-1)+' M'+mid(0)+' '+bottom+' H'+mid(branches.length-1));
  branches.forEach((ls,i)=>{
   const x=mid(i),left=x-w/2+4,c=[teal,blue,'#6f4a9a'][ls[0].path-1];
   out+=path('M'+x+' '+(y+14)+' V'+bottom,c,2.4)+arrow(x,y+29,90,c)+arrow(x,bottom-2,90,c);
   out+=rect(left,y+30,w-8,52,c)+text(x,y+51,'路徑 '+' ABC'[ls[0].path],'white',16)+text(x,y+73,num(ls[0].w,2)+' W','white',18,700,'middle',w-17);
   ls.forEach((l,j)=>{
    const top=y+92+j*60;
    const short=Array.from(l.name).length>7?Array.from(l.name).slice(0,6).join('')+'…':l.name;
    out+=rect(left,top,w-8,50,'#f5f9fc',c)+text(x,top+21,short,ink,16,650,'middle',w-16)+text(x,top+41,num(l.r,4)+' K/W',c,15,600,'middle',w-16);
   });
  });
  y=bottom;
 }
 out+=path('M180 '+y+' v18')+arrow(180,y+20,90,blue)+rect(5,y+21,350,46,'#e4f2fe','#accbe9')+text(180,y+51,'接觸面 '+num(r.base)+' °C',blue,19);
 return figure('熱流路徑',y+73,out,'由上往下讀。每欄內的熱阻串聯，並排的欄位代表分流。');
}
function air(r,s){
 const fan=rect(7,87,66,66,'#203e57','none',11)+circle(40,120,29,'#e5f2fc')+repeat(7,i=>`<path transform="rotate(${i*360/7} 40 120)" d="M40 120 Q23 102 40 93 Q53 92 47 105 L43 120Z" fill="#32658e"/>`)+circle(40,120,8,ink);
 const blades=rect(166,80,116,80,'#daebf5','#8daec3',3)+repeat(7,i=>rect(166,80+i*12.5,116,5,'#52758d','none',1));
 const filter=rect(107,76,24,88,'#f9e9cd','#a4662c',3)+path('M110 78 '+repeat(7,i=>'L128 '+(84+i*12)+' L110 '+(90+i*12)+' '),'#a4662c',2);
 const count=Math.min(s.n,48),pitch=180/(count-1);
 const out=text(180,21,'旁通 '+num(s.bypass)+'%  ·  '+num(r.flow-r.channel,2)+' CFM',blue,17)+
 (s.bypass?path('M149 99 V38 H316 V97',blue,2.5,'6 5')+arrow(316,99,90,blue):'')+
 text(40,66,'風扇 ×'+s.fans,ink,15)+text(119,66,'濾網')+text(224,66,'鰭片通道')+
 fan+filter+blades+repeat(3,i=>{const y=101+i*19;return path('M76 '+y+' H101 M134 '+y+' H161',blue,2.5)+arrow(104,y,0,blue)+arrow(164,y,0,blue)+path('M287 '+y+' H346',hot,3)+arrow(352,y,0,hot)})+
 text(40,189,num(s.inlet)+' °C',blue,17)+text(222,189,num(r.channel,2)+' CFM',teal,17)+text(319,189,num(r.th.Tout)+' °C',hot,16,650,'middle',80)+
 rect(4,207,352,64,'#edf4f8')+repeat(3,i=>text(60+120*i,231,['總風量','濾網壓降','鰭片壓降'][i],ink,15)+text(60+120*i,255,num([r.flow,r.filter,r.sink][i],i?1:2)+(i?' Pa':' CFM'),teal,17,700,'middle',108))+
 text(8,301,'散熱片截面',ink,17,700,'start')+text(352,301,s.n+' 片 · 間距 '+num(r.gap,2)+' mm',ink,16,600,'end',205)+
 repeat(count,i=>rect(13+pitch*i,319,Math.min(10,pitch*0.56),49,'#6c8ea6','none',2))+
 rect(8,365,195,13,'#385e77','none',2)+rect(51,379,110,6,'#e2a643','none',1)+rect(56,386,100,31,ink,'none',5)+
 text(106,407,num(s.q,2)+' W','white',16,650,'middle',94)+
 path('M204 372 H222 M158 402 H222')+text(230,376,'基板 '+num(r.base)+' °C',teal,16,700,'start',123)+text(230,407,'接面 '+num(r.T)+' °C',hot,16,700,'start',123);
 return figure('風路與散熱片',425,out,'上圖由左至右，虛線代表旁通。出口溫度為鰭間空氣溫度。下圖為示意截面，最多繪出 48 片。');
}
function liquid(r,s){
 const pitch=201,end=148+pitch*r.rows.length,last=end-pitch+66;
 const total=s.groups.reduce((n,g)=>n+g.count,0);
 const label=(x,y,t,c=ink,w=159,size=18)=>text(x,y,t,c,size,700,'middle',w);
 const direction=(x,y,deg,c)=>`<path transform="translate(${x} ${y}) rotate(${deg})" d="M-9 -10 L7 0 L-9 10Z" stroke="white" fill="${c}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 let out=rect(2,2,356,74,ink)+label(91,29,s.mode==='pump'?'泵浦工作流量':'指定總流量','#b9ecff')+
 label(269,29,'系統壓降','#b9ecff')+path('M180 16V62','#537589',1)+
 label(91,59,num(r.flow,2)+' L/min','white',166,21)+label(269,59,num(r.dp)+' kPa','white',166,21)+
 rect(2,87,166,44,'#e3f2ff')+rect(192,87,166,44,'#fff0df')+
 label(85,116,'供液 '+num(s.tin)+' °C',blue)+label(275,116,'混合回液 '+num(r.out)+' °C',hot)+
 path('M14 131V'+last,blue,10)+path('M346 131V'+last,hot,10);
 r.rows.forEach((g,i)=>{
  const y=148+i*pitch,cy=y+66,peak=i===r.worst,n=s.groups[i].count;
  out+=direction(14,y+23,90,blue)+direction(346,y+19,-90,hot)+
   rect(32,y-5,296,190,peak?'#fff8ee':'#f1f7fb',peak?'#da9b60':'#c8dce9',13)+
   label(103,y+22,'第 '+(i+1)+' 組 × '+n+' 片',ink,132)+label(248,y+22,num(g.rate*n,2)+' L/min',teal,146,19)+
   path('M14 '+cy+'H91',blue,8)+path('M269 '+cy+'H346',hot,8)+
   direction(55,cy,0,blue)+direction(309,cy,0,hot);
  // Representative plate with inlet and outlet headers, not a hydraulic geometry model.
  out+='<g transform="translate(0 '+cy+')">'+rect(80,-25,200,55,'#7895aa','#4b697e',9)+
   rect(80,-27,200,53,'#deebf2','#45677e',9)+
   rect(74,-10,13,20,'#9bb4c4','#45677e',3)+rect(273,-10,13,20,'#9bb4c4','#45677e',3)+
   path('M87 0H104 M104 -14V14',blue,7)+path('M256 -14V14 M256 0H273',hot,7)+
   [-14,0,14].map(d=>path('M104 '+d+'H180',blue,5)+path('M180 '+d+'H256',hot,5)+arrow(184,d,0,ink)).join('')+
   [92,268].map(x=>circle(x,-18,3,line)+circle(x,18,3,line)).join('')+'</g>'+
   label(180,y+121,'單片流量  '+num(g.rate,2)+' L/min',blue,274,21)+
   path('M46 '+(y+133)+'H314','#c6d7df',1)+
   label(105,y+164,'出液 '+num(g.out)+' °C',ink,133)+
   label(250,y+164,(peak?'最高 ':'')+'Tj '+num(g.T)+' °C',peak?hot:ink,148);
 });
 const margin=s.tin-r.minTin;
 out+=rect(2,end,356,50,margin<0?'#ffede2':'#e6f6f1')+
 label(180,end+32,'防露下限 '+num(r.minTin)+' °C  ·  裕度 '+(margin>=0?'+':'')+num(margin,2)+' K',margin<0?hot:teal,342);
 return figure('冷板並聯分流 · 共 '+total+' 片',end+52,out,'藍色供液由左側分流，橘色回液在右側匯合。每組畫一片代表冷板，流道為示意。組流量為單片流量乘以片數，Tj 為元件結溫。');
}
export const diagram=(mode,r,s)=>({network:thermal,air,liquid})[mode](r,s);
export function chart({end,flow,sys,source},units){
 const [u,p]=units.split(' / '),stop=Math.min(end,flow*1.65),top=Math.max(sys(stop),source?.(0)||0)*1.08;
 const X=q=>58+278*q/stop,Y=v=>212-172*v/top;
 const segment=(fn,c)=>path(repeat(121,i=>{const q=stop*i/120;return (i?'L':'M')+X(q)+' '+Y(fn(Math.min(end,q)))+' '}),c,3);
 const x=X(flow),y=Y(sys(flow));
 const out=text(4,21,'壓差 ('+p+')',ink,16,650,'start')+text(355,21,num(flow,2)+' '+u+' · '+num(sys(flow))+' '+p,hot,16,700,'end',235)+
 repeat(5,i=>path('M58 '+Y(top*i/4)+' H336 M'+X(stop*i/4)+' 40 V212','#d7e3ea',1)+text(51,Y(top*i/4)+5,num(top*i/4),ink,15,500,'end',49)+text(X(stop*i/4),234,num(stop*i/4),ink,15,500,'middle',48))+
 path('M58 40 V212 H336')+segment(sys,teal)+(source?segment(source,blue):'')+
 path('M58 '+y+' H'+x+' V212',hot,2,'5 4')+circle(x,y,8,'white')+circle(x,y,5.5,hot)+text(196,260,(u==='CFM'?'風量':'流量')+' ('+u+')')+
 path('M6 284 H24',teal,4)+text(31,289,'系統阻抗',ink,15,600,'start')+
 (source?path('M130 284 H148',blue,4)+text(155,289,u==='CFM'?'風扇供壓':'泵浦供壓',ink,15,600,'start'):'')+
 circle(259,284,5,hot)+text(271,289,source?'工作點':'指定流量',ink,15,600,'start');
 return figure('流量與壓差',301,out,source?'橘點為供壓與阻抗曲線的交點。':'橘點為指定流量所需的系統壓差。');
}

// An exploded stack is drawn per path. The shared prefix is evaluated at full power.
export const materials={auto:'依名稱辨識',pkg:'封裝',tim:'導熱介面',pcb:'電路板',cu:'銅層',al:'鋁層',ceramic:'陶瓷',joint:'接觸面',other:'一般材料'};
function material(l){
 if(l.material&&l.material!=='auto'&&Object.hasOwn(materials,l.material))return l.material;
 return [['joint',/接觸|contact/i],['tim',/TIM|膏|膠|墊|pad/i],['pcb',/PCB|電路板|FR4/i],['pkg',/封裝|package|MOSFET/i],['cu',/銅|copper|^Cu/i],['al',/鋁|alum|^Al/i],['ceramic',/陶瓷|ceramic|氧化鋁/i]].find(([,re])=>re.test(l.name))?.[0]||'other';
}
const colors={
 pkg:['#667987','#364b5c','#213342'],tim:['#ffe8a9','#e4a52f','#b77b14'],
 pcb:['#62b99b','#167059','#105143'],cu:['#ffd2a1','#d27b36','#924619'],
 al:['#e2edf5','#9ab4c7','#638299'],ceramic:['#fffdf2','#d3cebc','#a39981'],
 joint:['#ecb38e','#b4542c','#883f1e'],other:['#c2d1e8','#819cbe','#435c7d'],
 sink:['#9ed4ef','#4285b5','#205179'],die:['#ffb07b','#c45328','#843820']
};
function slab(type,y,w,h,packed=false){
 const [top,front,side]=colors[type],x=83-w/2;
 const face=(points,c)=>'<polygon points="'+points+'" fill="'+c+'" stroke="'+side+'" stroke-width="0.8"/>';
 let part=face(`${x},${y} ${x+26},${y-15} ${x+w+26},${y-15} ${x+w},${y}`,top)+
 rect(x,y,w,h,front,side,0)+face(`${x+w},${y} ${x+w+26},${y-15} ${x+w+26},${y+h-15} ${x+w},${y+h}`,side);
 if(type==='pcb')part+=repeat(6,i=>rect(x+5+i*(w-14)/5,y,4,h,'#e8a459','none',0)+circle(x+19+i*(w-14)/5,y-8,3,'#f2c778')+circle(x+19+i*(w-14)/5,y-8,1.5,'#105143'));
 if(type==='pkg'&&!packed)part+=repeat(6,i=>rect(x+6+i*(w-19)/5,y+h-4,7,7,'#c6d1d6','#5b7484',1));
 if(type==='joint')part+=path('M'+(x+1)+' '+(y+1)+' h'+(w-2),'#ffe4ca',1.5,'4 3');
 if(type==='die')part+=repeat(5,i=>path('M'+(x+6+i*10)+' '+(y-2)+' l18 -11','#e28149',1));
 return part;
}
export function stack(r,s,selected,compact){
 const paths=[1,2,3].filter(id=>r.layers.some(l=>l.path===id));
 const id=paths.includes(selected)?selected:paths[0]||0;
 const common=r.layers.filter(l=>!l.path);
 const branch=id?r.layers.filter(l=>l.path===id):[];
 const layers=common.concat(branch);
 const tabs='<div class="stack-tabs"><button data-stack="compact" aria-pressed="'+compact+'">'+(compact?'展開':'貼合')+'</button>'+(paths.length?paths.map(i=>'<button data-stack="'+i+'" aria-pressed="'+(id===i)+'">路徑 '+' ABC'[i]+'</button>').join(''):'')+'<button data-stack="flow" aria-pressed="false">熱流圖</button></div>';
 const lead=(x,y)=>path('M'+x+' '+y+' H190','#7995a8',1.3)+circle(x,y,2.7,ink);
 let out=rect(2,3,356,38,'#fff1e7')+text(180,28,'接面 '+num(r.T)+' °C  ·  '+num(s.q,2)+' W',hot,18)+
 slab('die',71,58,9)+lead(141,68)+text(200,73,'晶粒發熱面',ink,16,700,'start');
 let y=92,t=r.T;
 const maxA=Math.max(1,...layers.filter(l=>l.kind==='k').map(l=>l.area));
 const pieces=[{type:'die',w:58,h:9}];
 layers.forEach((l,i)=>{
  if(id&&i===common.length){
   out+=rect(2,y,356,29,'#eaf6f4')+text(180,y+20,'路徑 '+' ABC'[id]+' 分流  '+num(l.w,2)+' W',teal,16);
   y+=34;
  }
  const type=material(l);
  const h=type==='joint'?2:l.kind==='k'?Math.min(27,4+Math.log2(1+l.t*5)*4):({pkg:23,tim:7,pcb:18}[type]||14);
  const w=l.kind==='k'?Math.round(73+57*Math.sqrt(l.area/maxA)):({pkg:108,pcb:146,joint:130}[type]||126);
  pieces.push({type,w,h,name:l.name,cold:t-l.dt});
  const mid=y+35;
  const yy=mid+7-h/2;
  t-=l.dt;
  const name=Array.from(l.name).length>10?Array.from(l.name).slice(0,9).join('')+'…':l.name;
  out+=path('M96 '+(y+1)+' v11',hot,2)+arrow(96,y+14,90,hot)+slab(type,yy,w,h)+lead(109+w/2,mid)+
   text(198,mid-14,(l.path?'':'共用 · ')+name,ink,16,700,'start',158)+
   text(198,mid+6,l.kind==='k'?num(l.t,4)+' mm · '+num(l.area,2)+' mm²':'等效 '+num(l.r,4)+' K/W',line,15,600,'start',158)+
   text(198,mid+27,'↓ '+num(l.dt,2)+' K · '+num(t,2)+' °C',teal,15,650,'start',158);
  y+=73;
 });
 out+=path('M96 '+y+' v11',blue,2)+arrow(96,y+14,90,blue)+slab('sink',y+33,154,21)+lead(187,y+34)+
 text(198,y+30,'散熱接觸面',blue,16,700,'start')+text(198,y+51,num(r.base,2)+' °C',blue,18,700,'start');
 if(compact){
  pieces.push({type:'sink',w:154,h:21});
  let top=77,body='';
  const solids=pieces.map((a,i)=>{
   const yy=top;top+=a.h;
   return slab(a.type,yy,a.w,a.h,true);
  });
  // Render back to front. Put color key beside the stack to keep thin layers legible.
  const height=Math.max(top+34,107+layers.length*45);
  body=rect(3,3,354,39,'#fff1e7')+text(180,29,'接面 '+num(r.T)+' °C · '+num(s.q,2)+' W',hot,18)+solids.reverse().join('')+
   text(96,top+25,'接觸面 '+num(r.base)+' °C',blue,16)+text(277,67,'由上而下 · 冷側溫度',ink,15,650,'middle',155);
  pieces.slice(1,-1).forEach((a,i)=>{
   const yy=91+i*45;
   body+=rect(201,yy-12,15,15,colors[a.type][1],colors[a.type][2],3)+text(224,yy,Array.from(a.name).slice(0,9).join(''),ink,16,650,'start',132)+text(224,yy+19,num(a.cold,2)+' °C',teal,15,600,'start');
  });
  return tabs+figure('貼合剖面',height,body,'層厚採示意比例，接觸熱阻以界面線表示。點「展開」查看各層尺寸及溫降。');
 }
 return tabs+figure('實體堆疊剖面',y+62,out,'由熱源往散熱面逐層展開。每層標示溫降與冷側溫度。尺寸為示意，等效熱阻不推算厚度。');
}

// Each marker uses a common temperature scale, including negative inlet temperatures.
export function budget(mode,r,s){
 const rows=mode==='air'?[['入口空氣',s.inlet,blue]]:mode==='liquid'?[['入口液溫',s.tin,blue],['最熱支路均液溫',r.rows[r.worst].avg,teal]]:[];
 rows.push(['接觸面',r.base,teal],['接面 Tj',r.T,hot],['結溫上限',s.tj,ink]);
 const values=rows.map(a=>a[1]),min=Math.min(...values),max=Math.max(...values);
 const x=t=>12+336*(t-min)/(max-min||1);
 const y=rows.length*53;
 let art=rows.map(([label,t,c],i)=>{
  const h=i*53;
  return text(10,h+20,label,c,16,600,'start',160)+text(350,h+20,num(t,2)+' °C',c,17,700,'end',162)+
   path('M12 '+(h+37)+'H348','#dae7f0',5)+path('M12 '+(h+37)+'H'+x(t),c,4)+circle(x(t),h+37,6,c);
 }).join('');
 const bad=r.margin<0;
 art+=rect(4,y,352,44,bad?'#fff0e5':'#e1f5f0')+text(180,y+28,(bad?'超出上限 ':'結溫裕度 ')+num(Math.abs(r.margin),2)+' K',bad?hot:teal,19);
 return figure('溫度分布與結溫裕度',y+50,art,'各列共用同一溫標，圓點越靠右越熱。接面比接觸面高 '+num(r.T-r.base,2)+' K。'+(mode==='liquid'?'取結溫最高的支路，防露裕度另行檢查。':'裕度為結溫上限減去接面溫度。'));
}
