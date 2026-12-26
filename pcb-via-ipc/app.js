import {viaArray, traceRise, ipc2152Rise, traceSection} from './calc.mjs';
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
    via: {
      thickness: num('thickness', 0.2, 6) / 1000,
      drill: num('drill', 0.15, 1.5) / 1000,
      plate: num('plate', 10, 80) * 1e-6,
      fill: $('fill').value,
      N: num('N', 1, 400),
      Q: num('Qvia', 0, 200),
      pitch: num('pitch', 0.3, 5) / 1000,
      padArea: num('pad', 1, 2500) * 1e-6,
      viaInPad: $('viaInPad').checked
    },
    trace: {
      current: num('current', 0, 100),
      oz: $('oz').value,
      width: num('width', 0.05, 50) / 1000,
      length: num('length', 1, 5000) / 1000,
      internal: $('layer').value === 'int',
      Tamb: num('Tamb', -20, 85),
      targetDT: num('targetDT', 1, 80)
    }
  };
}

function chart(trace) {
  const W = 560, H = 260, l = 52, r = 16, t = 18, b = 42;
  const widths = Array.from({length: 36}, (_, i) => 0.2 + i * 0.08);
  const rises = widths.map(w => ipc2152Rise(trace.current, traceSection(w / 1000, trace.oz).areaMil2, trace.internal, trace.oz));
  const xmax = widths.at(-1), ymax = Math.max(...rises, trace.targetDT, 1) * 1.12;
  const x = v => l + (v - widths[0]) / (xmax - widths[0]) * (W - l - r);
  const y = v => H - b - Math.min(v, ymax) / ymax * (H - t - b);
  const d = rises.map((v, i) => `${i ? 'L' : 'M'}${x(widths[i]).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg class="chart" role="img" aria-label="走線溫升對線寬，並標示目標溫升" viewBox="0 0 ${W} ${H}">
    <text x="${l}" y="12" fill="#4d6478" font-size="11">溫升 K</text>
    <path d="${d}" fill="none" stroke="#087f87" stroke-width="3"/>
    <line x1="${l}" x2="${W - r}" y1="${y(trace.targetDT)}" y2="${y(trace.targetDT)}" stroke="#d77934" stroke-dasharray="5 5"/>
    <circle cx="${x(trace.width * 1000)}" cy="${y(trace.dT2152)}" r="6" fill="#18314b" stroke="#fff" stroke-width="2"/>
    <text x="${W / 2}" y="${H - 2}" text-anchor="middle" fill="#4d6478" font-size="11">線寬 mm</text></svg>`;
}

function update() {
  try {
    const p = read();
    if (!Number.isInteger(p.via.N)) throw Error('通孔數量需為整數。');
    const via = viaArray(p.via);
    const trace = traceRise(p.trace);
    $('error').textContent = '';
    $('result').hidden = false;
    $('result').innerHTML = `<section class="result"><h2>熱通孔陣列溫升</h2><div class="big">${fmt(via.dT, 1)} <span class="unit">K</span></div><p class="sub">單孔 ${fmt(via.R, 1)} K/W · 陣列 ${fmt(via.Rarr, 2)} K/W · ${via.N} 孔</p><span class="status">走線 IPC-2152 溫升 ${fmt(trace.dT2152, 1)} K</span><div class="metrics"><div><span>走線溫度</span><b>${fmt(trace.Ttrace, 1)} °C</b></div><div><span>壓降</span><b>${fmt(trace.vDrop * 1000, 1)} mV</b></div><div><span>最小線寬</span><b>${fmt(trace.reverse.width * 1000, 2)} mm</b></div></div></section>`;
    $('chart').innerHTML = chart({...p.trace, dT2152: trace.dT2152});
    $('detail').innerHTML = `<table><thead><tr><th>項目</th><th>數值</th></tr></thead><tbody>
      <tr><td>成品內徑</td><td>${fmt(via.rInner * 2000, 3)} mm</td></tr>
      <tr><td>走線截面積</td><td>${fmt(trace.area * 1e6, 1)} mm² · ${fmt(trace.areaMil2, 1)} mil²</td></tr>
      <tr><td>單位長度電阻</td><td>${fmt(trace.RperM * 1000, 2)} mΩ/m</td></tr>
      <tr><td>走線損耗</td><td>${fmt(trace.power, 3)} W</td></tr>
      <tr><td>IPC-2221 溫升</td><td>${fmt(trace.dT2221, 2)} K</td></tr>
      <tr><td>IPC-2152 修正係數</td><td>${fmt(trace.factor, 2)}</td></tr>
    </tbody></table>`;
    $('warnings').innerHTML = (via.warnings.length ? via.warnings : ['通孔陣列與走線結果可分開判讀。等效板材 k 請回到 PCB 導熱係數計算。']).map(n => `<div class="note ${via.warnings.length ? 'warn' : ''}">${n}</div>`).join('');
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
