// Engineering figures. No writes to solver state. The host provides its original engineering notes.
export function mountGuide(card,key,notes,cellNotes) {
 const host=document.createElement('div');
 host.id='et-guide';
 host.style.cssText='grid-column:1/-1;width:min(100%,1180px,calc(100vw - 32px));margin:0 auto 16px;min-width:0';
 host.hidden=true;
 card.before(host);
 const root=host.attachShadow({mode:'open'});
 const ink='#14364c',hot='#b63d20',heat='#ca5c10',purple='#6844aa',air='#057ba2',blue='#125cac',ok='#00735d',metal='#809bad',pale='#e7f2f9',copper='#da8843';
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const box=(x,y,w,h,c=pale,r=5,stroke='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const line=(d,c=metal,w=2,dash='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>';
 const txt=(x,y,s,c=ink,max=330,size=16)=>{
  const width=[...String(s)].reduce((n,z)=>n+(z.charCodeAt(0)>255?1:.59)*size,0);
  return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="650" fill="'+c+'" '+(width>max?'textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'')+'>'+esc(s)+'</text>';
 };
 const arrow=(x,y,u,v,c=heat,w=3)=>line('M'+x+' '+y+' L'+u+' '+v,c,w)+'<path d="M-9 -5L2 0L-9 5Z" transform="translate('+u+' '+v+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')" fill="'+c+'"/>';
 const dim=(x,y,u,v)=>arrow((x+u)/2,(y+v)/2,x,y,ink,1.3)+arrow((x+u)/2,(y+v)/2,u,v,ink,1.3);
 const label=(a,b,c)=>txt(60,24,a,ink,108)+txt(180,24,b,ink,111)+txt(300,24,c,ink,109);
 const foot=(s,c=ink)=>txt(180,191,s,c,334);
 const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 206" role="img" aria-label="'+esc(title)+(tab?'變化趨勢':'原理示意')+'">'+body+'</svg>';
 const find=id=>id.startsWith('@')?document.querySelector(id.slice(1)):document.getElementById(id)||document.querySelector('[data-global="'+id+'"]');
 const val=(id,f='—')=>{const e=find(id);return e&&e.value!==''?e.value:f};
 const num=(id,f=0)=>Number.isFinite(+val(id))?+val(id):f;
 const unit=id=>find(id)?.selectedOptions?.[0]?.textContent?.trim()||'';
 const clip=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const fan=(x,y)=>box(x-34,y-34,68,68,ink,9)+dot(x,y,30,pale)+rep(7,i=>'<path transform="translate('+x+' '+y+') rotate('+i*360/7+')" d="M0 0Q-18 -20 1 -28Q16 -25 4 -8Z" fill="#467699"/>')+dot(x,y,8,ink);
 const fins=(x,y,w,h,n,vert=false)=>{
  const count=clip(n,2,32);
  return box(x,y,w,h,pale,2)+rep(count,i=>vert?box(x+(w-4)*i/(count-1),y,Math.min(4,w/count*.56),h,metal,1):box(x,y+(h-4)*i/(count-1),w,Math.min(4,h/count*.56),metal,1));
 };
 const cell=(x,y)=>box(x+10,y-6,14,8,ink,1)+box(x,y,34,60,ink,6)+box(x+3,y+5,28,49,'#8edaca',3)+txt(x+17,y+24,'+')+txt(x+17,y+48,'−');
 const battery=()=>rep(3,i=>cell(30+i*43,74))+line('M47 68V55H133V68 M90 55V68 M47 134V147H133V134 M90 134V147',purple,3);
 const sun=(x,y)=>dot(x,y,16,'#f8bb42')+rep(8,i=>'<path transform="translate('+x+' '+y+') rotate('+45*i+')" d="M0 21V28" stroke="#d97513" stroke-width="3"/>');
 const cabinet=()=>box(120,42,120,119,'#d6e4ed',5,ink)+box(131,52,98,98,'#f9fcfe',2,metal)+rep(3,i=>box(145,66+i*27,70,16,metal,2)+dot(206,74+i*27,3,'#fff'));
 const waves=(x,y,c)=>rep(3,i=>line('M'+(x+i*17)+' '+y+' q-9 -10 0 -21 t0 -21',c,3));
 const thermal=(rows)=>rows.map(([name,c],i)=>{
  const y=39+i*124/rows.length;
  return box(25,y,160,116/rows.length,c,2)+line('M187 '+(y+55/rows.length)+'h20')+txt(277,y+55/rows.length+5,name,ink,140);
 }).join('')+arrow(105,28,105,165,heat,4);
 const stream=(x1,x2,c)=>rep(3,i=>arrow(x1,78+25*i,x2,78+25*i,c));
 const speaker=(a,b)=>box(23,91,16,26,ink,2)+'<path d="M36 92 L58 72V136L36 116Z" fill="#365e76"/>'+rep(3,i=>line('M'+(69+i*16)+' '+(83-i*10)+' q'+(21+i*8)+' '+(21+i*10)+' 0 '+(42+i*20),air,3))+[a,b].map((x,i)=>dot(x,104,9,i?hot:blue)+line('M'+x+' 114V147',ink)+txt(x,69,i?'評估點':'量測點',ink,90)).join('');
 
 let title,body,help,fields,trend,topic;
 function show(t,b,h,f,tr){title=t;body=b;help=h;fields=f;trend=tr}
 function draw(){
  topic=card.dataset.topic;
  switch(key){
   case 'busbar-loss':{
    const h=clip(25+num('thickness')*3,26,64);
    show('匯流排與接點',dim(51,51,303,51)+txt(177,34,'電流路徑 L = '+val('length')+' mm')+
     box(22,104-h/2,304,h,find('material-aluminum')?.checked?'#aac0ce':'#e8a363',4)+
     [51,303].map(x=>dot(x,104,17,'#954818')+dot(x,104,12,'#e6edf1')+dot(x,104,7,metal)).join('')+
     arrow(83,104,270,104,purple,4)+txt(180,85,'總電流 '+val('current')+' A',purple,176)+
     txt(52,155,'接點',hot)+txt(303,155,'接點',hot)+foot('截面 A = '+val('width')+' × '+val('thickness')+' mm²'),
     '圖示為單支路兩端。L 沿電流路徑量，接點另計。並聯均流時，每支電流為總電流除以支路數。',
     ['current 總電流 A','length 長度 mm','width 寬度 mm','thickness 厚度 mm','parallel 並聯 支','joints 每支接點 處'],['電流','焦耳熱',2,'電阻與分流比例固定']);break}
   case 'pcb-via-ipc':{
    const w=clip(num('plate')*.24,2,15);
    show('鍍銅孔與載流走線',txt(100,23,'鑽孔 Ø '+val('drill')+' mm',ink,176)+txt(273,23,'走線俯視')+
     box(14,58,169,94,'#9ed7bc',1)+box(14,51,169,8,copper,0)+box(14,150,169,8,copper,0)+
     box(67,51,64,107,copper,0)+box(67+w,51,64-2*w,107,val('fill')==='air'?'#fff':'#c0ccce',0)+dim(67,40,131,40)+
     arrow(42,65,42,145,heat)+dim(167,64,167,144)+txt(100,188,'板厚 '+val('thickness')+' mm',ink,160)+
     box(215,50,123,110,'#d7eee5')+box(222,83,109,40,copper,1)+arrow(234,103,319,103,purple)+dim(291,84,291,122)+txt(275,188,'寬 '+val('width')+' mm',ink,144),
     '左圖孔壁銅提供穿板熱路，孔徑為鑽孔直徑。右圖紫色箭頭代表電流。通孔溫差與載流走線溫升分開評估。',
     ['drill 鑽孔 mm','plate 孔壁 µm','N 孔數 孔','Qvia 穿板熱量 W','current 電流 A','width 線寬 mm'],['通孔數','陣列熱阻',-1,'等尺寸孔並聯，忽略擴散與互熱']);break}
   case 'battery-lab':{
    const names={heat:'電芯發熱',thermal:'絕熱溫升',coolant:'液體帶熱','hvac-sizing':'機櫃空調','cell-energy':'單顆能量',electrode:'捲芯截面','pack-energy':'串並聯能量','pack-mass':'模組重量',precharge:'預充電路','charge-time':'充電時間',bess:'儲能容量',range:'續航里程'};
    const v=id=>val('field-'+id);
    let b='',caption='';
    if(topic==='heat'){
     b=cell(65,75)+arrow(22,56,82,56,purple)+line('M82 56V69',purple)+arrow(106,107,202,107,heat)+waves(248,127,hot)+txt(264,68,'不可逆＋可逆',hot,160);
     caption='I² × DCIR ＋ 熵熱項';
    }
    if(topic==='thermal'){
     b=box(29,40,121,121,pale,10,metal)+cell(75,75)+waves(130,128,hot)+txt(91,27,'絕熱邊界')+txt(246,78,'累積能量 Q × t',hot,164)+txt(246,120,'熱容 m × cp',ink,164);
     caption='無對外熱交換 · '+v('time')+' 秒';
    }
    if(topic==='coolant'||topic==='hvac-sizing'){
     b=cabinet()+stream(13,110,blue)+stream(247,346,heat)+label('冷端','電池櫃','熱端');
     caption=topic==='coolant'?'流量 '+v('flow')+' L/min · 帶熱 '+v('heat')+' W':'櫃內總發熱 → 空調冷量';
    }
    if(topic==='electrode'){
     b=rep(9,i=>dot(180,97,66-6*i,i%2?copper:ink))+dot(180,97,13,'white')+dim(115,97,245,97);
     caption='外徑 '+v('outer')+' mm · 內徑 '+v('inner')+' mm';
    }
    if(topic==='precharge'){
     b=cell(46,80)+line('M63 75V48H285V94M285 117V155H63V140',purple,3)+box(127,36,84,24,'#fae4cf',2,heat)+txt(169,54,'R')+line('M250 94H320 M250 117H320',ink,5)+txt(230,109,'C');
     caption='初始電流 V / R · 時間常數 RC';
    }
    if(topic==='cell-energy'){
     b=cell(42,75)+arrow(86,97,195,58,blue)+arrow(86,107,195,146,ok)+txt(265,63,'Wh / kg',blue)+txt(265,151,'Wh / L',ok)+txt(58,43,'能量 Wh');
     caption=v('voltage')+' V × '+v('capacity')+' Ah';
    }
    if(topic==='pack-energy'){
     b=battery()+txt(90,35,'並聯增容量')+txt(264,35,'串聯增電壓')+rep(3,i=>'<g transform="translate(252 '+(49+i*40)+') scale(.6)">'+cell(0,0)+'</g>')+line('M262 85V87 M262 125V127',purple,3);
     caption=v('series')+' 串 × '+v('parallel')+' 並 · 示意數量';
    }
    if(topic==='pack-mass'){
     b=box(13,38,334,126,pale,9,ink)+battery()+txt(180,107,'＋')+box(214,55,118,92,'#ccdce5')+txt(273,95,'外殼、冷卻')+txt(273,124,'與其他零件');
     caption=v('count')+' 顆電芯 ＋ 其餘部件估重';
    }
    if(['range','bess','charge-time'].includes(topic)){
     const charge=topic==='charge-time',storage=topic==='bess';
     const start=charge?num('field-low'):0,end=charge?num('field-high'):storage?num('field-dod')*num('field-retention')/100:100-num('field-reserve');
     const x=t=>33+2.94*clip(t,0,100);
     b=txt(180,36,charge?'本次補充電量':storage?'可交付電量':'可行駛電量',ok)+box(33,57,294,49,pale,4,metal)+box(x(start),57,Math.max(0,x(end)-x(start)),49,'#53bba2',3)+txt(38,132,'0%')+txt(311,132,'100%')+txt(180,158,'綠色區段 '+Math.max(0,end-start).toFixed(1)+' %',ok);
     caption=charge?'SoC '+v('low')+'% → '+v('high')+'%':storage?'放電深度 × 容量保留率':'扣除保留量後再除以電耗';
    }
    const links=[...document.querySelectorAll('input[id^="field-"]')].filter(e=>e.offsetWidth).slice(0,4).map(e=>[e.id,document.querySelector('label[for="'+e.id+'"]')?.textContent||e.name,e.closest('.field-control')?.querySelector('.unit')?.textContent||'']);
    show(names[topic]||'電池工程',b+foot(caption),cellNotes[topic]?.[0]||notes[0],links,topic==='heat'?['電流','不可逆熱',2,'DCIR 固定，不包含熵熱']:null);break}
   case 'thermal-resistance-converter':
    show('材料剖面與接觸面積',txt(180,23,'熱流 Q 垂直穿過面積 A')+box(36,48,223,25,hot,2)+box(36,73,223,56,'#f5d299',1)+box(36,129,223,26,blue,2)+
     rep(3,i=>arrow(74+73*i,61,74+73*i,145,heat,4))+dim(276,73,276,129)+txt(317,107,'厚 t')+foot('面積熱阻 R″ = t / k    ·    R = R″ / A'),
     '厚度沿熱流量測，面積取垂直熱流的有效接觸面。多層同面積串聯時，各層溫差相加。',['thicknessValue 厚度','conductivityValue 導熱係數','areaValue 接觸面積','powerValue 熱量 W','stackAreaValue 疊層面積','stackPowerValue 疊層熱量 W'],['材料 k','熱阻 R',-1,'厚度與面積固定']);break;
   case 'pcb-k-v2':{
    const rows=[...document.querySelectorAll('.layer-table tbody tr')],dh=95/Math.max(1,rows.length);
    show('板層與異向導熱',txt(158,24,'板面 X / Y · 各層並聯',ink,270)+arrow(40,39,271,39,heat)+
     rows.map((tr,i)=>{const f=tr.querySelector('[data-field=f]');return box(21,59+i*dh,249,dh,'#afd8c7',0)+(f?box(21,59+i*dh,249*clip(+f.value,0,100)/100,dh,copper,0):'')}).join('')+
     arrow(308,54,308,156,heat,4)+txt(307,41,'Z')+foot(rows.length+' 層 · 穿板 Z 方向串聯'),
     '橘色長度代表該層覆銅率，綠色為介質。各層等高顯示，實際厚度依堆疊表。下方孔區模型另外處理通孔。',
     ['cu 銅箔k W/mK','matrix 介質k W/mK','count 通孔數 孔','power 穿板熱量 W'],['板厚','穿板熱阻',1,'固定等效 kz 與面積']);break}
   case 'spreading-resistance':{
    const w=clip((val('shape')==='circle'?2*num('radius'):num('a'))/Math.max(.01,num('c'))*280,10,280);
    show('小熱源到大底板',txt(180,24,'熱源 '+val('Q')+' W',hot)+box(180-w/2,36,w,22,hot,2)+box(40,58,280,73,'#d6e5ee',2)+rep(5,i=>arrow(180+(i-2)*w*.17,65,64+i*58,124,heat))+box(40,134,280,15,blue,2)+dim(40,163,320,163)+foot('板長 c = '+val('c')+' mm · 厚 t = '+val('t')+' mm'),
     '箭頭表示熱向兩側擴散的概念。底面換熱、底板一維導熱、額外擴散熱阻需分開判讀。圖下方可比較不同厚度的熱點。',[...(val('shape')==='circle'?['radius 半徑 mm']:['a 熱源長 mm','b 熱源寬 mm']),'c 板長 mm','t 板厚 mm','Q 熱源 W'],['熱量','熱點溫升',1,'幾何、導熱及底面 h 固定']);break}
   case 'heat-pipe':{
    const hp=val('kind')==='hp';
    show(hp?'熱管內部循環':'均熱板內部循環',label('蒸發段','蒸氣輸送','冷凝段')+
     box(16,61,328,87,copper,hp?35:5)+box(25,70,310,69,'#b2d8eb',hp?29:4)+box(31,77,298,43,'#fdf6e9',hp?25:1)+
     arrow(65,98,294,98,heat)+txt(180,92,'蒸氣',hot)+arrow(293,130,60,130,blue)+arrow(48,171,48,141,heat)+arrow(305,64,305,34,blue)+foot('毛細回液 ←    ·    傾角 '+val('tilt')+'°',blue),
     '以一條傳熱路徑展開示意。蒸氣前往冷端，液體靠毛細結構回流。Qmax 是毛細極限初估，仍應確認實際姿態與供應商曲線。',['Le 蒸發段 mm','La 絕熱段 mm','Lc 冷凝段 mm','tilt 傾角 °','Q 熱負載 W','temp 工作溫度 °C'],['輸入熱量','極限使用率',1,'固定溫度與姿態下 Qmax 不變']);break}
   case 'thermal-chain':
    show('接面到冷板的主熱路',thermal([['封裝 RθJC','#5c7183'],['TIM × '+document.querySelectorAll('input[id^="t-"]').length,'#f1c367'],['接觸與擴散',copper],['冷板 '+val('Tplate')+' °C','#80c1e5']])+foot('上游接面  →  下游冷板'),
     '圖中只畫主熱路。啟用獨立旁路後，主路各段溫降要乘實際分流熱量。冷板溫度取接觸處。',['P 損耗 W','Rjc 封裝 K/W','contact 接觸 K/W','spread 擴散 K/W','Tplate 板溫 °C'],['主路熱流','主路溫差',1,'各段熱阻固定']);break;
   case 'heatsink-sizing':{
    const upright=[...document.querySelectorAll('button[role=combobox]')].some(e=>e.innerText.includes('直立'));
    show('自然對流與輻射',txt(180,23,upright?'直立通道 · 下進上出':'水平基板 · 鰭片朝上')+
     fins(73,64,204,88,num('fins'),true)+box(70,151,210,10,ink,1)+
     rep(3,i=>arrow(98+72*i,upright?171:137,98+72*i,39,air,3))+arrow(281,83,323,52,heat)+txt(318,107,'輻射',hot)+
     foot('鰭片 '+val('fins')+' 片 · 表面 '+val('sinkTemperature')+' °C'),
     '藍箭頭表示浮升氣流，橘箭頭表示輻射散熱。鰭片越密，通道阻力也可能增加。精確尺寸與片數掃描請看下方原圖。',['fins 鰭片 片','width 寬W mm','height 高H mm','finLength 伸出L mm','ambient 環溫 °C','sinkTemperature 表面 °C'],['溫差','對流散熱量',1,'僅示意 h、有效面積固定時的對流項']);break}
   case 'forced-heatsink':{
    const bypass=num('bypass');
    show('風扇與過鰭流量',txt(182,23,'旁通 '+Math.round(bypass*100)+'% · 未經鰭間',air)+
     (bypass?line('M116 94V40H317V75',air,3,'6 5')+arrow(317,63,317,78,air):'')+fan(46,103)+stream(88,138,air)+fins(146,61,138,86,num('nFin'))+stream(291,343,heat)+
     dim(147,163,283,163)+foot('流向 L = '+val('L')+' mm · '+val('nFin')+' 片'),
     '風扇與系統阻抗交點決定總風量。扣掉旁通量後才是鰭間換熱風量。入口與出口損失需和鰭間摩擦一起計入。',['L 流向長 mm','baseW 基板寬 mm','finH 鰭高 mm','tFin 鰭厚 mm','nFin 鰭片 片','bypass 旁通比'],['過鰭風量','空氣溫升',-1,'熱負載與物性固定']);break}
   case 'mosfet-heatsink':{
    let n=clip(num('count'),1,8);
    show('多顆元件共用基板',txt(180,24,'共 '+val('count')+' 顆 · 總損耗 '+val('p')+' W',hot)+
     rep(n,i=>{const x=39+(i+.5)*282/n;return box(x-112/n,40,224/n,28,ink,2)+arrow(x,68,x,86,heat)})+
     box(31,89,298,12,copper,1)+fins(36,102,288,53,num('n'))+arrow(19,129,337,129,air)+foot('單顆熱阻 → 共用底座 → 過鰭氣流'),
     '接面到基板用各顆的損耗；基板到空氣承受總損耗。上圖最多示意八顆，下方可切換正面、側面與背面。',['count 元件 顆','p 總損耗 W','jc 封裝 K/W','cs 接觸 K/W','n 鰭片 片','limit 上限 °C'],['單顆損耗','接面到基板溫差',1,'RθJC 與 RθCS 固定']);break}
   case 'fan-filter':{
    const series=val('arrangement')==='series',n=clip(num('count'),1,3);
    show('風扇與濾網的工作點',txt(180,23,val('count')+' 顆'+(series?'串聯 · 同流量疊加壓力':'並聯 · 同壓差疊加風量'))+
     rep(n,i=>'<g transform="translate('+(series?35+i*56:70)+' '+(series?105:104+(i-(n-1)/2)*46)+') scale('+(series?.72:.61)+')">'+fan(0,0)+'</g>')+
     stream(184,225,air)+box(234,45,36,120,'#ffedcf',2,copper)+line('M238 48'+rep(7,i=>' L266 '+(56+16*i)+' L238 '+(64+16*i)),heat,2)+stream(280,341,air)+
     foot('迎風面 '+val('width')+' × '+val('height')+' mm'),
     '以有效迎風面積求面風速。濾網阻抗與風扇曲線交點是實際工作點。圖示最多三顆，阻抗倍率可模擬積塵。',['count 風扇 顆','speed 轉速 %','width 有效寬 mm','height 有效高 mm','dirty 阻抗倍率'],['風量','慣性壓降',2,'固定面積與 K 的慣性項，實際依輸入曲線']);break}
   case 'fan-noise':
    show('多聲源與接收位置',txt(180,23,'同一評估點 · 聲能相加')+'<g transform="translate(58 69) scale(.7)">'+fan(0,0)+'</g><g transform="translate(58 137) scale(.7)">'+fan(0,0)+'</g>'+line('M91 69L290 103L91 137',air,2,'6 4')+dot(290,103,9,blue)+line('M290 113V147',ink,3)+txt(289,71,'接收點')+foot('等強獨立聲源加倍約 +3 dB'),
     '聲壓需先換到相同距離與條件，再按能量相加。聲功率與聲壓不可混用。圖示以兩顆風扇說明。',['flowTarget 目標風量 CFM','distance 距離 m','limit 上限 dBA','prop-from 原距離 m','prop-to 新距離 m','speed-count 風扇 顆'],['聲源數','合成級變化',10,'等強、非相干、同距離，縱軸為 dB']);break;
   case 'noise-quick':{
    const dist=!!find('from')?.offsetWidth;
    show(dist?'自由場距離換算':'獨立聲源合成',dist?txt(180,25,'量測與評估位置示意')+speaker(182,288)+txt(182,169,val('from')+' m',blue,93)+txt(288,169,val('to')+' m',hot,93):
    txt(180,24,'先轉能量，再轉回分貝')+rep(3,i=>dot(44,56+i*48,14,blue)+arrow(66,56+i*48,206,104,air))+box(214,78,122,52,pale)+txt(275,111,'能量總和')+foot('LΣ = 10 log₁₀ Σ 10^(Li / 10)'),
     dist?'距離由聲源中心量起，圖中兩點位置不按比例。自由場遠場每倍距離約降低 6 dB。':'請先確認各聲源採相同基準及頻率加權。重複輸入同一來源會高估總量。',
     ['level 量測 dBA','from 原距離 m','to 目標距離 m'],dist?['距離','聲壓級變化',-20,'點聲源自由場，縱軸為 dB']:['數量','合成級變化',10,'等強獨立聲源，縱軸為 dB']);break}
   case 'glycol-flow':{
    const round=!!find('diameter');
    show('管路阻力與流通截面',txt(180,23,'直管摩擦 ＋ 彎頭及接頭局部損失')+
     line('M22 69 H138 Q164 69 164 95V128 Q164 149 187 149 H214',ink,29)+line('M22 69 H138 Q164 69 164 95V128 Q164 149 187 149 H214','#bdddf4',21)+arrow(30,69,112,69,blue)+arrow(164,91,164,125,blue)+
     txt(74,112,'直管 L')+txt(74,140,'彎頭 K',heat)+
     (round?dot(281,100,47,ink)+dot(281,100,37,pale)+dim(245,100,317,100)+txt(281,164,'內徑 D'):
      box(223,70,120,61,pale,3,ink)+dim(223,56,343,56)+txt(281,161,'寬 a × 高 b'))+
     foot('水力直徑 Dh = 4 × 截面積 / 濕周'),
     '彎頭為損失位置示意，實際數量取自輸入。串聯段壓降相加，並聯支路共用壓差；泵浦與系統曲線交點決定總流量。',['diameter 內徑 mm','width 流道寬 mm','height 流道高 mm','length 長度 m',['flow','流量',unit('flow-unit')],'count-90 直角彎 個','extra-k 額外K'],['流速','局部壓降',2,'K 與密度固定']);break}
   case 'cold-plate-calculator':
    show('矩形流道與受熱壁面',txt(180,24,'流道長 '+val('channel-length')+' mm  ·  四周受熱')+
     box(18,55,183,97,metal,4)+box(18,81,183,45,'#c6eaff',0)+arrow(24,103,182,103,blue,4)+
     rep(4,i=>arrow(44+i*43,37,44+i*43,73,heat)+arrow(44+i*43,168,44+i*43,134,heat))+
     box(226,65,107,74,metal,2)+box(239,78,81,48,pale,0)+dim(240,50,319,50)+txt(280,105,'W × H')+dim(344,78,344,126)+
     foot('截面 '+val('channel-width')+' × '+val('channel-height')+' mm · '+val('flow-rate')+' L/min'),
     '入口液溫沿流向升高，平均壁溫還需加上對流溫差。熱量由輸出功率與效率反推。冷板工具的醇類濃度採體積比，勿與質量比混用。',['output-power 輸出 W','efficiency 效率 %','inlet-temperature 入口 °C','flow-rate 流量 L/min','channel-width 寬 mm','channel-height 高 mm'],['體積流量','液體溫升',-1,'熱量與流體物性不變，非壁面溫升']);break;
   case 'heat-exchanger-estimator':{
    const mode=val('flowType'),cross=mode.startsWith('cross');
    show('氣液換熱方向',txt(180,23,cross?'交叉流':mode==='parallel'?'並流':'逆流')+
     fins(80,58,196,96,14,true)+arrow(20,89,339,89,hot,4)+txt(42,73,'熱液',hot)+
     (cross?rep(3,i=>arrow(130+50*i,43,130+50*i,161,air)):mode==='parallel'?arrow(20,126,339,126,air,4):arrow(339,126,20,126,air,4))+
     txt(cross?65:309,154,'空氣',air)+foot('核心 '+val('length')+' × '+val('width')+' × '+val('thickness')+' mm'),
     '紅線為液側流向，藍線為氣側。兩側帶走與放出的熱量應一致。所需熱液入口溫度取決於流向、熱容量率與 UA。',['power 熱負載 W','airflow 風量 CFM','airInlet 進風 °C','liquidFlow 液流 L/min','fpi 鰭片 FPI'],['換熱負載','液側溫差',1,'液側質量流率與比熱固定']);break}
   case 'rack-liquid':{
    const rows=[...document.querySelectorAll('[data-row][data-key=power]')];
    show('供回歧管與托盤',label('供液','並聯托盤','回液')+line('M52 43V155',blue,7)+line('M309 43V155',hot,7)+
     rep(3,i=>{const y=59+44*i;return arrow(52,y,110,y,blue)+box(114,y-16,134,32,pale)+txt(181,y+6,['近端','中段','遠端'][i])+arrow(250,y,305,y,heat)})+
     arrow(52,32,52,46,blue)+arrow(309,46,309,32,hot)+foot('入口 '+val('inlet')+' °C · 歧管 Ø '+val('diameter')+' mm'),
     '用三個位置代表各托盤。歧管沿程壓降會改變支路流量。檢查最小流量及最小溫度裕度，兩者可能出現在不同托盤。',['inlet 入口 °C','diameter 內徑 mm','pitch 段長 mm','flow 總流量 L/min','target 目標溫升 K','pumpHead 截止壓力 kPa'],['單路流量','支路壓降',2,'支路採平方阻抗模型']);break}
   case 'enclosure-thermal':
    show('封閉箱體的散熱路徑',txt(180,24,'內部熱源 '+val('Q')+' W')+cabinet()+arrow(178,96,248,96,heat)+waves(270,109,air)+waves(59,109,air)+arrow(117,121,79,153,heat)+txt(60,51,'對流',air)+txt(45,142,'輻射',heat)+foot('長 × 寬 × 高  '+['L','W','H'].map(id=>val(id)).join(' × ')+' mm'),
     '熱量穿過箱壁後，藉外表面自然對流及輻射排出。這裡估算外殼均溫，內部熱點還要加上元件到外殼的溫差。',['L 長 mm','W 寬 mm','H 高 mm','Q 內熱 W','Ta 環溫 °C','eps 放射率'],['有效外表面積','對流散熱量',1,'固定表面溫差及 h']);break;
   case 'cabinet-solar':
    show('日照吸收與熱量分配',sun(39,46)+cabinet()+arrow(66,57,116,86,heat)+arrow(119,85,99,37,heat)+arrow(120,108,191,108,hot)+waves(266,90,air)+txt(302,123,'外側對流',air,100)+txt(57,126,'短波日照',heat)+foot('寬 × 深 × 高  '+['w','d','h'].map(id=>val(id)).join(' × ')+' m'),
     '日照先在表面吸收，部分熱量再流入機櫃。比較有無日照的淨入熱差值。六個面各自給定照度與吸收率。',['w 寬 m','d 深 m','h 高 m','out 外氣 °C','inside 櫃內 °C','eps 放射率'],['面上輻照度','吸收熱量',1,'吸收率與受照面積固定，不代表全數入櫃']);break;
   case 'humidity-lab':
    show('從乾球溫度找到露點',txt(180,21,'等含濕比冷卻 · 遇飽和線即為露點')+
     line('M38 42V161H333',ink)+line('M40 153 Q138 144 204 91 T252 34',blue,3)+
     arrow(299,91,205,91,air)+dot(204,91,5,blue)+dot(299,91,5,hot)+line('M204 100V161 M299 100V161',metal,2,'4 5')+
     txt(95,107,'飽和線',blue)+txt(212,77,'露點',blue)+txt(297,76,'狀態 A',hot)+txt(77,50,'含濕比')+foot('乾球溫度 →   ·   示意，數值見濕空氣圖'),
     '空氣在定壓下等含濕比冷卻至飽和。表面低於露點時有凝結風險。下方濕空氣圖才是實際狀態座標。',['input-t 乾球 °C','input-rh 相對濕度 %','input-tw 濕球 °C','input-p 氣壓 kPa','surface-t 表面 °C','safety-margin 裕量 K'],null);break;
   case 'pipe-condensation':{
    const section=(x,d,t)=>{const a=clip(61*num(d)/(num(d)+2*num(t)||1),10,61);return dot(x,99,62,'#ead9b1')+dot(x,99,a,metal)+dot(x,99,a-5,'#aadcf4')+(num(t)>0?dim(x+a,99,x+62,99):'')};
    show('管身與接頭截面',txt(89,23,'管身 Ø '+val('diam')+' mm',ink,155)+txt(267,23,'接頭 Ø '+val('jointDiam')+' mm',ink,155)+section(89,'diam','pipe')+section(267,'jointDiam','joint')+
     txt(90,188,'保溫 '+val('pipe')+' mm',heat,150)+txt(269,188,'保溫 '+val('joint')+' mm',heat,150),
     '淺藍為液體，灰色為管壁，米色為單側保溫。兩圖分別等大顯示。比較最外層表面與露點，特別留意裸露接頭。',['air 空氣 °C','rh 濕度 %','liquid 液溫 °C','diam 管徑 mm','pipe 管身棉厚 mm','joint 接頭棉厚 mm'],null);break}
   case 'cabinet-humidity-stop':
    show('停機前後的冷表面',label('運轉','停機','重啟')+
     rep(3,i=>box(i*120+6,41,108,120,pale,8)+txt(60+i*120,65,val('t'+i)+' °C',ink,100)+txt(60+i*120,88,val('rh'+i)+' %RH',ink,100)+box(14+i*120,104,92,10,metal,1)+txt(60+i*120,142,val('s'+i)+' °C',blue,97))+
     foot('上方為櫃內空氣 · 下方為最冷表面'),
     '分別用各時段的溫濕度求露點。判讀下方最小裕度，不可將白天露點與夜間表面混用。',['s0 運轉表面 °C','s1 停機表面 °C','s2 重啟表面 °C','margin 目標裕度 K'],null);break;
   case 'cabinet-humidity-dehumidify':
    show('櫃內水氣收支',label('外氣','櫃內容積','除濕器')+cabinet()+stream(17,118,air)+box(142,85,76,40,'white',4)+txt(180,110,val('volume')+' m³',ink,72)+arrow(242,101,285,101,blue)+box(291,63,47,76,pale,6,blue)+rep(3,i=>line('M299 '+(78+i*9)+'h30',blue))+dot(315,123,6,blue)+foot('目標露點 '+val('target')+' °C · 連續進氣 '+val('flow')+' m³/h'),
     '進氣與開門會改變水氣負荷。持續除濕量用於維持目標，另須檢核啟動恢復時間。',['volume 容積 m³','flow 外氣 m³/h','events 開門 次/h','target 目標露點 °C','hours 恢復 h'],['連續外氣量','外氣水氣負荷',1,'外氣含濕比高於目標，差值固定']);break;
   case 'battery-thermal-rc':
    show('單節點熱阻與熱容',txt(180,22,'發熱量分成儲熱與散熱')+arrow(16,76,93,76,heat)+txt(49,60,'Q',hot)+dot(105,76,8,hot)+txt(105,55,'T')+
     line('M113 76H146l8 -13 16 26 16 -26 16 26 16 -26 8 13H302',ink,3)+txt(186,51,'Rth')+dot(302,76,7,blue)+txt(305,54,'環境',blue)+
     line('M105 84V120M75 120H135M75 132H135M105 132V153M84 153H126',purple,3)+txt(201,133,'Cth 儲熱',purple)+foot('時間常數 τ = Rth × Cth'),
     '溫度節點接到環境的熱阻決定穩態溫差，熱容影響升降溫速度。量測擬合曲線見下方。',['cell-count 電芯數 顆','cell-mass 單顆質量 kg','cell-cp 比熱 J/kgK'],['時間 t/τ','已完成溫升比','rc','定功率階躍、初始與環境同溫']);break;
   case 'capacitor-life':
    show('電容紋波損耗與自熱',txt(180,23,'紋波電流 → ESR 損耗 → 溫升')+box(68,45,105,103,'#315276',10)+
     rep(5,i=>box(80+17*i,55,11,78,i%2?'#d7e6eb':copper,1))+line('M93 148V169 M149 148V169',metal,6)+
     arrow(121,93,226,93,heat)+waves(255,117,hot)+txt(270,60,'周圍溫度',ink,126)+txt(278,147,val('tx')+' °C',hot,114)+foot('損耗 P = Σ I²ᵣₘₛ × ESR'),
     '電流採各頻段有效值。以資料表確認額定壽命是否已包含紋波，避免把自熱重複計入。',['to 規格上限 °C','tx 周圍溫度 °C','lo 額定壽命 h','bt 每10°C倍率','loss-current 紋波 A'],['紋波電流','ESR 損耗',2,'固定 ESR，不直接代表壽命倍率']);break;
   case 'fluid-properties':{
    const gas=val('fluid')==='Air',gly=['MEG','MPG'].includes(val('fluid'));
    show('物性與流動、帶熱能力',txt(180,23,unit('fluid')+' · '+val('temperature')+' °C',ink,320)+
     box(14,50,331,90,metal,4)+box(14,61,331,68,gas?'#e4f3f9':'#c2e5fd',0)+rep(5,i=>arrow(42,70+i*12,220-34*Math.abs(i-2),70+i*12,gas?air:blue))+
     txt(273,93,'密度 ρ')+txt(273,116,'黏度 μ')+foot(gly?'醇類質量占比 '+val('concentration')+' wt%':'體積熱容 = ρ × cp'),
     '箭頭示意近壁流速較低。相同體積流量下，體積熱容影響帶熱能力。EG／PG 在此使用重量比，轉用體積比前需換算。',['temperature 溫度 °C','concentration 醇類 wt%',['altitude','海拔',unit('altitude-unit')],'start 曲線起點 °C','end 曲線終點 °C'],['體積熱容','液體溫升',-1,'體積流量與熱負載相同']);break}
  }
 }
 // Dimensionless teaching curves are deliberately separate from calculator outputs.
 function curve([x,y,p,assumption]){
  const log=Math.abs(p)>=10,rc=p==='rc',fn=z=>log?p*Math.log10(z):rc?1-Math.exp(-z):z**p;
  const lo=rc?0:.5,hi=rc?4:2,min=log?-7:0,max=log?7:rc?1.1:Math.max(fn(hi),fn(lo))*1.15;
  const X=v=>50+284*(v-lo)/(hi-lo),Y=v=>152-112*(v-min)/(max-min);
  const ticks=rc?[0,1,2,3,4]:[.5,1,1.5,2];
  const content=txt(180,22,y+(log?' (dB)':rc?' (%)':' (倍)'),ink,314)+
    [min,(min+max)/2,max].map(v=>line('M50 '+Y(v)+' H334','#cfdfe7',1)+txt(23,Y(v)+5,+((rc?100:1)*v).toFixed(2),ink,41,14)).join('')+
    ticks.map(v=>txt(X(v),171,v,ink,40,14)).join('')+
    line('M50 40V152H334',metal,1.4)+line(rep(61,i=>{const v=lo+i*(hi-lo)/60;return (i?'L':'M')+X(v)+' '+Y(fn(v))+' '}),blue,3)+
    dot(X(1),Y(fn(1)),5,heat)+txt(185,197,x+(rc?'':' (倍)'),ink,320,15);
  return [content,assumption+'。'+(rc?'經過 1τ 約完成 63.2%。':log?'橘點為原條件，縱軸為相對變化量。':'橘點為 1 倍基準。只改變橫軸，變為 2 倍時，縱軸為 '+fn(2)+' 倍。')];
 }
 root.innerHTML=`<style>
 :host{font:16px/1.55 system-ui,sans-serif;color:#16354b;letter-spacing:normal;text-align:left}
 *{box-sizing:border-box}article{border-radius:14px;border:1px solid #c2d7e1;background:white;padding:13px 15px}
 .row,nav,.params{display:flex;gap:7px;align-items:center;flex-wrap:wrap}nav{margin:9px 0}b{font-size:18px;margin-right:auto}
 button{font:600 15px/1.4 system-ui;color:#07596a;border-radius:9px;background:#f0f7f9;border:1px solid #bed4dd;padding:8px 11px;cursor:pointer;min-height:42px}
 nav button{flex:1}button[aria-pressed=true]{background:#075d68;border-color:#075d68;color:white}
 button:focus-visible{outline:3px solid #cc5f0c;outline-offset:1px}svg{width:100%;height:auto;display:block;cursor:zoom-in;max-width:480px;margin:auto}
 p{margin:4px 0 9px;font-size:16px;overflow-wrap:anywhere}.muted{font-size:14px;color:#4c6879}section{min-width:0}
 .params button{padding:7px 9px;font-size:15px;background:white;color:#26465a;overflow-wrap:anywhere}
 .params span{color:#006766;margin-left:5px}.params{margin:6px 0 10px}
 .read{background:#eaf3f9;padding:9px 10px;border-radius:9px;margin-top:8px;font-size:15px}
 .read:empty,[hidden]{display:none!important}dialog{width:min(96vw,1000px);max-width:96vw;max-height:94dvh;border:0;border-radius:12px;background:white;padding:10px;color:#16354b}dialog::backdrop{background:#102738cf}
 .scroll{overflow:auto;max-height:calc(94dvh - 175px);overscroll-behavior:contain;touch-action:pan-x pan-y pinch-zoom;margin-top:10px}
 .scroll svg{max-width:none;cursor:grab}.scroll svg:active{cursor:grabbing}
 @media(min-width:840px){.layout{display:grid;grid-template-columns:1.05fr 1fr;gap:22px;align-items:center}article{padding:16px 20px}}
 @media(max-width:440px){article{padding:10px}nav button{padding:7px 4px}.row button{padding:7px 8px}b{font-size:17px}.params{gap:5px}}
 </style><article><div class="row"><b></b><button id="zoom">放大原理圖</button><button id="fold" aria-expanded="true">收合</button></div>
 <div id="inside"><div class="layout"><section><nav><button data-tab="0">結構原理</button><button data-tab="1">變化趨勢</button></nav><div id="picture"></div></section>
 <section><p id="help"></p><div class="muted" id="hint">點數值可跳到輸入欄</div><div class="params"></div><div class="read"></div><div class="muted" id="caption"></div></section></div></div></article>
 <dialog aria-label="放大工程圖"><div class="row"><button id="minus" aria-label="縮小">−</button><button id="fit">適合寬度</button><button id="plus" aria-label="放大">＋</button><button id="close">關閉</button></div><div class="scroll"></div></dialog>`;
 const $=s=>root.querySelector(s),popup=$('dialog'),sc=$('.scroll');
 let tab=0,prev='',timer,controls=[],zoom=1;
 const metrics={
  'busbar-loss':['.card>.big','總損耗'],'pcb-via-ipc':['.result .big','孔陣列溫差'],'battery-lab':['.result-primary .result-value','目前首項'],
  'thermal-resistance-converter':['.hero-result strong','換算結果'],'pcb-k-v2':['.metric b','板厚','mm'],
  'spreading-resistance':['.result .big','熱點'],'heat-pipe':['.result .big','毛細極限'],'thermal-chain':['.result .big','接面溫度'],
  'heatsink-sizing':['.capacity-value','散熱量','W'],'forced-heatsink':['.result .big','基板溫度'],'mosfet-heatsink':['.tile b','可散損耗'],
  'fan-filter':['#operating .metric b','工作點風量',unit('displayFlow')],'fan-noise':['.result>strong','合成值'],'noise-quick':['section output','換算結果'],
  'glycol-flow':['.total-pressure strong','總壓降'],'cold-plate-calculator':['.temperature-value','平均壁溫'],'heat-exchanger-estimator':['.hero-value strong','所需入口液溫','°C'],
  'rack-liquid':['#metrics .metric strong','首項指標'],'enclosure-thermal':['.result .big','外殼均溫'],'cabinet-solar':['.metric b','櫃體淨入熱'],
  'humidity-lab':['.metric-value>span','相對濕度','%'],'pipe-condensation':['.tile b','環境露點'],'cabinet-humidity-stop':['.highlight strong','最低裕度'],
  'cabinet-humidity-dehumidify':['.highlight strong','維持除濕量'],'battery-thermal-rc':['.metric strong','擬合熱阻','K/W'],
  'capacitor-life':['#lifeHours','預估壽命','h'],'fluid-properties':['.metric strong','密度','kg/m³']
 };
 function result(){
  const [sel,name,u]=metrics[key];
  const e=[...document.querySelectorAll(sel)].find(el=>el.getClientRects().length);
  if(!e||e.closest('[hidden]'))return '';
  const out=e.innerText.replace(/\s+/g,' ').trim();
  if(!out||out.length>60)return '';
  const suffix=key==='fan-filter'?unit('displayFlow'):['thermal-resistance-converter','glycol-flow'].includes(key)?e.nextElementSibling?.innerText?.trim().split('\n')[0]:u;
  const label=key==='rack-liquid'?e.parentElement.querySelector('small')?.innerText:key==='battery-lab'?e.parentElement.querySelector('.result-label')?.innerText:null;
  return (label||name)+'　'+out+(suffix&&!out.includes(suffix)&&suffix.length<16?' '+suffix:'');
 }
 function render(){
  if(!host.isConnected||$('#inside').hidden)return;
  draw();
  if(!title)return;
  if(!trend)tab=0;
  const [art,explanation]=tab?curve(trend):[body,help];
  const graphic=svg(art);
  controls=[];
  const params=fields.map(entry=>{
   let [id,name,u='']=Array.isArray(entry)?entry:entry.split(' ');
   const e=find(id);if(!e||!e.getClientRects().length||e.disabled)return '';
   if(['thicknessValue','conductivityValue','areaValue'].includes(id))u=unit(id.replace('Value','Unit'));
   const n=controls.push(e)-1;
   return '<button data-n="'+n+'">'+esc(name)+'<span>'+esc(e.tagName==='SELECT'?unit(id):val(id))+' '+esc(u)+'</span></button>';
  }).join('');
  // Client-rendered forms may become available after this module.
  if(host.hidden&&!params&&document.readyState!=='complete')return;
  host.hidden=false;
  const read=result(),summary=topic&&cellNotes?.[topic]?cellNotes[topic]:notes;
  const stamp=JSON.stringify([title,graphic,explanation,params,read,tab,topic]);
  if(stamp===prev)return;prev=stamp;
  $('b').textContent=title;
  $('nav').hidden=!trend;
  root.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.tab===tab)));
  $('#picture').innerHTML=graphic;$('#help').textContent=explanation;
  $('.params').innerHTML=params;$('#hint').hidden=!params;
  $('.read').textContent=read?'計算值 · '+read:'';
  $('#caption').textContent=tab?'比例示意，非本案掃描或 CFD 結果。':'原理示意，非等比例或 CFD 結果。'+(summary?.[3]||'');
 }
 // Only the original, visible engineering figures participate. Never move a
 // framework-owned node or intercept its pointer handlers.
 const original=()=>[...document.querySelectorAll('svg')].filter(s=>
  s.viewBox.baseVal.width>=200 && s.getBoundingClientRect().width>85 &&
  !s.closest('dialog,#et-info,header,[aria-hidden=true]:not(svg)'));
 const tools=document.createElement('div');
 tools.className='row';
 tools.style.marginTop='8px';
 $('article').append(tools);
 const jump=document.createElement('button'),open=document.createElement('button');
 jump.textContent='前往原圖 ↓';open.textContent='放大原圖';
 tools.append(jump,open);
 const compact=['spreading-resistance','heatsink-sizing','mosfet-heatsink','heat-exchanger-estimator','cabinet-solar','cabinet-humidity-stop','cabinet-humidity-dehumidify'].includes(key);
 let initial=true;
 function syncOriginals(){
  const figures=original();
  tools.hidden=!figures.length;
  if(!figures.length)return;
  open.textContent=figures.length>1?'放大圖組（'+figures.length+'）':'放大原圖';
  for(const s of figures)if(!s.matches('.recharts-surface')&&!s.closest('#psych-chart'))s.style.cursor='zoom-in';
  if(compact&&initial){
   initial=false;
   $('#inside').hidden=true;$('#zoom').hidden=true;
   $('#fold').setAttribute('aria-expanded','false');$('#fold').textContent='展開原理';
  }
 }
 jump.onclick=()=>original()[0]?.scrollIntoView({block:'center'});
 const counter=document.createElement('div');
 counter.className='row';counter.style.marginTop='6px';
 const back=document.createElement('button'),next=document.createElement('button'),desc=document.createElement('span');
 back.textContent='上一張';next.textContent='下一張';
 desc.style.cssText='flex:1;min-width:80px;font-size:15px;overflow-wrap:anywhere';
 counter.append(back,desc,next);counter.hidden=true;
 sc.before(counter);
 function enlarge(s){
  const figures=original(),index=figures.indexOf(s);
  if(index<0)return;
  const clone=s.cloneNode(true);
  // Freeze CSS applied outside the shadow root, including chart themes.
  const copies=clone.querySelectorAll('*');
  s.querySelectorAll('*').forEach((node,i)=>{
   const style=getComputedStyle(node);
   for(const prop of ['stroke','stroke-width','stroke-dasharray','fill','color','font-size','font-family','font-weight','text-anchor','opacity','visibility','display']){
    const v=style.getPropertyValue(prop);
    if(v&&!v.includes('url('))copies[i].style.setProperty(prop,v);
   }
  });
  clone.removeAttribute('height');clone.removeAttribute('width');
  clone.style.cssText='display:block;max-width:none;height:auto;margin:auto;cursor:grab';
  let bg=s;
  while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;
  clone.style.backgroundColor=bg?getComputedStyle(bg).backgroundColor:'white';
  sc.replaceChildren(clone);
  counter.hidden=false;
  desc.textContent=(index+1)+' / '+figures.length+'　'+(s.getAttribute('aria-label')||s.querySelector('title')?.textContent||'計算圖表');
  back.hidden=next.hidden=figures.length===1;
  back.disabled=index===0;next.disabled=index===figures.length-1;
  back.onclick=()=>enlarge(figures[index-1]);next.onclick=()=>enlarge(figures[index+1]);
  if(!popup.open)popup.showModal();
  scale(innerWidth<700?1.6:1);
 }
 popup.addEventListener('close',()=>{counter.hidden=true;sc.replaceChildren()});
 open.onclick=()=>enlarge(original()[0]);
 document.addEventListener('click',e=>{
  const s=e.target.closest('svg');
  if(s&&!s.matches('.recharts-surface')&&!s.closest('#psych-chart,a,button')&&!e.target.closest('a,button'))enlarge(s);
 });

 function refresh(){render();if(!host.hidden)syncOriginals()}
 function schedule(){clearTimeout(timer);timer=setTimeout(refresh,90)}
 function scale(k){
  zoom=clip(k,1,4);
  sc.querySelector('svg').style.width=zoom*100+'%';
  sc.scrollLeft=(sc.scrollWidth-sc.clientWidth)/2;
  sc.scrollTop=0;
 }
 root.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(e.target.closest('#picture')||btn?.id==='zoom'){
   sc.innerHTML=$('#picture').innerHTML;popup.showModal();scale(innerWidth<700?1.8:1);return
  }
  if(!btn)return;
  if(btn.dataset.tab!=null){tab=Number(btn.dataset.tab);render()}
  if(btn.dataset.n!=null){
   const el=controls[+btn.dataset.n];
   if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'center'});el.animate([{boxShadow:'0 0 0 4px #f3ad59'},{boxShadow:'none'}],1250)}
  }
  if(btn.id==='fold'){
   const closed=$('#inside').hidden=!$('#inside').hidden;
   btn.setAttribute('aria-expanded',String(!closed));btn.textContent=closed?'展開':'收合';$('#zoom').hidden=closed;if(!closed)render()
  }
  if(btn.id==='plus')scale(zoom+.5);
  if(btn.id==='minus')scale(zoom-.5);
  if(btn.id==='fit')scale(1);
  if(btn.id==='close')popup.close();
 });
 let drag;
 sc.onpointerdown=e=>{if(e.pointerType==='mouse'){drag=[e.clientX+sc.scrollLeft,e.clientY+sc.scrollTop];sc.setPointerCapture(e.pointerId)}};
 sc.onpointermove=e=>{if(drag){sc.scrollLeft=drag[0]-e.clientX;sc.scrollTop=drag[1]-e.clientY}};
 sc.onlostpointercapture=()=>drag=null;
 for(const event of ['input','change','click','reset'])document.addEventListener(event,e=>{if(e.target!==host)schedule()},true);
 window.addEventListener('hashchange',()=>{tab=0;schedule()});
 window.addEventListener('pageshow',schedule);
 const observer=new MutationObserver(schedule);
 observer.observe(document.body,{childList:true,characterData:true,subtree:true});
 window.addEventListener('load',refresh,{once:true});
 refresh();setTimeout(refresh,500);
}
