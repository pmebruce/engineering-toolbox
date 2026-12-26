const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const n1 = (v, d = 1) => Number.isFinite(v) ? v.toFixed(d) : '—';
const mm = m => m * 1000;
const dim = v => n1(mm(v), mm(v) >= 10 ? 1 : 2);

function sourceOf(p) {
  if (p.shape === 'circle') {
    const side = p.radius * Math.sqrt(Math.PI);
    return {a: side, b: side, radius: p.radius, circle: true};
  }
  return {a: p.a, b: p.b, radius: Math.sqrt(p.a * p.b / Math.PI), circle: false};
}

function dimH(x, y, w, label) {
  return `<g class="sch-dim" fill="none" stroke="#18314b" stroke-width="1.5">
    <path d="M${x.toFixed(1)} ${y}h${w.toFixed(1)}M${x.toFixed(1)} ${y - 4}v8M${(x + w).toFixed(1)} ${y - 4}v8"/>
  </g>
  <text class="sch-sym" x="${(x + w / 2).toFixed(1)}" y="${y - 8}" text-anchor="middle">${label}</text>`;
}

function dimV(x, y, h, label, side = 'left') {
  const tx = side === 'left' ? x - 7 : x + 7;
  const anchor = side === 'left' ? 'end' : 'start';
  return `<g class="sch-dim" fill="none" stroke="#18314b" stroke-width="1.5">
    <path d="M${x} ${y.toFixed(1)}v${h.toFixed(1)}M${x - 4} ${y.toFixed(1)}h8M${x - 4} ${(y + h).toFixed(1)}h8"/>
  </g>
  <text class="sch-sym" x="${tx}" y="${(y + h / 2 + 5).toFixed(1)}" text-anchor="${anchor}">${label}</text>`;
}

export function planLayout(p) {
  const src = sourceOf(p);
  const box = {x: 62, y: 56, w: 230, h: 128};
  const scale = Math.min(box.w / p.c, box.h / p.d);
  const pw = p.c * scale, pd = p.d * scale;
  const x = box.x + (box.w - pw) / 2;
  const y = box.y + (box.h - pd) / 2;
  if (src.circle) {
    const raw = src.radius * scale;
    const r = clamp(raw, 10, Math.min(pw, pd) / 2 - 3);
    return {src, x, y, pw, pd, cx: x + pw / 2, cy: y + pd / 2, r, sw: r * 2, sd: r * 2, enlarged: raw < 10};
  }
  let sw = src.a * scale, sd = src.b * scale, enlarged = false;
  if (sw < 18 || sd < 18) {
    enlarged = true;
    sw = Math.max(18, sw);
    sd = Math.max(18, sd);
  }
  sw = Math.min(sw, pw - 6);
  sd = Math.min(sd, pd - 6);
  return {src, x, y, pw, pd, cx: x + pw / 2, cy: y + pd / 2, sw, sd, enlarged};
}

export function sectionLayout(p) {
  const src = sourceOf(p);
  const plateX = 88, plateW = 188, plateY = 96;
  const ratio = clamp(src.a / p.c, 0.08, 1);
  let srcW = plateW * ratio, enlarged = false;
  if (srcW < 30) { srcW = 30; enlarged = true; }
  srcW = Math.min(srcW, plateW - 10);
  const plateH = clamp(32 + 68 * Math.sqrt(p.t / 0.02), 34, 100);
  return {src, plateX, plateW, plateY, plateH, srcW, srcX: plateX + (plateW - srcW) / 2, enlarged};
}

