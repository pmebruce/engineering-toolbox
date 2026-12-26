// Plot solver samples in physical coordinates. Include the exact operating point
// in both axes even when it falls beyond the default sweep.
const fmt=v=>String(+v.toPrecision(4));
const tick=v=>fmt(v).length>6?v.toExponential(1):fmt(v);
export function plot({title,xlabel,ylabel,xs,ys,second=[],ref,refName,point,color='#087f87'}){
 const minX=Math.min(...xs,point.x),maxX=Math.max(...xs,point.x);
 const values=[...ys,...second,point.y,...(ref==null?[]:[ref])];
 const minY=Math.min(0,...values),maxY=Math.max(...values,0);
 const span=(maxY-minY)||1;
 const x=v=>68+256*(v-minX)/(maxX-minX||1),y=v=>210-166*(v-minY)/span;
 const label=(a,b,v,anchor='middle',max=330,c='#25485e')=>{
  const wide=String(v).length*10>max?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':'';
  return `<text x="${a}" y="${b}" fill="${c}" text-anchor="${anchor}" font-size="16" font-weight="550"${wide}>${v}</text>`;
 };
 const line=(d,c='#d7e4ea',width=1,dash='')=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="${width}" stroke-linejoin="round" stroke-dasharray="${dash}"/>`;
 const curve=(arr,c,dash)=>line(arr.map((v,i)=>(i?'L':'M')+x(xs[i]).toFixed(2)+' '+y(v).toFixed(2)).join(' '),c,3,dash);
 const px=x(point.x),py=y(point.y);
 let art=label(9,22,ylabel,'start');
 for(let i=0;i<=4;i++){
  const v=minY+span*i/4;
  art+=line('M68 '+y(v)+'H324')+label(60,y(v)+5,tick(v),'end',55);
  const u=minX+(maxX-minX)*i/4;
  art+=line('M'+x(u)+' 36V210')+label(x(u),232,tick(u),'middle',57);
 }
 art+=line('M68 36V210H324','#7e99ac',1.6)+label(180,257,xlabel);
 if(ref!=null)art+=line('M68 '+y(ref)+'H324','#bc5319',2.6,'7 4');
 art+=curve(ys,color);
 if(second.length)art+=curve(second,'#c35717','8 4');
 art+=line('M68 '+py+'H'+px+'V210','#18314b',1.6,'3 4');
 const read='● '+(point.name||'目前')+'　'+fmt(point.x)+' '+xlabel.split(' ').at(-1)+' ／ '+fmt(point.y)+' '+ylabel.split(' ').at(-1);
 art+=`<circle cx="${px}" cy="${py}" r="6" fill="#18314b" stroke="white" stroke-width="2"/>`;
 art+=label(180,287,read,'middle',338,'#18314b');
 if(ref!=null)art+=label(180,312,'橘虛線　'+refName+' '+fmt(ref)+' '+ylabel.split(' ').at(-1),'middle',335,'#9e4316');
 return `<svg class="chart" data-plot="true" role="img" aria-label="${title}，${read}" viewBox="0 0 360 ${ref==null?298:323}" style="display:block;width:100%;max-width:570px;height:auto;margin:auto;background:white;font-family:system-ui,sans-serif">${art}</svg>`;
}
