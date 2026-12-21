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
  html[data-et] body .recharts-wrapper {max-width:100%}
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
    document.querySelector('.tool-group').open = true;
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
})();
