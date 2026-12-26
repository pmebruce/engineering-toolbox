import {calculate, MATERIALS} from './calc.mjs';
import {renderSchematic} from './schematic.mjs';
const $ = id => document.getElementById(id);
const fmt = (n, d = 2) => Number.isFinite(n) ? n.toFixed(d) : '—';
let deferred;

function num(id, lo, hi) {
  const el = $(id), n = Number(el.value);
  if (!el.value.trim() || !Number.isFinite(n) || n < lo || n > hi) throw Error(`${el.closest('label').querySelector('span').textContent.trim()} 超出允許範圍。`);
  return n;
}

function read() {
  return {
    shape: $('shape').value,
    a: num('a', 0.5, 400) / 1000,
    b: num('b', 0.5, 400) / 1000,
    radius: num('radius', 0.3, 200) / 1000,
    c: num('c', 1, 800) / 1000,
    d: num('d', 1, 800) / 1000,
    t: num('t', 0.2, 80) / 1000,
    material: $('material').value,
    k: num('k', 1, 20000),
    Q: num('Q', 0, 5000),
    hMode: $('hMode').value,
    h: num('h', 1, 200000),
    Rsink: num('Rsink', 0.001, 100),
    Tref: num('Tref', -40, 150)
  };
}

function chart(scan, tNow) {
  const W = 560, H = 260, l = 52, r = 16, t = 18, b = 42;
  const xs = scan.rows.map(p => p.t * 1000);
  const ys = scan.rows.map(p => p.dTmax);
  const zs = scan.rows.map(p => p.RsMax * (scan.Q || 1));
  const xmin = xs[0], xmax = xs.at(-1);
  const ymax = Math.max(...ys, ...scan.rows.map(p => p.dTavg), 1) * 1.12;
  const x = v => l + (v - xmin) / (xmax - xmin) * (W - l - r);
  const y = v => H - b - v / ymax * (H - t - b);
  const path = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${x(xs[i]).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const spread = scan.rows.map(p => p.dTmax - p.dTavg + p.RsMax * 0);
  const spreadRise = scan.rows.map((p, i) => p.RsMax * scan.Q);
  return `<svg class="chart" role="img" aria-label="熱點溫升與擴散溫升對底板厚度" viewBox="0 0 ${W} ${H}">
    <text x="${l}" y="12" fill="#4d6478" font-size="11">溫升 K</text>
    <path d="${path(ys)}" fill="none" stroke="#087f87" stroke-width="3"/>
    <path d="${path(spreadRise)}" fill="none" stroke="#d77934" stroke-width="3"/>
    <circle cx="${x(tNow * 1000)}" cy="${y(scan.rows.reduce((a, p) => Math.abs(p.t - tNow) < Math.abs(a.t - tNow) ? p : a).dTmax)}" r="6" fill="#18314b" stroke="#fff" stroke-width="2"/>
    <text x="${W / 2}" y="${H - 2}" text-anchor="middle" fill="#4d6478" font-size="11">底板厚度 mm</text></svg>`;
}

function drawGuide(p, r) {
  $('schematic').innerHTML = renderSchematic(p, r);
}

function preview() {
  try { drawGuide(read(), null); } catch { /* keep the last readable drawing */ }
}

function update() {
  try {
    const p = read();
    const r = calculate(p);
    r.scan.Q = p.Q;
    drawGuide(p, r);
    $('error').textContent = '';
    $('result').hidden = false;
    $('result').innerHTML = `<section class="result"><h2>預估熱點溫度</h2><div class="big">${fmt(r.Tmax, 1)} <span class="unit">°C</span></div><p class="sub">平均熱源 ${fmt(r.Tavg, 1)} °C · 底板平均 ${fmt(r.Tbase, 1)} °C</p><span class="status">面積比 ε = ${fmt(r.eps, 3)}</span><div class="metrics"><div><span>R_spread,max</span><b>${fmt(r.RsMax, 3)} K/W</b></div><div><span>R_spread,avg</span><b>${fmt(r.RsAvg, 3)} K/W</b></div><div><span>R_1D</span><b>${fmt(r.R1d, 3)} K/W</b></div></div></section>`;
    $('chart').innerHTML = chart(r.scan, p.t);
    $('detail').innerHTML = `<table><thead><tr><th>項目</th><th>數值</th></tr></thead><tbody>
      <tr><td>使用 k</td><td>${fmt(r.k, 0)} W/(m·K)</td></tr>
      <tr><td>底面 h</td><td>${fmt(r.h, 1)} W/m²K</td></tr>
      <tr><td>對流熱阻</td><td>${fmt(r.Rconv, 3)} K/W</td></tr>
      <tr><td>熱點相對參考溫升</td><td>${fmt(r.Tmax - p.Tref, 2)} K</td></tr>
      <tr><td>擴散趨緩厚度</td><td>${fmt(r.scan.best.t * 1000, 2)} mm（掃描最低熱點）</td></tr>
    </tbody></table>`;
    const notes = [];
    if (r.eps > 0.8) notes.push('熱源已接近底板尺寸，擴散熱阻應接近零，結果以一維熱阻為主。');
    if (p.material === 'vapor' || p.material === 'graphite') notes.push('等效 k 假設材料仍可視為均質平板；蒸汽腔乾涸或石墨層間熱阻需另外檢查。');
    $('warnings').innerHTML = notes.map(n => `<div class="note warn">${n}</div>`).join('') || '<div class="note">厚度增加時，擴散熱阻會趨近半無限大平板的上限，同時一維導熱熱阻上升。請同時看熱點溫升曲線。</div>';
  } catch (e) {
    $('error').textContent = e.message;
    $('result').hidden = true;
    $('chart').innerHTML = '';
    $('detail').innerHTML = '';
    $('warnings').innerHTML = '';
    preview();
  }
}

$('material').addEventListener('change', () => {
  if ($('material').value !== 'custom') $('k').value = MATERIALS[$('material').value];
  update();
});
$('form').addEventListener('submit', e => { e.preventDefault(); update(); });
$('form').addEventListener('input', update);
$('reset').addEventListener('click', () => { $('form').reset(); $('k').value = 167; update(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
$('install').addEventListener('click', async () => { if (deferred) { await deferred.prompt(); deferred = null; } else $('install-help').showModal(); });
$('close-help').addEventListener('click', () => $('install-help').close());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
update();
