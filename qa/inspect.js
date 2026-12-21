()=>{
const col=s=>(s.match(/[\d.]+/g)||[]).map(Number),mix=(fg,bg)=>fg.slice(0,3).map((v,i)=>v*(fg[3]??1)+bg[i]*(1-(fg[3]??1))),lum=c=>c.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],.05)
let low={},dark={},clip={},count=0,desc=e=>e?e.classList[0]||e.tagName:'';
for(let e of document.querySelectorAll('body *')){
 if(e.closest('svg,canvas,.sr-only,[aria-hidden=true],template')||!e.offsetWidth||!e.offsetHeight||!(e.matches('input,select')||[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())))continue;
 let c=getComputedStyle(e);if(c.visibility!=='visible'||e.matches('input[type=range],input[type=radio],input[type=checkbox],input[type=file]'))continue;
 let keys=desc(e.parentElement?.parentElement)+'/'+desc(e.parentElement)+'/'+desc(e),txt=(e.innerText||e.value||'').slice(0,10),bg=[255,255,255],layers=[],alpha=1;
 for(let n=e;n;n=n.parentElement){
  let s=getComputedStyle(n),b=col(s.backgroundColor);alpha*=Number(s.opacity)
  if(s.backgroundImage.includes('gradient')){let g=s.backgroundImage.match(/rgba?\([^)]+\)/g);if(g?.length)layers.push(col(g[0]))}
  layers.push(b);if(b.length===3)break
 }
 if(!alpha)continue
 for(let v of layers.reverse())bg=mix(v,bg)
 let fg=col(c.color);fg[3]=(fg[3]??1)*alpha;let a=lum(mix(fg,bg)),b=lum(bg),r=Math.max(a/b,b/a);
 count++;
 if(r<4.5)low[keys]??=[txt,+r.toFixed(2),bg.map(Math.round).join(',')];
 if(b<.26&&!e.closest('header,#et-strip,button,a'))dark[keys]??=txt;
 if(e.clientWidth&&e.scrollWidth>e.clientWidth+2&&!e.matches('input,select,textarea')&&['hidden','clip'].includes(c.overflowX))clip[keys]=txt
}
return {count,low,dark,clip,w:document.documentElement.scrollWidth}
}
