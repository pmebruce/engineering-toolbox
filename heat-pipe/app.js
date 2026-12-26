import {calculate} from './calc.mjs';
const $ = id => document.getElementById(id);
const fmt = (n, d = 1) => Number.isFinite(n) ? n.toFixed(d) : '—';
let deferred;

function num(id, lo, hi) {
  const el = $(id), n = Number(el.value);
  if (!el.value.trim() || !Number.isFinite(n) || n < lo || n > hi) throw Error(`${el.closest('label').querySelector('span').textContent.trim()} 超出允許範圍。`);
  return n;
}

function read() {
  const Le = num('Le', 5, 400) / 1000, La = num('La', 0, 600) / 1000, Lc = num('Lc', 5, 400) / 1000;
  return {
    kind: $('kind').value,
    diameter: Number($('diameter').value) / 1000,
    thickness: num('thickness', 1, 12) / 1000,
    width: num('width', 10, 400) / 1000,
    length: num('length', 10, 500) / 1000,
    wick: $('wick').value,
    Le, La, Lc, Leff: 0.5 * Le + La + 0.5 * Lc,
    bends: num('bends', 0, 8),
    tiltDeg: num('tilt', -90, 90),
    temp: num('temp', 20, 120),
    Q: num('Q', 0.1, 500)
  };
}

function chart(p) {
  const W = 560, H = 260, l = 52, r = 16, t = 18, b = 42;
  const temps = Array.from({length: 21}, (_, i) => 20 + i * 5);
  const qs = temps.map(temp => calculate({...p, temp}).Qmax);
  const ymax = Math.max(...qs, p.Q, 1) * 1.12;
  const x = v => l + (v - 20) / 100 * (W - l - r);
  const y = v => H - b - v / ymax * (H - t - b);
  const d = qs.map((v, i) => `${i ? 'L' : 'M'}${x(temps[i]).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="chart" role="img" aria-label="毛細極限熱負載對工作溫度" viewBox="0 0 ${W} ${H}">
    <text x="${l}" y="12" fill="#4d6478" font-size="11">Q_max W</text>
    <path d="${d}" fill="none" stroke="#087f87" stroke-width="3"/>
    <line x1="${l}" x2="${W - r}" y1="${y(p.Q)}" y2="${y(p.Q)}" stroke="#d77934" stroke-dasharray="5 5"/>
    <circle cx="${x(p.temp)}" cy="${y(calculate(p).Qmax)}" r="6" fill="#18314b" stroke="#fff" stroke-width="2"/>
    <text x="${W / 2}" y="${H - 2}" text-anchor="middle" fill="#4d6478" font-size="11">工作溫度 °C</text></svg>`;
}

function update() {
  try {
    const p = read();
    if (!Number.isInteger(p.bends)) throw Error('彎折次數需為整數。');
    const r = calculate(p);
    $('error').textContent = '';
    $('result').hidden = false;
    $('result').innerHTML = `<section class="result"><h2>毛細極限 Q_max</h2><div class="big">${fmt(r.Qmax, 1)} <span class="unit">W</span></div><p class="sub">有效長度 ${fmt(r.Leff * 1000, 1)} mm · 裕度 ${fmt(r.margin * 100, 0)}%</p><span class="status ${r.dry ? 'bad' : ''}">${r.dry ? '熱負載超過毛細極限，有乾涸風險' : '目前負載低於毛細極限'}</span><div class="metrics"><div><span>熱管溫差</span><b>${fmt(r.dT, 2)} K</b></div><div><span>等效 k</span><b>${fmt(r.keff, 0)} W/m·K</b></div><div><span>熱阻</span><b>${fmt(r.Rhp, 3)} K/W</b></div></div></section>`;
    $('chart').innerHTML = chart(p);
    $('detail').innerHTML = `<table><thead><tr><th>項目</th><th>數值</th></tr></thead><tbody>
      <tr><td>毛細壓差</td><td>${fmt(r.dPc, 0)} Pa</td></tr>
      <tr><td>重力壓差</td><td>${fmt(r.dPg, 0)} Pa</td></tr>
      <tr><td>彎折係數</td><td>${fmt(r.bend, 3)}</td></tr>
      <tr><td>毛細半徑</td><td>${fmt(r.g.rc * 1e6, 0)} µm</td></tr>
      <tr><td>滲透率</td><td>${r.g.K.toExponential(2)} m²</td></tr>
    </tbody></table>`;
    const notes = [];
    if (r.dry) notes.push('請降低功率、縮短有效長度、改用抗重力較佳的燒結芯，或改成重力輔助姿態。');
    if (p.wick === 'groove' && p.tiltDeg > 15) notes.push('溝槽熱管抗重力能力弱，正傾角時 Q_max 會明顯下降。');
    if (r.margin < 0.2 && !r.dry) notes.push('裕度低於 20%，建議改用供應商在相同姿態與溫度下的保證值。');
    $('warnings').innerHTML = notes.map(n => `<div class="note warn">${n}</div>`).join('') || '<div class="note">可把等效 k 當作 FloTHERM 初值，但仍須確認沒有超過毛細極限。</div>';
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
$('reset').addEventListener('click', () => { $('form').reset(); update(); });
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
$('install').addEventListener('click', async () => { if (deferred) { await deferred.prompt(); deferred = null; } else $('install-help').showModal(); });
$('close-help').addEventListener('click', () => $('install-help').close());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', {scope: './'}).catch(() => {});
update();
