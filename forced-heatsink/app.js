import {calculate, FAN_PRESETS} from './calc.mjs';
const $ = id => document.getElementById(id);
const fmt = (n, d = 1) => Number.isFinite(n) ? n.toFixed(d) : '—';
let deferred;

function num(id, lo, hi) {
  const el = $(id), n = Number(el.value);
  if (!el.value.trim() || !Number.isFinite(n) || n < lo || n > hi) throw Error(`${el.closest('label').querySelector('span').textContent.trim()} 超出允許範圍。`);
  return n;
}

function read() {
  return {
    L: num('L', 10, 500) / 1000,
    baseW: num('baseW', 10, 400) / 1000,
    finH: num('finH', 3, 150) / 1000,
    tFin: num('tFin', 0.3, 10) / 1000,
    nFin: num('nFin', 2, 80),
    kFin: num('kFin', 10, 430),
    Q: num('Q', 0.1, 5000),
    Tin: num('Tin', -20, 80),
    altitude: num('altitude', 0, 4000),
    bypass: num('bypass', 0, 0.8),
    minorK: num('minorK', 0, 20),
    fanCount: num('fanCount', 1, 8),
    arrangement: $('arrangement').value,
    pq: $('pq').value
  };
}

function chart(curve, op) {
  const W = 560, H = 260, l = 52, r = 16, t = 18, b = 42;
  const xmax = Math.max(...curve.map(p => p.qCfm), 1);
  const ymax = Math.max(...curve.map(p => Math.max(p.pFan, p.pSys)), op.p, 1) * 1.12;
  const x = v => l + v / xmax * (W - l - r);
  const y = v => H - b - v / ymax * (H - t - b);
  const path = key => curve.map((p, i) => `${i ? 'L' : 'M'}${x(p.qCfm).toFixed(1)},${y(p[key]).toFixed(1)}`).join(' ');
  const ticks = [0, 0.5, 1].map(f => `<text x="${x(xmax * f)}" y="${H - 16}" text-anchor="middle" fill="#4d6478" font-size="11">${fmt(xmax * f, 0)}</text>`).join('');
  return `<svg class="chart" role="img" aria-label="風扇 P-Q 曲線與系統阻抗曲線，標示工作點" viewBox="0 0 ${W} ${H}">
    <text x="${l}" y="12" fill="#4d6478" font-size="11">靜壓 Pa</text>
    <path d="${path('pFan')}" fill="none" stroke="#087f87" stroke-width="3"/>
    <path d="${path('pSys')}" fill="none" stroke="#d77934" stroke-width="3"/>
    <circle cx="${x(op.qCfm)}" cy="${y(op.p)}" r="6" fill="#18314b" stroke="#fff" stroke-width="2"/>
    ${ticks}<text x="${W / 2}" y="${H - 2}" text-anchor="middle" fill="#4d6478" font-size="11">風量 CFM</text></svg>`;
}

function update() {
  try {
    const p = read();
    if (!Number.isInteger(p.nFin) || !Number.isInteger(p.fanCount)) throw Error('鰭片數與風扇數量需為整數。');
    const r = calculate(p);
    $('error').textContent = '';
    $('result').hidden = false;
    $('result').innerHTML = `<section class="result"><h2>預估基板溫度</h2><div class="big">${fmt(r.th.Tb)} <span class="unit">°C</span></div><p class="sub">工作點 ${fmt(r.op.qCfm, 2)} CFM · ${fmt(r.op.p, 1)} Pa · 密度比 ${fmt(r.dens, 3)}</p><span class="status">過鰭風速 ${fmt(r.th.v, 2)} m/s</span><div class="metrics"><div><span>對流 h</span><b>${fmt(r.th.h, 1)} W/m²K</b></div><div><span>鰭片效率</span><b>${fmt(r.th.eta, 3)}</b></div><div><span>R_sa</span><b>${fmt(r.th.rsa, 3)} K/W</b></div></div></section>`;
    $('chart').innerHTML = chart(r.curve, r.op);
    $('detail').innerHTML = `<table><thead><tr><th>項目</th><th>數值</th></tr></thead><tbody>
      <tr><td>鰭片間距</td><td>${fmt(r.gap * 1000, 2)} mm</td></tr>
      <tr><td>過鰭／旁通風量</td><td>${fmt(r.qCh / 0.0004719474432, 2)} / ${fmt(r.qBypass / 0.0004719474432, 2)} CFM</td></tr>
      <tr><td>雷諾數</td><td>${fmt(r.th.re, 0)}</td></tr>
      <tr><td>空氣溫升</td><td>${fmt(r.th.dTair, 2)} K</td></tr>
      <tr><td>出口風溫</td><td>${fmt(r.th.Tout, 1)} °C</td></tr>
      <tr><td>空氣密度</td><td>${fmt(r.air.rho, 3)} kg/m³</td></tr>
    </tbody></table>`;
    const notes = [];
    if (r.th.re < 200 || r.th.re > 20000) notes.push('雷諾數超出建議範圍，關聯式可信度下降。');
    if (r.gap < 0.001) notes.push('鰭片間距小於 1 mm，實際製造與堵塞風險需另外評估。');
    if (p.bypass > 0) notes.push('旁通會提高風扇總風量，但降低過鰭風速與對流係數。');
    $('warnings').innerHTML = notes.map(n => `<div class="note warn">${n}</div>`).join('') || '<div class="note">工作點是風扇曲線與系統阻抗的交點。請用實際安裝後的曲線覆核。</div>';
  } catch (e) {
    $('error').textContent = e.message;
    $('result').hidden = true;
    $('chart').innerHTML = '';
    $('detail').innerHTML = '';
    $('warnings').innerHTML = '';
  }
}

$('form').addEventListener('submit', e => { e.preventDefault(); update(); });
$('form').addEventListener('input', update);
$('preset').addEventListener('change', () => {
  if ($('preset').value !== 'custom') $('pq').value = FAN_PRESETS[$('preset').value];
  update();
});
$('mat').addEventListener('change', () => {
  if ($('mat').value !== 'custom') $('kFin').value = $('mat').value;
  update();
});
$('reset').addEventListener('click', () => { $('form').reset(); $('pq').value = FAN_PRESETS['80mm']; update(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
$('install').addEventListener('click', async () => { if (deferred) { await deferred.prompt(); deferred = null; } else $('install-help').showModal(); });
$('close-help').addEventListener('click', () => $('install-help').close());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
update();
