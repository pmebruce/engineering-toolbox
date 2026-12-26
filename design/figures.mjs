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
 return `<div class="engineering-figure"><div class="line"><strong>${title}</strong><button type="button" data-zoom>放大圖</button></div><svg viewBox="0 0 360 ${height}" role="img" aria-label="${title}"><title>${title}</title>${content}</svg><small>${caption}</small></div>`;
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
 const end=104+119*r.rows.length;
 let out=rect(4,4,352,61,'#eef4f8')+text(180,28,s.mode==='pump'?'泵浦工作點':'指定總流量 · 所需壓差')+text(180,53,num(r.flow,2)+' L/min   ·   '+num(r.dp)+' kPa',teal,19)+
 text(7,90,'供液 '+num(s.tin)+' °C',blue,17,700,'start',160)+text(353,90,'回液 '+num(r.out)+' °C',hot,17,700,'end',160)+
 path('M17 101 V'+(end-63),blue,6)+path('M343 101 V'+(end-63),hot,6)+arrow(17,114,90,blue)+arrow(343,100,-90,hot);
 r.rows.forEach((g,i)=>{
  const y=104+i*119,cy=y+56,peak=i===r.worst;
  out+=path('M17 '+cy+' H48',blue,4)+path('M312 '+cy+' H343',hot,4)+circle(17,cy,5,blue)+circle(343,cy,5,hot)+arrow(47,cy,0,blue)+arrow(340,cy,0,hot)+
  rect(48,y,264,109,peak?'#fff3e7':'#eff6fb',peak?'#d78a47':'#a6c4d8')+
  text(61,y+24,'第 '+(i+1)+' 組 × '+s.groups[i].count+' 片',ink,16,700,'start',145)+
  (peak?text(300,y+24,'最高結溫',hot,15,700,'end'):'')+
  text(180,y+51,'每片 '+num(g.rate,2)+' L/min',blue,18)+
  path('M66 '+(y+64)+' H294','#b9cbd7',1)+
  text(114,y+90,'出液 '+num(g.out)+' °C',ink,15,600,'middle',118)+text(245,y+90,'Tj '+num(g.T)+' °C',hot,16,700,'middle',113);
 });
 out+=rect(4,end,352,50,s.tin<r.minTin?'#ffede2':'#e6f6f1')+text(180,end+31,'防露下限 '+num(r.minTin)+' °C   ·   裕度 '+(s.tin>=r.minTin?'+':'')+num(s.tin-r.minTin,2)+' K',s.tin<r.minTin?hot:teal,16);
 return figure('冷板並聯分流',end+55,out,'左側供液，右側回液。各組的流量以單片表示，回液溫度按流量加權。');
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
