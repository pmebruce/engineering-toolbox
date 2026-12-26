// Engineering Toolbox — shared light UI. Kept self-contained for offline installs.
// No CSSOM inspection or computed-color guessing. React-owned nodes stay intact.
(() => {
  'use strict';
  const root = document.documentElement;
  if (document.getElementById('et-ui')) return;
  const home = !!document.querySelector('#catalog .tool-group');
  const path = location.pathname;
  root.dataset.et = 'light';
  root.dataset.etPage = home ? 'catalog' : 'calculator';
  document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = '#102d40');
  const base = `
@media screen {
html[data-et]{--et-bg:#edf3f7;--et-surface:#fff;--et-text:#102c40;--et-note:#344e60;--et-line:#c3d3df;--et-brand:#006459;--et-tint:#e3f5f2;--et-warn:#934500;--et-error:#ae2836;--et-bar:#102d40;color-scheme:light}
html[data-et],html[data-et] body{background:var(--et-bg)!important;color:var(--et-text)!important;--ink:var(--et-text);--line:var(--et-line);--muted:var(--et-note);--accent:var(--et-brand);--surface:var(--et-surface);--surface-2:var(--et-bg);--surface-3:var(--et-tint);--paper:var(--et-surface);--bg:var(--et-bg);--text:var(--et-text);--panel:var(--et-surface);font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif!important;font-variant-numeric:tabular-nums}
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
html[data-et] .tool-hero-nav .tool-install{font-size:14px!important;padding:6px 9px!important}
@media(max-width:520px){html[data-et] .tool-hero-nav .tool-install{order:3}html[data-et] .tool-hero-nav .tool-home-link{font-size:15px!important}}
}
@media screen {
html[data-et] body{-webkit-font-smoothing:auto;text-rendering:optimizeLegibility}
html[data-et] .masthead .count,html[data-et] .masthead .count b{color:white}
html[data-et] body :is(.field-note,.tool-info summary,.card .description,.search-hint,.empty,.group-count,.unit,.input-unit,.field-unit,.hint,.help,.metric-label,.result-label small){font-size:16px!important;line-height:1.55!important}
html[data-et] body :is(.field>span,.field label,.input-label,.metric>span,.metrics>div>span,.derived-values dt,.summary-details dt){font-size:17px!important;line-height:1.45!important;font-weight:600}
html[data-et] body :is(.metric strong,.metric-value,.metric-card strong,.derived-values dd,.summary-details dd){font-size:22px!important;font-weight:750!important}
html[data-et] :is(input[type=number],input[inputmode=decimal]){font-size:18px!important;font-weight:650!important}
html[data-et] .tool-group .card .open{font-size:17px;font-weight:700}
}
`;

  const catalog = `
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
}
`;

  const compat = `
@media screen {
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
    html[data-et] button:not([class]):not(.active):not([aria-pressed=true]){background:var(--et-tint)!important;color:var(--et-brand)!important}
    html[data-et] :is(.eyebrow,.text-button,.preset-button,.formula-box,.formula-box code,.formula-expression,.formula-expression *,.result-unit,.valid-badge,.confidence-pill,.file-button,.secondary,.quiet,button:not([class])){background:var(--et-tint)!important;color:var(--et-brand)!important;border-color:var(--et-line)!important}
    html[data-et] :is(button.primary,button[type=submit]){background:var(--et-brand)!important;color:var(--et-surface)!important}
    html[data-et] :is(.app-shell,.shell,.workspace){background-color:transparent!important}
    html[data-et] :is(.panel,.metric-card,.result-card,.card,.input-wrap,.input-box,.input-combo,.unit-input,.field-input,.number-field,.tool-panel,.output-panel,.table-wrap){background:var(--et-surface)!important;color:var(--et-text)!important;border-color:var(--et-line)!important}
    html[data-et] :is(.warning,.warning-card,.warning-box,.warn,.alert,.errors,.error,.inline-error,.notice){background:var(--et-surface)!important;color:var(--et-warn)!important;border-color:var(--et-warn)!important}
    html[data-et] :is(.warning,.warning-card,.warn,.alert,.errors,.error,.notice) :is(p,span,li,b,strong){color:inherit!important}
    html[data-et] :is(.metric strong,.metric-value,.hero-value,.result-value,.metrics b){color:var(--et-brand)!important}
    html[data-et] :is(.tool-hero-nav,header nav){display:flex;align-items:center;flex-wrap:wrap;gap:8px}
    html[data-et] :is(.tool-hero-nav,header nav) a{color:inherit!important}
    html[data-et] :is(.chart-wrap,.chart-container,.plot-wrap,.diagram-wrap){background:#f4f8fb!important;color:#17314c!important}
    html[data-et] :is(button,[role=tab]):is([aria-pressed=true],[aria-selected=true],.active,.is-active){background:var(--et-brand)!important;color:var(--et-surface)!important}
}
`;

  const heatExchanger = `
@media screen {
/* Keep every heat exchanger reading on a solid, light surface. */
html[data-et] body:has(#effectivenessGauge) .page-glow,html[data-et] body:has(#effectivenessGauge) .result-hero::before,html[data-et] body:has(#effectivenessGauge) .gauge::after{display:none!important}
html[data-et] body:has(#effectivenessGauge) :is(.engineering-panel,.result-hero,.input-panel,.formula-reference,.hx-flow-panel,.install-dialog){
 --line:#c0d1dc;--muted:#344e60;--muted-strong:#203b51;--blue:#005f8c;--green:#007467;--orange:#984110;
 background:#fff!important;color:#102c40!important;box-shadow:none!important;backdrop-filter:none!important
}
html[data-et] body:has(#effectivenessGauge) :is(.engineering-panel,.result-hero,.input-panel,.formula-reference,.hx-flow-panel,.install-dialog) :is(p,span,b,strong,em,small,dt,dd,label,legend,h2,h3,h4,summary,a,li,sub,code,figcaption,div):not(.check-icon){
 color:#102c40!important;opacity:1;text-shadow:none!important
}
html[data-et] body:has(#effectivenessGauge) .workspace :is(.metric-grid,.derived-list){background:#bfd0da!important;border-color:#bfd0da!important}
html[data-et] body:has(#effectivenessGauge) .workspace :is(.metric,.derived-list>div,.formula-card,.check,.input-wrap,.select-wrap,.flow-compare-card,.flow-diagram-active,.confidence-pill,.model-tag,.symbol-note,.formula-number),html[data-et] body:has(#effectivenessGauge) .hx-flow-panel :is(.flow-compare-card,.flow-diagram-active),html[data-et] body:has(#effectivenessGauge) .formula-reference :is(.formula-card,.symbol-note,.formula-number,.model-tag){
 background:#fff!important;border-color:#c1d4de!important
}
html[data-et] body:has(#effectivenessGauge) .workspace :is(.gauge-card,.flow-diagram,.core b),html[data-et] body:has(#effectivenessGauge) .formula-reference .equation,html[data-et] body:has(#effectivenessGauge) #knownRating,html[data-et] body:has(#effectivenessGauge) .hx-flow-panel .flow-compare-card.selected{background:#e8f6f4!important;border-color:#96c4bf!important;backdrop-filter:none!important}
html[data-et] body:has(#effectivenessGauge) #effectivenessGauge{background:conic-gradient(from 225deg,#007668 0 var(--gauge-angle),#bccfd3 var(--gauge-angle) 270deg,transparent 270deg)!important}
html[data-et] body:has(#effectivenessGauge) #effectivenessGauge::before{background:#e8f6f4!important}
html[data-et] body:has(#effectivenessGauge) #effectivenessGauge #gaugeValue{font-size:29px!important;color:#004f49!important;font-weight:800}
html[data-et] body:has(#effectivenessGauge) .workspace .derived-list dt,html[data-et] body:has(#effectivenessGauge) .workspace .gauge-card span,html[data-et] body:has(#effectivenessGauge) .workspace .metric>span{font-size:17px!important;font-weight:600!important;line-height:1.45!important}
html[data-et] body:has(#effectivenessGauge) .workspace .derived-list dd,html[data-et] body:has(#effectivenessGauge) .workspace .derived-list dd b,html[data-et] body:has(#effectivenessGauge) .workspace .metric strong,html[data-et] body:has(#effectivenessGauge) .workspace .gauge-card>div:last-child strong{font-size:22px!important;line-height:1.4!important;font-weight:750!important;color:#005c54!important}
html[data-et] body:has(#effectivenessGauge) .workspace :is(.derived-list dd small,.check p,.gauge-card small,.metric small,.input-wrap em,.uncertainty,.field-note){font-size:16px!important;line-height:1.5!important;color:#324b5d!important}
html[data-et] body:has(#effectivenessGauge) .workspace .check-icon{background:#006459!important;color:white!important}
html[data-et] body:has(#effectivenessGauge) .workspace .check--warn .check-icon{background:#944600!important}
html[data-et] body:has(#effectivenessGauge) .workspace .check--alert .check-icon{background:#a32927!important}
html[data-et] body:has(#effectivenessGauge) .flow-schematic svg{background:#122e41!important;border-radius:10px}
html[data-et] body:has(#effectivenessGauge) .hx-flow-panel a{text-decoration:underline}
html[data-et] body:has(#effectivenessGauge) .workspace :is(.text-button,.button--quiet){color:#005451!important;background:#e5f5f2!important}
html[data-et] body:has(#effectivenessGauge) .workspace .form-error{background:#fff2ed!important;color:#92261a!important}
@media(max-width:360px){html[data-et] body:has(#effectivenessGauge) .workspace .gauge-card{padding:10px;gap:10px}html[data-et] body:has(#effectivenessGauge) .workspace .derived-list>div{padding:12px}}
}
`;

  const details = `
/* Explicit foreground/background pairs for computed results and expanded detail views. */
@media screen {
  html[data-et] body :is(output > .result, .hero-result:has(#lifeHours, #loss-total)) {
    background:#e4f5f1!important; color:#102d40!important;
    border:1px solid #a2ccc3!important;box-shadow:none!important;
  }
  html[data-et] body output > .result::before,
  html[data-et] body output > .result::after {display:none!important}
  html[data-et] body output > .result :is(h2,.sub,.metrics span),
  html[data-et] body .hero-result:has(#lifeHours,#loss-total) :is(p,span,strong,b) {color:#17394b!important}
  html[data-et] body output > .result :is(.big,.big .unit,.metrics b) {color:#00564d!important}
  html[data-et] body output > .result .metrics {border-color:#a2ccc3!important}
  html[data-et] body output > .result .status {background:#fff!important;color:#00574e!important}
  html[data-et] body output > .result .status.bad {background:#fff2e6!important;color:#8d2915!important;border:1px solid #d78561}
  html[data-et] body :is(.formula-box,.formula-card,.formula-expression,.formula,.calculation-steps,.equation,.layer-row,.reference-grid>div,.mode-switch,.unit-result,.layer-card-fields,.layer-share) {
    background:#f3f7fa!important;color:#102d40!important;border-color:#c2d5df!important;
    text-shadow:none!important;
  }
  html[data-et] body :is(.formula-box,.formula-card,.formula-expression,.formula,.equation,.layer-row,.reference-grid>div,.unit-result) :is(code,span,b,strong,small,em,h3,p,label,sub,sup,div):not(.number) {
    color:#17364a!important;opacity:1;
  }
  html[data-et] body :is(.formula-box,.formula-expression,.formula,.equation,.layer-share-value,.unit-result) {overflow-wrap:anywhere;white-space:normal}
  html[data-et] body .layer-row :is(.layer-card-number,.layer-share-value,.layer-field-label,.layer-share-label),html[data-et] body .reference-grid>div :is(span,strong) {
    background:transparent!important;color:#153b49!important;font-size:16px!important;line-height:1.5!important;
  }
  html[data-et] body .layer-row button.delete-layer {background:#fff3f0!important;color:#942b19!important}
  html[data-et] body .mode-switch label input+span,html[data-et] body .conversion-row button.swap-button,
  html[data-et] body .loss-heat-result button {background:#fff!important;color:#13465a!important;border-color:#b8cfd8!important}
  html[data-et] body .mode-switch label input:checked+span {background:#006459!important;color:white!important}
  html[data-et] body :is(.chart-top .legend span,.chart-bottom .chart-key,.chart-bottom .chart-axis,.chart-section-title span,.chart-grid .chart-card p,.compare-switch>span,.result-value .result-unit,.result-row .result-value .result-unit) {color:#25495c!important}
  html[data-et] body table tr .column-b {background:#fff5e9!important;color:#843609!important}
  html[data-et] body .point-readout .point-letter {background:#005771!important;color:white!important}
  html[data-et] body .point-readout:last-child .point-letter {background:#90400e!important;color:white!important}
  html[data-et] body [role=option]:is([data-state=checked],[aria-selected=true]) {background:#006459!important;color:white!important}
  html[data-et] body [role=option]:is([data-state=checked],[aria-selected=true]) span {color:white!important}
  html[data-et] body .app-shell :is(.inline-switch button:not([aria-pressed=true]):not(.active),.form-footer button[data-variant=outline],.site-footer button) {color:#17465b!important;background:white!important;opacity:1}
  html[data-et] body .app-shell .bend-row .field {opacity:1!important}
  html[data-et] body .bend-row .field :is(label,input:disabled) {opacity:1!important;color:#304d60!important;-webkit-text-fill-color:#304d60}
  html[data-et] body .app-shell button[data-variant=outline]:not([aria-pressed=true]):not(.active) small {color:#315161!important}
  html[data-et] body:has(.tool-tabs) th span {color:inherit!important}
}
@media screen {
  html[data-et] body .form-footer button.inline-flex {color:#17465b!important}
  html[data-et] body #loss-transfer:disabled,html[data-et] body .compare-switch:has(input:disabled) {opacity:1!important;color:#344e60!important;background:#edf3f7!important;cursor:not-allowed}
  html[data-et] body .compare-switch input:disabled+.switch-track {opacity:.65}
  html[data-et] body #layerList .layer-row :is(.layer-share,.layer-name,.layer-thickness,.layer-k,.layer-unit,.delete-layer) {grid-area:auto!important}
  html[data-et] body #layerList .layer-row {grid-template-columns:minmax(0,1fr)!important}
  html[data-et] body #layerList .layer-card-fields {grid-template-columns:repeat(auto-fit,minmax(min(100%,188px),1fr))}
  html[data-et] body #layerList .layer-share {grid-template-columns:minmax(0,1fr);gap:6px}
  html[data-et] body #layerList .layer-share-value {justify-self:start;white-space:normal;overflow-wrap:anywhere}
  html[data-et] body #layerList .layer-field {grid-template-columns:minmax(0,1fr)}
  html[data-et] body #layerList .layer-k-unit {color:#153b49!important;background:#edf3f7!important}
  html[data-et] body #layerList .layer-row .share-track {background:#d1e0e9!important}
  html[data-et] body #layerList .layer-row .share-track>span {background:#006459!important}
}
@media screen {
  html[data-et] body [role=option]:not([data-state=checked]):not([aria-selected=true]) {background:white!important;color:#153b49!important}
  html[data-et] body [role=option]:not([data-state=checked]):not([aria-selected=true]) span {color:#153b49!important}
  html[data-et] body .custom-toggle>span {color:#344e60!important}
  html[data-et] body #effectivenessGauge>div {background:#e8f6f4!important;border-radius:50%;line-height:1.2}
}
`;

  const type = `
@media screen {
  html[data-et] body {
    --et-title-size:24px;
    --et-section-size:20px;
    --et-label-size:17px;
    --et-note-size:16px;
    --et-value-size:22px;
    --et-main-size:46px;
    -webkit-text-size-adjust:100%;
    text-size-adjust:100%;
  }
  html[data-et] body :is(h1,.tool-hero h1,.brand h1,.workspace h1) {
    font-size:var(--et-title-size)!important;line-height:1.35!important;
    font-weight:750!important;letter-spacing:normal!important;text-wrap:balance;
  }
  html[data-et] body :is(h2,.panel-heading h2,.panel-header h2,.summary-title,.section-title h2) {
    font-size:var(--et-section-size)!important;line-height:1.4!important;
    font-weight:700!important;text-wrap:balance;
  }
  html[data-et] body :is(header .description,.tool-hero-description,.tool-description,.note,.field-note,.helper,.field-help,.hint,.field-hint,.input-hint,.subtitle,.model-note,.result-label small,header>p:not(.eyebrow),.status #save-status,header #demo-status,.result>p,.result>strong>small,.result>span.tag) {
    font-size:var(--et-note-size)!important;line-height:1.55!important;
  }
  html[data-et] body :is(.tool-hero-nav .tool-home-link,header nav>a,#et-strip a,.tool-hero-nav .tool-install,header nav button,.tool-tabs button,.app-mode-tabs button,.shape-switch button,.inline-switch button,.condition-tabs button) {
    font-size:16px!important;line-height:1.4!important;white-space:normal!important;text-wrap:balance;
  }
  html[data-et] body :is(label:not(.sr-only),.field-label,.field>span,.field>label,.setting-label,.label,.result-label strong,.metric>span,.metric-label,.metrics>div>span,.result-top>span:first-child,.pressure-label,.stat dt,.hero-result>span:first-child,.summary-details dt,.derived-values dt,.result h2:not(:has(+ #results)),.tile>span,.result-primary .result-label,.input-label,.mode-options label span,.process-options label span) {
    font-size:var(--et-label-size)!important;line-height:1.45!important;
    min-width:0;overflow-wrap:anywhere;
  }
  html[data-et] body :is(.input-unit,.field-unit,.unit,.metric .units,.capacity-unit,.result-unit,.unit-input>b,.input-wrap>em,.compact-number-input>b,.total-pressure>span,.hero-result em,.big>span,.hero-value>span,.result-value small,.metric-value small,.input-box>span.field-unit,.stat dd small,.input-shell .unit){
    font-size:var(--et-label-size)!important;line-height:1.4!important;letter-spacing:normal!important;
  }
  html[data-et] body :is(input[type=number],input[inputmode=decimal],input[inputmode=numeric],.field input[type=text]) {
    font-size:18px!important;min-width:0;max-width:100%;font-variant-numeric:tabular-nums;
  }
  html[data-et] body :is(.metric strong,.stat dd,.metrics b,.metric-value,.metric-card strong,.derived-values dd,.summary-details dd,.highlight>strong,.bom-result>strong,.tile>b,.metric>b,.ab-values strong,.result-list dd,.result-list strong,.metric-value>span,.result-breakdown strong,section>output:not(.capacity-value)) {
    font-size:var(--et-value-size)!important;line-height:1.35!important;letter-spacing:normal!important;
    font-variant-numeric:tabular-nums;white-space:normal;overflow-wrap:anywhere;
  }
  html[data-et] body :is(.total-pressure>strong,.hero-result>strong,.capacity-value,.hero-value>strong,.result .big,.card>.big,.result-primary .result-value,#operating .metric>b,.result>strong:has(small)) {
    font-size:var(--et-main-size)!important;line-height:1.2!important;letter-spacing:-.035em!important;
    font-variant-numeric:tabular-nums;
  }
  html[data-et] body :is(.field,.fields,.grid,.chart-controls,.tool-hero-copy,.input-line,.metric,.stat,.input-wrap,.field-control){min-width:0}
  html[data-et] body :is(.enclosure,.chain) .layout>*,html[data-et] body:is(.enclosure,.chain) .layout>* {min-width:0}
  html[data-et] body:is(.enclosure,.chain) .table-wrap {overflow-x:auto;max-width:100%}
  html[data-et] body :is(.hero-result,.capacity-line,.total-pressure,.chart-controls,.status,.panel-heading){flex-wrap:wrap}
  html[data-et] body .chart-controls label{flex-wrap:wrap}
  html[data-et] body .chart-controls select{min-width:0;max-width:100%}
}
@media screen and (max-width:800px){
  html[data-et] body {--et-main-size:38px}
  html[data-et] body:is(.enclosure,.chain) .layout{grid-template-columns:minmax(0,1fr)}
  html[data-et] body :is(.tool-hero-nav,.hero nav,header nav){gap:8px;flex-wrap:wrap}
  html[data-et] body :is(.tool-hero-nav .tool-install,header nav button){padding-inline:9px!important}
  html[data-et] body .identity {min-width:0;gap:12px}
  html[data-et] body .identity img {width:48px;height:48px}
  html[data-et] body .tool-hero-copy{overflow-wrap:anywhere}
  html[data-et] body .tool-hero-main {gap:12px}
  html[data-et] body .tool-kicker {font-size:12px!important;letter-spacing:.08em!important}
  html[data-et] body .hero .eyebrow{font-size:12px!important;letter-spacing:.08em!important}
  html[data-et] body .card .three {grid-template-columns:repeat(auto-fit,minmax(min(130px,100%),1fr))}
}
@media screen {
  /* Recharts measures the outer container. Its inner sizing div can be 0px wide. */
  html[data-et] body .recharts-responsive-container .recharts-wrapper {max-width:none}
  html[data-et] body .recharts-responsive-container {min-width:0!important;max-width:100%}
  html[data-et] body .grid>label {line-break:strict;word-break:normal;white-space:normal}
  html[data-et] body :is(.result-row .result-value,.capacity-line .capacity-unit + small) {font-size:22px!important}
  html[data-et] body :is(.tool-hero h1,.hero h1,header h1) {overflow-wrap:anywhere}
  html[data-et] body :is(.tool-hero-description,.description,header>p.note){overflow-wrap:anywhere}
  html[data-et] body :is(#networkStatus,#footer-offline,#offline-status){font-size:16px!important;line-height:1.5!important}
  html[data-et] body footer:has(#networkStatus,#offline-status){flex-wrap:wrap;gap:8px}
  html[data-et] body main>header:has(.identity):not(.hero){padding:16px 20px;border-radius:20px;margin-bottom:20px}
  html[data-et] body main>header:has(.identity) nav{margin-bottom:14px}
  html[data-et] body main>header:has(.identity) #install:disabled{opacity:1}
  html[data-et] body main>header:has(.identity) .description{margin:12px 0}
  html[data-et] body main>header:has(.identity) p.note{margin:0}
  html[data-et] body .hero .status {gap:8px;flex-wrap:wrap}
  html[data-et] body .result h2:has(+ #results){font-size:20px!important}
  html[data-et] body :is(.grid:has(#metalK),.grid:has(#pressure),.grid:has(#lat),.grid:has(#latitude)){grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr))}
}
@media screen and (max-width:400px) {
  html[data-et] body .result-breakdown>div {flex-wrap:wrap;gap:4px}
  html[data-et] body .result-breakdown>div>span {white-space:normal;overflow-wrap:anywhere;min-width:0}
}
`;

  const components = `
@media screen {
  html[data-et-page=calculator] {
    --et-radius:16px; --et-gap:16px; --et-inset:20px; --et-tap:46px;
    --et-heading-size:24px; --et-reading:38px; --et-caption:16px;
  }
  html[data-et] body :is(.tool-hero,header.et-heading) {
    box-sizing:border-box!important;display:block!important;position:relative;
    background:var(--et-bar)!important;color:white!important;
    padding:var(--et-gap) var(--et-inset)!important;
    border-radius:var(--et-radius)!important;
    margin-block:0 var(--et-gap)!important;box-shadow:none!important;
  }
  html[data-et] body > header.et-heading {
    width:min(1180px,calc(100% - 32px));margin:16px auto!important;
  }
  html[data-et] body :is(header.tool-hero,header.et-heading) .tool-hero-nav {
    display:flex!important;justify-content:space-between;align-items:center;
    flex-wrap:wrap;gap:8px;margin:0 0 12px!important;background:transparent!important;
  }
  html[data-et] body :is(.tool-hero,.et-heading) :is(a.tool-home-link,button.tool-install,#install,#helpBtn) {
    min-height:var(--et-tap)!important;display:inline-flex;align-items:center;
    font-size:16px!important;line-height:1.4!important;color:white!important;
    font-weight:650!important;opacity:1!important;
  }
  html[data-et] body :is(.tool-hero,.et-heading) :is(button.tool-install,#install,#helpBtn):not([hidden]){
    border:1px solid #8aa7b8!important;background:#173e56!important;border-radius:10px!important;padding:8px 10px!important;
  }
  html[data-et] body :is(.tool-hero,.et-heading) [hidden]{display:none!important}
  html[data-et] body :is(.tool-hero,.et-heading) :is(.brand,.identity,.tool-hero-main){display:flex;align-items:center;gap:12px;min-width:0}
  html[data-et] body :is(.tool-hero,.et-heading) img {width:48px!important;height:48px!important;flex:0 0 48px!important;border-radius:12px!important}
  html[data-et] body :is(header.et-heading,header.tool-hero) h1 {margin:0!important;color:white!important;font-size:var(--et-heading-size)!important;line-height:1.35!important;font-weight:750!important;letter-spacing:normal!important}
  html[data-et] body :is(header.et-heading,header.tool-hero) :is(.eyebrow,.tool-kicker,small,.brand span){font-size:12px!important;line-height:1.5!important;letter-spacing:.06em!important;margin:0 0 4px!important;color:#cce7ed!important}
  html[data-et] body :is(header.et-heading,header.tool-hero)>p:not(.eyebrow){font-size:var(--et-caption)!important;line-height:1.55!important;margin:10px 0 0!important;color:#edf8ff!important}
  html[data-et] body header.et-heading .status{margin:12px 0 0;gap:8px}
  html[data-et] body :is(.panel,.card,.result-card,.chart-card,.metric-card,.tool-panel,.input-panel,.output-panel,.et-card,.formula-card,.calculation-step) {
    border:1px solid var(--et-line)!important;border-radius:var(--et-radius)!important;box-shadow:none!important;min-width:0;
  }
  html[data-et] body :is(.et-input,input:not([type=range],[type=radio],[type=checkbox],[type=color],[type=file],[type=hidden],[type=button],[type=submit]),select,textarea):not(table *){
    min-height:var(--et-tap);border-radius:10px;font-size:18px!important;
    color:var(--et-text)!important;background-color:var(--et-bg)!important;
    min-width:0;max-width:100%;font-variant-numeric:tabular-nums;
  }
  html[data-et] body :is(.et-result,.primary-result,.secondary-result,.result-primary,.hero-result,.result-hero,.metric-card,.tile,.highlight:not(.warn),.result-card:not(.invalid-card)){
    background:var(--et-tint)!important;color:var(--et-text)!important;border-color:#a3cbc4!important;
  }
  html[data-et] body :is(.et-reading,.temperature-value,.total-pressure>strong,.capacity-value,.hero-value>strong,#operating .metric>b,.hero-result>strong,.result-primary .result-value){
    font-size:var(--et-reading)!important;line-height:1.2!important;color:var(--et-brand)!important;font-weight:750!important;font-variant-numeric:tabular-nums;
  }
  html[data-et] body :is(.et-formula,.formula-card,.equation-row,.calculation-step,.formula-box,.formula-block,.formula-expression,.formula,.equation) {
    background:#f2f7fa!important;color:var(--et-text)!important;overflow-wrap:anywhere;
    border-color:var(--et-line)!important;line-height:1.65!important;
  }
  html[data-et] body :is(.et-formula,.formula-card,.formula-box,.formula-block,.formula-expression,.formula,.equation,.equation-row) :is(p,code,var,b,strong,span,div){color:var(--et-text)!important}
  html[data-et] body :is(.et-warning,.warning-card,.warning,.notice,.warn,.alert,.status.bad){background:#fff5e9!important;color:#873e05!important;border-color:#deae7d!important}
  html[data-et] body :is(.et-error,.error,.errors,.form-error,.inline-error){background:#fff1ef!important;color:#92251d!important;border-color:#d29187!important}
}
@media screen and (min-width:801px){html[data-et-page=calculator]{--et-reading:46px}}
@media screen and (max-width:380px){html[data-et-page=calculator]{--et-inset:14px;--et-gap:12px}}
@media screen {
  html[data-et] body :is(.tabbar,.app-mode-tabs,.shape-switch){background:white!important}
  html[data-et] body :is(.tabbar,.app-mode-tabs,.shape-switch) button {background:white!important;color:var(--et-note)!important}
  /* Keep foreground and surface in sync throughout pipe shape changes. */
  html[data-et] body .shape-switch button {transition:none!important}
  html[data-et] body :is(.tabbar,.app-mode-tabs,.shape-switch) button.active {background:var(--et-brand)!important;color:white!important}
  html[data-et] body :is(.saved-label,.section-index,.concentration-note,.stat dt,.stat small,.fine-print,.conversion-line,.support,.bend-angle strong,.form-footer span,.result-actions a,.panel th,footer,footer span,footer b,.sub,.fields .unit,.big span,label small,.metric small,.finder-heading p,.finder-heading span,.finder-card span,.tool-description,.panel-heading span,.result-primary .result-label,.part-head span,.panel .hint,.file-line span,.data-actions span,.fit-stats span) {color:var(--et-note)!important;opacity:1!important}
  html[data-et] body .result-card:not(.invalid-card) :is(.result-top span,.pressure-label,.pressure-equivalent,strong small,.result-note span,.result-note b,.section-title a,.metric span,.op-detail small,.dirty-summary,.note){color:var(--et-text)!important;opacity:1!important}
  html[data-et] body .metric.featured {background:var(--et-tint)!important}
  html[data-et] body .metric.featured :is(span,small,h3,p,div) {color:var(--et-text)!important}
}
@media screen {
  html[data-et] body :is(.sidebar-heading span,.nav-group,.nav-icon,.sidebar-note,.tool-index,.field small,.pump-point .zero-pressure,.compact-field>span,.input-combo span,.panel-body .capacity-unit,.panel-body .capacity-subtitle,.panel-body dd small,.number-field .field-label,.number-field .input-unit,.loss-strip span,.loss-strip strong,.temperature-path span,.temperature-path strong,.diagnostic-item strong,.fluid-option span strong,.fluid-option span small) {color:var(--et-text)!important;opacity:1!important}
  html[data-et] body :is(.stack-context,.fluid-option,.number-field .input-shell,.temperature-path,.diagnostics,.diagnostic-item,.mobile-result-bar,.mobile-live){background:white!important;color:var(--et-text)!important;border-color:var(--et-line)!important}
  html[data-et] body :is(.mobile-result-bar,.mobile-live) :is(span,div,strong,small,a){color:var(--et-text)!important}
  html[data-et] body :is(.fluid-option.is-selected,.regime-tag){background:var(--et-tint)!important;color:var(--et-brand)!important;border-color:var(--et-brand)!important}
  html[data-et] body .result-card:not(.invalid-card) :is(.result-large-unit,.system-result-breakdown span,.branch-balance span,.branch-balance b){color:var(--et-text)!important}
  html[data-et] body :is(.temperature-path,.diagnostics) div {background:white!important}
}
/* A mobile layout. Preserve safe areas and natural wrapping at larger text sizes. */
@media screen and (max-width:600px) {
  html[data-et-page=calculator] {
    --et-gutter: max(16px,env(safe-area-inset-left),env(safe-area-inset-right));
    --et-top: calc(16px + env(safe-area-inset-top));
    --et-field: 50px;
    --et-inset: 16px;
    --et-gap: 16px;
  }
  html[data-et-page=calculator] body :is(main,div):has(>header:is(.et-heading,.tool-hero)){
    padding-top:var(--et-top)!important;
  }
  html[data-et-page=calculator] body header:is(.tool-hero,.et-heading) {
    width:calc(100vw - 2 * var(--et-gutter))!important;max-width:none!important;
    margin-inline:calc(50% - 50vw + var(--et-gutter))!important;
    margin-top:0!important;border-width:0!important;
  }
  html[data-et-page=calculator] body > header:is(.tool-hero,.et-heading) {
    margin-top:var(--et-top)!important;
  }
  html[data-et-page=calculator] body header:is(.tool-hero,.et-heading) .tool-hero-nav{
    padding:0!important;min-height:46px;align-items:center!important;
  }
  html[data-et-page=calculator] body header:is(.tool-hero,.et-heading) .tool-hero-nav a.tool-home-link {
    margin:0!important;padding:0!important;letter-spacing:normal!important;
  }
  html[data-et-page=calculator] body :is(button,input,select,textarea){font-family:inherit!important}
  html[data-et-page=calculator] body :is(input:not([type]),input:is([type=number],[type=text]),select:not([multiple])):not(:where(table *,[role=grid] *, .chart-controls *, .sr-only, [hidden])) {
    box-sizing:border-box!important;min-height:var(--et-field)!important;height:var(--et-field)!important;
    padding-block:6px!important;line-height:1.35!important;font-weight:600!important;
  }
  html[data-et-page=calculator] body :is(.input-shell,.input-wrap,.number-input,.input-combo,.unit-input,.inputline,.input-box):has(>input:not([type=range])):not(:where(table *, .chart-controls *)) {
    min-height:var(--et-field)!important;height:auto!important;padding-block:0!important;box-sizing:border-box;
  }
  html[data-et-page=calculator] body :is(.input-shell,.input-wrap,.number-input,.input-combo,.unit-input,.inputline,.input-box)>input:not([type=range]):not(:where(table *, .chart-controls *)){
    min-height:48px!important;height:48px!important;
  }
  html[data-et-page=calculator] body :is(button[role=tab],button.tab,#add,#reset,#export,.tool-tabs button,.app-mode-tabs button,.shape-switch button,.primary,.secondary,.file-button):not(:where(table *,header *, .chart-controls *)){
    min-height:46px!important;height:auto;font-size:16px!important;line-height:1.4!important;font-weight:650!important;
  }
  html[data-et-page=calculator] body :is(.temperature-value,.total-pressure strong,.hero-result strong,.hero-value,.capacity-line,.big,.result-primary .result-value,.metric-value) {
    font-variant-numeric:tabular-nums;letter-spacing:normal!important;
  }
  html[data-et-page=calculator] body :is(.temperature-value span,.total-pressure strong small,.hero-result em,.hero-value>span,.capacity-line .capacity-unit,.big>span,.result-primary .result-value small,.metric-value small) {
    font-size:17px!important;font-weight:600!important;line-height:1.35!important;
    vertical-align:baseline!important;letter-spacing:normal!important;white-space:nowrap;
  }
}
`;

  const sheet = document.createElement('style');
  sheet.id = 'et-ui';
  const sections = home ? [base, catalog] : [compat, base, details, type, components];
  if (document.querySelector('#effectivenessGauge')) sections.push(heatExchanger);
  sheet.textContent = sections.join('\n');
  document.head.append(sheet);
  if (home) {
    document.querySelectorAll('.group-icon').forEach((el,i) => el.textContent = String(i+1).padStart(2,'0'));
    // Keep the full category list in view on mobile.
    return;
  }

  // Static tools reuse their original link and controls. Never generate a second back link.
  function normalizeHeader() {
    if (document.querySelector('#root,header.tool-hero')) return;
    let header = document.querySelector('main > header,body > header');
    const back = document.querySelector('main > a[href="../"],header > a[href="../"],main > p:first-child > a[href="../"],header nav a[href="../"]');
    if (!back || !back.textContent.includes('工具箱')) return;
    if (!header) {
      const title = document.querySelector('main > h1');
      if (!title) return;
      const description = title.nextElementSibling;
      header = document.createElement('header');
      title.before(header);
      header.append(title);
      if (description?.matches('p.muted')) header.append(description);
    }
    header.classList.add('et-heading');
    if (!header.contains(back) || back.parentElement === header) {
      const parent = back.parentElement;
      const nav = document.createElement('nav');
      nav.setAttribute('aria-label','工具導覽');
      nav.append(back);
      if (parent.matches('p') && !parent.children.length && !parent.textContent.trim()) parent.remove();
      const help = header.querySelector('#helpBtn');
      if (help) nav.append(help);
      header.prepend(nav);
    }
    back.classList.add('tool-home-link');
    header.querySelector('nav')?.classList.add('tool-hero-nav');
    header.querySelector('#install')?.classList.add('tool-install');
  }
  normalizeHeader();
  // Engineering notes follow the same route and unit conventions as each calculator.
  const engineeringNotes = {
    'fluid-properties': [
      '依流體種類與溫度查表或計算物性，運動黏度 ν = μ / ρ。',
      '溫度用 °C。動力黏度 μ 以 Pa·s 或 mPa·s 表示，ν 以 m²/s 表示。',
      '限所選流體的資料溫度與濃度範圍。空氣密度另受海拔影響。',
      '匯入 CFD 前先核對濃度基準。1 mPa·s = 0.001 Pa·s。'],
    'glycol-flow': [
      '總壓降由沿程摩擦與局部損失相加。局部損失 Δp = Kρv² / 2。',
      '使用實際流通尺寸與體積流量。矩形流道以水力直徑計算雷諾數。',
      '適用穩定單相液流。黏度須對應冷卻液濃度及工作溫度。',
      '並聯時確認輸入為總流量或單路流量。已含在實測曲線的接頭損失不要再加一次。'],
    'cold-plate-calculator': [
      '液體溫升 ΔT = Q / (ṁ cp)。平均壁溫由平均液溫加上對流溫差 Q / (hA) 求得。',
      'Q 是損耗熱量（W），ṁ 是質量流率（kg/s），A 是受熱面積（m²）。',
      '模型採矩形流道四周受熱，依流況估算對流係數。',
      '結果代表流道平均壁溫。要估元件熱點，還需考慮底板熱擴散、介面熱阻與熱源分布。'],
    'heat-exchanger-estimator': [
      '用 ε–NTU 法估算換熱量。NTU = UA / Cmin，Cmin 是兩側較小的熱容量率。',
      'UA 用 W/K。空氣與液體兩側的熱容量率均為質量流率乘比熱。',
      '適用穩態顯熱交換。流向與空氣側換熱係數都會影響結果。',
      '效能百分比是實際換熱量與理論上限的比值。核對選型時還要看兩側壓降。'],
    'rack-liquid': [
      '由歧管與支路的壓降平衡求分流，再用各路吸收的熱量計算液溫升幅。',
      '先核對總流量（L/min）、托盤功率（kW）及由液冷帶走的比例。',
      '適用穩態並聯系統。各支路阻抗須對應相同的流體與管路配置。',
      '優先看溫度裕度最小的托盤。熱負載不均時，流量最低的支路未必最熱。'],
    'cabinet-solar': [
      '每面吸收的日照功率 = 入射輻照度 × 吸收率 × 面積，再依內外熱阻分配熱流。',
      '輻照度用 W/m²，面積用 m²。場址模式須核對朝向、日期、當地時間與時區。',
      '以各面穩態熱平衡估算。試驗預設與場址日照代表不同的邊界條件。',
      '櫃內冷卻負載應採進入櫃內的熱量，直接加上全部吸收日照會忽略外表面散熱。高海拔時先看密度比，再修正風量或對流係數。'],
    'heatsink-sizing': [
      '由鰭片幾何、對流與輻射估算散熱量。等效熱阻 Rθ = 溫差 / 散熱功率。',
      '尺寸依欄位用 mm，散熱功率用 W。環境溫度取散熱片附近的空氣溫度。',
      '自然對流受安裝方向、鰭片間距和通道開口影響。輻射計算須核對表面放射率。',
      '比較尺寸時固定相同溫差與擺放方向。增加鰭片可能同時限制空氣流通。'],
    'mosfet-heatsink': [
      '共用底座先承受總損耗。各顆接面溫度 Tj = 底座溫度 + 單顆損耗 × (RθJC + RθCS)。',
      '總損耗用 W，個別熱阻用 K/W。進風溫度取鰭片入口處。',
      '以共用底座溫度估算。旁通風、局部熱擴散與器件位置會改變實際溫度。',
      '功率分配不均時先看最熱的一顆。使用風扇曲線時核對實際通過鰭片的風量。'],
    'enclosure-thermal': [
      '對各外表面加總自然對流與輻射散熱量，求與內部發熱及日照吸收功率平衡的殼溫。',
      '輸入損耗功率（W）、外殼尺寸、環境溫度、海拔與日照。輻射另受周圍表面溫度影響。',
      '採穩態均溫密閉外殼假設。靠牆、貼地或受遮蔽的面要調整散熱條件。',
      '殼溫不能直接當作元件接面溫度。箱內空氣溫度另以內部對流估算。'],
    'thermal-resistance-converter': [
      '平板一維導熱 R = t / (kA)。多層串聯時加總各層熱阻。',
      '公式採厚度 t（m）、面積 A（m²）、導熱率 k（W/(m·K)），熱阻為 K/W。',
      '適合熱流近似垂直、有效面積已知的材料層。',
      '核對資料表給的是熱阻或面積正規化熱阻。介面接觸熱阻要另行確認。'],
    'thermal-chain': [
      '沿冷板路徑逐段計算溫差 ΔTᵢ = Q冷板 × Rᵢ，再由邊界溫度回推接面溫度。',
      '功率用 W，熱阻用 K/W。冷板溫度取熱阻鏈定義的接觸面。',
      '適用穩態集中熱阻模型。存在其他散熱路徑時，須先確認熱量分配。',
      '先檢查溫降最大的段落。若熱阻已含介面材料，避免再次計入。'],
    'pcb-k-v2': [
      '面內熱傳以各層並聯近似，穿板方向按串聯熱阻計算，再評估散熱孔區的影響。',
      '核對各層厚度、銅覆蓋率、孔徑與孔壁鍍銅厚度。等效導熱率用 W/(m·K)。',
      '適合把指定區域均質化。銅箔連續性、局部銅島和孔群分布會影響熱流。',
      '建立 CFD 材料時將穿板導熱率指定給板厚方向，散熱孔區需與整板分開判讀。'],
    'fan-filter': [
      '風扇可提供的壓差等於系統阻力時，兩條曲線的交點就是預估工作點。',
      '先統一流量與壓差單位。換算面風速時使用對應濾網的迎風面積。',
      '風扇與阻力曲線須使用相容的壓力定義及空氣條件，優先採用量測範圍內的交點。',
      '比較乾淨與堵塞狀態。若交點不只一個，需搭配曲線斜率和實測確認。'],
    'fan-noise': [
      '獨立聲源先將分貝轉為能量比，相加後再取對數。轉速與降載評估使用頁面設定的關係式。',
      '比較前統一聲壓級的頻率加權、量測距離與風扇工況。',
      '距離換算採自由場近似。機櫃遮蔽、反射及風扇間干涉會改變聲壓。',
      '降載時同時核對噪音上限和熱限制，確認目標轉速仍有足夠風量。'],
    'noise-quick': [
      '距離換算 L₂ = L₁ − 20 log₁₀(r₂/r₁)。獨立聲源以能量比相加。',
      '兩個距離須使用相同單位。疊加時各聲源應換算到同一接收位置與相同加權。',
      '距離公式適合自由場點聲源近似。近場或反射明顯的室內環境誤差較大。',
      '兩個等音量且互不相關的聲源同時運轉，合計約增加 3 dB。'],
    'busbar-loss': [
      '本體電阻 R = ρL / A，焦耳損耗 P = I²R。接點損耗依設定另外計入。',
      '長度取實際電流路徑。核對截面積、並聯數及每個接點的電阻單位。',
      '電阻率隨材料與溫度改變，穩態溫度取決於選用的散熱條件。',
      '匯入 FloTHERM 時區分本體與接點熱源。若模型已求解焦耳熱，避免重複灌入功率。'],
    'capacitor-life': [
      '以額定壽命和溫度加速倍率估壽命。紋波損耗按各頻段的有效電流平方乘 ESR 後加總。',
      '壽命用 h，紋波電流用 A RMS，ESR 須對應工作頻率和溫度。',
      '依資料表選擇額定壽命是否已含紋波。此工具的壽命公式以 40 °C 為環溫計算下限。',
      '實測溫升與額定紋波修正要依模式擇用。推估年數仍需核對該系列原廠限制。'],
    'battery-thermal-rc': [
      '一階模型以 C × dT/dt = Q − (T − T環境) / R 描述溫度響應，時間常數 τ = RC。',
      '時間用 s，發熱功率用 W，熱容量用 J/K。量測溫度與功率資料須對時。',
      '把所選部件等效成單一溫度節點。測試過程應維持相近的冷卻條件。',
      '檢查升溫與冷卻段的殘差。若持續偏向同一側，需檢查邊界變化或多重時間常數。'],
    'humidity-lab': [
      '由兩項濕空氣性質與大氣壓求狀態點，再比較露點、含濕比及焓值。',
      '乾球、濕球與露點用 °C。含濕比以每公斤乾空氣所含的水量表示。',
      'A、B 點比較時要核對氣壓與過程設定。相對濕度會隨乾球溫度改變。',
      '判斷結露時比較最冷表面溫度與露點。判斷加除濕量時比較含濕比。'],
    'pipe-condensation': [
      '由環境溫濕度求露點，再用圓筒保溫層導熱與外部對流估算最外層表面溫度。',
      '管徑與保溫厚度用 mm，導熱率用 W/(m·K)。保溫厚度指單側徑向厚度。',
      '適用保溫連續、環境穩定的直管段。接頭、吊架與破損處需另查。',
      '以外表面溫度減露點判讀裕度。反算棉厚時應使用預期最高露點條件。'],
    'cabinet-humidity-stop': [
      '逐階段計算露點。結露裕度 = 最冷表面溫度 − 該階段空氣露點。',
      '各階段使用同一時段的氣溫（°C）、相對濕度（%）與表面溫度（°C）。',
      '採分階段狀態點比較。輸入的表面溫度需反映停機後材料冷卻的情況。',
      '找出裕度最小的階段。即使大於零，也要確認是否達到設定的設計裕度。'],
    'forced-heatsink': [
      '先由鰭片風道摩擦與局部損失建立系統阻抗，再與風扇 P-Q 曲線求交點。',
      '尺寸用 mm，風量用 CFM，靜壓用 Pa。進風溫度取鰭片入口處。',
      '假設導風罩封住鰭頂、氣流走矩形風道。旁通與海拔會改變密度與過鰭風量。',
      '工作點風量要用實際安裝曲線覆核。基板溫度不含擴散熱阻與輻射。'],
    'spreading-resistance': [
      '以矩形板傅立葉級數把局部熱源的三維擴散，拆成一維熱阻加上擴散熱阻。',
      '尺寸用 mm，導熱係數用 W/(m·K)，底面冷卻可填 h 或 R_sink。',
      '熱源置中、側邊絕熱、底面均勻 h。偏心與多熱源需另建模型。',
      '先看熱點溫度，再看厚度增加後擴散熱阻是否已接近上限。'],
    'pcb-via-ipc': [
      '單孔熱阻由孔壁銅環與填孔材料並聯，陣列先按理想並聯相加。走線溫升以 IPC-2221 閉式解再作 IPC-2152 典型修正。',
      '板厚與孔徑用 mm，鍍銅用 µm，電流用 A，線寬可用 mm。',
      '通孔兩端近似等溫。IPC-2152 正式結果仍以標準圖表為準。',
      'via-in-pad 未填孔要防焊錫虹吸。線寬不足時先看目標溫升反求的最小線寬。'],
    'heat-pipe': [
      '以毛細壓差扣除重力壓差，再除以液體與蒸汽流動阻力，估算毛細極限 Q_max。',
      '長度用 mm，溫度用 °C，功率用 W。傾角正值代表反抗重力。',
      '只檢查銅水系統的毛細極限。沸騰、音速與挾帶極限未逐項計算。',
      'Q 接近 Q_max 時不要直接指定高等效 k。彎折與抗重力姿態要留裕度。'],
    'cabinet-humidity-dehumidify': [
      '由外氣與目標露點的含濕比差，計算漏氣、開門及內部水氣負荷。',
      '穩態除濕量用 g/h。核對進氣量、每次換氣比例、開門頻率及恢復時間。',
      '採櫃內空氣均勻混合近似。設備在低溫、低濕下的實際除濕量可能下降。',
      '分別核對連續負荷與開門後的恢復需求，並查設備在該溫濕度下的能力。']
  };
  const cellNotes = {
    heat: ['單顆不可逆熱 = I² × DCIR，可再加入熵熱項。','放電電流為正、充電為負。填入 DCIR 時核對 mΩ 與 Ω。','內阻與熵熱係數應對應相同 SoC、溫度及電流條件。','ACIR 與脈衝 DCIR 的量測時間尺度不同。輸入前先核對測試方法。'],
    thermal: ['絕熱平均溫升 ΔT = Q × t / (m cp)。','發熱率用 W，時間用 s。質量由 g 換成 kg 後乘比熱。','假設沒有對外散熱，電芯溫度均勻。','可用來檢查熱容量尺度。要估計內部最高溫仍需空間熱傳模型。'],
    coolant: ['液溫升幅 ΔT = Q / (ṁ cp)。','流量由 L/min 換算為 kg/s，須帶入液體密度。','此子工具採約 25 °C 的固定物性，濃度按質量比表示。','使用其他溫度或體積濃度時，請先核對物性。出口液溫不代表電芯溫度。'],
    'hvac-sizing': ['由單櫃串並聯配置估算電芯電流與發熱量，再彙整空調負荷。','核對單櫃功率（kW）、單顆 DCIR（mΩ）和並聯路徑數。','假設並聯路徑均流。壽命末期的內阻及容量須分別調整。','比較新電池與壽命末期的發熱量，另核對櫃體得熱和輔機負荷是否已列入。'],
    'cell-energy': ['額定能量 = 額定電壓 × 容量，再分別除以重量和體積。','電壓用 V，容量用 Ah。能量密度分為 Wh/kg 與 Wh/L。','採電芯外形尺寸與額定條件。','比較不同電芯時應統一放電倍率、截止電壓與測試溫度。'],
    electrode: ['捲芯環形截面積除以一整圈的徑向節距，可估算帶材長度。','內徑、外徑和節距換成同一長度單位後計算。','採理想螺旋幾何，忽略壓縮、極耳與起終端餘量。','節距包含一整圈的正極、負極及隔膜，勿只填單片厚度。'],
    'pack-energy': ['串數 × 並數 × 單顆額定能量，再依可用 SoC 區間換算。','單顆電壓用 V、容量用 Ah，整包能量以 kWh 表示。','假設電芯一致，能量與 SoC 區間成比例。','實際交付電量還會受最弱電芯、溫度及轉換效率限制。'],
    'pack-mass': ['電池包總重 = 電芯總重 + 由能量回歸估算的其他部件重量。','單顆質量用 g，整包能量用 kWh，總重用 kg。','經驗式來自高壓車用電池包，架構差異會影響估算。','若已有結構件和冷卻系統的實際重量，請用零件清單核對。'],
    precharge: ['理想 RC 充電的時間常數 τ = RC，初始電流 I₀ = V / R。','電阻用 Ω，輸入電容用 mF，計算時換成 F。','假設電容起始未充電，電源電壓固定。','核對目標電壓比例與充電時間。電阻還需按原廠脈衝能量與重複週期驗證。'],
    'charge-time': ['充電時間 = 需補充能量 / 平均充電功率。','電量用 kWh，功率用 kW，時間由小時換算為分鐘。','以峰值功率的固定比例近似平均功率。','高 SoC 區間常會降功率，平均比例應對應本次充電區間。'],
    bess: ['期初容量 = 需求可用電量 / 放電深度 / 容量保留率。','以 kWh 表示能量、kW 表示功率。百分比代入公式時先換成小數。','容量保留率需對應指定壽命及循環條件。','先確認需求電量的交付位置，避免重複計入效率損失。'],
    range: ['續航距離 = 扣除保留量後的可用能量 / 每公里電耗。','電量由 kWh 換成 Wh，再除以 Wh/km。','採固定平均電耗，適合比較相近的駕駛條件。','使用低溫、高速或開啟空調時的實測電耗，可另估不利工況。']
  };

  const labels = ['計算原理','輸入與單位','適用條件','判讀提醒'];
  const route = path.replace(/\/(docs|dist)\//, '/').replace(/\/(?:index\.html)?$/, '').split('/').pop();
  const key = route === 'cabinet-humidity'
    ? route + (new URLSearchParams(location.search).get('mode') === 'dehumidify' ? '-dehumidify' : '-stop')
    : route;
  const battery = key === 'battery-lab';
  if (!battery && !Object.hasOwn(engineeringNotes, key)) return;

  sheet.textContent += `
  html[data-et] body #et-info {
    box-sizing:border-box;display:block;grid-column:1/-1;position:relative;
    width:min(100%,1180px,calc(100vw - 2 * var(--et-gutter,16px)));
    min-width:0;margin:0 auto 16px;padding:0;border:1px solid #b8cfd8;
    border-radius:16px;background:#fff;color:#102c40;box-shadow:none;
    font-family:-apple-system,BlinkMacSystemFont,"Noto Sans TC","Microsoft JhengHei",system-ui,sans-serif;
  }
  html[data-et] body #et-info button {
    display:flex!important;align-items:center;justify-content:flex-start;gap:10px;
    box-sizing:border-box;width:100%;min-height:52px;height:auto;margin:0;
    padding:12px 16px!important;border:0!important;border-radius:15px;
    color:#102c40!important;background:#fff!important;box-shadow:none!important;
    font-family:inherit;letter-spacing:normal;cursor:pointer;
    font-size:17px!important;font-weight:700!important;line-height:1.5!important;
  }
  html[data-et] body #et-info button:focus-visible {outline:3px solid #00766a;outline-offset:2px}
  html[data-et] body #et-info button[aria-expanded=true]{background:#e3f5f2!important;border-radius:15px 15px 0 0}
  html[data-et] body #et-info svg {margin:0!important;padding:0;background:none;display:block;height:21px;width:21px;color:#006459;flex:none}
  html[data-et] body #et-info button span {margin-left:auto;font-size:16px!important;color:#006459!important;font-weight:650}
  html[data-et] body #et-info button:after {content:'';display:block;position:static;width:8px;height:8px;border:solid #006459;border-width:0 2px 2px 0;transform:rotate(45deg);margin:-4px 2px 0 0}
  html[data-et] body #et-info button[aria-expanded=true]:after {transform:rotate(225deg);margin-top:4px}
  html[data-et] body #et-info dl[hidden]{display:none!important}
  html[data-et] body #et-info dl:not([hidden]){display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px 24px;margin:0;padding:16px;background:white;border-radius:0 0 15px 15px;text-align:left}
  html[data-et] body #et-info dl div {min-width:0;background:transparent;padding:0;margin:0}
  html[data-et] body #et-info dl dt,html[data-et] body #et-info dl dd {
    display:block;margin:0;padding:0;background:transparent;text-align:left;
    font-size:16px!important;line-height:1.65!important;letter-spacing:normal!important;
    font-weight:500!important;color:#102c40!important;white-space:normal;overflow-wrap:anywhere;
  }
  html[data-et] body #et-info dl dt {font-weight:750!important;color:#006459!important;margin-bottom:4px}
  `;

  // Work in the calculator's original units. These factors convert to each group's base.
  const groups={
    air:['氣冷風量',{'CFM':.028316846592*60,'m³/h':1,'L/s':3.6,'m³/s':3600}],
    liquid:['液冷流量',{'L/min':1,'US GPM':3.785411784,'m³/h':1000/60,'L/s':60}],
    temp:['溫度',{'°C':1,'°F':5/9}],
    delta:['溫差 / 溫升',{'K':1,'Δ°F':5/9}],
    size:['尺寸',{mm:1,in:25.4,cm:10,'µm':.001,mil:.0254,m:1000}],
    length:['距離',{m:1,ft:.3048}],
    pressure:['壓力',{kPa:1,psi:6.894757293168,Pa:.001,bar:100,'mmH₂O':.00980665,'inH₂O':.24908891}],
    speed:['風速',{'m/s':1,'ft/min':.00508}],
    volume:['體積',{'m³':1,'ft³':.028316846592}],
    mass:['重量',{kg:1,lb:.45359237}]
  };
  function convert(x,g,from,to){
    const u=groups[g][1];
    if(from===to)return x;
    const bias=k=>k==='°F'?32:0;
    return (x-bias(from))*u[from]/u[to]+bias(to);
  }
  // Only explicitly mapped values are editable. Never rewrite formulas, CSVs or plot labels.
  const fieldMap={
    'heat-exchanger-estimator':'airflow:風量:air liquidFlow:液體流量:liquid airInlet:入口氣溫:temp knownHot:液體入口:temp length:長:size width:寬:size thickness:厚:size',
    'cold-plate-calculator':'flow-rate:液體流量:liquid inlet-temperature:入口液溫:temp channel-length:流道長:size channel-width:流道寬:size channel-height:流道高:size',
    'glycol-flow':'flow:液體流量:liquid temperature:平均液溫:temp diameter:管內徑:size width:流道寬:size height:流道高:size length:直管總長:length roughness:粗糙度:size',
    'rack-liquid':'@flow:總流量:liquid @inlet:入口液溫:temp @target:目標溫升:delta @diameter:歧管內徑:size @pitch:每段長度:size @pumpHead:關閉揚程:pressure',
    'fan-filter':'reference:其他阻抗參考風量:air extra:其他壓降:pressure:Pa width:迎風寬:size height:迎風高:size',
    'fan-noise':'flowTarget:目標風量:air distance:評估距離:length',
    'mosfet-heatsink':'flow:過鰭風量:air speed:風速:speed qref:參考風量:air tin:進風溫度:temp limit:結溫上限:temp l:沿風向長:size w:鰭片區高:size h:伸出寬:size t:鰭片厚:size',
    'heatsink-sizing':'ambient:環境溫度:temp sinkTemperature:散熱片溫度:temp chassisTemperature:機殼溫度:temp width:寬:size height:高度或長度:size finLength:鰭片伸出或高度:size finThickness:鰭片厚:size baseThickness:基板厚:size chassisDepth:機殼深度或高度:size',
    'fluid-properties':'temperature:查詢溫度:temp altitude:海拔:length start:起始溫度:temp end:結束溫度:temp step:溫度間距:delta',
    'enclosure-thermal':'Ta:環境溫度:temp Tr:輻射背景:temp limit:溫度上限:temp L:長:size W:寬:size H:高:size altitude:海拔:length',
    'forced-heatsink':'L:沿風向長:size baseW:基板寬:size finH:鰭片高:size tFin:鰭片厚:size Tin:進風溫度:temp altitude:海拔:length',
    'spreading-resistance':'a:熱源長:size b:熱源寬:size c:底板長:size d:底板寬:size t:底板厚:size Tref:參考溫度:temp',
    'pcb-via-ipc':'thickness:板厚:size drill:鑽孔直徑:size plate:孔壁銅厚:size:µm width:線寬:size length:線長:size Tamb:環境溫度:temp',
    'heat-pipe':'Le:蒸發段:size La:絕熱段:size Lc:冷凝段:size temp:工作溫度:temp',
    'thermal-chain':'Tplate:冷板接觸面:temp Ta:環境溫度:temp max:結溫上限:temp',
    'cabinet-solar':'out:室外氣溫:temp inside:櫃內氣溫:temp w:寬:length d:深:length h:高:length',
    'cabinet-humidity-dehumidify':'flow:連續外氣量:air:m³/h outT:外氣溫度:temp inT:櫃內溫度:temp target:目標露點:temp pressure:大氣壓力:pressure volume:有效容積:volume',
    'cabinet-humidity-stop':'t0:白天氣溫:temp s0:白天表面:temp t1:夜間氣溫:temp s1:夜間表面:temp t2:清晨氣溫:temp s2:清晨表面:temp margin:目標裕度:delta',
    'noise-quick':'from:量測距離:length to:評估距離:length',
    'pipe-condensation':'air:環境溫度:temp liquid:液溫:temp margin:目標裕度:delta diam:管外徑:size pipe:保溫厚:size jointDiam:接頭外徑:size joint:接頭保溫厚:size',
    'humidity-lab':'input-t:乾球溫度:temp input-tw:濕球溫度:temp input-p:大氣壓力:pressure input-v:空間體積:volume',
    'pcb-k-v2':'width:區域寬:size height:區域高:size bore:成品內徑:size plate:孔壁銅厚:size:µm',
    'busbar-loss':'temp:匯流排溫度:temp reference-temp:參考溫度:temp surroundings:周圍溫度:temp length:長:size width:寬:size thickness:厚:size',
    'battery-thermal-rc':'ambient-constant:固定環境溫度:temp cell-mass:單顆重量:mass',
    'battery-lab':'field-flow:液體流量:liquid field-T:電芯溫度:temp field-start:初始溫度:temp field-inlet:入口液溫:temp field-target:目標溫升:delta field-ambientTemp:介質溫度:temp field-allowRise:允許溫升:delta',
    'capacitor-life':'to:規格溫度:temp tx:周圍溫度:temp heat:自熱溫升:delta ratedHeat:額定溫升:delta',
    'thermal-resistance-converter':'thicknessValue:材料厚度:size'
  };
  const results={
    'heat-exchanger-estimator':[['#liquidInletValue','需求入口液溫','temp'],['#liquidOutletValue','出口液溫','temp'],['#airOutletValue','出口氣溫','temp'],['#airRiseValue','氣溫升幅','delta']],
    'cold-plate-calculator':[['.temperature-value','冷板均溫','temp'],['.temperature-value','出口液溫','temp',1]],
    'enclosure-thermal':[['.result .big','外殼均溫','temp']],
    'forced-heatsink':[['.result .big','基板溫度','temp']],
    'spreading-resistance':[['.result .big','熱點溫度','temp']],
    'pcb-via-ipc':[['.metrics b','走線溫度','temp']],
    'thermal-chain':[['.result .big','接面溫度','temp']],
    'cabinet-solar':[['#metrics .metric b','外殼均溫','temp',2]],
    'cabinet-humidity-stop':[['.highlight strong','最低裕度','delta']],
    'mosfet-heatsink':[['#tiles .tile b','最高結溫','temp',1]],
    'pipe-condensation':[['#summary .tile b','露點','temp']],
    'capacitor-life':[['#maxTemp','允許最高溫度','temp']],
    'glycol-flow':[['.total-pressure strong','總壓降','pressure']],
    'fan-filter':[['#operating .metric b','工作風量','air']]
  };
  // End unit definitions
  function mountUnits(card){
    if(!fieldMap[key])return;
    const root=document.createElement('details');
    root.id='et-work-units';
    root.innerHTML='<summary>工作單位 <span></span></summary><div class="eu-body"><div class="eu-modes"><button type="button">常用</button><button type="button">公制</button><button type="button">英制</button></div><div class="eu-choices"></div><p>溫度、溫差分開設定，不隨公英制切換。常用預設 CFM、L/min。選擇單位不改原值，每改一欄請按「套用」回填原欄位。原表、圖及匯出沿用原單位。</p><div class="eu-edit"></div><div class="eu-message" role="status"></div><div class="eu-results"></div></div>';
    card.after(root);
    const get=s=>root.querySelector(s);
    const storage='et-work-units-v1';
    let prefs={};
    function load(){try{const p=JSON.parse(localStorage.getItem(storage));if(p&&typeof p==='object'&&!Array.isArray(p))prefs=p}catch{}}
    load();
    const defaults=g=>Object.keys(groups[g][1])[0];
    const unit=g=>Object.hasOwn(groups[g][1],prefs[g])?prefs[g]:defaults(g);
    const node=(tag,str)=>{const n=document.createElement(tag);n.textContent=str;return n};
    const visible=e=>e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
    const val=id=>document.getElementById(id)?.value;
    const displayUnit=id=>document.getElementById(id)?.selectedOptions[0]?.textContent.trim();
    const rounds=x=>Number.isFinite(x)?String(Number(x.toPrecision(9))):'—';
    const fields=fieldMap[key].split(' ').map(s=>s.split(':'));
    function collect(){
      const rows=[];
      for(const [id,label,g,u] of fields){
        const el=id.startsWith('@')?document.querySelector('[data-global="'+id.slice(1)+'"]'):document.getElementById(id);
        if(!(el instanceof HTMLInputElement)||!visible(el)||el.disabled||el.readOnly)continue;
        if(battery&&id==='field-target'&&!el.labels[0]?.textContent.includes('溫升'))continue;
        let from=u||defaults(g);
        if(key==='glycol-flow'&&id==='flow')from=val('flow-unit')==='m3h'?'m³/h':'L/min';
        if(key==='fan-filter'&&id==='reference')from=displayUnit('displayFlow');
        if(key==='fan-filter'&&id==='extra')from=displayUnit('displayPressure');
        if(id==="speed"&&val("speed-unit")==="LFM")from="ft/min";
        if(id==='altitude')from=val('altitude-unit');
        if(id==='thicknessValue')from=({um:'µm',in:'in'})[val('thicknessUnit')]||val('thicknessUnit');
        if(Object.hasOwn(groups[g][1],from))rows.push({id,label,g,el,from});
      }
      return rows;
    }
    function readings(){
      const out=[];
      if(visible(document.getElementById('formError')))return out;
      for(const [selector,label,g,index=0] of results[key]||[]){
        const el=document.querySelectorAll(selector)[index];
        if(!visible(el))continue;
        let from=defaults(g);
        if(key==='glycol-flow')from=document.querySelector('select.pressure-unit')?.value;
        if(key==='fan-filter')from=displayUnit('displayFlow');
        const m=el.textContent.replaceAll(',','').replaceAll('−','-').trim().match(/^(?:升溫\s*)?([+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?)/i);
        if(m&&Object.hasOwn(groups[g][1],from))out.push([label,g,from,+m[1]]);
      }
      if(key==='rack-liquid')for(const el of document.querySelectorAll('#metrics .metric')){
        const u=el.querySelector('em')?.textContent;
        const g=({'L/min':'liquid','°C':'temp','kPa':'pressure','K':'delta'})[u];
        const n=parseFloat(el.querySelector('strong')?.textContent.replaceAll(',',''));
        if(g&&visible(el)&&Number.isFinite(n))out.push([el.querySelector('small').textContent,g,u,n]);
      }
      return out;
    }
    let signature='',pending;
    function render(force=false){
      const rows=collect(), out=readings();
      const active=Object.keys(groups).filter(g=>rows.some(r=>r.g===g)||out.some(o=>o[1]===g));
      if(root.hidden===Boolean(active.length))root.hidden=!active.length;
      const names=active.map(unit).join(' · ');
      if(get('summary span').textContent!==names)get('summary span').textContent=names;
      if(!root.open)return;
      const sig=JSON.stringify([names,rows.map(r=>[r.id,r.from,r.el.value])]);
      if(force||sig!==signature){
        signature=sig;
        get('.eu-choices').replaceChildren(...active.map(g=>{
          const label=node('label',groups[g][0]),select=document.createElement('select');
          select.setAttribute('aria-label',groups[g][0]+'單位');
          for(const u of Object.keys(groups[g][1]))select.add(new Option(u,u,false,u===unit(g)));
          select.onchange=()=>save({[g]:select.value});
          label.append(select);return label;
        }));
        get('.eu-edit').replaceChildren(...rows.map(({id,label,g,from,el})=>{
          const row=node('div',''),to=unit(g),original=el.value;
          const input=document.createElement('input'),btn=node('button','套用');
          const x=original.trim()?Number(original):NaN;
          input.type='text';input.inputMode='decimal';input.autocomplete='off';
          input.setAttribute('aria-label',label+'（'+to+'）');
          input.value=Number.isFinite(x)?rounds(convert(x,g,from,to)):'';
          const initial=input.value;
          btn.type='button';btn.disabled=true;btn.setAttribute('aria-label','套用'+label);
          input.oninput=()=>{btn.disabled=input.value===initial};
          input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();btn.click()}};
          btn.onclick=()=>{
            const current=collect().find(r=>r.id===id);
            const msg=get('.eu-message');
            if(!current||current.from!==from||current.el.value!==original){render(true);msg.textContent='原欄位已變更，請重新輸入。';return}
            const target=current.el;
            const str=input.value.trim().replace('−','-');
            const raw=convert(Number(str),g,to,from);
            if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(str)||!Number.isFinite(raw)||Math.abs(raw)>=1e18){
              msg.textContent='請輸入有效的十進位數值。';return;
            }
            const text=Number(raw.toPrecision(13)).toLocaleString('en-US',{useGrouping:false,maximumSignificantDigits:14});
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(target,text);
            target.dispatchEvent(new Event('input',{bubbles:true}));
            target.dispatchEvent(new Event('change',{bubbles:true}));
            render(true);
            msg.textContent=label+'已回填 '+text+' '+from+'，請核對原表的範圍及警告。';
          };
          row.append(node('strong',label+' · '+to),input,btn);return row;
        }));
      }
      const lines=out.map(([name,g,from,x])=>name+'　'+rounds(convert(x,g,from,unit(g)))+' '+unit(g)).join('\n');
      if(get('.eu-results').textContent!==lines)get('.eu-results').textContent=lines;
    }
    function save(patch){
      load();Object.assign(prefs,patch);
      try{localStorage.setItem(storage,JSON.stringify(prefs));get('.eu-message').textContent='已記住此裝置的工作單位。'}
      catch{get('.eu-message').textContent='此環境無法記住設定，僅套用本頁。'}
      render(true);
    }
    const modes=[{}, {air:'m³/h'}, {air:'CFM',liquid:'US GPM',size:'in',length:'ft',pressure:'psi',speed:'ft/min',volume:'ft³',mass:'lb'}];
    root.querySelectorAll('.eu-modes button').forEach((b,i)=>b.onclick=()=>{
      const p=Object.fromEntries(Object.keys(groups).filter(g=>!['temp','delta'].includes(g)).map(g=>[g,defaults(g)]));
      save({...p,...modes[i]});
    });
    function refresh(){clearTimeout(pending);pending=setTimeout(()=>render(),100)}
    root.addEventListener('toggle',()=>render(true));
    for(const event of ['input','change'])document.addEventListener(event,e=>{if(!root.contains(e.target))refresh()},true);
    window.addEventListener('storage',e=>{if(e.key===storage){load();render(true)}});
    window.addEventListener('pageshow',()=>{load();render(true)});
    new MutationObserver(list=>{if(list.some(m=>!root.contains(m.target)))refresh()})
      .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled']});
    render();
  }

  sheet.textContent += `
  #et-work-units[hidden]{display:none!important}
  html[data-et] body #et-work-units{box-sizing:border-box;grid-column:1/-1;display:block;width:min(100%,1180px,calc(100vw - 2 * var(--et-gutter,16px)));min-width:0;margin:0 auto 16px;padding:0;border:1px solid #b8cfd8;border-radius:16px;background:#fff;color:#102c40;font:500 16px/1.45 system-ui,sans-serif;letter-spacing:normal}
  html[data-et] body #et-work-units summary{cursor:pointer;padding:12px 16px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:48px;box-sizing:border-box;list-style:none;font-size:17px!important;font-weight:700;color:#102c40!important}
  #et-work-units summary::-webkit-details-marker{display:none}
  #et-work-units summary span{margin-left:auto;font-size:16px!important;color:#006459!important;overflow-wrap:anywhere}
  #et-work-units summary:after{content:'＋';color:#006459}
  #et-work-units[open] summary:after{content:'−'}
  #et-work-units .eu-body{padding:0 14px 14px}
  #et-work-units .eu-modes{display:flex;gap:6px}
  #et-work-units .eu-choices,#et-work-units .eu-edit{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px;margin-top:12px}
  html[data-et] body #et-work-units .eu-choices label{display:grid;grid-template-columns:1fr;gap:4px;margin:0;min-width:0;color:#102c40!important;font-size:16px!important}
  #et-work-units .eu-edit>div{display:grid;grid-template-columns:minmax(0,1fr) 68px;gap:6px;min-width:0}
  #et-work-units .eu-edit strong{grid-column:1/-1;color:#102c40!important;font-size:16px!important;font-weight:650!important;white-space:normal;overflow-wrap:anywhere}
  html[data-et] body #et-work-units :is(input,select,button){flex:1;box-sizing:border-box;display:block;position:static;width:100%;min-width:0;height:44px;margin:0;border:1px solid #9db6bf!important;border-radius:10px;padding:6px 10px!important;background:#fff!important;color:#102c40!important;font:600 17px/1.3 system-ui,sans-serif!important;text-align:left;letter-spacing:0!important}
  html[data-et] body #et-work-units select{appearance:auto!important}
  html[data-et] body #et-work-units button{cursor:pointer;text-align:center;background:#e3f5f2!important;color:#005d54!important}
  html[data-et] body #et-work-units button:enabled:hover{background:#c7eee7!important}
  html[data-et] body #et-work-units button:disabled{cursor:not-allowed;opacity:1!important;background:#edf3f7!important;color:#344e60!important;-webkit-text-fill-color:#344e60!important}
  html[data-et] body #et-work-units :is(button,input,select,summary):focus-visible{outline:3px solid #00766a;outline-offset:2px}
  html[data-et] body #et-work-units :is(p,.eu-message,.eu-results){white-space:pre-line;color:#344e60!important;font-size:16px!important;line-height:1.55;margin:10px 0 0;overflow-wrap:anywhere}
  html[data-et] body #et-work-units .eu-results:not(:empty){padding:10px 12px;border-radius:10px;color:#005d54!important;background:#e3f5f2;font-weight:700}
  @media print{#et-work-units{display:none!important}}
`;
  function mountEngineeringInfo(){
    const header = document.querySelector('header.tool-hero,header.et-heading');
    if (!header) return false;
    if (document.getElementById('et-info')) return true;
    const card = document.createElement('div');
    card.id = 'et-info';
    card.innerHTML = '<button type="button" aria-controls="et-info-body" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.25"/></svg>工程資訊<span>展開</span></button><dl id="et-info-body" hidden></dl>';
    const button = card.querySelector('button');
    const list = card.querySelector('dl');
    function populate(){
      const tab = location.hash.slice(1);
      const active = battery ? (Object.hasOwn(cellNotes,tab) ? tab : 'heat') : key;
      card.dataset.topic = active;
      const notes = battery ? cellNotes[active] : engineeringNotes[active];
      list.replaceChildren(...labels.map((label,i)=>{
        const pair=document.createElement('div');
        const term=document.createElement('dt');
        const value=document.createElement('dd');
        term.textContent=label;
        value.textContent=notes[i];
        pair.append(term,value);
        return pair;
      }));
    }
    populate();
    if (battery) window.addEventListener('hashchange',populate);
    button.addEventListener('click',()=>{
      list.hidden=!list.hidden;
      button.setAttribute('aria-expanded',String(!list.hidden));
      button.querySelector('span').textContent=list.hidden?'展開':'收合';
    });
    header.after(card);
    mountUnits(card);
    import('/engineering-toolbox/guide.js?v=2').then(m=>m.mountGuide(card,key,engineeringNotes[key],cellNotes)).catch(err=>console.warn('圖例載入失敗',err));
    return true;
  }
  // Client-rendered tools may mount after this deferred script.
  if (!mountEngineeringInfo()) {
    const observer = new MutationObserver(()=>{
      if (mountEngineeringInfo()) observer.disconnect();
    });
    observer.observe(document.body,{childList:true,subtree:true});
    window.setTimeout(()=>observer.disconnect(),15000);
  }
})();

