(() => {
  'use strict';
  const root = document.documentElement;
  if (root.hasAttribute('data-et')) return;
  const key = 'engineering-toolbox-appearance-v1';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const home = !!document.querySelector('#catalog .tool-group');
  const style = document.createElement('style');
  style.textContent = `
@media screen {
html[data-et]{--et-bg:#edf3f7;--et-surface:#fff;--et-text:#102d40;--et-note:#50677a;--et-line:#d5e1e9;--et-brand:#006f68;--et-tint:#dcf3ef;--et-warn:#934500;--et-error:#ae2836;--et-bar:#102d40;color-scheme:light}
html[data-et=dark]{--et-bg:#08121d;--et-surface:#102233;--et-text:#e1f3ff;--et-note:#afc6da;--et-line:#304c60;--et-brand:#50e7cd;--et-tint:#103637;--et-warn:#ffbd73;--et-error:#ff9caa;--et-bar:#0c1c2c;color-scheme:dark}
html[data-et],html[data-et] body{background:var(--et-bg)!important;color:var(--et-text)!important;--ink:var(--et-text);--line:var(--et-line);--muted:var(--et-note);--accent:var(--et-brand);--surface:var(--et-surface);--surface-2:var(--et-bg);--surface-3:var(--et-tint);--paper:var(--et-surface);--bg:var(--et-bg);--text:var(--et-text);--panel:var(--et-surface);font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif!important;font-variant-numeric:tabular-nums}
html[data-et=dark] body{background-image:linear-gradient(#19314544 1px,transparent 1px),linear-gradient(90deg,#19314544 1px,transparent 1px)!important;background-size:28px 28px!important}
#et-mode{display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;min-width:0;padding:0 10px;min-height:44px;width:auto;max-width:100%;border-radius:10px;border:1px solid #7191a7;background:#102d40;color:white;font:600 15px/1.3 system-ui;cursor:pointer;white-space:nowrap;flex-shrink:0}
#et-mode svg{height:18px;width:18px}
#et-strip{background:var(--et-bar);padding:6px max(14px,calc((100% - 1080px)/2));display:flex;align-items:center;justify-content:space-between;gap:10px}
#et-strip a{color:white!important;text-decoration:none;font:600 16px/1.4 system-ui;padding:10px 0}
html[data-et] :is(input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=button],[type=submit]),select,textarea){background-color:var(--et-bg)!important;color:var(--et-text)!important;border-color:var(--et-line)!important;caret-color:var(--et-brand);font-size:max(16px,1em);font-variant-numeric:tabular-nums}
html[data-et] input::placeholder{color:var(--et-note)!important}
html[data-et] :focus-visible{outline:3px solid #378deb;outline-offset:2px}
html[data-et] :is(.tool-hero,.hero,header):not(.section-heading){border-color:var(--et-line)}
html[data-et] header.tool-hero{padding-block:14px;background:var(--et-bar)!important;border-radius:0 0 14px 14px}
html[data-et] header.tool-hero :is(h1,p,.tool-home-link,.tool-kicker){color:white!important}
html[data-et] header.tool-hero .tool-hero-logo{width:48px;height:48px;flex-basis:48px;border-radius:12px}
html[data-et] header.tool-hero .tool-hero-nav{margin-bottom:12px}
html[data-et] header.tool-hero .tool-hero-description{font-size:16px!important;margin-top:10px;color:#c9dce7!important}
html[data-et] header.tool-hero h1{font-size:24px!important}
html[data-et] :is(.result-card,.panel,.metric-card,.card,.tool-group){border-radius:12px;border-color:var(--et-line)!important}
html[data-et] :is(.primary-result,.secondary-result){background:var(--et-tint)!important;box-shadow:none!important}
html[data-et] .result-card :is(.temperature-value,.temperature-value span,.result-label strong,.result-label small){color:var(--et-brand)!important}
html[data-et] .card .open{border-color:var(--et-line);transition:none}
html[data-et] .result-glow{display:none}
html[data-et] body #demo-status.badge,html[data-et] body #install-button.tool-install,html[data-et] body #install-button.tool-install span,html[data-et] body .actions button#reset,html[data-et] body .actions button#export{background:var(--et-tint)!important;color:var(--et-brand)!important}
html[data-et] body :is(.mode-options,.process-options) input:checked+span{background:var(--et-brand)!important;color:var(--et-surface)!important}
html[data-et] :is(.temperature-value,.hero-value,.metric-value){font-variant-numeric:tabular-nums}
html[data-et] .tool-install{background:#173e56!important;color:white!important;border-color:#7597aa!important}
html[data-et] .tool-hero-nav{flex-wrap:wrap;gap:8px}
html[data-et] .tool-hero-nav #et-mode{margin-left:auto}
html[data-et] .tool-hero-nav .tool-install{font-size:14px!important;padding:6px 9px!important}
@media(max-width:520px){html[data-et] .tool-hero-nav .tool-install{order:3}html[data-et] .tool-hero-nav .tool-home-link{font-size:15px!important}}
}
@media print{#et-mode,#et-strip{display:none!important}}
`;
  const homeCSS = `
@media screen{
html[data-et] header{max-width:none;background:var(--et-bar);color:white}
.masthead{max-width:1064px;margin:auto;gap:8px;padding:14px 0;border:0}
.brand{gap:10px}.brand img{width:42px;height:42px}.brand h1{font-size:24px}.brand p{font-size:13px;color:#cedde6}
.intro{padding:0;justify-content:flex-end}.intro p,.search-label,.search-hint:empty,.organizer-status:empty,.card:before,.short-name{display:none}
.install{margin-top:12px}.search-panel{margin:18px 0}.search-row input,.search-row button,.install{background:var(--et-surface)!important;color:var(--et-text);border-color:var(--et-line)}
html[data-et] .search-row input{background:var(--et-surface)!important}
.section-heading{font-size:19px}.section-heading small{margin-left:auto;font-size:14px}
.empty{border:none;font-size:15px;padding:0}.favorites-panel,.recent-panel{margin:0 0 20px}
.tool-group,.grid .card,.favorites-grid .card,.recent-links a{background:var(--et-surface);border-color:var(--et-line);color:var(--et-text)}
.tool-group>summary{font-size:18px;min-height:54px;padding:12px 15px;color:var(--et-text);border-color:var(--et-line)!important}
.tool-group>summary .group-icon{background:var(--et-tint);color:var(--et-brand);font:600 14px monospace;border-radius:6px;padding:6px}
.group-count,.description,.card .description,.tool-info summary,.tool-info p,.organizer-status,.features dd,.no-results,.footer-note,.footer-row,.tool-group>summary:after{color:var(--et-note)}
.card h3{font-size:18px;margin-bottom:8px}.card .pin{color:var(--et-brand)}.card .pin[aria-pressed=true],.recent-links a{color:var(--et-brand);background:var(--et-tint)}
.card .card-bottom{padding:0;border:none}.card .open{background:var(--et-tint);color:var(--et-brand);font-size:16px;border-radius:9px;width:100%;justify-content:center}
.card .open:hover{background:var(--et-brand);color:var(--et-surface)}
.tool-info{margin-top:6px}.tool-info summary{min-height:36px}.tool-summary{grid-template-columns:105px 1fr;margin-bottom:8px}.tool-preview{height:70px}.tool-summary .description{font-size:15px;line-height:1.5}
@media(min-width:1000px){.tool-group .grid,.favorites-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:600px){.brand h1{font-size:21px}.brand p{display:none}.brand img{width:36px;height:36px}.masthead{padding:10px 0}.tool-group .grid{padding:7px}.grid .card{padding:12px}.tool-summary{grid-template-columns:80px 1fr}.tool-preview{height:54px}.card .card-bottom{align-self:flex-end;width:49%}.card .tool-info{margin-top:-44px;pointer-events:none}.card .tool-info summary{display:flex;align-items:center;width:49%;min-height:44px;pointer-events:auto}.card .tool-info summary:after{content:" ＋"}.card .tool-info[open] summary:after{content:" −"}.card .tool-info>*{pointer-events:auto}.card .tool-info p{margin-top:10px}}
@media(max-width:355px){.brand img{display:none}}
}`;
  if (home) style.textContent += homeCSS;
  document.head.append(style);
  const button = document.createElement('button');
  button.id='et-mode'; button.type='button';
  const values=['auto','light','dark'], labels=['跟隨系統','日間模式','夜間模式'];
  let mode='auto';
  function apply(){
    const dark=mode==='dark'||(mode==='auto'&&system.matches);
    root.dataset.et=dark?'dark':'light';
    const i=values.indexOf(mode);
    button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+(dark?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>')+'</svg>'+labels[i];
    button.title=labels[i]+'，點一下切換為'+labels[(i+1)%3];
    button.setAttribute('aria-label',button.title);
    document.querySelectorAll('meta[name=theme-color]').forEach(m=>m.content=dark?'#0c1c2c':'#102d40');
  }
  function sync(){try{const v=localStorage.getItem(key);mode=values.includes(v)?v:'auto'}catch{}apply()}
  button.onclick=()=>{mode=values[(values.indexOf(mode)+1)%3];try{localStorage.setItem(key,mode)}catch{}apply()};
  sync();
  system.addEventListener('change',()=>{if(mode==='auto')apply()});
  addEventListener('storage',e=>{if(!e.key||e.key===key)sync()});
  addEventListener('pageshow',sync);
  if(home){
    document.querySelector('.masthead .count').replaceWith(button);
    document.querySelectorAll('.group-icon').forEach((el,i)=>el.textContent=String(i+1).padStart(2,'0'));
    document.querySelector('.tool-group').open=true;
    return;
  }
  const nav=document.querySelector('.tool-hero-nav,header nav');
  if(nav)nav.append(button);
  else{
    const bar=document.createElement('div');bar.id='et-strip';
    bar.innerHTML='<a href="/engineering-toolbox/">← 工程工具箱</a>';bar.append(button);document.body.prepend(bar);
    const old=document.querySelector('main > a[href="../"],header > a[href="../"]');
    if(old&&old.textContent.includes('工具箱'))old.hidden=true;
  }
  // Palette overrides for legacy pages.
  adapt();
  function adapt(){
    // Keep diagrams and plotted data in their authored palettes. Only adapt UI rules.
    const ui=document.createElement('style');
    function translate(rules){
      let result='';
      for(const rule of rules){
        if(rule instanceof CSSMediaRule){
          if(!/print/.test(rule.conditionText))result+='@media '+rule.conditionText+'{'+translate(rule.cssRules)+'}';
          continue;
        }
        if(!(rule instanceof CSSStyleRule))continue;
        for(const s of rule.selectorText.split(/, (?![^()]*\))/)){
        if(/svg|canvas|:root|^html$|^body$|tool-hero|tool-install|chart|plot|diagram|legend|swatch|color-chip|::|:hover|:active|:focus|checked|selected|aria-pressed|aria-current|\.active|\.is-active|warning|danger|error|alert|status|badge|\.primary\b|gradient|^\*/i.test(s))continue;
        const d=rule.style;
        const bg=d.backgroundColor,fg=d.color;
        const rgb=c=>c==='white'?[255,255,255]:c==='black'?[0,0,0]:/^rgba?\(/.test(c)?c.match(/[\d.]+/g).map(Number):null;
        const b=rgb(bg),f=rgb(fg);
        let declarations='';
        const surface=b&&((b[3]??1)>.65)&&(Math.min(...b.slice(0,3))>=190||Math.max(...b.slice(0,3))<95);
        if(surface&&!/button|btn|tab\b|pill|\.action|toggle|\.install|header|\.hero\b/i.test(s)){
          declarations+='background:var(--et-surface)!important;color:var(--et-text)!important;border-color:var(--et-line)!important;';
        }else if(b || d.backgroundImage || /button|btn|\.action|toggle|header|\.hero\b|pill|tab\b/.test(s))continue;
        if(f&&(f[3]??1)>.55){
          const [r,g,blue]=f;
          const token=r>g+45?'warn':g>r+46||blue>r+70?'brand':Math.min(r,g,blue)>75&&Math.min(r,g,blue)<195?'note':'text';
          declarations+='color:var(--et-'+token+')!important;';
        }
        if(declarations)result+=s+'{'+declarations+'}\n';
      }
      }
      return result;
    }
    let css='';
    for(const sheet of document.styleSheets){
      if(sheet.ownerNode===style)continue;
      try{css+=translate(sheet.cssRules)}catch{}
    }
    ui.textContent='@media screen{'+css+`
    html[data-et] body .panel .input-wrap>em,html[data-et] .card-title>span,html[data-et] .actions button#reset,html[data-et] .actions button#export,html[data-et] body header .status span.badge{color:var(--et-text)!important;background:var(--et-surface)!important}
    html[data-et] .tool-install span{background:transparent!important;color:white!important}
    html[data-et] body header:not(.tool-hero):not(.section-heading) .eyebrow{background:transparent!important}
    html[data-et] .chart-card .legend,html[data-et] .chart-card .legend span{background:#f2f6fa!important;border-radius:4px}
    html[data-et] body .panel .input-wrap em,html[data-et] .formula-reference .equation,html[data-et] .formula-reference .equation *,html[data-et] .panel .model-tag,html[data-et] .panel .formula-intro,html[data-et] .panel .formula-number{color:var(--et-text)!important}
    html[data-et] :is(.dew-insight,.status-pill.neutral,.chart-card,.formula-summary,.net>div,figure:not(.tool-preview),.formulas,.segmented){background:var(--et-surface)!important;color:var(--et-text)!important}
    html[data-et] :is(.dew-insight,.status-pill.neutral,.formula-summary,.net>div,.formulas,.chart-controls,.chart-card .section-title,figcaption,.formula-section,.card.hero .legend) :is(h2,a,label,summary,span,p,b,strong,var,sub){color:var(--et-text)!important}
    html[data-et] :is(.net>div>div,.hero-result em,.result-card strong,.chart-card .note,figcaption.note,header:not(.tool-hero) h1,header:not(.tool-hero) small){color:var(--et-text)!important}
    html[data-et] :is(.result-hero,.engineering-panel,.formula-reference,.input-panel,.output-panel,.formula-panel,.field,.panel .formula,.stack-summary,.engineering-results,.result-breakdown,.result-stats,.result-list,.summary-details) :is(legend,span,b,em,strong,dd,dt,p,label,code){color:var(--et-text)!important}
    html[data-et] :is(.input-panel,.panel) :is(button.active,button[aria-pressed=true],button[aria-selected=true]) *{color:inherit!important}
    html[data-et] :is(header:not(.tool-hero):not(.section-heading),header:not(.tool-hero) nav){background:var(--et-bar)!important;color:#fff!important}
    html[data-et] body header:not(.tool-hero):not(.section-heading) :is(h1,small,a,p,.brand span,.brand strong,.status span,.eyebrow){color:#fff!important}
    html[data-et] #et-mode,html[data-et] #et-strip #et-mode{color:white!important;background:#102d40!important}
    html[data-et] button:not([class]):not(#et-mode):not(.active):not([aria-pressed=true]){background:var(--et-tint)!important;color:var(--et-brand)!important}
    html[data-et] :is(.eyebrow,.text-button,.preset-button,.formula-box,.formula-box code,.formula-expression,.formula-expression *,.result-unit,.valid-badge,.confidence-pill,.file-button,.secondary,.quiet,button:not([class]):not(#et-mode)){background:var(--et-tint)!important;color:var(--et-brand)!important;border-color:var(--et-line)!important}
    html[data-et] :is(button.primary,button[type=submit]){background:var(--et-brand)!important;color:var(--et-surface)!important}
    html[data-et] :is(.app-shell,.shell,.workspace){background-color:transparent!important}
    html[data-et] :is(.panel,.metric-card,.result-card,.card,.input-wrap,.input-box,.input-combo,.unit-input,.field-input,.number-field,.tool-panel,.output-panel,.table-wrap){background:var(--et-surface)!important;color:var(--et-text)!important;border-color:var(--et-line)!important}
    html[data-et] :is(.warning,.warning-card,.warning-box,.warn,.alert,.errors,.error,.inline-error,.notice){background:var(--et-surface)!important;color:var(--et-warn)!important;border-color:var(--et-warn)!important}
    html[data-et] :is(.warning,.warning-card,.warn,.alert,.errors,.error,.notice) :is(p,span,li,b,strong){color:inherit!important}
    html[data-et] :is(.metric strong,.metric-value,.hero-value,.result-value,.metrics b){color:var(--et-brand)!important}
    html[data-et] :is(.tool-hero-nav,header nav){display:flex;align-items:center;flex-wrap:wrap;gap:8px}
    html[data-et] :is(.tool-hero-nav,header nav) #et-mode{margin-left:auto}
    html[data-et] :is(.tool-hero-nav,header nav) a{color:inherit!important}
    html[data-et] :is(.chart-wrap,.chart-container,.plot-wrap,.diagram-wrap){background:#f4f8fb!important;color:#17314c!important}
    html[data-et] :is(button,[role=tab]):is([aria-pressed=true],[aria-selected=true],.active,.is-active){background:var(--et-brand)!important;color:var(--et-surface)!important}
    }`;
    document.head.insertBefore(ui,style);
  }
})();