export function renderPlan(p) {
  const L = planLayout(p);
  const source = L.src.circle
    ? `<circle cx="${L.cx.toFixed(1)}" cy="${L.cy.toFixed(1)}" r="${L.r.toFixed(1)}" fill="#e39a4a" stroke="#8a4310" stroke-width="1.8"/>
       <text class="sch-sym" x="${L.cx.toFixed(1)}" y="${(L.cy + 5).toFixed(1)}" text-anchor="middle" fill="#5a2a08">r</text>`
    : `<rect x="${(L.cx - L.sw / 2).toFixed(1)}" y="${(L.cy - L.sd / 2).toFixed(1)}" width="${L.sw.toFixed(1)}" height="${L.sd.toFixed(1)}" rx="2" fill="#e39a4a" stroke="#8a4310" stroke-width="1.8"/>`;
  const aDim = L.src.circle
    ? dimH(L.cx - L.r, 214, L.r * 2, `2r ${n1(mm(p.radius) * 2, 1)}`)
    : dimH(L.cx - L.sw / 2, 214, L.sw, `a ${dim(L.src.a)}`);
  const bX = L.cx - L.sw / 2 - 14;
  const bLabel = bX > 52 ? `b ${dim(L.src.b)}` : 'b';
  const bDim = L.src.circle ? '' : dimV(Math.max(22, bX), L.cy - L.sd / 2, L.sd, bLabel);
  return `<svg id="schematic-plan" class="schematic" viewBox="0 0 380 248" role="img" aria-label="俯視圖：熱源置中，底板長 c、寬 d">
    <rect width="380" height="248" rx="12" fill="#f4f8fa"/>
    <text class="sch-kicker" x="16" y="22">俯視 · 熱源置中</text>
    ${dimH(L.x, 42, L.pw, `c ${dim(p.c)}`)}
    ${dimV(318, L.y, L.pd, `d ${dim(p.d)}`, 'right')}
    <rect x="${L.x.toFixed(1)}" y="${L.y.toFixed(1)}" width="${L.pw.toFixed(1)}" height="${L.pd.toFixed(1)}" rx="3" fill="#c5d5de" stroke="#18314b" stroke-width="1.8"/>
    ${source}
    ${aDim}
    ${bDim}
    <text class="sch-foot" x="16" y="236">${L.src.circle ? `圓形熱源 r ${dim(p.radius)} mm` : `矩形熱源 a × b　${dim(L.src.a)} × ${dim(L.src.b)} mm`}${L.enlarged ? ' · 圖上略放大' : ''}</text>
  </svg>`;
}