// Project values stay on this origin. Tools import a snapshot on explicit request.
;(() => {
 const key='engineering-toolbox-projects-v1';
 const home=!!document.querySelector('#catalog .tool-group');
 const tool=location.pathname.split('/').filter(x=>x&&x!=='index.html').pop();
 const defs={
  out:['輸出功率','W',0],eff:['效率','%',0.000001,100],loss:['總損耗','W',0],
  air:['環境溫度','°C',-100,300],rh:['相對濕度','%',0,100],alt:['海拔','m',0,12000],
  fluid:['冷卻液','wt%'],tin:['入口液溫','°C',-100,250],flow:['系統總流量','L/min',0],branch:['單片流量','L/min',0],
  q:['元件熱負載','W',0],tj:['結溫上限','°C',-100,500],plate:['接觸面板溫','°C',-100,500],
  inlet:['進風溫度','°C',-100,300],fans:['風扇數量','顆',1,999,1],dist:['評估距離','m',0.001],
  amps:['導體電流','A',0],via:['穿板熱流','W',0],cell:['電芯溫度','°C',-70,150],
  cap:['電容周圍溫度','°C',-40,150],night:['停機櫃內溫度','°C',-100,200],nightRH:['停機櫃內濕度','%',0,100]
 };
 const fluids={water:'水',eg50:'EG 50%',pg25:'PG 25%'};
 const maps={
  'busbar-loss':{amps:'current'},'pcb-via-ipc':{amps:'current',air:'Tamb',via:'Qvia'},
  'battery-lab':{cell:'field-T'},'thermal-resistance-converter':{q:'powerValue'},
  'pcb-k-v2':{via:'power'},'spreading-resistance':{q:'Q'},'heat-pipe':{q:'Q'},
  'thermal-chain':{q:'P',tj:'max',plate:'Tplate',air:'Ta'},
  'heatsink-sizing':{air:'ambient'},'forced-heatsink':{inlet:'Tin',q:'Q',alt:'altitude',fans:'fanCount'},
  'mosfet-heatsink':{inlet:'tin',tj:'limit'},'fan-filter':{fans:'count'},
  'fan-noise':{dist:'distance'},'noise-quick':{dist:'to'},
  'glycol-flow':{tin:'temperature',flow:'flow'},
  'cold-plate-calculator':{out:'output-power',eff:'efficiency',tin:'inlet-temperature',branch:'flow-rate',fluid:'radio'},
  'heat-exchanger-estimator':{inlet:'airInlet',flow:'liquidFlow',fluid:'fluid',loss:'power'},
  'rack-liquid':{tin:'[data-global=inlet]',flow:'[data-global=flow]'},
  'enclosure-thermal':{air:'Ta',alt:'altitude',loss:'Q'},'cabinet-solar':{air:'out',alt:'altitude'},
  'humidity-lab':{air:'input-t',rh:'input-rh'},'pipe-condensation':{air:'air',rh:'rh',tin:'liquid'},
  'cabinet-humidity':new URLSearchParams(location.search).get('mode')==='stop'?{night:'t1',nightRH:'rh1'}:{air:'outT',rh:'outRh'},
  'battery-thermal-rc':{air:'ambient-constant'},'capacitor-life':{cap:'tx'},
  'fluid-properties':{fluid:'fluid',tin:'temperature'}
 };
 if(!home&&!Object.hasOwn(maps,tool))return;
 let raw,db,dirty=false;
 const active=()=>db.items.find(x=>x.id===db.id);
 function read(){
  try{
   raw=localStorage.getItem(key);
   db=raw===null?{id:'',items:[]}:JSON.parse(raw);
   return Array.isArray(db.items)&&db.items.every(x=>typeof x.name==='string'&&x.values&&typeof x.values==='object');
  }catch{return false}
 }
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'});
 host.id='et-projects';
 host.style.cssText='display:block;max-width:100%;min-width:0;grid-column:1/-1;';
 const $=s=>root.querySelector(s);
 const css=`<style>
 :host{font:16px/1.5 system-ui,sans-serif;color:#19354b;--line:#cbdde6;--muted:#486576;--accent:#006c78}
 *{box-sizing:border-box}details{border:1px solid var(--line);background:white;border-radius:14px;margin:0 auto 16px;max-width:1100px;overflow:hidden}
 summary{padding:12px 14px;font-weight:750;cursor:pointer;overflow-wrap:anywhere;color:#123e56;background:#f1f8fa}
 section{padding:12px 14px}button,select,input,a{font:inherit;border:1px solid #abc3cf;border-radius:9px;padding:8px;color:inherit;background:white;min-height:42px;min-width:0}
 button,a{cursor:pointer;font-weight:650;color:var(--accent);text-decoration:none}button.main{color:white;background:var(--accent);border-color:var(--accent)}
 label{display:block;font-weight:600;font-size:15px}input,select{display:block;width:100%;font-size:16px;margin:4px 0}
 .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:8px 12px}
 p,small{display:block;font-size:15px;color:var(--muted);margin:6px 0;overflow-wrap:anywhere}b,output{color:var(--accent);font-weight:700}
 input[type=checkbox]{display:inline;width:20px;height:20px;min-height:0;vertical-align:middle;margin-right:8px;accent-color:var(--accent)}
 [hidden]{display:none}summary span{float:right;color:var(--accent);font-size:15px}a{display:inline-block}
 @media print{:host{display:none}}
 </style>`;
 function persist(next){
  try{
   if(localStorage.getItem(key)!==raw){alert('另一個分頁已更新專案，請重新整理後再編輯。');return false}
   const s=JSON.stringify(next);localStorage.setItem(key,s);raw=s;db=next;dirty=false;return true;
  }catch{alert('無法儲存，請檢查瀏覽器的儲存權限或剩餘空間。');return false}
 }
 function editor(open=false,msg=''){
  const current=active();
  root.innerHTML=css+`<details ${open?'open':''}><summary><span>管理專案</span>工程專案 · <b></b></summary><section>
  <label>使用中的專案<select id="pick"><option value="">不使用專案</option></select></label>
  <div class="row"><button id="new">＋ 新增專案</button><button id="dup">複製</button><button id="del">刪除</button><a href="./fluid-properties/">流體物性 ↗</a></div>
  <form><label>專案名稱<input id="name" required maxlength="60" placeholder="例如 AI Power Shelf"></label>
  <p>只填需要共用的條件。填妥輸出功率及效率後，自動計算總損耗。</p>
  <div class="grid"></div><p id="calc"></p>
  <details><summary>更多條件 · 風扇、元件與停機</summary><section class="grid"></section></details>
  <div class="row"><button class="main">儲存並啟用</button><button id="cancel" type="button">取消</button></div></form>
  <output role="status"></output><small>專案只保存在此瀏覽器。到工具頁展開專案並勾選帶入，手動更改只影響該工具。</small></section></details>`;
  $('b').textContent=current?.name||'未啟用';$('output').textContent=msg;
  for(const item of db.items)$('#pick').add(new Option(item.name,item.id));
  $('#pick').value=db.id;
  $('#dup').hidden=$('#del').hidden=!current;
  const discard=()=>!dirty||confirm('放棄尚未儲存的修改？');
  $('#pick').onchange=e=>{if(discard()&&persist({...db,id:e.target.value}))editor(true,'已切換');else e.target.value=db.id};
  $('#del').onclick=()=>{if(confirm('刪除「'+current.name+'」及其共用條件？')&&persist({id:'',items:db.items.filter(x=>x.id!==db.id)}))editor(true,'已刪除')};
  const form=$('form');let editId;
  for(const [i,[k,[label,u,min,max,step]]] of Object.entries(defs).entries()){
   const el=document.createElement('label');el.textContent=label+' ('+u+')';
   el.insertAdjacentHTML('beforeend',k==='fluid'?'<select id="fluid"><option value="">未設定</option></select>':`<input type="number" id="${k}" min="${min}" max="${max??1e12}" step="${step||'any'}">`);
   root.querySelectorAll('.grid')[i<13?0:1].append(el);
  }
  for(const [value,name] of Object.entries(fluids))$('#fluid').add(new Option(name,value));
  function calc(){
   const out=$('#out'),eff=$('#eff'),loss=$('#loss'),auto=out.value!==''&&+eff.value>0&&+eff.value<=100;
   if(auto)loss.value=+(out.value*(100/eff.value-1)).toFixed(6);
   else if(loss.readOnly)loss.value='';
   loss.readOnly=auto;
   $('#calc').textContent=auto?'總損耗 '+Number(loss.value).toLocaleString('zh-TW',{maximumFractionDigits:3})+' W（依效率計算）':'也可以直接填入已知總損耗。';
  }
  function fill(item,copy=false){
   editId=copy?'':item?.id;form.hidden=false;$('#name').value=(item?.name||'')+(copy?' 副本':'');
   $('#loss').readOnly=false;
   for(const k in defs)$('#'+k).value=item?.values[k]??'';
   calc();dirty=copy;form.querySelector('details').open=false;
  }
  if(current)fill(current);else form.hidden=true;
  $('#new').onclick=()=>{if(discard()){fill();$('#name').focus()}};
  $('#dup').onclick=()=>{if(discard()){fill(current,true);$('#name').focus()}};
  $('#cancel').onclick=()=>{dirty=false;editor(true)};
  form.oninput=()=>{dirty=true;$('output').textContent='尚未儲存';calc()};
  form.onsubmit=e=>{
   e.preventDefault();const name=$('#name').value.trim();
   if(!name||db.items.some(x=>x.name===name&&x.id!==editId)){alert('請輸入不重複的專案名稱');return}
   const values={};for(const k in defs){const v=$('#'+k).value;if(v!=='')values[k]=k==='fluid'?v:Number(v)}
   const id=editId||crypto.randomUUID(),item={id,name,values};
   if(persist({id,items:editId?db.items.map(x=>x.id===id?item:x):[...db.items,item]}))editor(true,'已儲存並啟用「'+name+'」');
  };
 }
 function panel(){
  const item=active();
  host.hidden=!item;
  if(!item){root.replaceChildren();return}
  const v=item.values;
  root.innerHTML=css+`<details><summary><span>帶入條件</span>專案 · <b></b></summary><section>
  <div id="list"></div><div class="row"><button class="main">套用勾選值</button><a href="/engineering-toolbox/">管理專案</a></div>
  <output role="status"></output><small>只修改所選欄位。請確認負載範圍、流體及使用模式。後續修改不會寫回專案。</small>
  <details><summary>查看全部共用條件</summary><section id="all"></section></details></section></details>`;
  $('b').textContent=item.name;
  const describe=k=>defs[k][0]+' '+(k==='fluid'?fluids[v[k]]:v[k]+' '+defs[k][1]);
  $('#all').textContent=Object.keys(defs).filter(k=>v[k]!=null).map(describe).join(' · ')||'尚未設定條件';
  const options=[];
  for(const [k,id] of Object.entries(maps[tool])){
   if(v[k]==null)continue;
   const row=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.checked=k!=='loss'&&!(tool==='glycol-flow'&&k==='flow');
   row.append(box,describe(k)+(k==='loss'?'（全數由此處散熱）':tool==='glycol-flow'&&k==='flow'?'（主管）':''));
   $('#list').append(row);options.push({k,id,box});
  }
  if(!options.length){$('#list').textContent='目前沒有對應條件，可查看下方的專案數值。';$('button').hidden=true}
  function put(id,value){
   const el=id.startsWith('[')?document.querySelector(id):document.getElementById(id);
   if(!el||el.disabled||el.readOnly)return false;
   if(el.getAttribute('role')==='radio'||el.type==='radio'){
    el.click();return new Promise(resolve=>requestAnimationFrame(()=>resolve(el.checked||el.getAttribute('aria-checked')==='true')));
   }
   if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===String(value)))return false;
   if(el.type==='number'&&(!Number.isFinite(value)||(el.min!==''&&value<+el.min)||(el.max!==''&&value>+el.max)))return false;
   Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,String(value));
   for(const event of ['input','change'])el.dispatchEvent(new Event(event,{bubbles:true}));
   return el.value===String(value)||(el.type==='number'&&el.value!==''&&Math.abs(+el.value-value)<1e-7);
  }
  function apply(k,id){
   const value=v[k];
   if(id==='radio')return Object.hasOwn(fluids,value)&&put('fluid-'+value,value);
   if(tool==='fluid-properties'){
    if(k==='fluid'){
     const code={water:'Water',eg50:'MEG',pg25:'MPG'}[value];
     return put(id,code)&&(code==='Water'||put('concentration',code==='MEG'?50:25));
    }
    if(document.getElementById('fluid').value==='Air')return false;
   }
   if(tool==='glycol-flow'&&k==='flow'&&document.getElementById('flow-unit')?.value!=='lpm')return false;
   if(tool==='rack-liquid'&&k==='flow'&&document.querySelector('[data-global=mode]')?.value!=='flow')return false;
   if(tool==='humidity-lab'&&k==='rh'&&!document.querySelector('input[value=rh]:checked'))return false;
   if(tool==='battery-lab'&&!document.querySelector('label[for=field-T]')?.textContent.includes('電芯溫度'))return false;
   return put(id,value);
  }
  $('button').onclick=async()=>{
   const chosen=options.filter(o=>o.box.checked),failed=[];
   for(const {k,id} of chosen)if(!await apply(k,id))failed.push(defs[k][0]);
   $('output').textContent='已帶入 '+(chosen.length-failed.length)+' 項'+(failed.length?'。未帶入 '+failed.join('、')+'，請檢查模式、單位或允許範圍。':'');
  };
 }
 function refresh(){
  if(home&&dirty)return;
  if(!read()){if(home){root.innerHTML=css+'<p>無法讀取本機專案，請檢查瀏覽器儲存權限。</p>'}else host.hidden=true;return}
  if(home)editor();else panel();
 }
 function init(){
  if(document.getElementById(host.id))return;
  if(home)document.querySelector('.favorites-panel').before(host);
  else {host.style.width='min(1100px,calc(100% - 28px))';host.style.margin='12px auto 0';document.body.prepend(host)}
  refresh();
  addEventListener('storage',e=>{if(!e.key||e.key===key)refresh()});
  addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