export function renderSection(p, r) {
  const L = sectionLayout(p);
  const tmax = r ? n1(r.Tmax, 1) : '—';
  const tavg = r ? n1(r.Tavg, 1) : '—';
  const cool = p.hMode === 'rsink' ? `R_sink ${n1(p.Rsink, 2)}` : `h ${n1(r?.h ?? p.h, 0)}`;
  const srcTop = L.plateY - 24;
  const srcLabel = L.src.circle ? `2r ${n1(mm(p.radius) * 2, 1)}` : `a ${dim(L.src.a)}`;
  const bottom = L.plateY + L.plateH;
  const flux = [];
  const starts = [-0.4, -0.18, 0.18, 0.4];
  const ends = [-0.88, -0.42, 0.42, 0.88];
  for (let i = 0; i < starts.length; i++) {
    const x0 = L.srcX + L.srcW / 2 + starts[i] * L.srcW;
    const x1 = L.plateX + L.plateW / 2 + ends[i] * (L.plateW / 2 - 10);
    const y0 = L.plateY + 4;
    const y1 = bottom - 5;
    flux.push(`<path d="M${x0.toFixed(1)} ${y0} C ${x0.toFixed(1)} ${(y0 + L.plateH * 0.42).toFixed(1)}, ${x1.toFixed(1)} ${(y1 - L.plateH * 0.32).toFixed(1)}, ${x1.toFixed(1)} ${y1}" fill="none" stroke="#c45b1a" stroke-width="1.8" stroke-linecap="round"/>`);
  }
  const arrows = [0.2, 0.4, 0.6, 0.8].map(f => {
    const x = L.plateX + L.plateW * f;
    return `<path d="M${x.toFixed(1)} ${bottom + 8}v14m-4-5 4 5 4-5" fill="none" stroke="#087f87" stroke-width="1.8" stroke-linecap="round"/>`;
  }).join('');
  return `<svg id="schematic-section" class="schematic" viewBox="0 0 400 332" role="img" aria-label="剖面圖：熱流由小熱源向外擴散，熱點溫度高於平均溫度">
    <defs>
      <linearGradient id="sch-plate" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#e8b56a"/>
        <stop offset=".4" stop-color="#c5d0c4"/>
        <stop offset="1" stop-color="#8eafbe"/>
      </linearGradient>
      <radialGradient id="sch-hot" cx="50%" cy="0%" r="72%">
        <stop offset="0" stop-color="#f08a2a" stop-opacity=".95"/>
        <stop offset="1" stop-color="#f08a2a" stop-opacity="0"/>
      </radialGradient>
      <marker id="sch-q" viewBox="0 0 10 10" markerWidth="7" markerHeight="7" refX="8" refY="5" orient="auto">
        <path d="M0 0l10 5-10 5z" fill="#c45b1a"/>
      </marker>
    </defs>
    <rect width="400" height="332" rx="12" fill="#f4f8fa"/>
    <text class="sch-kicker" x="16" y="22">剖面 · 熱流擴散</text>
    <text class="sch-sym" x="182" y="44" text-anchor="middle" fill="#c45b1a">Q ${n1(p.Q, 1)} W</text>
    <path d="M182 50v18" stroke="#c45b1a" stroke-width="2.2" marker-end="url(#sch-q)"/>
    <rect x="${L.srcX.toFixed(1)}" y="${srcTop}" width="${L.srcW.toFixed(1)}" height="24" rx="${L.src.circle ? 12 : 3}" fill="#e39a4a" stroke="#8a4310" stroke-width="1.8"/>
    <text class="sch-sym" x="182" y="${srcTop + 16}" text-anchor="middle" fill="#5a2a08">${srcLabel}</text>
    ${dimV(70, L.plateY, L.plateH, `t ${dim(p.t)}`)}
    <rect x="${L.plateX}" y="${L.plateY}" width="${L.plateW}" height="${L.plateH}" rx="2" fill="url(#sch-plate)" stroke="#18314b" stroke-width="1.8"/>
    <ellipse cx="182" cy="${L.plateY + 7}" rx="${Math.max(16, L.srcW * 0.4).toFixed(1)}" ry="${Math.min(20, L.plateH * 0.36).toFixed(1)}" fill="url(#sch-hot)"/>
    ${flux.join('')}
    <circle cx="182" cy="${L.plateY + 5}" r="3.3" fill="#9a3412" stroke="#fff" stroke-width="1.2"/>
    <text class="sch-sym" x="${L.plateX + 8}" y="${bottom - 8}">k ${n1(r?.k ?? p.k, 0)}</text>
    <text class="sch-callout hot" x="288" y="${L.plateY + 18}">熱點 T_max</text>
    <text class="sch-value hot" x="288" y="${L.plateY + 40}">${tmax} °C</text>
    <text class="sch-callout" x="288" y="${L.plateY + 72}">平均 T_avg</text>
    <text class="sch-value" x="288" y="${L.plateY + 94}">${tavg} °C</text>
    ${arrows}
    <text class="sch-sym" x="182" y="${bottom + 42}" text-anchor="middle" fill="#087f87">${cool}</text>
    <text class="sch-foot" x="182" y="${bottom + 60}" text-anchor="middle">h / R_sink → T_amb ${n1(p.Tref, 1)} °C</text>
    <text class="sch-foot" x="16" y="320">熱流由小熱源扇形展開，中心形成熱點</text>
  </svg>`;
}

export function schematicState(p, r) {
  const src = sourceOf(p);
  return {
    source: src.circle ? `圓形 r ${dim(p.radius)} mm` : `矩形 ${dim(src.a)} × ${dim(src.b)} mm`,
    plate: `${dim(p.c)} × ${dim(p.d)} × ${dim(p.t)} mm`,
    k: `${n1(r?.k ?? p.k, 0)} W/(m·K)`,
    Q: `${n1(p.Q, 1)} W`,
    cool: p.hMode === 'rsink' ? `R_sink ${n1(p.Rsink, 3)} K/W` : `h ${n1(r?.h ?? p.h, 0)} W/(m²·K)`,
    Tmax: r ? `${n1(r.Tmax, 1)} °C` : '—',
    Tavg: r ? `${n1(r.Tavg, 1)} °C` : '—',
    Tamb: `${n1(p.Tref, 1)} °C`
  };
}

export function renderSchematic(p, r) {
  const s = schematicState(p, r);
  return `<div class="schematic-views">${renderPlan(p)}${renderSection(p, r)}</div>
    <div class="schematic-measures" id="schematic-measures">
      <div>熱源<b>${s.source}</b></div>
      <div>底板 c × d × t<b>${s.plate}</b></div>
      <div>導熱 k<b>${s.k}</b></div>
      <div>熱負載 Q<b>${s.Q}</b></div>
      <div>底面 h / R_sink<b>${s.cool}</b></div>
      <div>熱點 T_max<b>${s.Tmax}</b></div>
      <div>平均 T_avg<b>${s.Tavg}</b></div>
      <div>環境 T_amb<b>${s.Tamb}</b></div>
    </div>`;
}
